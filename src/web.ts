import type { Base64Options, IPVersion, UUIDVersion } from "./types";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-([1-8])[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const NIL_UUID = "00000000-0000-0000-0000-000000000000";
const MAX_UUID = "ffffffff-ffff-ffff-ffff-ffffffffffff";

/**
 * Validates an RFC 9562 UUID (versions 1-8, plus the nil and max UUIDs). Pass `version` to require a
 * specific version. Case-insensitive.
 */
export function isValidUUID(uuid: unknown, version?: UUIDVersion): boolean {
  if (typeof uuid !== "string") return false;
  const lower = uuid.toLowerCase();
  if (version === undefined && (lower === NIL_UUID || lower === MAX_UUID)) return true;
  const match = UUID_REGEX.exec(uuid);
  if (!match) return false;
  return version === undefined || Number(match[1]) === version;
}

const IPV4_OCTET = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)";
const IPV4_REGEX = new RegExp(`^${IPV4_OCTET}(?:\\.${IPV4_OCTET}){3}$`);

/** Validates a dotted-decimal IPv4 address. Leading zeros (`01.2.3.4`) are rejected. */
export function isValidIPv4(ip: unknown): boolean {
  return typeof ip === "string" && IPV4_REGEX.test(ip);
}

/**
 * Validates an IPv6 address, including compressed (`::1`) and IPv4-mapped (`::ffff:192.0.2.1`)
 * forms. Zone IDs (`%eth0`) are not accepted.
 */
export function isValidIPv6(ip: unknown): boolean {
  if (typeof ip !== "string" || ip.length < 2 || ip.length > 45) return false;
  const halves = ip.split("::");
  if (halves.length > 2) return false;

  const parseGroups = (part: string): string[] => (part === "" ? [] : part.split(":"));
  const groups = [
    ...parseGroups(halves[0]!),
    ...(halves.length === 2 ? parseGroups(halves[1]!) : []),
  ];
  let count = 0;
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i]!;
    // An embedded IPv4 address is only allowed as the final part of the address.
    const isLast = i === groups.length - 1 && ip.endsWith(group);
    if (isLast && group.includes(".")) {
      if (!IPV4_REGEX.test(group)) return false;
      count += 2;
    } else if (/^[0-9a-f]{1,4}$/i.test(group)) {
      count += 1;
    } else {
      return false;
    }
  }
  return halves.length === 2 ? count <= 7 : count === 8;
}

/** Validates an IPv4 or IPv6 address. Pass `4` or `6` to restrict the version. */
export function isValidIP(ip: unknown, version?: IPVersion): boolean {
  if (version === 4) return isValidIPv4(ip);
  if (version === 6) return isValidIPv6(ip);
  return isValidIPv4(ip) || isValidIPv6(ip);
}

/**
 * Validates a 48-bit MAC address: `01:23:45:67:89:ab`, `01-23-45-67-89-AB` (consistent separator)
 * or Cisco dotted `0123.4567.89ab`.
 */
export function isValidMACAddress(mac: unknown): boolean {
  if (typeof mac !== "string") return false;
  return (
    /^[0-9a-f]{2}([:-])(?:[0-9a-f]{2}\1){4}[0-9a-f]{2}$/i.test(mac) ||
    /^[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}$/i.test(mac)
  );
}

const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function decodeBase64Url(input: string): string | null {
  if (!/^[A-Za-z0-9_-]*$/.test(input) || input.length % 4 === 1) return null;
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of base64) {
    buffer = (buffer << 6) | BASE64_ALPHABET.indexOf(char);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  try {
    return decodeURIComponent(bytes.map((b) => "%" + b.toString(16).padStart(2, "0")).join(""));
  } catch {
    return null;
  }
}

function decodeJsonObject(segment: string): Record<string, unknown> | null {
  const text = decodeBase64Url(segment);
  if (text === null) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * Checks the structure of a JWT (JWS compact serialization): three base64url parts, a JSON header
 * with an `alg`, and a JSON object payload. The signature is NOT verified.
 */
export function isValidJWT(token: unknown): boolean {
  if (typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [header, payload, signature] = parts as [string, string, string];
  if (header === "" || payload === "") return false;
  const headerJson = decodeJsonObject(header);
  if (!headerJson || typeof headerJson.alg !== "string" || headerJson.alg === "") return false;
  if (!decodeJsonObject(payload)) return false;
  if (signature === "") return headerJson.alg === "none";
  return /^[A-Za-z0-9_-]+$/.test(signature) && signature.length % 4 !== 1;
}

/**
 * Validates a Base64 string (standard alphabet with `=` padding). With `{ urlSafe: true }` the
 * URL-safe alphabet (`-`, `_`) is used and padding is optional. Empty strings are rejected.
 */
export function isValidBase64(value: unknown, options?: Base64Options | null): boolean {
  if (typeof value !== "string" || value === "") return false;
  if (options?.urlSafe) {
    return /^[A-Za-z0-9_-]+={0,2}$/.test(value) && value.replace(/=+$/, "").length % 4 !== 1;
  }
  return (
    value.length % 4 === 0 &&
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)
  );
}

/** Validates a CSS hex colour: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. The `#` is required. */
export function isValidHexColor(color: unknown): boolean {
  return typeof color === "string" && /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color);
}

/** Validates a URL slug: lowercase letters and digits separated by single hyphens (`my-post-1`). */
export function isValidSlug(slug: unknown): boolean {
  return typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

/** Returns `true` when the string is valid JSON text (objects, arrays and primitives). */
export function isValidJSON(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

// Official regex from https://semver.org
const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

/** Validates a Semantic Versioning 2.0.0 string such as `1.2.3-beta.1+build.5` (no `v` prefix). */
export function isValidSemver(version: unknown): boolean {
  return typeof version === "string" && SEMVER_REGEX.test(version);
}
