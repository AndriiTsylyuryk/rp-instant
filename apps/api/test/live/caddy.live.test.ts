import { describe, expect, it } from "vitest";

const LIVE = process.env.PB_LIVE === "1";
const describeLive = LIVE ? describe : describe.skip;

// Runs the production Caddyfile (docker-compose.test.yml) in front of a server that echoes headers.
describeLive("Caddy in front of the API", () => {
  const url = process.env.CADDY_URL ?? "http://127.0.0.1:8092";

  it("passes the game socket's path to the API with its origin and cookie untouched", async () => {
    // The API lets a socket in only from our own origin, and knows the player by its cookie.
    const res = await fetch(`${url}/api/socket.io/?EIO=4&transport=polling`, {
      headers: { Origin: "https://quiz.example.com", Cookie: "rp_play=token_1" },
    });

    expect(res.status).toBe(200);
    const headers = (await res.json()) as Record<string, string>;
    expect(headers.origin).toBe("https://quiz.example.com");
    expect(headers.cookie).toBe("rp_play=token_1");
  });
});
