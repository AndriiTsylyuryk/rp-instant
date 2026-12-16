import { buildSchedule, COUNTDOWN_MS, hasCountdownStarted } from "@rp/shared";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type { } from "@fastify/cookie";
import { generateQuestions } from "../admin/gemini.js";
import { withGameLock } from "../admin/game-lock.js";
import { generateJoinCode } from "../admin/join-code.js";
import {
  AiBody,
  AttendanceBody,
  BankItemBody,
  BankItemPatch,
  BankQuery,
  ClubPatch,
  AnalyticsQuery,
  FansQuery,
  GameFieldsBody,
  GameFieldsPatch,
  IdParam,
  MIN_GAME_QUESTIONS,
  QuestionsBody,
} from "../admin/validation.js";
import { csrfGuard, requireRole } from "../auth/guards.js";
import { rateLimit } from "../auth/rate-limit.js";
import { AppError } from "../errors.js";
import { invalidateGameById } from "../game-cache.js";
import { invalidateQuestions } from "../questions-cache.js";
import { computeState } from "../state.js";
import { endGame, reconcileStatus } from "../transitions.js";
import {
  createDraftGame,
  deleteGame,
  getClubGame,
  getGameQuestionsAdmin,
  listClubGames,
  markBankUsed,
  replaceGameQuestions,
  setAttendance,
  tryPublishGame,
  updateGameFields,
  updateGameSchedule,
  type AdminGame,
} from "../repo/admin-games.js";
import { getClub, updateClub } from "../repo/clubs.js";
import { getAnalytics, getGameQuestions } from "../repo/analytics.js";
import { getFanDetail, listClubFans } from "../repo/fan-stats.js";
import { getGameStats } from "../repo/game-stats.js";
import { getGameById, moveStartsAt } from "../repo/games.js";
import { requestManagerPasswordReset } from "../repo/managers.js";
import {
  archiveBankItem,
  createBankItem,
  listBank,
  ownBankIds,
  updateBankItem,
} from "../repo/question-bank.js";

const MIN_LEAD_MS = 5_000;
const MAX_PIN_ATTEMPTS = 8;
/**
 * "Start now" moves the start this far ahead, not to now: lobby clients poll
 * every ~30 s (LOBBY_FAR_MS + jitter) and must all learn about it before it begins.
 */
const START_NOW_DELAY_MS = 35_000;

const byUser = (req: { auth: { userId: string } | null }) =>
  req.auth?.userId ?? "";

const adminLimit = rateLimit({
  name: "admin-user",
  max: 120,
  windowMs: 60_000,
  key: byUser,
});

const aiLimit = rateLimit({
  name: "ai-user",
  max: 10,
  windowMs: 60 * 60_000,
  key: byUser,
});

const resetLinkLimit = rateLimit({
  name: "reset-link-user",
  max: 3,
  windowMs: 15 * 60_000,
  key: byUser,
});


/** A game can be edited or deleted until its countdown begins. */
function assertEditable(game: AdminGame): void {
  const open =
    game.status === "draft" ||
    (game.status === "lobby" && !hasCountdownStarted(game.startsAt, Date.now()));
  if (!open) {
    throw new AppError(409, "game_locked");
  }
}

function clubIdOf(req: FastifyRequest): string {
  const clubId = req.auth?.profile.clubId;
  if (!clubId) {
    throw new AppError(403, "no_club");
  }
  return clubId;
}

async function loadGame(req: FastifyRequest): Promise<AdminGame> {
  const { id } = IdParam.parse(req.params);
  const game = await getClubGame(id, clubIdOf(req));
  if (!game) {
    throw new AppError(404, "not_found");
  }
  return game;
}

function questionsToSchedule(count: number) {
  return buildSchedule(Array.from({ length: count }, () => ({ kind: "quiz" as const })));
}


export async function adminRoutes(app: FastifyInstance) {
  app.addHook("onRequest", async (_req, reply) => {
    reply.header("Cache-Control", "no-store");
  });

  const read = { preHandler: [requireRole("manager")] };
  const write = {
    preHandler: [csrfGuard, requireRole("manager"), adminLimit],
  };


  app.get("/admin/club", read, async (req) => {
    const club = await getClub(clubIdOf(req));
    if (!club) throw new AppError(404, "not_found");
    return { club };
  });

  app.patch("/admin/club", write, async (req) => {
    const body = ClubPatch.parse(req.body);
    return { club: await updateClub(clubIdOf(req), body) };
  });

  // A signed-in manager changes the password the way one who forgot it does: by the link of an
  // email (POST /auth/forgot-password), sent here to the address of the session.
  app.post(
    "/admin/password/reset-link",
    {
      preHandler: [csrfGuard, requireRole("manager"), adminLimit, resetLinkLimit],
    },
    async (req) => {
      const email = req.auth!.profile.email;
      if (!email) {
        throw new AppError(409, "no_email");
      }
      try {
        await requestManagerPasswordReset(email);
      } catch (err) {
        req.log.error(err, "password reset email failed");
        throw new AppError(502, "email_failed");
      }
      return { ok: true };
    },
  );

  app.post(
    "/admin/ai/questions",
    { preHandler: [csrfGuard, requireRole("manager"), adminLimit, aiLimit] },
    async (req) => {
      const body = AiBody.parse(req.body);
      const club = await getClub(clubIdOf(req));
      if (!club) throw new AppError(404, "not_found");
      if (!club.sport) throw new AppError(409, "sport_required");
      const questions = await generateQuestions({
        sport: club.sport,
        locale: club.locale,
        count: body.count,
        avoid: body.avoid,
      });
      return { questions };
    },
  );

  app.get("/admin/games", read, async (req) => listClubGames(clubIdOf(req)));

  app.post("/admin/games", write, async (req) => {
    const body = GameFieldsBody.parse(req.body);
    const clubId = clubIdOf(req);
    const club = await getClub(clubId);
    if (!club) throw new AppError(404, "not_found");

    const game = await createDraftGame({
      clubId,
      locale: club.locale,
      title: body.title,
      homeTeam: body.homeTeam,
      opponent: body.opponent,
      startsAt: body.startsAt,
      manual: body.manual,
    });
    return { game };
  });

  app.get("/admin/games/:id", read, async (req) => {
    const game = await loadGame(req);
    // The status flips to "ended" only when a player or the big screen asks for the state, so a game
    // nobody watched at its end would stay live here for good, and its page would poll for good.
    // Ask the same way: the page sees the result on its next poll.
    if (game.status === "lobby" || game.status === "live") {
      const engineGame = await getGameById(game.id);
      if (engineGame) reconcileStatus(engineGame, computeState(engineGame, Date.now()).phase);
    }
    return {
      game,
      questions: await getGameQuestionsAdmin(game.id),
      stats: game.status === "ended" ? await getGameStats(game) : null,
    };
  });

  // Edit, delete and start-now share one per-game lock and re-read the game inside it,
  // so an edit cannot slip in after the countdown was started (one API process, see DEPLOY.md).
  app.patch("/admin/games/:id", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    const patch = GameFieldsPatch.parse(req.body);
    return withGameLock(id, async () => {
      const game = await loadGame(req);
      assertEditable(game);

      // A manual game's date is only a plan (noon of its day), so it may well be in the past.
      const manual = patch.manual ?? game.startsAt === null;
      if (
        game.status === "lobby" &&
        !manual &&
        typeof patch.startsAt === "number" &&
        patch.startsAt <= Date.now()
      ) {
        throw new AppError(400, "start_in_past");
      }

      const updated = await updateGameFields(game.id, patch);
      if (game.status === "lobby") {
        invalidateGameById(game.id, game.code);
      }
      return { game: updated };
    });
  });

  app.delete("/admin/games/:id", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    return withGameLock(id, async () => {
      const game = await loadGame(req);
      assertEditable(game);

      await deleteGame(game.id);
      invalidateGameById(game.id, game.code || undefined);
      invalidateQuestions(game.id);
      return { ok: true };
    });
  });


  app.put("/admin/games/:id/questions", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    return withGameLock(id, async () => {
      const game = await loadGame(req);
      assertEditable(game);

      const { questions } = QuestionsBody.parse(req.body);
      // A published game must keep its questions (a draft may be saved half-way).
      if (game.status === "lobby" && questions.length < MIN_GAME_QUESTIONS) {
        throw new AppError(400, "no_questions");
      }

      const bankIds = questions.flatMap((q) => (q.bankId ? [q.bankId] : []));
      const own = await ownBankIds(clubIdOf(req), bankIds);
      if (bankIds.some((bankId) => !own.has(bankId))) {
        throw new AppError(400, "bad_bank_id");
      }

      await replaceGameQuestions(game.id, questions);
      if (game.status === "lobby") {
        // The schedule depends on the number of questions; players' caches must drop the old ones.
        await updateGameSchedule(game.id, questionsToSchedule(questions.length));
        invalidateQuestions(game.id);
        invalidateGameById(game.id, game.code);
      }

      return { questions: await getGameQuestionsAdmin(game.id) };
    });
  });

  app.post("/admin/games/:id/publish", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    return withGameLock(id, () => publishGame(req));
  });

  async function publishGame(req: FastifyRequest) {
    const game = await loadGame(req);
    if (game.status !== "draft") {
      throw new AppError(409, "already_published");
    }

    const questions = await getGameQuestionsAdmin(game.id);
    if (questions.length < MIN_GAME_QUESTIONS) {
      throw new AppError(400, "no_questions");
    }

    const now = Date.now();
    if (game.startsAt !== null && game.startsAt < now + MIN_LEAD_MS) {
      throw new AppError(400, "start_in_past");
    }

    const schedule = questionsToSchedule(questions.length);
    const lobbyMinutes = COUNTDOWN_MS / 60_000;

    let code = "";
    for (let attempt = 0; attempt < MAX_PIN_ATTEMPTS && !code; attempt += 1) {
      const candidate = generateJoinCode();
      const result = await tryPublishGame(game.id, {
        code: candidate,
        schedule,
        lobbyMinutes,
      });
      if (result === "ok") {
        code = candidate;
      }
    }
    if (!code) {
      throw new AppError(503, "code_unavailable");
    }

    await markBankUsed(
      questions.flatMap((q) => (q.bankId ? [q.bankId] : [])),
    );
    invalidateGameById(game.id, code);

    return { code, screenToken: game.screenToken };
  }

  app.post("/admin/games/:id/start-now", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    return withGameLock(id, async () => {
      const game = await loadGame(req);
      if (game.status !== "lobby") {
        throw new AppError(409, "not_in_lobby");
      }

      const now = Date.now();
      if (game.startsAt !== null && game.startsAt <= now) {
        throw new AppError(409, "already_started");
      }
      // Before the countdown (or with no start time) this starts the countdown now;
      // during it, this skips the rest and never pushes an earlier start later.
      const startsAt =
        game.startsAt !== null && hasCountdownStarted(game.startsAt, now)
          ? Math.min(game.startsAt, now + START_NOW_DELAY_MS)
          : now + COUNTDOWN_MS;
      await moveStartsAt(game.id, new Date(startsAt).toISOString());
      invalidateGameById(game.id, game.code);
      return { startsAt };
    });
  });

  app.post("/admin/games/:id/end", write, async (req) => {
    const game = await loadGame(req);
    if (game.status !== "lobby" && game.status !== "live") {
      throw new AppError(409, "not_running");
    }

    const engineGame = await getGameById(game.id);
    if (!engineGame) {
      throw new AppError(404, "not_found");
    }
    await endGame(engineGame);
    return { ok: true };
  });

  // Engagement = players / attendance. Changing it touches nothing the game runs on, so no lock.
  app.put("/admin/games/:id/attendance", write, async (req) => {
    const { attendance } = AttendanceBody.parse(req.body);
    const game = await loadGame(req);
    await setAttendance(game.id, attendance);
    return { ok: true };
  });


  app.get("/admin/fans", read, async (req) => {
    return listClubFans(clubIdOf(req), FansQuery.parse(req.query));
  });

  app.get("/admin/fans/:id", read, async (req) => {
    const { id } = IdParam.parse(req.params);
    const detail = await getFanDetail(id, clubIdOf(req));
    if (!detail) throw new AppError(404, "not_found");
    return detail;
  });

  app.get("/admin/analytics", read, async (req) => {
    return getAnalytics(clubIdOf(req), AnalyticsQuery.parse(req.query));
  });

  app.get("/admin/analytics/games/:id/questions", read, async (req) => {
    const { id } = IdParam.parse(req.params);
    const result = await getGameQuestions(id, clubIdOf(req));
    if (!result) throw new AppError(404, "not_found");
    return result;
  });

  app.get("/admin/bank", read, async (req) => {
    const query = BankQuery.parse(req.query);
    return listBank(clubIdOf(req), query);
  });

  app.post("/admin/bank", write, async (req) => {
    const body = BankItemBody.parse(req.body);
    return { item: await createBankItem(clubIdOf(req), body) };
  });

  app.patch("/admin/bank/:id", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    const patch = BankItemPatch.parse(req.body);
    const item = await updateBankItem(id, clubIdOf(req), patch);
    if (!item) throw new AppError(404, "not_found");
    return { item };
  });

  app.delete("/admin/bank/:id", write, async (req) => {
    const { id } = IdParam.parse(req.params);
    if (!(await archiveBankItem(id, clubIdOf(req)))) {
      throw new AppError(404, "not_found");
    }
    return { ok: true };
  });
}
