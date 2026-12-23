import { describe, expect, it } from "vitest";
import { getPasswordStrength, isStrongPassword } from "../src";

describe("isStrongPassword", () => {
  it("treats null options as defaults", () => {
    expect(isStrongPassword("Passw0rd!", null)).toBe(true);
    expect(isStrongPassword("weak", null)).toBe(false);
  });

  it("keeps the v1 default rules", () => {
    expect(isStrongPassword("Passw0rd!")).toBe(true);
    expect(isStrongPassword("Pass_w0rd")).toBe(true);
    expect(isStrongPassword("Pa0!")).toBe(false);
    expect(isStrongPassword("password1!")).toBe(false);
    expect(isStrongPassword("PASSWORD1!")).toBe(false);
    expect(isStrongPassword("Password!")).toBe(false);
    expect(isStrongPassword("Password1")).toBe(false);
    expect(isStrongPassword(12345678)).toBe(false);
  });
  it("supports options", () => {
    expect(isStrongPassword("Passw0rd!", { minLength: 12 })).toBe(false);
    expect(isStrongPassword("password1", { requireUppercase: false, requireSymbol: false })).toBe(
      true,
    );
    expect(
      isStrongPassword(12345678, {
        requireUppercase: false,
        requireLowercase: false,
        requireSymbol: false,
      }),
    ).toBe(true);
  });
  it("rejects nullish values", () => {
    expect(isStrongPassword(null as unknown as string)).toBe(false);
    expect(isStrongPassword(undefined as unknown as string)).toBe(false);
  });
});

describe("getPasswordStrength", () => {
  it("scores empty and non-string input as very weak", () => {
    for (const value of ["", null, undefined, {}]) {
      const result = getPasswordStrength(value);
      expect(result.score).toBe(0);
      expect(result.label).toBe("very-weak");
    }
  });
  it.each([
    ["abc", 0, "very-weak"],
    ["password", 0, "very-weak"],
    ["Abc1!", 1, "weak"],
    ["Password1!", 1, "weak"],
    ["Summer2024", 2, "fair"],
    ["Tr0ub4dor&3", 3, "strong"],
    ["X9#kq!Lm2$vB7@pz", 4, "very-strong"],
  ])("scores %s as %i (%s)", (password, score, label) => {
    const result = getPasswordStrength(password);
    expect(result.score).toBe(score);
    expect(result.label).toBe(label);
  });
  it("returns checks and suggestions", () => {
    expect(getPasswordStrength("abc")).toMatchObject({
      checks: { length: false, lowercase: true, uppercase: false, number: false, symbol: false },
    });
    expect(getPasswordStrength("abc").suggestions).toContain("Add an uppercase letter.");
    expect(getPasswordStrength("aaaBBB111!!!").suggestions).toContain(
      "Avoid repeating the same character.",
    );
    expect(getPasswordStrength("X9#kq!Lm2$vB7@pz").suggestions).toEqual([]);
  });
});
