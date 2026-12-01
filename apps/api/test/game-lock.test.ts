import { describe, expect, it } from "vitest";
import { withGameLock } from "../src/admin/game-lock.js";

const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

describe("withGameLock", () => {
  it("runs calls for the same game one after another", async () => {
    const log: string[] = [];
    const job = (name: string) => async () => {
      log.push(`${name}:start`);
      await tick();
      log.push(`${name}:end`);
    };

    await Promise.all([
      withGameLock("g1", job("a")),
      withGameLock("g1", job("b")),
    ]);

    expect(log).toEqual(["a:start", "a:end", "b:start", "b:end"]);
  });

  it("does not block other games", async () => {
    const log: string[] = [];
    const job = (name: string) => async () => {
      log.push(`${name}:start`);
      await tick();
      log.push(`${name}:end`);
    };

    await Promise.all([
      withGameLock("g1", job("a")),
      withGameLock("g2", job("b")),
    ]);

    expect(log.slice(0, 2)).toEqual(["a:start", "b:start"]);
  });

  it("keeps going after a failed call", async () => {
    const failed = withGameLock("g1", async () => {
      throw new Error("boom");
    });
    const next = withGameLock("g1", async () => "ok");

    await expect(failed).rejects.toThrow("boom");
    await expect(next).resolves.toBe("ok");
  });
});
