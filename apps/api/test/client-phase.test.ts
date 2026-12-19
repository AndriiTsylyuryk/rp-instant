import { describe, expect, it } from "vitest";
import { ServerClock } from "@rp/shared";

describe("ServerClock", () => {
  it("derives the offset from the middle of the round trip", () => {
    const clock = new ServerClock(() => 2000);
    // request 1000..1200, server answered 5100 => server time ~ 1100 + 4000
    clock.addSample(5100, 1000, 1200);
    expect(clock.offset()).toBe(4000);
    expect(clock.now()).toBe(6000);
  });

  it("prefers the sample with the lowest round trip", () => {
    const clock = new ServerClock(() => 0);
    clock.addSample(5000, 1000, 1400); // rtt 400, offset 3800
    clock.addSample(5020, 1000, 1040); // rtt 40, offset 4000
    expect(clock.offset()).toBe(4000);
  });

  it("forgets samples older than the window", () => {
    const clock = new ServerClock(() => 0);
    clock.addSample(5020, 1000, 1040); // offset 4000
    clock.addSample(200_200, 200_000, 200_200); // offset 100, far outside the first window
    expect(clock.offset()).toBe(100);
  });
});
