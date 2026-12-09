import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Rate, Trend } from "k6/metrics";
import game from "./game.js";

function readInteger(name, fallback, allowZero = false) {
  const raw = __ENV[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  const valid = Number.isInteger(value) && (allowZero ? value >= 0 : value > 0);
  if (!valid) {
    throw new Error(`${name} must be a ${allowZero ? "non-negative" : "positive"} integer, got "${raw}"`);
  }
  return value;
}

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const VUS = readInteger("VUS", 2000);
const JOIN_SPREAD_MS = readInteger("JOIN_SPREAD_MS", 60_000);
// Real clients poll the lobby about every 30 s and wait for the next phase boundary in the game
// (about once per question). Set GAME_POLL_MS=1000 for a worst-case stress run.
const LOBBY_POLL_MS = readInteger("LOBBY_POLL_MS", 30_000);
const GAME_POLL_MS = readInteger("GAME_POLL_MS", 10_000);
// Each player answers at a random moment in [START, START + SPREAD) after the question opens.
// 2000 players over a 4 s spread is about 500 answers per second.
const ANSWER_START_MS = readInteger("ANSWER_START_MS", 1_000);
const ANSWER_SPREAD_MS = readInteger("ANSWER_SPREAD_MS", 4_000);
const REQUEST_TIMEOUT = __ENV.REQUEST_TIMEOUT || "15s";
const RESULTS_FILE = __ENV.RESULTS_FILE || "load/full-results.json";

const QUESTION_COUNT = game.schedule.questions.length;
const OPTION_COUNT = game.optionCount || 4;
const QUESTION_OPEN_MS =
  game.schedule.questions[0].closesAt - game.schedule.questions[0].opensAt;

if (ANSWER_START_MS + ANSWER_SPREAD_MS >= QUESTION_OPEN_MS) {
  throw new Error("ANSWER_START_MS + ANSWER_SPREAD_MS must be shorter than the question time");
}

const maxDurationSeconds = Math.max(
  120,
  Math.ceil((game.startsAt + game.schedule.endsAt - game.seededAt) / 1000) + 180,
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
  discardResponseBodies: true,
  thresholds: {
    lookup_success: ["rate>0.99"],
    join_success: ["rate>0.99"],
    state_success: ["rate>0.99"],
    answer_success: ["rate>0.99"],
    answer_missed: ["count==0"],
    http_req_failed: ["rate<0.02"],
    state_latency: ["p(95)<500", "p(99)<1000"],
    answer_latency: ["p(95)<3000", "p(99)<5000"],
  },
  summaryTrendStats: ["avg", "min", "med", "p(90)", "p(95)", "p(99)", "max"],
};

const lookupSuccess = new Rate("lookup_success");
const joinSuccess = new Rate("join_success");
const stateSuccess = new Rate("state_success");
const answerSuccess = new Rate("answer_success");
const lookupLatency = new Trend("lookup_latency");
const joinLatency = new Trend("join_latency");
const stateLatency = new Trend("state_latency");
const answerLatency = new Trend("answer_latency");
const stateRequests = new Counter("state_requests");
const answersOk = new Counter("answers_ok");
const answersMissed = new Counter("answer_missed");
// 429 means the per-IP rate limiter answered, not that the server ran out of capacity.
const rateLimited = new Counter("rate_limited");

const JSON_HEADERS = { "Content-Type": "application/json" };

function sleepMs(ms) {
  if (ms > 0) sleep(ms / 1000);
}

function track(res, success, latency) {
  latency.add(res.timings.duration);
  if (res.status === 429) rateLimited.add(1);
  const ok = res.status === 200;
  success.add(ok);
  return ok;
}

function pollState() {
  const res = http.get(`${BASE_URL}/api/play/state`, {
    timeout: REQUEST_TIMEOUT,
    tags: { endpoint: "state" },
  });
  stateRequests.add(1);
  track(res, stateSuccess, stateLatency);
}

// Polls the state until `targetMs`, then waits for the exact moment.
function pollUntil(targetMs) {
  for (;;) {
    const interval = Date.now() < game.startsAt ? LOBBY_POLL_MS : GAME_POLL_MS;
    const jittered = interval * (0.9 + Math.random() * 0.2);
    if (Date.now() + jittered >= targetMs) break;
    pollState();
    sleepMs(jittered);
  }
  sleepMs(targetMs - Date.now());
}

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

export default function () {
  sleepMs(Math.random() * JOIN_SPREAD_MS);

  const lookupRes = http.get(`${BASE_URL}/api/game/lookup?code=${game.code}`, {
    timeout: REQUEST_TIMEOUT,
    tags: { endpoint: "lookup" },
  });
  if (!track(lookupRes, lookupSuccess, lookupLatency)) return;

  const joinRes = http.post(
    `${BASE_URL}/api/join`,
    JSON.stringify({ code: game.code, nickname: `player-${__VU}` }),
    { headers: JSON_HEADERS, timeout: REQUEST_TIMEOUT, tags: { endpoint: "join" } },
  );
  if (!track(joinRes, joinSuccess, joinLatency)) {
    if (__VU <= 5) console.error(`VU ${__VU} join failed: ${joinRes.status}`);
    return;
  }

  for (let index = 0; index < QUESTION_COUNT; index += 1) {
    const item = game.schedule.questions[index];
    const closesAt = game.startsAt + item.closesAt;
    const answerAt =
      game.startsAt + item.opensAt + ANSWER_START_MS + Math.random() * ANSWER_SPREAD_MS;

    pollUntil(answerAt);

    if (Date.now() > closesAt) {
      answersMissed.add(1);
      continue;
    }

    const res = http.post(
      `${BASE_URL}/api/play/answer`,
      JSON.stringify({ index, option: Math.floor(Math.random() * OPTION_COUNT) }),
      { headers: JSON_HEADERS, timeout: REQUEST_TIMEOUT, tags: { endpoint: "answer" } },
    );
    if (track(res, answerSuccess, answerLatency)) answersOk.add(1);
    else if (__VU <= 5) console.error(`VU ${__VU} answer ${index} failed: ${res.status}`);
  }

  pollUntil(game.startsAt + game.schedule.endsAt);
}

function metricValue(metrics, name, field, fallback = 0) {
  const metric = metrics[name];
  if (!metric) return fallback;
  return metric.values[field] ?? fallback;
}

export function handleSummary(data) {
  const m = data.metrics;
  const summary = {
    vus: VUS,
    questions: QUESTION_COUNT,
    expected_answers: VUS * QUESTION_COUNT,
    answers_ok: metricValue(m, "answers_ok", "count"),
    answer_missed: metricValue(m, "answer_missed", "count"),
    rate_limited_429: metricValue(m, "rate_limited", "count"),
    lookup_success: metricValue(m, "lookup_success", "rate"),
    join_success: metricValue(m, "join_success", "rate"),
    state_success: metricValue(m, "state_success", "rate"),
    answer_success: metricValue(m, "answer_success", "rate"),
    state_rps: metricValue(m, "state_requests", "rate"),
    lookup_p95_ms: metricValue(m, "lookup_latency", "p(95)"),
    join_p95_ms: metricValue(m, "join_latency", "p(95)"),
    state_p95_ms: metricValue(m, "state_latency", "p(95)"),
    answer_p95_ms: metricValue(m, "answer_latency", "p(95)"),
    answer_p99_ms: metricValue(m, "answer_latency", "p(99)"),
    http_req_failed_rate: metricValue(m, "http_req_failed", "rate"),
  };
  return {
    stdout: `\n${JSON.stringify(summary, null, 2)}\n`,
    [RESULTS_FILE]: JSON.stringify(data, null, 2),
  };
}
