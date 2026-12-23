import type {
  PasswordChecks,
  PasswordStrength,
  PasswordStrengthLabel,
  StrongPasswordOptions,
} from "./types";

const LABELS: PasswordStrengthLabel[] = ["very-weak", "weak", "fair", "strong", "very-strong"];

const COMMON_PATTERNS = [
  "password",
  "passw0rd",
  "qwerty",
  "123456",
  "12345678",
  "abc123",
  "111111",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "monkey",
  "dragon",
  "football",
];

function toPasswordString(password: unknown): string | null {
  if (typeof password === "string") return password;
  if (typeof password === "number" && Number.isFinite(password)) return String(password);
  return null;
}

function runChecks(password: string, minLength: number): PasswordChecks {
  return {
    length: password.length >= minLength,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
}

/**
 * Checks a password against configurable rules. Defaults (same as v1): at least 8 characters with a
 * lowercase letter, an uppercase letter, a digit and a symbol.
 */
export function isStrongPassword(
  password: string | number,
  options?: StrongPasswordOptions | null,
): boolean {
  const value = toPasswordString(password);
  if (value === null) return false;
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumber = true,
    requireSymbol = true,
  } = options ?? {};
  const checks = runChecks(value, minLength);
  return (
    checks.length &&
    (!requireLowercase || checks.lowercase) &&
    (!requireUppercase || checks.uppercase) &&
    (!requireNumber || checks.number) &&
    (!requireSymbol || checks.symbol)
  );
}

/**
 * Scores a password from 0 (very weak) to 4 (very strong) based on length, character variety and
 * common patterns, and returns the individual checks plus suggestions for improvement.
 *
 * This is a lightweight heuristic (no dictionary download); for high-security needs consider a full
 * estimator such as zxcvbn.
 */
export function getPasswordStrength(password: unknown): PasswordStrength {
  const value = toPasswordString(password) ?? "";
  const checks = runChecks(value, 8);
  const suggestions: string[] = [];

  if (!checks.length) suggestions.push("Use at least 8 characters.");
  if (!checks.lowercase) suggestions.push("Add a lowercase letter.");
  if (!checks.uppercase) suggestions.push("Add an uppercase letter.");
  if (!checks.number) suggestions.push("Add a number.");
  if (!checks.symbol) suggestions.push("Add a symbol (e.g. ! @ # $).");

  const variety = [checks.lowercase, checks.uppercase, checks.number, checks.symbol].filter(
    Boolean,
  ).length;
  let points =
    variety +
    (value.length >= 8 ? 1 : 0) +
    (value.length >= 12 ? 1 : 0) +
    (value.length >= 16 ? 1 : 0);

  const lower = value.toLowerCase();
  const hasCommonPattern = COMMON_PATTERNS.some((pattern) => lower.includes(pattern));
  const isRepetitive = value.length > 0 && (/^(.)\1*$/.test(value) || /(.)\1\1/.test(value));
  if (hasCommonPattern) {
    points -= 2;
    suggestions.push("Avoid common words and patterns such as 'password' or '123456'.");
  }
  if (isRepetitive) {
    points -= 1;
    suggestions.push("Avoid repeating the same character.");
  }

  let score = points <= 2 ? 0 : points >= 6 ? 4 : points - 2;
  if (value.length < 8) score = Math.min(score, 1);
  if (value.length === 0) score = 0;
  if (score < 4 && value.length > 0 && value.length < 12) {
    suggestions.push("Use 12 or more characters for a stronger password.");
  }

  return {
    score: score as PasswordStrength["score"],
    label: LABELS[score]!,
    checks,
    suggestions,
  };
}
