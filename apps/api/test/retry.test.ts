import { describe, expect, it, vi } from "vitest";
import { retry } from "../src/retry.js";

describe("retry", () => {
  it("returns the first success without retrying", async () => {
    const fn = vi.fn().mockResolvedValue("ok");

    expect(await retry(fn, 3, 0)).toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries a failure and returns the later success", async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue("ok");

    expect(await retry(fn, 3, 0)).toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("throws the last error after all attempts", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("down"));

    await expect(retry(fn, 3, 0)).rejects.toThrow("down");
    expect(fn).toHaveBeenCalledTimes(3);
  });
});
