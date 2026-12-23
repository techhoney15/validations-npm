import { toFiniteNumber } from "./internal";
import type { PostalCodeCountry } from "./types";

/** Validates a latitude between -90 and 90 (number or numeric string). */
export function isValidLatitude(latitude: unknown): boolean {
  const value = toFiniteNumber(latitude);
  return value !== null && value >= -90 && value <= 90;
}

/** Validates a longitude between -180 and 180 (number or numeric string). */
export function isValidLongitude(longitude: unknown): boolean {
  const value = toFiniteNumber(longitude);
  return value !== null && value >= -180 && value <= 180;
}

/** Validates a latitude/longitude pair. */
export function isValidCoordinates(latitude: unknown, longitude: unknown): boolean {
  return isValidLatitude(latitude) && isValidLongitude(longitude);
}

const POSTAL_CODE_REGEX: Record<PostalCodeCountry, RegExp> = {
  IN: /^[1-9]\d{2}\s?\d{3}$/,
  US: /^\d{5}(?:-\d{4})?$/,
  GB: /^(?:GIR ?0AA|(?:[A-PR-UWYZ](?:\d{1,2}|[A-HK-Y]\d[A-Z\d]?|\d[A-HJKPS-UW])) ?\d[ABD-HJLNP-UW-Z]{2})$/i,
  CA: /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i,
};

/**
 * Validates the format of a postal code for India (`IN`), the United States (`US`, ZIP or ZIP+4),
 * the United Kingdom (`GB`) or Canada (`CA`). The country code is case-insensitive; unsupported
 * countries return `false`.
 */
export function isValidPostalCode(code: unknown, country: PostalCodeCountry): boolean {
  if (typeof code !== "string" && typeof code !== "number") return false;
  if (typeof country !== "string") return false;
  const regex = POSTAL_CODE_REGEX[country.toUpperCase() as PostalCodeCountry];
  return regex !== undefined && regex.test(String(code));
}
