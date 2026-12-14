import type { Viewer } from "@rp/shared";

export function homePath(viewer: Viewer | null): string {
  if (viewer?.kind === "manager") return "/admin";
  if (viewer?.kind === "fan") return "/me";
  return "/";
}
