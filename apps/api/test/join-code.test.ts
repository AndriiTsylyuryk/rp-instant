import { describe, expect, it } from "vitest";
import { generateJoinCode, JOIN_CODE_LENGTH } from "../src/admin/join-code.js";

describe("generateJoinCode", () => {
  it("makes a 6 character code without confusing characters", () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateJoinCode();
      expect(code).toHaveLength(JOIN_CODE_LENGTH);
      expect(code).toMatch(/^[A-HJ-NP-Z2-9]+$/);
    }
  });

  it("matches the PIN format accepted by the player API", () => {
    expect(generateJoinCode()).toMatch(/^[A-Z0-9]{6,12}$/);
  });

  it("produces different codes", () => {
    const codes = new Set(Array.from({ length: 50 }, () => generateJoinCode()));
    expect(codes.size).toBeGreaterThan(40);
  });
});
