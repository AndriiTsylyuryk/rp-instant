import { describe, expect, it } from "vitest";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

// Runs the production Caddyfile (docker-compose.test.yml) in front of a server that echoes headers.
describeLive("Caddy in front of the API", () => {
  const url = process.env.CADDY_URL ?? "http://127.0.0.1:8092";

  async function forwardedHeaders(headers: Record<string, string> = {}) {
    const res = await fetch(`${url}/api/play/answer`, { method: "POST", headers });
    expect(res.status).toBe(200);
    return (await res.json()) as Record<string, string>;
  }

  it("stamps /api requests with the arrival time in ms", async () => {
    const before = Date.now();
    const headers = await forwardedHeaders();
    const after = Date.now();

    const stamped = Number(headers["x-received-at"]);
    expect(Number.isInteger(stamped)).toBe(true);
    // Container and host share the clock; allow a little slack for rounding.
    expect(stamped).toBeGreaterThanOrEqual(before - 1000);
    expect(stamped).toBeLessThanOrEqual(after + 1000);
  });

  it("replaces an arrival time sent by the client", async () => {
    const headers = await forwardedHeaders({ "X-Received-At": "1" });

    // An appended value would arrive as "1, <ms>" and read as NaN.
    expect(Number(headers["x-received-at"])).toBeGreaterThan(1_000_000_000_000);
  });
});
