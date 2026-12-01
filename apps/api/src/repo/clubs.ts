import { ClientResponseError } from "pocketbase";
import { pb, withPb } from "./pb.js";

type ClubRow = {
  id: string;
  name: string;
  stadium: string | null;
  locale: "et" | "en" | "";
};

export type Club = {
  id: string;
  name: string;
  stadium: string;
  locale: "et" | "en";
};

function toClub(row: ClubRow): Club {
  return {
    id: row.id,
    name: row.name,
    stadium: row.stadium ?? "",
    locale: row.locale === "en" ? "en" : "et",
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

export async function updateClubStadium(
  id: string,
  stadium: string,
): Promise<Club> {
  const row = await withPb(() =>
    pb.collection("clubs").update<ClubRow>(id, { stadium }),
  );
  return toClub(row);
}
