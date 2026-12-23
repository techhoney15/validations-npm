# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-23

### Breaking changes

- **`moment` removed.** The package now has zero runtime dependencies. Dates are handled with
  native `Date`. `YYYY-MM-DD` strings are parsed as UTC midnight (the ECMAScript default), so date
  differences no longer depend on the local time zone or daylight-saving changes.
- **`differenceOfTwoDates` returns total days.** `days` is now the total number of whole days
  between the dates (v1 returned the day-of-month remainder: `2024-01-01 → 2025-01-01` gave `0`,
  `2024-01-01 → 2024-02-10` gave `9`). `hours`, `minutes` and `seconds` are the remainder after
  whole days. The error objects are unchanged.
- **Package entry points are defined by an `exports` map.** Deep imports such as
  `check-javascript-typescript-validations/dist/languageCheck` or `/dist/validators` no longer work.
  Import everything, including `detectLanguage`, from the package root.
- **Node.js >= 18 and ES2018.** The output is no longer compiled to ES5. The package ships ESM
  (`dist/index.js`) and CommonJS (`dist/index.cjs`) builds with matching type declarations.
- **Corrected return values** (these were bugs, but code may rely on the old output):
  - `removeDuplicatesAndSortArray` now removes duplicates.
  - `sortArray` and `removeDuplicatesFromArray` return new arrays and no longer mutate the input.
    Non-array input returns `[]`.
  - `checkIsNumber(NaN)` and `checkIsNumber(Infinity)` now return `false`.
  - `isValidDate("2024-02-31")` (any impossible `YYYY-MM-DD` date) now returns `false`.
  - `detectLanguage({})` now returns `{ name: "Unknown language detected", country: "Unknown" }`
    instead of a bare string.
  - `checkDataEmptyOrNot(new Date())` and other non-plain objects now return `false`.
  - `validateCreditCard` rejects input containing characters other than digits, spaces and hyphens
    (v1 silently removed them).
  - `validateUsername` returns `false` for non-string input (v1 accepted e.g. the number `12345`).
  - `deepCloneArray` returns `T[]` (it was typed as `boolean`) and keeps `Date`, `Map`, `Set` values.

### Added

- `detectLanguage` is exported from the main entry, with a typed `LanguageDetectionResult`.
- `deepClone<T>` (uses `structuredClone` with a JSON fallback) and `isNumeric`.
- Dates: `isDateBefore`, `isDateAfter`, `isDateBetween`, `calculateAge`; `differenceOfTwoDates`
  also returns `totalDays`, `totalHours`, `totalMinutes`, `totalSeconds` and `totalMilliseconds`.
- Password: `getPasswordStrength` (score 0–4, label, checks, suggestions); `isStrongPassword` accepts
  options (`minLength`, `requireUppercase`, `requireLowercase`, `requireNumber`, `requireSymbol`).
  The defaults are the same as in v1.
- India: `isValidAadhaar` (Verhoeff checksum), `isValidGSTIN` (checksum), `isValidIFSC`, `isValidUPI`,
  `isValidIndianPincode`, `isValidIndianVehicleNumber` (including the BH series).
- Web and network: `isValidUUID`, `isValidIPv4`, `isValidIPv6`, `isValidIP`, `isValidMACAddress`,
  `isValidJWT`, `isValidBase64`, `isValidHexColor`, `isValidSlug`, `isValidJSON`, `isValidSemver`.
- Finance: `isValidIBAN` (country length and mod-97 checksum), `getCreditCardType`.
- Geo: `isValidLatitude`, `isValidLongitude`, `isValidCoordinates`, `isValidPostalCode` (IN, US, GB, CA).
- Exported TypeScript types: `DateInput`, `DateDifferenceResult`, `LanguageDetectionResult`,
  `PasswordStrength`, `PasswordChecks`, `PasswordStrengthLabel`, `StrongPasswordOptions`,
  `CreditCardType`, `PostalCodeCountry`, `IPVersion`, `UUIDVersion`, `Base64Options`, `MixedType`.
- Dual ESM/CommonJS build, `sideEffects: false` for tree-shaking, a test suite (Vitest), ESLint,
  Prettier, package checks (publint, Are The Types Wrong) and GitHub Actions CI/publish workflows
  with npm provenance.
- `LICENSE` file (ISC).

### Fixed

- `detectLanguage("Hello world 2")` returned `"chakma"`. Supplementary-plane script ranges were
  written without the `u` flag (e.g. `/[\u10D00-\u10D3F]/`), which created huge accidental ranges.
  All of them now use `\u{…}` escapes with the `u` flag. English text may now contain digits and
  common punctuation. Entries that could never match were fixed: Urdu is now detected from
  Urdu-specific letters (it was always reported as Arabic), Ol Chiki text is reported as `olChiki`
  instead of the misnamed `bengaliExtended`, and the unreachable `danish` and `finnish` entries
  were removed (`norwegian` now lists "Norway, Denmark"; `swedish` already lists Finland).
- `variableIsEmpty(0)` and `variableIsEmpty({})` threw `TypeError` (`.trim` on a non-string).
- `compareTwoStrings("a", 1)` threw.
- `validateCreditCard(4111111111111111)` (a number) and `validateIndianPAN(null)` threw.
- `isValidEmail("a+b@x.com")` returned `false`. The email regex now supports plus-addressing and
  subdomains, requires a TLD of at least 2 letters and rejects consecutive dots.

### Removed

- `moment` dependency.
- Committed `node_modules/` and `dist/` folders (now ignored with `.gitignore`).

## [1.0.15] - 2025-06-30

Last 1.x release. See the [npm version history](https://www.npmjs.com/package/check-javascript-typescript-validations?activeTab=versions).

[2.0.0]: https://github.com/techhoney15/validations-npm/releases/tag/v2.0.0
[1.0.15]: https://www.npmjs.com/package/check-javascript-typescript-validations/v/1.0.15
