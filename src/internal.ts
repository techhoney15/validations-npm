// Internal helpers shared between modules. Not part of the public API.

const YMD_REGEX = /^(\d{4})-(\d{2})-(\d{2})(?=$|[T ])/;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

/** Returns `false` when a string starts with an impossible `YYYY-MM-DD` date (e.g. `2024-02-31`). */
export function hasValidCalendarPrefix(value: string): boolean {
  const match = YMD_REGEX.exec(value);
  if (!match) return true;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

/** Parses a `YYYY-MM-DD` string into calendar parts, or `null` when it is not exactly that format. */
export function parseDateOnly(value: string): { year: number; month: number; day: number } | null {
  const match = DATE_ONLY_REGEX.exec(value);
  if (!match || !hasValidCalendarPrefix(value)) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

/**
 * Converts a date-like value into a valid `Date`, or `null`.
 * `YYYY-MM-DD` strings are parsed as UTC midnight (the ECMAScript default), so results never depend on
 * the local time zone or DST.
 */
export function toDate(value: unknown): Date | null {
  let date: Date;
  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    date = new Date(value);
  } else if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "" || !hasValidCalendarPrefix(trimmed)) return null;
    date = new Date(trimmed);
  } else {
    return null;
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Converts a number or numeric string into a finite number, or `null`. */
export function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/** Converts a string or number to a string; everything else becomes `null`. */
export function toInputString(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}
