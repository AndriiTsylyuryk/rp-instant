import { describe, expect, it } from "vitest";
import { generateJoinCode, JOIN_CODE_LENGTH } from "../src/admin/join-code.js";

describe("generateJoinCode", () => {
  it("makes a 6 digit code that does not start with 0", () => {
    for (let i = 0; i < 2000; i += 1) {
      const code = generateJoinCode();
      expect(code).toHaveLength(JOIN_CODE_LENGTH);
      expect(code).toMatch(/^[1-9][0-9]+$/);
    }
  });

  it("produces different codes", () => {
    const codes = new Set(Array.from({ length: 50 }, () => generateJoinCode()));
    expect(codes.size).toBeGreaterThan(40);
  });
});
