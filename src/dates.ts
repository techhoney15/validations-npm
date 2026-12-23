import { parseDateOnly, toDate } from "./internal";
import type { DateDifferenceResult, DateInput } from "./types";

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * Returns the time between two dates as total whole days plus the remaining hours, minutes and
 * seconds, together with whole-unit totals.
 *
 * `YYYY-MM-DD` strings are treated as UTC midnight, so the result does not depend on the local
 * time zone or daylight-saving changes.
 *
 * @example
 * differenceOfTwoDates("2024-01-01", "2024-02-10");
 * // { days: 40, hours: 0, minutes: 0, seconds: 0, totalDays: 40, totalHours: 960, ... }
 */
export function differenceOfTwoDates(
  _startDate: DateInput = new Date(),
  _endDate: DateInput,
): DateDifferenceResult {
  if (_endDate === undefined || _endDate === null || _endDate === "") {
    return { status: 404, error: "error", message: "End date is required" };
  }

  const startDate = toDate(_startDate);
  const endDate = toDate(_endDate);
  if (!startDate || !endDate) {
    return { status: 400, error: "error", message: "Invalid date format" };
  }

  const diff = endDate.getTime() - startDate.getTime();
  if (diff < 0) {
    return { status: 404, error: "error", message: "End date should be greater than start date" };
  }

  return {
    days: Math.floor(diff / MS_PER_DAY),
    hours: Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR),
    minutes: Math.floor((diff % MS_PER_HOUR) / MS_PER_MINUTE),
    seconds: Math.floor((diff % MS_PER_MINUTE) / MS_PER_SECOND),
    totalDays: Math.floor(diff / MS_PER_DAY),
    totalHours: Math.floor(diff / MS_PER_HOUR),
    totalMinutes: Math.floor(diff / MS_PER_MINUTE),
    totalSeconds: Math.floor(diff / MS_PER_SECOND),
    totalMilliseconds: diff,
  };
}

/** Returns `true` when `date` is strictly before `compareTo`. Invalid dates return `false`. */
export function isDateBefore(date: DateInput, compareTo: DateInput): boolean {
  const a = toDate(date);
  const b = toDate(compareTo);
  return a !== null && b !== null && a.getTime() < b.getTime();
}

/** Returns `true` when `date` is strictly after `compareTo`. Invalid dates return `false`. */
export function isDateAfter(date: DateInput, compareTo: DateInput): boolean {
  const a = toDate(date);
  const b = toDate(compareTo);
  return a !== null && b !== null && a.getTime() > b.getTime();
}

/**
 * Returns `true` when `date` lies between `start` and `end` (in either order).
 * Boundaries are included unless `inclusive` is `false`. Invalid dates return `false`.
 */
export function isDateBetween(
  date: DateInput,
  start: DateInput,
  end: DateInput,
  inclusive: boolean = true,
): boolean {
  const d = toDate(date);
  const s = toDate(start);
  const e = toDate(end);
  if (!d || !s || !e) return false;
  const min = Math.min(s.getTime(), e.getTime());
  const max = Math.max(s.getTime(), e.getTime());
  const t = d.getTime();
  return inclusive ? t >= min && t <= max : t > min && t < max;
}

function calendarParts(value: DateInput): { year: number; month: number; day: number } | null {
  // A plain `YYYY-MM-DD` string is a calendar date, not an instant: use it literally.
  if (typeof value === "string") {
    const parts = parseDateOnly(value.trim());
    if (parts) return parts;
  }
  const date = toDate(value);
  if (!date) return null;
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}

/**
 * Calculates age in completed years on the date `at` (defaults to today, local time).
 * Returns `null` for invalid dates or when the date of birth is after `at`.
 * People born on 29 February turn a year older on 1 March in non-leap years.
 */
export function calculateAge(dateOfBirth: DateInput, at: DateInput = new Date()): number | null {
  const dob = calendarParts(dateOfBirth);
  const ref = calendarParts(at);
  if (!dob || !ref) return null;
  let age = ref.year - dob.year;
  if (ref.month < dob.month || (ref.month === dob.month && ref.day < dob.day)) age--;
  return age < 0 ? null : age;
}
