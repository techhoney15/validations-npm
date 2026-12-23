/** Any non-nullish JSON-like value. Kept for backwards compatibility with v1. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MixedType = number | string | boolean | object | Array<any>;

/** Anything that can be turned into a `Date`: a `Date`, a timestamp (ms) or a date string. */
export type DateInput = Date | string | number;

/**
 * Result of {@link differenceOfTwoDates}.
 *
 * On success the duration fields are present; on failure `status`, `error` and `message` are present.
 */
export interface DateDifferenceResult {
  status?: number;
  error?: string;
  message?: string;
  /** Total whole days between the two dates. */
  days?: number;
  /** Remaining hours after removing whole days (0-23). */
  hours?: number;
  /** Remaining minutes after removing whole hours (0-59). */
  minutes?: number;
  /** Remaining seconds after removing whole minutes (0-59). */
  seconds?: number;
  /** Total whole days (same value as `days`). */
  totalDays?: number;
  /** Total whole hours. */
  totalHours?: number;
  /** Total whole minutes. */
  totalMinutes?: number;
  /** Total whole seconds. */
  totalSeconds?: number;
  /** Total milliseconds. */
  totalMilliseconds?: number;
}

/** Result of {@link detectLanguage}. */
export interface LanguageDetectionResult {
  /** Detected language/script name, e.g. `"english"`, `"hindi"`, `"number"`. */
  name: string;
  /** Countries/regions where the language or script is mainly used. */
  country: string;
}

export type PasswordStrengthLabel = "very-weak" | "weak" | "fair" | "strong" | "very-strong";

/** Individual checks performed by {@link getPasswordStrength}. */
export interface PasswordChecks {
  /** At least 8 characters. */
  length: boolean;
  lowercase: boolean;
  uppercase: boolean;
  number: boolean;
  /** Any character that is not an ASCII letter or digit (includes `_` and spaces). */
  symbol: boolean;
}

/** Result of {@link getPasswordStrength}. */
export interface PasswordStrength {
  /** 0 (very weak) to 4 (very strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: PasswordStrengthLabel;
  checks: PasswordChecks;
  /** Human readable tips to improve the password (empty when nothing to improve). */
  suggestions: string[];
}

/** Options for {@link isStrongPassword}. All requirements default to `true`, `minLength` to `8`. */
export interface StrongPasswordOptions {
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumber?: boolean;
  requireSymbol?: boolean;
}

export type CreditCardType =
  "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "rupay" | "maestro" | "unionpay";

export type PostalCodeCountry = "IN" | "US" | "GB" | "CA";

export type IPVersion = 4 | 6;

export type UUIDVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Options for {@link isValidBase64}. */
export interface Base64Options {
  /** Validate the URL-safe alphabet (`-` and `_`, padding optional). Default `false`. */
  urlSafe?: boolean;
}
