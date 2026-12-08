import type { Viewer } from "@rp/shared";
import type { ServerPhase } from "../api/game";

export function isAuthCtaVisible(viewer: Viewer, phase: ServerPhase): boolean {
  const loggedIn = viewer.kind === "fan" || viewer.kind === "manager";
  return !loggedIn && isGameOverPhase(phase);
}

function isGameOverPhase(phase: ServerPhase): boolean {
  const kind = typeof phase === "string" ? phase : phase.type;
  return kind === "final" || kind === "ended";
}
