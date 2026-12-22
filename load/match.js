import http from "k6/http";
import ws from "k6/ws";
import { check, sleep } from "k6";
import { Counter, Rate, Trend } from "k6/metrics";
import game from "./game.js";

function readInteger(name, fallback) {
  const raw = __ENV[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer, got "${raw}"`);
  }
  return value;
}

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
// The API lets sockets in only from WEB_ORIGIN (apps/api/src/sockets.ts).
const ORIGIN = __ENV.ORIGIN || "http://localhost:5173";
const SOCKET_URL = `${BASE_URL.replace(/^http/, "ws")}/api/socket.io/?EIO=4&transport=websocket`;
const VUS = readInteger("VUS", 2000);
const JOIN_SPREAD_MS = readInteger("JOIN_SPREAD_MS", 60_000);
// Each player answers at a random moment in [START, START + SPREAD) after the question reaches it.
const ANSWER_START_MS = readInteger("ANSWER_START_MS", 1_000);
const ANSWER_SPREAD_MS = readInteger("ANSWER_SPREAD_MS", 4_000);
const JOIN_TIMEOUT = __ENV.JOIN_TIMEOUT || "60s";
const RESULTS_FILE = __ENV.RESULTS_FILE || "load/results.json";

const QUESTION_COUNT = game.schedule.questions.length;
const OPTION_COUNT = game.optionCount || 4;
const QUESTION_OPEN_MS =
  game.schedule.questions[0].closesAt - game.schedule.questions[0].opensAt;

if (ANSWER_START_MS + ANSWER_SPREAD_MS >= QUESTION_OPEN_MS) {
  throw new Error(
    `ANSWER_START_MS + ANSWER_SPREAD_MS must stay under the ${QUESTION_OPEN_MS} ms a question is open.`,
  );
}

const gameEndsAt = game.startsAt + game.schedule.endsAt;
const maxDurationSeconds = Math.max(
  120,
  Math.ceil((gameEndsAt - game.seededAt) / 1000) + 180,
);

export const options = {
  scenarios: {
    players: {
      executor: "per-vu-iterations",
      vus: VUS,
      iterations: 1,
      maxDuration: `${maxDurationSeconds}s`,
    },
  },
  thresholds: {
    join_success: ["rate>0.99"],
    socket_connected: ["rate>0.99"],
    answer_success: ["rate>0.99"],
    join_latency: ["p(95)<5000"],
    answer_latency: ["p(95)<1000", "p(99)<2000"],
    question_delivery: ["p(95)<1000"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

const joinLatency = new Trend("join_latency", true);
const answerLatency = new Trend("answer_latency", true);
// How long after the server built a question's state it reached this player: the fan-out to all
// sockets. Needs the clocks of the k6 machine and the server in sync (NTP), or k6 on the server.
const questionDelivery = new Trend("question_delivery", true);
const joinSuccess = new Rate("join_success");
const socketConnected = new Rate("socket_connected");
const answerSuccess = new Rate("answer_success");
const joinsOk = new Counter("joins_ok");
const answersOk = new Counter("answers_ok");
const questionsSeen = new Counter("questions_seen");

export function setup() {
  const minimumLeadMs = JOIN_SPREAD_MS + 15_000;
  const leadMs = game.startsAt - Date.now();
  if (leadMs < minimumLeadMs) {
    throw new Error(
      `Only ${Math.round(leadMs / 1000)}s until game start, need at least ` +
        `${Math.round(minimumLeadMs / 1000)}s. Re-run the seeder and start k6 immediately.`,
    );
  }
}

function join() {
  const res = http.post(
    `${BASE_URL}/api/join`,
    JSON.stringify({ code: game.code, nickname: `player-${__VU}` }),
    {
      headers: { "Content-Type": "application/json", Origin: ORIGIN },
      timeout: JOIN_TIMEOUT,
      tags: { endpoint: "join" },
    },
  );
  joinLatency.add(res.timings.duration);
  const ok = check(res, { "join returns 200": (r) => r.status === 200 });
  joinSuccess.add(ok);
  if (!ok) {
    if (__VU <= 5) console.error(`VU ${__VU} join failed: ${res.status} ${res.body}`);
    return null;
  }
  joinsOk.add(1);
  return res.cookies.rp_play[0].value;
}

function isOver(phase) {
  return typeof phase === "string" ? phase === "ended" : phase.type === "final";
}

/** One player over the Socket.IO protocol (engine.io v4 on a plain websocket). */
function play(token) {
  let answered = -1;
  let nextAck = 0;
  const pending = {};

  const res = ws.connect(
    SOCKET_URL,
    { headers: { Cookie: `rp_play=${token}`, Origin: ORIGIN }, tags: { endpoint: "socket" } },
    (socket) => {
      socket.on("message", (raw) => {
        if (raw === "2") return socket.send("3"); // heartbeat
        if (raw[0] === "0") return socket.send("40"); // transport open: join the "/" namespace

        const type = raw.slice(0, 2);
        if (type === "40") return socketConnected.add(true);
        if (type === "44") {
          socketConnected.add(false);
          if (__VU <= 5) console.error(`VU ${__VU} refused: ${raw}`);
          return socket.close();
        }
        if (type === "43") {
          const [, id, body] = raw.match(/^43(\d+)(.*)$/);
          const result = JSON.parse(body)[0];
          const sent = pending[id];
          delete pending[id];
          answerLatency.add(Date.now() - sent.at, { question: String(sent.index) });
          answerSuccess.add(result.ok === true, { question: String(sent.index) });
          if (result.ok) answersOk.add(1);
          else if (__VU <= 5) console.error(`VU ${__VU} answer ${sent.index}: ${result.error}`);
          return;
        }
        if (type !== "42") return;

        const [event, state] = JSON.parse(raw.slice(2));
        if (event !== "state") return;
        if (isOver(state.phase)) return socket.close();
        if (state.phase.type !== "question" || state.phase.index <= answered) return;

        const index = state.phase.index;
        answered = index;
        questionsSeen.add(1);
        questionDelivery.add(Math.max(0, Date.now() - state.serverNow));

        socket.setTimeout(() => {
          const id = nextAck;
          nextAck += 1;
          pending[id] = { index, at: Date.now() };
          const body = { index, option: (__VU + index) % OPTION_COUNT };
          socket.send(`42${id}${JSON.stringify(["answer", body])}`);
        }, ANSWER_START_MS + Math.random() * ANSWER_SPREAD_MS);
      });

      // A safety net: the socket closes itself when the game ends.
      socket.setTimeout(() => socket.close(), Math.max(0, gameEndsAt - Date.now()) + 30_000);
    },
  );

  check(res, { "socket upgraded": (r) => r && r.status === 101 });
}

export default function () {
  sleep((((__VU - 1) / VUS) * JOIN_SPREAD_MS + Math.random() * 250) / 1000);

  const token = join();
  if (token) play(token);
}

function metric(metrics, name, field) {
  return metrics[name]?.values[field] ?? 0;
}

export function handleSummary(data) {
  const m = data.metrics;
  const summary = {
    vus: VUS,
    questions: QUESTION_COUNT,
    expected_answers: VUS * QUESTION_COUNT,
    joins_ok: metric(m, "joins_ok", "count"),
    questions_seen: metric(m, "questions_seen", "count"),
    answers_ok: metric(m, "answers_ok", "count"),
    join_success_rate: metric(m, "join_success", "rate"),
    socket_connected_rate: metric(m, "socket_connected", "rate"),
    answer_success_rate: metric(m, "answer_success", "rate"),
    join_p95_ms: metric(m, "join_latency", "p(95)"),
    answer_p95_ms: metric(m, "answer_latency", "p(95)"),
    answer_p99_ms: metric(m, "answer_latency", "p(99)"),
    question_delivery_p95_ms: metric(m, "question_delivery", "p(95)"),
  };

  return {
    stdout: `\n${JSON.stringify(summary, null, 2)}\n`,
    [RESULTS_FILE]: JSON.stringify(data, null, 2),
  };
}
