import { SPORTS, type Locale, type Sport } from "@rp/shared";
import { ClientResponseError } from "pocketbase";
import { pb, withPb } from "./pb.js";

type ClubRow = {
  id: string;
  name: string;
  stadium: string | null;
  locale: "et" | "en" | "";
  sport: string | null;
};

export type Club = {
  id: string;
  name: string;
  stadium: string;
  locale: "et" | "en";
  sport: Sport | "";
};

function toClub(row: ClubRow): Club {
  return {
    id: row.id,
    name: row.name,
    stadium: row.stadium ?? "",
    locale: row.locale === "en" ? "en" : "et",
    sport: SPORTS.find((sport) => sport === row.sport) ?? "",
  };
}

export async function getClub(id: string): Promise<Club | null> {
  try {
    const row = await withPb(() => pb.collection("clubs").getOne<ClubRow>(id));
    return toClub(row);
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 404) return null;
    throw err;
  }
}

export async function updateClub(
  id: string,
  patch: { name?: string; stadium?: string; sport?: Sport; locale?: Locale },
): Promise<Club> {
  const row = await withPb(() =>
    pb.collection("clubs").update<ClubRow>(id, patch),
  );
  return toClub(row);
}
