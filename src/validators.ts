import { hasValidCalendarPrefix, toFiniteNumber, toInputString } from "./internal";

const EMAIL_REGEX =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;

/**
 * Checks whether a string is a valid email address (practical RFC 5322 subset).
 * Supports plus-addressing and subdomains; requires a TLD of at least 2 letters and rejects
 * consecutive/leading/trailing dots.
 */
export function isValidEmail(email: unknown): boolean {
  if (typeof email !== "string" || email.length > 254) return false;
  const at = email.lastIndexOf("@");
  if (at < 1 || at > 64) return false;
  return EMAIL_REGEX.test(email);
}

/**
 * Deep clones any value. Uses `structuredClone` when available (keeps `Date`, `Map`, `Set`, …) and
 * falls back to a JSON round-trip (e.g. on runtimes without `structuredClone` or for values containing
 * functions).
 */
export function deepClone<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (typeof globalThis.structuredClone === "function") {
    try {
      return globalThis.structuredClone(value);
    } catch {
      // Not cloneable (e.g. contains functions) – fall back to JSON.
    }
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Deep clones an array. See {@link deepClone}. */
export function deepCloneArray<T>(arr: T[]): T[] {
  return deepClone(arr);
}

/** Returns `true` for `null`, `undefined` and blank strings. Never throws. */
export function variableIsEmpty(inputValue: unknown): boolean {
  if (inputValue === undefined || inputValue === null) return true;
  if (typeof inputValue === "string") return inputValue.trim() === "";
  return false;
}

/** Returns `true` only for finite numbers (`NaN` and `±Infinity` are rejected). */
export function checkIsNumber(num: unknown): num is number {
  return typeof num === "number" && Number.isFinite(num);
}

/** Returns `true` for finite numbers and numeric strings such as `"42"`, `"-3.14"` or `"1e3"`. */
export function isNumeric(value: unknown): boolean {
  return toFiniteNumber(value) !== null;
}

/**
 * Checks a phone number against the E.164 format (optional `+`, no leading zero, up to 15 digits) and
 * a minimum length. For country-aware validation use `phone-number-validation-js`.
 */
export function isValidPhoneNumber(phoneNumber: string | number, requiredLength = 6): boolean {
  const phone = toInputString(phoneNumber);
  if (phone === null || phone.length < requiredLength) return false;
  return /^\+?[1-9]\d{1,14}$/.test(phone);
}

/**
 * Checks whether a value can be parsed as a valid date. `YYYY-MM-DD` strings must also be real
 * calendar dates (`2024-02-31` is rejected, `2024-02-29` is accepted).
 */
export function isValidDate(date: unknown): boolean {
  if (date instanceof Date) return !Number.isNaN(date.getTime());
  if (typeof date === "number")
    return Number.isFinite(date) && !Number.isNaN(new Date(date).getTime());
  if (typeof date !== "string") return false;
  const trimmed = date.trim();
  if (trimmed === "" || !hasValidCalendarPrefix(trimmed)) return false;
  return !Number.isNaN(Date.parse(trimmed));
}

/** Returns a new array without duplicates (first occurrence wins). Does not mutate the input. */
export function removeDuplicatesFromArray<T>(array: T[]): T[] {
  if (!Array.isArray(array)) return [];
  return Array.from(new Set(array));
}

/** Returns a sorted copy of an array of numbers or strings. Does not mutate the input. */
export function sortArray<T extends number | string>(array: T[], ascending: boolean = true): T[] {
  if (!Array.isArray(array)) return [];
  return [...array].sort((a, b) => {
    const order = a < b ? -1 : a > b ? 1 : 0;
    return ascending ? order : -order;
  });
}

/** Removes duplicates and returns a sorted copy. Does not mutate the input. */
export function removeDuplicatesAndSortArray<T extends number | string>(
  array: T[],
  ascending: boolean = true,
): T[] {
  return sortArray(removeDuplicatesFromArray(array), ascending);
}

/** Returns `true` when both values are non-blank strings with identical content (case-sensitive). */
export function compareTwoStrings(str1: unknown, str2: unknown): boolean {
  if (typeof str1 !== "string" || typeof str2 !== "string") return false;
  if (variableIsEmpty(str1) || variableIsEmpty(str2)) return false;
  return str1 === str2;
}

/**
 * Returns `true` for `null`, `undefined`, blank strings, empty arrays, empty `Map`/`Set` and plain
 * objects without own keys.
 */
export const checkDataEmptyOrNot = (_data: unknown): boolean => {
  if (_data === undefined || _data === null) return true;
  if (typeof _data === "string") return _data.trim().length === 0;
  if (Array.isArray(_data)) return _data.length === 0;
  if (_data instanceof Map || _data instanceof Set) return _data.size === 0;
  if (typeof _data === "object") {
    const proto = Object.getPrototypeOf(_data);
    if (proto === Object.prototype || proto === null) return Object.keys(_data).length === 0;
  }
  return false;
};

/** Checks a username made of letters, digits and underscores with a length between `min` and `max`. */
export const validateUsername = (username: unknown, min = 3, max = 16): boolean => {
  if (typeof username !== "string") return false;
  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max < min) return false;
  return username.length >= min && username.length <= max && /^[a-zA-Z0-9_]+$/.test(username);
};

/** Checks whether a string is an absolute URL that the WHATWG `URL` parser accepts. */
export const validateURL = (url: unknown): boolean => {
  if (typeof url !== "string" || url.trim() === "") return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validates a credit/debit card number with the Luhn checksum (13-19 digits). Spaces and hyphens
 * are allowed as separators. Pass long numbers as strings to avoid precision loss.
 */
export const validateCreditCard = (number: unknown): boolean => {
  const input = toInputString(number);
  if (input === null || !/^[\d\s-]+$/.test(input)) return false;
  const sanitized = input.replace(/[\s-]/g, "");
  if (sanitized.length < 13 || sanitized.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = Number(sanitized[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

/** Validates an Indian PAN (`ABCDE1234F`). Case-insensitive. */
export const validateIndianPAN = (pan: unknown): boolean => {
  if (typeof pan !== "string") return false;
  return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan.toUpperCase());
};
