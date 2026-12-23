import { describe, expect, it } from "vitest";
import {
  isValidBase64,
  isValidHexColor,
  isValidIP,
  isValidIPv4,
  isValidIPv6,
  isValidJSON,
  isValidJWT,
  isValidMACAddress,
  isValidSemver,
  isValidSlug,
  isValidUUID,
} from "../src";

const b64url = (value: unknown) =>
  Buffer.from(JSON.stringify(value))
    .toString("base64")
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

describe("isValidUUID", () => {
  it("accepts every version and the nil/max UUIDs", () => {
    expect(isValidUUID("6ba7b810-9dad-11d1-80b4-00c04fd430c8")).toBe(true); // v1
    expect(isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f")).toBe(true); // v4
    expect(isValidUUID("01890a5d-ac96-774b-bcce-b302099a8057")).toBe(true); // v7
    expect(isValidUUID("00000000-0000-0000-0000-000000000000")).toBe(true);
    expect(isValidUUID("FFFFFFFF-FFFF-FFFF-FFFF-FFFFFFFFFFFF")).toBe(true);
    expect(isValidUUID("9F1C2B4E-3A5D-4C7E-8F90-1A2B3C4D5E6F")).toBe(true);
  });
  it("checks a specific version", () => {
    expect(isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f", 4)).toBe(true);
    expect(isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f", 7)).toBe(false);
    expect(isValidUUID("00000000-0000-0000-0000-000000000000", 4)).toBe(false);
  });
  it("rejects malformed values", () => {
    expect(isValidUUID("9f1c2b4e-3a5d-0c7e-8f90-1a2b3c4d5e6f")).toBe(false); // version 0
    expect(isValidUUID("9f1c2b4e-3a5d-4c7e-cf90-1a2b3c4d5e6f")).toBe(false); // bad variant
    expect(isValidUUID("9f1c2b4e3a5d4c7e8f901a2b3c4d5e6f")).toBe(false);
    expect(isValidUUID(null)).toBe(false);
  });
});

describe("IP addresses", () => {
  it.each(["0.0.0.0", "192.168.1.1", "255.255.255.255"])("IPv4 accepts %s", (ip) =>
    expect(isValidIPv4(ip)).toBe(true),
  );
  it.each(["256.1.1.1", "01.2.3.4", "1.2.3", "1.2.3.4.5", "1.2.3.-4", "", null])(
    "IPv4 rejects %s",
    (ip) => expect(isValidIPv4(ip)).toBe(false),
  );
  it.each([
    "::",
    "::1",
    "2001:db8::1",
    "2001:0db8:0000:0000:0000:ff00:0042:8329",
    "::ffff:192.0.2.1",
    "fe80::",
    "1:2:3:4:5:6:7::",
  ])("IPv6 accepts %s", (ip) => expect(isValidIPv6(ip)).toBe(true));
  it.each([
    "1::2::3",
    "1:2:3:4:5:6:7:8:9",
    "1.2.3.4::",
    "2001:db8::g",
    "12345::",
    "fe80::1%eth0",
    ":1:2:3:4:5:6:7",
    "",
    null,
  ])("IPv6 rejects %s", (ip) => expect(isValidIPv6(ip)).toBe(false));
  it("isValidIP supports an optional version", () => {
    expect(isValidIP("10.0.0.1")).toBe(true);
    expect(isValidIP("::1")).toBe(true);
    expect(isValidIP("10.0.0.1", 6)).toBe(false);
    expect(isValidIP("::1", 4)).toBe(false);
    expect(isValidIP("::1", 6)).toBe(true);
    expect(isValidIP("nope")).toBe(false);
  });
});

describe("isValidMACAddress", () => {
  it("validates MAC addresses", () => {
    expect(isValidMACAddress("01:23:45:67:89:ab")).toBe(true);
    expect(isValidMACAddress("01-23-45-67-89-AB")).toBe(true);
    expect(isValidMACAddress("0123.4567.89ab")).toBe(true);
    expect(isValidMACAddress("01:23-45:67:89:ab")).toBe(false);
    expect(isValidMACAddress("01:23:45:67:89")).toBe(false);
    expect(isValidMACAddress("01:23:45:67:89:zz")).toBe(false);
    expect(isValidMACAddress(null)).toBe(false);
  });
});

describe("isValidJWT", () => {
  const header = b64url({ alg: "HS256", typ: "JWT" });
  const payload = b64url({ sub: "1234567890", name: "Jöhn" });
  it("accepts well-formed tokens", () => {
    expect(isValidJWT(`${header}.${payload}.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`)).toBe(
      true,
    );
    expect(isValidJWT(`${b64url({ alg: "none" })}.${payload}.`)).toBe(true);
  });
  it("rejects malformed tokens", () => {
    expect(isValidJWT(`${header}.${payload}`)).toBe(false);
    expect(isValidJWT(`${header}.${payload}.`)).toBe(false); // empty signature with alg != none
    expect(isValidJWT(`${b64url({ typ: "JWT" })}.${payload}.abc`)).toBe(false); // no alg
    expect(isValidJWT(`${header}.${b64url([1, 2])}.abc`)).toBe(false); // payload not an object
    expect(isValidJWT(`${header}.bm90IGpzb24.abc`)).toBe(false); // payload not JSON
    expect(isValidJWT(`${header}.${payload}.ab+c`)).toBe(false);
    expect(isValidJWT("a.b.c")).toBe(false);
    expect(isValidJWT(null)).toBe(false);
  });
});

describe("isValidBase64", () => {
  it("treats null options as defaults", () => {
    expect(isValidBase64("aGVsbG8=", null)).toBe(true);
    expect(isValidBase64("abc", null)).toBe(false);
  });

  it("validates standard base64", () => {
    expect(isValidBase64("aGVsbG8=")).toBe(true);
    expect(isValidBase64("aGVsbG8gd29ybGQ=")).toBe(true);
    expect(isValidBase64("YQ==")).toBe(true);
    expect(isValidBase64("aGVsbG8")).toBe(false);
    expect(isValidBase64("aGV$bG8=")).toBe(false);
    expect(isValidBase64("")).toBe(false);
    expect(isValidBase64(null)).toBe(false);
  });
  it("validates URL-safe base64", () => {
    expect(isValidBase64("aGVsbG8_-w", { urlSafe: true })).toBe(true);
    expect(isValidBase64("aGVsbG8", { urlSafe: true })).toBe(true);
    expect(isValidBase64("aGVsbG8+", { urlSafe: true })).toBe(false);
    expect(isValidBase64("a", { urlSafe: true })).toBe(false);
  });
});

describe("isValidHexColor / isValidSlug / isValidJSON / isValidSemver", () => {
  it("validates hex colours", () => {
    for (const c of ["#fff", "#FFFA", "#1a2b3c", "#1a2b3c80"])
      expect(isValidHexColor(c)).toBe(true);
    for (const c of ["fff", "#ff", "#fffff", "#ggg", "#1a2b3c8", null])
      expect(isValidHexColor(c)).toBe(false);
  });
  it("validates slugs", () => {
    expect(isValidSlug("hello-world-2")).toBe(true);
    expect(isValidSlug("Hello-World")).toBe(false);
    expect(isValidSlug("hello--world")).toBe(false);
    expect(isValidSlug("-hello")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
  it("validates JSON", () => {
    expect(isValidJSON('{"a":1}')).toBe(true);
    expect(isValidJSON("[1,2]")).toBe(true);
    expect(isValidJSON("42")).toBe(true);
    expect(isValidJSON("{a:1}")).toBe(false);
    expect(isValidJSON("")).toBe(false);
    expect(isValidJSON({ a: 1 })).toBe(false);
  });
  it("validates semver", () => {
    for (const v of ["1.0.0", "0.0.1", "1.2.3-beta.1", "1.2.3-alpha+build.5", "10.20.30"]) {
      expect(isValidSemver(v)).toBe(true);
    }
    for (const v of ["v1.0.0", "1.0", "01.0.0", "1.0.0-", "1.0.0-01", "1.0.0+", null]) {
      expect(isValidSemver(v)).toBe(false);
    }
  });
});
