import type { Schedule } from "@rp/shared";
import { pb, withPb } from "./pb.js";
import { ClientResponseError } from "pocketbase";

type GameRow = {
  id: string;
  club: string;
  title: string;
  home_team: string | null;
  opponent: string | null;
  // The venue and the language are the club's (a game has neither of its own), read with the game via `expand: "club"`.
  expand?: { club?: { stadium: string | null; locale: string } };
  join_code: string;
  status: "draft" | "lobby" | "live" | "ended" | "cancelled";
  starts_at: string;
  manual_start: boolean;
  ended_at: string | null;
  schedule: Schedule | null;
  joining_locked: boolean;
  sponsor_name: string | null;
  sponsor_logo: string | null;
};

export type Game = {
  id: string;
  clubId: string;
  title: string;
  homeTeam: string;
  opponent: string;
  stadium: string;
  code: string;
  status: GameRow["status"];
  /** The club's Settings language: the language of its questions and of the big screen. */
  locale: "et" | "en";
  startsAt: number | null;
  /** When the game was ended (by the schedule, or early by the manager); null while it runs. */
  endedAt: number | null;
  schedule: Schedule | null;
  joiningLocked: boolean;
  sponsor: {
    name: string | null;
    logoUrl: string | null;
  } | null;
};

function toGame(row: GameRow): Game {
  return {
    id: row.id,
    clubId: row.club,
    title: row.title,
    homeTeam: row.home_team ?? "",
    opponent: row.opponent ?? "",
    stadium: row.expand?.club?.stadium ?? "",
    code: row.join_code,
    status: row.status,
    locale: row.expand?.club?.locale === "en" ? "en" : "et",
    // A game the manager starts by hand has no start time until start-now: its starts_at is only
    // the planned day (for the games list), and must never be read as a time to start at.
    startsAt:
      row.manual_start || !row.starts_at
        ? null
        : new Date(row.starts_at).getTime(),
    endedAt: row.ended_at ? new Date(row.ended_at).getTime() : null,
    schedule: row.schedule,
    joiningLocked: row.joining_locked,
    sponsor:
      row.sponsor_name || row.sponsor_logo
        ? {
            name: row.sponsor_name,
            logoUrl: row.sponsor_logo
              ? `/api/files/games/${row.id}/${row.sponsor_logo}`
              : null,
          }
        : null,
  };
}

export async function getGameByCode(code: string): Promise<Game | null> {
  try {
    return await withPb(async () => {
      const row = await pb
        .collection("games")
        .getFirstListItem<GameRow>(
          pb.filter("join_code = {:code}", { code: code.toUpperCase() }),
          { sort: "-created", expand: "club" },
        );
      return toGame(row);
    });
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function getGameByScreenToken(
  token: string,
): Promise<Game | null> {
  try {
    return await withPb(async () => {
      const row = await pb
        .collection("games")
        .getFirstListItem<GameRow>(
          pb.filter("screen_token = {:t} && status != 'draft'", { t: token }),
          { expand: "club" },
        );
      return toGame(row);
    });
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export async function getGameById(id: string): Promise<Game | null> {
  try {
    return await withPb(async () => {
      const row = await pb
        .collection("games")
        .getFirstListItem<GameRow>(pb.filter("id = {:id}", { id: id }), {
          sort: "-created",
          expand: "club",
        });
      return toGame(row);
    });
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) {
      return null;
    }
    throw err;
  }
}

export function openLobby(
  id: string,
  startsAt: number,
  schedule: Schedule,
): Promise<void> {
  return withPb(async () => {
    await pb.collection("games").update(id, {
      status: "lobby",
      starts_at: new Date(startsAt).toISOString(),
      manual_start: false,
      schedule,
    });
  });
}

/** Sets the real start; a game started by hand stops being one. */
export function moveStartsAt(id: string, startsAt: string): Promise<void> {
  return withPb(async () => {
    await pb.collection("games").update(id, {
      starts_at: new Date(startsAt).toISOString(),
      manual_start: false,
    });
  });
}

export function saveFinalTop(id: string, top: unknown): Promise<void> {
  return withPb(async () => {
    await pb.collection("games").update(id, {
      final_top: top,
      ended_at: new Date().toISOString(),
      status: "ended",
    });
  });
}

export function setGameStatus(
  id: string,
  status: Game["status"],
): Promise<void> {
  return withPb(async () => {
    await pb.collection("games").update(id, { status });
  });
}

/** Games published and not over: the engine runs them from the start of the API. */
export async function listRunningGameIds(): Promise<string[]> {
  const rows = await withPb(() =>
    pb.collection("games").getFullList<{ id: string }>({
      filter: "status = 'lobby' || status = 'live'",
      fields: "id",
    }),
  );
  return rows.map((row) => row.id);
}
