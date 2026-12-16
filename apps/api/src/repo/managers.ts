import PocketBase, { ClientResponseError } from "pocketbase";
import { PB_URL, pb, withPb } from "./pb.js";

/**
 * PocketBase emails the manager a link to /admin/reset-password (the template is written by
 * migration 1796300000). It sends nothing for an unknown address, and not twice in two minutes.
 */
export async function requestManagerPasswordReset(email: string): Promise<void> {
  await withPb(() => pb.collection("managers").requestPasswordReset(email));
}

/** false: the link is not valid (expired, used already, or made up). */
export async function confirmManagerPasswordReset(
  token: string,
  password: string,
): Promise<boolean> {
  try {
    await new PocketBase(PB_URL)
      .collection("managers")
      .confirmPasswordReset(token, password, password);
    return true;
  } catch (err) {
    if (err instanceof ClientResponseError && err.status === 400) return false;
    throw err;
  }
}
