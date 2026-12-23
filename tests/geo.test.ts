import { describe, expect, it } from "vitest";
import {
  isValidCoordinates,
  isValidLatitude,
  isValidLongitude,
  isValidPostalCode,
  type PostalCodeCountry,
} from "../src";

describe("coordinates", () => {
  it("validates latitude", () => {
    for (const v of [0, 90, -90, "45.5", "-12.34"]) expect(isValidLatitude(v)).toBe(true);
    for (const v of [90.0001, -91, "abc", "", NaN, Infinity, null, undefined]) {
      expect(isValidLatitude(v)).toBe(false);
    }
  });
  it("validates longitude", () => {
    for (const v of [0, 180, -180, "77.209"]) expect(isValidLongitude(v)).toBe(true);
    for (const v of [180.5, -181, "east", null]) expect(isValidLongitude(v)).toBe(false);
  });
  it("validates pairs", () => {
    expect(isValidCoordinates(28.6139, 77.209)).toBe(true);
    expect(isValidCoordinates("28.6139", "77.209")).toBe(true);
    expect(isValidCoordinates(77.209, 128.6139)).toBe(true);
    expect(isValidCoordinates(128.6139, 77.209)).toBe(false);
    expect(isValidCoordinates(28.6139, undefined)).toBe(false);
  });
});

describe("isValidPostalCode", () => {
  it.each([
    ["110001", "IN"],
    ["110 001", "IN"],
    ["90210", "US"],
    ["90210-1234", "US"],
    ["SW1A 1AA", "GB"],
    ["EC1A1BB", "GB"],
    ["M1 1AE", "GB"],
    ["B33 8TH", "GB"],
    ["GIR 0AA", "GB"],
    ["K1A 0B1", "CA"],
    ["k1a0b1", "CA"],
    ["90210", "us"],
  ])("accepts %s for %s", (code, country) =>
    expect(isValidPostalCode(code, country as PostalCodeCountry)).toBe(true),
  );
  it.each([
    ["011001", "IN"],
    ["9021", "US"],
    ["90210-12", "US"],
    ["QQ1 1AA", "GB"],
    ["D1A 0B1", "CA"],
    ["110001", "DE"],
    ["", "US"],
  ])("rejects %s for %s", (code, country) =>
    expect(isValidPostalCode(code, country as PostalCodeCountry)).toBe(false),
  );
  it("accepts numbers and rejects nullish values", () => {
    expect(isValidPostalCode(90210, "US")).toBe(true);
    expect(isValidPostalCode(null, "US")).toBe(false);
  });
});
