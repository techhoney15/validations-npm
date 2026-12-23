import { toInputString } from "./internal";

// Verhoeff checksum tables (dihedral group D5).
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

function verhoeffValid(digits: string): boolean {
  let c = 0;
  const reversed = digits.split("").reverse();
  for (let i = 0; i < reversed.length; i++) {
    const p = VERHOEFF_P[i % 8]![Number(reversed[i])]!;
    c = VERHOEFF_D[c]![p]!;
  }
  return c === 0;
}

/**
 * Validates an Aadhaar number: 12 digits, not starting with 0 or 1, with a valid Verhoeff checksum.
 * Spaces and hyphens between digits are allowed (`2345 6789 0124`).
 */
export function isValidAadhaar(aadhaar: unknown): boolean {
  const input = toInputString(aadhaar);
  if (input === null || !/^\d[\d\s-]*\d$/.test(input)) return false;
  const digits = input.replace(/[\s-]/g, "");
  return /^[2-9]\d{11}$/.test(digits) && verhoeffValid(digits);
}

const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const value = GSTIN_CHARS.indexOf(first14[i]!) * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(value / 36) + (value % 36);
  }
  return GSTIN_CHARS[(36 - (sum % 36)) % 36]!;
}

/**
 * Validates an Indian GSTIN (15 characters: state code, PAN, entity number, `Z`, checksum).
 * Checks the state code (01-38, 97 or 99), the format and the mod-36 check character. Case-insensitive.
 */
export function isValidGSTIN(gstin: unknown): boolean {
  if (typeof gstin !== "string") return false;
  const value = gstin.toUpperCase();
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value)) return false;
  const state = Number(value.slice(0, 2));
  if (!((state >= 1 && state <= 38) || state === 97 || state === 99)) return false;
  return gstinCheckChar(value.slice(0, 14)) === value[14];
}

/** Validates an Indian IFSC code: 4 letters (bank), `0`, then 6 letters/digits (branch). Case-insensitive. */
export function isValidIFSC(ifsc: unknown): boolean {
  if (typeof ifsc !== "string") return false;
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase());
}

/**
 * Validates the format of a UPI ID / VPA such as `name@okhdfcbank` or `9876543210@ybl`.
 * Does not check that the handle or account exists.
 */
export function isValidUPI(upiId: unknown): boolean {
  if (typeof upiId !== "string") return false;
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/.test(upiId);
}

/** Validates an Indian PIN code: 6 digits, first digit 1-9 (an optional space after 3 digits is allowed). */
export function isValidIndianPincode(pincode: unknown): boolean {
  const input = toInputString(pincode);
  return input !== null && /^[1-9]\d{2}\s?\d{3}$/.test(input);
}

const INDIAN_STATE_CODES = new Set([
  "AN",
  "AP",
  "AR",
  "AS",
  "BR",
  "CG",
  "CH",
  "DD",
  "DL",
  "DN",
  "GA",
  "GJ",
  "HP",
  "HR",
  "JH",
  "JK",
  "KA",
  "KL",
  "LA",
  "LD",
  "MH",
  "ML",
  "MN",
  "MP",
  "MZ",
  "NL",
  "OD",
  "OR",
  "PB",
  "PY",
  "RJ",
  "SK",
  "TG",
  "TN",
  "TR",
  "TS",
  "UA",
  "UK",
  "UP",
  "WB",
]);

/**
 * Validates an Indian vehicle registration number.
 *
 * - Regular: state code + RTO code (1-2 digits) + series (0-3 letters) + 4 digits, e.g. `MH12AB1234`,
 *   `DL 3C AB 1234`.
 * - Bharat series: year + `BH` + 4 digits + 1-2 letters, e.g. `22BH1234AB`.
 *
 * Spaces and hyphens are ignored; case-insensitive.
 */
export function isValidIndianVehicleNumber(vehicleNumber: unknown): boolean {
  if (typeof vehicleNumber !== "string") return false;
  const value = vehicleNumber.toUpperCase().replace(/[\s-]/g, "");
  if (/^\d{2}BH\d{4}[A-HJ-NP-Z]{1,2}$/.test(value)) return true;
  const match = /^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{4})$/.exec(value);
  if (!match) return false;
  return INDIAN_STATE_CODES.has(match[1]!) && Number(match[2]) > 0 && match[4] !== "0000";
}
