import { toInputString } from "./internal";
import type { CreditCardType } from "./types";

// IBAN lengths per country, from the SWIFT IBAN Registry.
const IBAN_LENGTHS: Record<string, number> = {
  AD: 24,
  AE: 23,
  AL: 28,
  AT: 20,
  AZ: 28,
  BA: 20,
  BE: 16,
  BG: 22,
  BH: 22,
  BI: 27,
  BR: 29,
  BY: 28,
  CH: 21,
  CR: 22,
  CY: 28,
  CZ: 24,
  DE: 22,
  DJ: 27,
  DK: 18,
  DO: 28,
  EE: 20,
  EG: 29,
  ES: 24,
  FI: 18,
  FK: 18,
  FO: 18,
  FR: 27,
  GB: 22,
  GE: 22,
  GI: 23,
  GL: 18,
  GR: 27,
  GT: 28,
  HN: 28,
  HR: 21,
  HU: 28,
  IE: 22,
  IL: 23,
  IQ: 23,
  IS: 26,
  IT: 27,
  JO: 30,
  KW: 30,
  KZ: 20,
  LB: 28,
  LC: 32,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  LY: 25,
  MC: 27,
  MD: 24,
  ME: 22,
  MK: 19,
  MN: 20,
  MR: 27,
  MT: 31,
  MU: 30,
  NI: 28,
  NL: 18,
  NO: 15,
  OM: 23,
  PK: 24,
  PL: 28,
  PS: 29,
  PT: 25,
  QA: 29,
  RO: 24,
  RS: 22,
  RU: 33,
  SA: 24,
  SC: 31,
  SD: 18,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  SO: 23,
  ST: 25,
  SV: 28,
  TL: 23,
  TN: 24,
  TR: 26,
  UA: 29,
  VA: 22,
  VG: 24,
  XK: 20,
  YE: 30,
};

/**
 * Validates an IBAN: known country code, the registered length for that country and the ISO 7064
 * mod-97 checksum. Spaces are allowed; case-insensitive.
 */
export function isValidIBAN(iban: unknown): boolean {
  if (typeof iban !== "string") return false;
  const value = iban.replace(/ /g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(value)) return false;
  if (IBAN_LENGTHS[value.slice(0, 2)] !== value.length) return false;
  const rearranged = value.slice(4) + value.slice(0, 4);
  let remainder = 0;
  for (const char of rearranged) {
    const code = char.charCodeAt(0);
    const digits = code >= 65 ? String(code - 55) : char;
    for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  }
  return remainder === 1;
}

type PrefixRange = [low: number, high: number];

// Checked in order; more specific ranges first so overlapping networks resolve correctly.
// RuPay ranges are an approximation of the publicly documented BINs. RuPay-JCB co-branded cards
// share JCB's 3528–3589 range and are reported as "jcb".
const CARD_RULES: Array<[CreditCardType, PrefixRange[]]> = [
  [
    "rupay",
    [
      [508500, 508999],
      [606985, 607984],
      [608001, 608500],
      [652150, 653149],
      [817200, 820199],
    ],
  ],
  [
    "amex",
    [
      [34, 34],
      [37, 37],
    ],
  ],
  [
    "diners",
    [
      [300, 305],
      [3095, 3095],
      [36, 36],
      [38, 39],
    ],
  ],
  ["jcb", [[3528, 3589]]],
  ["visa", [[4, 4]]],
  [
    "mastercard",
    [
      [51, 55],
      [2221, 2720],
    ],
  ],
  [
    "discover",
    [
      [6011, 6011],
      [622126, 622925],
      [644, 649],
      [65, 65],
    ],
  ],
  [
    "unionpay",
    [
      [62, 62],
      [810000, 817199],
    ],
  ],
  [
    "maestro",
    [
      [50, 50],
      [56, 69],
    ],
  ],
];

/**
 * Detects the card network from the number prefix (IIN/BIN). Works on partial numbers too, which
 * makes it suitable for "as you type" UIs. Does not check length or the Luhn checksum — combine with
 * `validateCreditCard` for full validation. Returns `null` when unknown.
 */
export function getCreditCardType(number: unknown): CreditCardType | null {
  const input = toInputString(number);
  if (input === null || !/^[\d\s-]+$/.test(input)) return null;
  const digits = input.replace(/[\s-]/g, "");
  if (digits === "") return null;
  for (const [type, ranges] of CARD_RULES) {
    for (const [low, high] of ranges) {
      const length = String(low).length;
      if (digits.length < length) continue;
      const prefix = Number(digits.slice(0, length));
      if (prefix >= low && prefix <= high) return type;
    }
  }
  return null;
}
