# check-javascript-typescript-validations

Validators and helpers for JavaScript and TypeScript, from email, URL and password checks to Indian
documents (Aadhaar, PAN, GSTIN, IFSC, UPI), network formats (UUID, IP, JWT), finance (IBAN, card
networks), dates and language detection.

[![npm version](https://img.shields.io/npm/v/check-javascript-typescript-validations.svg)](https://www.npmjs.com/package/check-javascript-typescript-validations)
[![npm downloads](https://img.shields.io/npm/dm/check-javascript-typescript-validations.svg)](https://www.npmjs.com/package/check-javascript-typescript-validations)
[![bundle size](https://img.shields.io/bundlephobia/minzip/check-javascript-typescript-validations)](https://bundlephobia.com/package/check-javascript-typescript-validations)
[![CI](https://github.com/techhoney15/validations-npm/actions/workflows/ci.yml/badge.svg)](https://github.com/techhoney15/validations-npm/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/check-javascript-typescript-validations.svg)](./LICENSE)
[![types](https://img.shields.io/npm/types/check-javascript-typescript-validations.svg)](https://www.npmjs.com/package/check-javascript-typescript-validations)

- **Zero dependencies.** Version 2 removed `moment` and uses only built-in JavaScript APIs.
- **Tree-shakeable.** The package sets `sideEffects: false` and uses named exports only, so bundlers
  keep only the functions you import.
- **ESM and CommonJS.** It works with `import` and `require()` in Node.js 18+, browsers, React
  Native, Next.js, NestJS, Angular, Vite and webpack.
- **Typed.** Type declarations are bundled for both ESM and CommonJS.
- **Safe on bad input.** Validators never throw on `null`, `undefined` or wrong types, so you can
  pass raw form or request values.
- **Tested.** Every validator is covered by unit tests for valid, invalid and edge cases.

> Upgrading from 1.x? Read the [migration guide](#migrating-from-v1-to-v2).

## Table of contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [API reference](#api-reference)
  - [General](#general)
  - [Strings and arrays](#strings-and-arrays)
  - [Dates](#dates)
  - [Language](#language)
  - [Password](#password)
  - [India](#india)
  - [Web and network](#web-and-network)
  - [Finance](#finance)
  - [Geo](#geo)
- [Result shapes](#result-shapes)
- [Framework recipes](#framework-recipes)
- [Migrating from v1 to v2](#migrating-from-v1-to-v2)
- [Limitations and FAQ](#limitations-and-faq)
- [Contributing](#contributing)
- [Changelog](#changelog)
- [License](#license)

## Installation

```bash
npm install check-javascript-typescript-validations
```

```bash
yarn add check-javascript-typescript-validations
```

```bash
pnpm add check-javascript-typescript-validations
```

```bash
bun add check-javascript-typescript-validations
```

Requires Node.js 18 or newer, or any modern browser or React Native runtime.

## Quick start

**ES modules**

```js
import {
  isValidEmail,
  isValidAadhaar,
  getPasswordStrength,
} from "check-javascript-typescript-validations";

isValidEmail("jane+news@example.com"); // => true
isValidAadhaar("2345 6789 0124"); // => true
getPasswordStrength("Tr0ub4dor&3").label; // => "strong"
```

**CommonJS**

```js
const { validateURL, differenceOfTwoDates } = require("check-javascript-typescript-validations");

validateURL("https://example.com"); // => true
differenceOfTwoDates("2024-01-01", "2024-02-10").days; // => 40
```

**TypeScript**

```ts
import {
  getPasswordStrength,
  type PasswordStrength,
  type DateDifferenceResult,
} from "check-javascript-typescript-validations";

const strength: PasswordStrength = getPasswordStrength(userInput);
if (strength.score < 3) console.log(strength.suggestions);
```

## API reference

Every function is a named export from the package root. Validators return `false` (or `null`) for
`null`, `undefined`, wrong types and empty strings. They do not throw.

Inputs are **not trimmed** unless the description says so. Call `.trim()` on user input first if
leading or trailing spaces should be allowed.

### General

#### `isValidEmail(email)`

Checks an email address against a practical subset of RFC 5322. Plus-addressing and subdomains are
allowed. The top-level domain must have at least 2 letters. Consecutive, leading and trailing dots
are rejected.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `email`   | `unknown` | The value to check |

**Returns** `boolean`

```js
isValidEmail("john.doe@example.com"); // => true
isValidEmail("jane+news@mail.example.co.in"); // => true
isValidEmail("john..doe@example.com"); // => false
isValidEmail("john@example.c"); // => false
isValidEmail(null); // => false
```

#### `validateURL(url)`

Checks for an absolute URL that the WHATWG `URL` parser accepts. Any scheme is allowed.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `url`     | `unknown` | The value to check |

**Returns** `boolean`

```js
validateURL("https://example.com/path?q=1"); // => true
validateURL("mailto:hello@example.com"); // => true
validateURL("example.com"); // => false
validateURL(""); // => false
```

#### `validateUsername(username, min?, max?)`

Checks for letters, digits and underscores only, with a length between `min` and `max`.

| Parameter  | Type      | Default | Description    |
| ---------- | --------- | ------- | -------------- |
| `username` | `unknown` |         | The username   |
| `min`      | `number`  | `3`     | Minimum length |
| `max`      | `number`  | `16`    | Maximum length |

**Returns** `boolean`

```js
validateUsername("john_doe"); // => true
validateUsername("jo"); // => false
validateUsername("john doe"); // => false
validateUsername("ab", 2, 4); // => true
validateUsername(12345); // => false
```

#### `isValidPhoneNumber(phoneNumber, requiredLength?)`

Checks for an E.164-style number: an optional `+`, no leading zero, at most 15 digits, and at least
`requiredLength` characters. To validate numbers for a specific country, use
[`phone-number-validation-js`](https://www.npmjs.com/package/phone-number-validation-js).

| Parameter        | Type               | Default | Description                  |
| ---------------- | ------------------ | ------- | ---------------------------- |
| `phoneNumber`    | `string \| number` |         | The phone number             |
| `requiredLength` | `number`           | `6`     | Minimum length of the string |

**Returns** `boolean`

```js
isValidPhoneNumber("+919876543210"); // => true
isValidPhoneNumber(9876543210); // => true
isValidPhoneNumber("12345"); // => false
isValidPhoneNumber("12345", 5); // => true
isValidPhoneNumber("0987654321"); // => false
```

#### `checkIsNumber(value)`

Returns `true` only for finite numbers of type `number`. In TypeScript it narrows the value to
`number`.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `value`   | `unknown` | The value to check |

**Returns** `boolean`

```js
checkIsNumber(42); // => true
checkIsNumber("42"); // => false
checkIsNumber(NaN); // => false
checkIsNumber(Infinity); // => false
```

#### `isNumeric(value)`

Returns `true` for finite numbers and for numeric strings in decimal or exponent notation.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `value`   | `unknown` | The value to check |

**Returns** `boolean`

```js
isNumeric("42"); // => true
isNumeric("-3.14"); // => true
isNumeric("1e3"); // => true
isNumeric("1,000"); // => false
isNumeric(""); // => false
```

#### `variableIsEmpty(value)`

Returns `true` for `null`, `undefined` and strings that are empty or contain only whitespace. Every
other value, including `0`, `false`, `{}` and `[]`, returns `false`. To treat empty arrays and
objects as empty too, use `checkDataEmptyOrNot`.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `value`   | `unknown` | The value to check |

**Returns** `boolean`

```js
variableIsEmpty(undefined); // => true
variableIsEmpty("   "); // => true
variableIsEmpty(0); // => false
variableIsEmpty({}); // => false
```

#### `checkDataEmptyOrNot(data)`

Returns `true` for `null`, `undefined`, blank strings, empty arrays, empty `Map` and `Set` objects,
and plain objects with no own keys.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `data`    | `unknown` | The value to check |

**Returns** `boolean`

```js
checkDataEmptyOrNot([]); // => true
checkDataEmptyOrNot({}); // => true
checkDataEmptyOrNot(new Map()); // => true
checkDataEmptyOrNot({ a: 1 }); // => false
checkDataEmptyOrNot(new Date()); // => false
checkDataEmptyOrNot(0); // => false
```

### Strings and arrays

#### `compareTwoStrings(str1, str2)`

Returns `true` when both values are non-blank strings with identical content. The comparison is
case-sensitive.

| Parameter | Type      | Description   |
| --------- | --------- | ------------- |
| `str1`    | `unknown` | First string  |
| `str2`    | `unknown` | Second string |

**Returns** `boolean`

```js
compareTwoStrings("hello", "hello"); // => true
compareTwoStrings("hello", "Hello"); // => false
compareTwoStrings("", ""); // => false
compareTwoStrings("1", 1); // => false
```

#### `deepClone(value)` / `deepCloneArray(array)`

Deep-clones a value. Uses `structuredClone` when it is available, which keeps `Date`, `Map`, `Set`,
typed arrays and circular references. Falls back to a JSON round-trip on runtimes without
`structuredClone` or for values that contain functions; in that case functions are dropped and dates
become strings.

| Parameter | Type  | Description    |
| --------- | ----- | -------------- |
| `value`   | `T`   | Value to clone |
| `array`   | `T[]` | Array to clone |

**Returns** `T` / `T[]`

```js
const original = { user: { name: "Asha" }, createdAt: new Date(0) };
const copy = deepClone(original);
copy.user.name = "Ravi";
original.user.name; // => "Asha"
copy.createdAt instanceof Date; // => true
deepCloneArray([1, [2, 3]]); // => [1, [2, 3]]
```

#### `removeDuplicatesFromArray(array)`

Returns a new array without duplicates; the first occurrence of each value is kept. Values are
compared with `SameValueZero`, the comparison `Set` uses. The input array is not changed. Non-array
input returns `[]`.

| Parameter | Type  | Description      |
| --------- | ----- | ---------------- |
| `array`   | `T[]` | The source array |

**Returns** `T[]`

```js
removeDuplicatesFromArray([3, 1, 3, 2, 1]); // => [3, 1, 2]
removeDuplicatesFromArray(["a", "b", "a"]); // => ["a", "b"]
removeDuplicatesFromArray(null); // => []
```

#### `sortArray(array, ascending?)`

Returns a sorted copy of an array of numbers or strings. The input array is not changed.

| Parameter   | Type                   | Default | Description            |
| ----------- | ---------------------- | ------- | ---------------------- |
| `array`     | `(number \| string)[]` |         | The array to sort      |
| `ascending` | `boolean`              | `true`  | `false` for descending |

**Returns** `T[]`

```js
sortArray([10, 2, 33, 4]); // => [2, 4, 10, 33]
sortArray(["pear", "apple", "fig"], false); // => ["pear", "fig", "apple"]
```

#### `removeDuplicatesAndSortArray(array, ascending?)`

Removes duplicates, then returns a sorted copy.

| Parameter   | Type                   | Default | Description            |
| ----------- | ---------------------- | ------- | ---------------------- |
| `array`     | `(number \| string)[]` |         | The array              |
| `ascending` | `boolean`              | `true`  | `false` for descending |

**Returns** `T[]`

```js
removeDuplicatesAndSortArray([5, 3, 8, 1, 2, 3, 5]); // => [1, 2, 3, 5, 8]
removeDuplicatesAndSortArray([5, 3, 8, 1, 2, 3, 5], false); // => [8, 5, 3, 2, 1]
```

### Dates

Date arguments accept a `Date`, a timestamp in milliseconds, or a date string (`DateInput`).
`YYYY-MM-DD` strings are treated as **UTC midnight**, which is the ECMAScript default, so results do
not depend on the server's time zone or on daylight-saving changes. Impossible dates such as
`2024-02-31` are rejected.

#### `isValidDate(date)`

Checks whether a value can be parsed as a valid date. `YYYY-MM-DD` strings must also be real calendar
dates.

| Parameter | Type      | Description        |
| --------- | --------- | ------------------ |
| `date`    | `unknown` | The value to check |

**Returns** `boolean`

```js
isValidDate("2024-02-29"); // => true
isValidDate("2024-02-29T10:30:00Z"); // => true
isValidDate("2024-02-31"); // => false
isValidDate("2023-02-29"); // => false
isValidDate("not a date"); // => false
isValidDate(new Date("invalid")); // => false
```

#### `differenceOfTwoDates(startDate?, endDate)`

Returns the time between two dates: `days` is the total number of whole days, and `hours`, `minutes`
and `seconds` are what remains after the whole days. The result also includes whole-unit totals.
On failure it returns an error object instead (see
[`DateDifferenceResult`](#datedifferenceresult)).

| Parameter   | Type        | Default      | Description                       |
| ----------- | ----------- | ------------ | --------------------------------- |
| `startDate` | `DateInput` | `new Date()` | Start; pass `undefined` for "now" |
| `endDate`   | `DateInput` |              | End; must not be before the start |

**Returns** `DateDifferenceResult`

```js
differenceOfTwoDates("2024-01-01", "2024-02-10");
// => { days: 40, hours: 0, minutes: 0, seconds: 0, totalDays: 40, totalHours: 960, totalMinutes: 57600, totalSeconds: 3456000, totalMilliseconds: 3456000000 }

differenceOfTwoDates("2024-01-01T08:00:00Z", "2024-01-03T10:30:15Z");
// => { days: 2, hours: 2, minutes: 30, seconds: 15, totalDays: 2, totalHours: 50, totalMinutes: 3030, totalSeconds: 181815, totalMilliseconds: 181815000 }

differenceOfTwoDates("2024-01-01", "2025-01-01").days; // => 366

differenceOfTwoDates("2024-02-01", "2024-01-01");
// => { status: 404, error: "error", message: "End date should be greater than start date" }

differenceOfTwoDates("2024-01-01", "2024-13-01");
// => { status: 400, error: "error", message: "Invalid date format" }

differenceOfTwoDates("2024-01-01");
// => { status: 404, error: "error", message: "End date is required" }
```

To count the days until a future date from now, use
`differenceOfTwoDates(undefined, "2030-01-01").days`.

#### `isDateBefore(date, compareTo)` / `isDateAfter(date, compareTo)`

Strict comparisons: equal dates return `false`. Invalid dates also return `false`.

| Parameter   | Type        | Description        |
| ----------- | ----------- | ------------------ |
| `date`      | `DateInput` | The date to test   |
| `compareTo` | `DateInput` | The reference date |

**Returns** `boolean`

```js
isDateBefore("2024-01-01", "2024-06-01"); // => true
isDateBefore("2024-06-01", "2024-06-01"); // => false
isDateAfter(new Date("2030-01-01"), "2024-06-01"); // => true
isDateAfter("garbage", "2024-06-01"); // => false
```

#### `isDateBetween(date, start, end, inclusive?)`

Checks whether `date` falls in the range. `start` and `end` can be given in either order.

| Parameter   | Type        | Default | Description                  |
| ----------- | ----------- | ------- | ---------------------------- |
| `date`      | `DateInput` |         | The date to test             |
| `start`     | `DateInput` |         | One end of the range         |
| `end`       | `DateInput` |         | The other end of the range   |
| `inclusive` | `boolean`   | `true`  | Whether the range ends count |

**Returns** `boolean`

```js
isDateBetween("2024-01-15", "2024-01-01", "2024-01-31"); // => true
isDateBetween("2024-01-01", "2024-01-01", "2024-01-31"); // => true
isDateBetween("2024-01-01", "2024-01-01", "2024-01-31", false); // => false
isDateBetween("2024-02-01", "2024-01-01", "2024-01-31"); // => false
```

#### `calculateAge(dateOfBirth, at?)`

Returns the age in completed years on the date `at`. A `YYYY-MM-DD` string is read as a plain
calendar date. A `Date` object is read in local time. People born on 29 February turn a year older
on 1 March in non-leap years.

| Parameter     | Type        | Default      | Description              |
| ------------- | ----------- | ------------ | ------------------------ |
| `dateOfBirth` | `DateInput` |              | Date of birth            |
| `at`          | `DateInput` | `new Date()` | The date to calculate on |

**Returns** `number | null`. The result is `null` if either date is invalid or the birth date is
after `at`.

```js
calculateAge("1990-06-15", "2024-06-14"); // => 33
calculateAge("1990-06-15", "2024-06-15"); // => 34
calculateAge("2000-02-29", "2001-02-28"); // => 0
calculateAge("2030-01-01", "2024-01-01"); // => null
calculateAge("not a date"); // => null
```

### Language

#### `detectLanguage(input)`

Detects the language or writing system of a text from its Unicode character ranges. It covers more
than 170 scripts and languages. The result is always an object of the form `{ name, country }`.

| Parameter | Type      | Description  |
| --------- | --------- | ------------ |
| `input`   | `unknown` | Text to test |

**Returns** `LanguageDetectionResult`, an object of the form `{ name: string; country: string }`

```js
detectLanguage("Hello world 2");
// => { name: "english", country: "United Kingdom, United States, Canada, Australia, etc." }
detectLanguage("नमस्ते दुनिया"); // => { name: "hindi", country: "India" }
detectLanguage("வணக்கம்"); // => { name: "tamil", country: "India, Sri Lanka, Singapore" }
detectLanguage("こんにちは"); // => { name: "japanese", country: "Japan" }
detectLanguage("Привет"); // => { name: "russian", country: "Russia" }
detectLanguage("12345"); // => { name: "number", country: "Unknown" }
detectLanguage(true); // => { name: "boolean", country: "Unknown" }
detectLanguage({}); // => { name: "Unknown language detected", country: "Unknown" }
```

### Password

#### `isStrongPassword(password, options?)`

Checks a password against a set of rules. By default it requires at least 8 characters, with a
lowercase letter, an uppercase letter, a digit and a symbol (the same rules as v1). A symbol is any
character that is not an ASCII letter or digit, including `_` and spaces.

| Parameter                  | Type               | Default | Description                |
| -------------------------- | ------------------ | ------- | -------------------------- |
| `password`                 | `string \| number` |         | The password               |
| `options.minLength`        | `number`           | `8`     | Minimum length             |
| `options.requireUppercase` | `boolean`          | `true`  | Require `A-Z`              |
| `options.requireLowercase` | `boolean`          | `true`  | Require `a-z`              |
| `options.requireNumber`    | `boolean`          | `true`  | Require `0-9`              |
| `options.requireSymbol`    | `boolean`          | `true`  | Require a non-alphanumeric |

**Returns** `boolean`

```js
isStrongPassword("Passw0rd!"); // => true
isStrongPassword("password1!"); // => false
isStrongPassword("Passw0rd!", { minLength: 12 }); // => false
isStrongPassword("letmein42", { requireUppercase: false, requireSymbol: false }); // => true
```

#### `getPasswordStrength(password)`

Scores a password from 0 to 4 based on its length, the kinds of characters it uses, and common weak
patterns such as `password`, `123456` or repeated characters. It also returns the individual checks
and suggestions you can show to the user. See [`PasswordStrength`](#passwordstrength).

| Parameter  | Type      | Description  |
| ---------- | --------- | ------------ |
| `password` | `unknown` | The password |

**Returns** `PasswordStrength`

```js
getPasswordStrength("abc");
// => { score: 0, label: "very-weak", checks: { length: false, lowercase: true, uppercase: false, number: false, symbol: false }, suggestions: ["Use at least 8 characters.", "Add an uppercase letter.", "Add a number.", "Add a symbol (e.g. ! @ # $).", "Use 12 or more characters for a stronger password."] }

getPasswordStrength("Summer2024");
// => { score: 2, label: "fair", checks: { length: true, lowercase: true, uppercase: true, number: true, symbol: false }, suggestions: ["Add a symbol (e.g. ! @ # $).", "Use 12 or more characters for a stronger password."] }

getPasswordStrength("Password1!").label; // => "weak"
getPasswordStrength("Tr0ub4dor&3").label; // => "strong"
getPasswordStrength("X9#kq!Lm2$vB7@pz");
// => { score: 4, label: "very-strong", checks: { length: true, lowercase: true, uppercase: true, number: true, symbol: true }, suggestions: [] }
```

### India

#### `validateIndianPAN(pan)`

Checks the format of a PAN: 5 letters, then 4 digits, then 1 letter. Letter case is ignored.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `pan`     | `unknown` | The PAN     |

**Returns** `boolean`

```js
validateIndianPAN("ABCDE1234F"); // => true
validateIndianPAN("abcde1234f"); // => true
validateIndianPAN("ABCD1234F"); // => false
validateIndianPAN(null); // => false
```

#### `isValidAadhaar(aadhaar)`

Checks for 12 digits that do not start with 0 or 1 and pass the Verhoeff checksum. Spaces or hyphens
between digits are allowed.

| Parameter | Type      | Description                           |
| --------- | --------- | ------------------------------------- |
| `aadhaar` | `unknown` | The Aadhaar number (string or number) |

**Returns** `boolean`

```js
isValidAadhaar("234567890124"); // => true
isValidAadhaar("2345 6789 0124"); // => true
isValidAadhaar("2345-6789-0124"); // => true
isValidAadhaar("234567890125"); // => false
isValidAadhaar("123456789012"); // => false
```

#### `isValidGSTIN(gstin)`

Checks a 15-character GSTIN. The rules are:

- the state code is 01–38, 97 or 99;
- characters 3–12 are a PAN;
- the entity number is 1–9 or A–Z;
- the 14th character is `Z`;
- the last character is a valid mod-36 check character.

Letter case is ignored.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `gstin`   | `unknown` | The GSTIN   |

**Returns** `boolean`

```js
isValidGSTIN("27AAPFU0939F1ZV"); // => true
isValidGSTIN("29AAGCB7383J1Z4"); // => true
isValidGSTIN("27AAPFU0939F1ZX"); // => false
isValidGSTIN("40AAPFU0939F1ZV"); // => false
```

#### `isValidIFSC(ifsc)`

Checks an IFSC code: 4 letters for the bank, then `0`, then 6 letters or digits for the branch.
Letter case is ignored.

| Parameter | Type      | Description   |
| --------- | --------- | ------------- |
| `ifsc`    | `unknown` | The IFSC code |

**Returns** `boolean`

```js
isValidIFSC("SBIN0000001"); // => true
isValidIFSC("HDFC0ABC123"); // => true
isValidIFSC("SBIN1000001"); // => false
```

#### `isValidUPI(upiId)`

Checks the format of a UPI ID (VPA) such as `name@bank`. It does not check that the account exists.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `upiId`   | `unknown` | The UPI ID  |

**Returns** `boolean`

```js
isValidUPI("john.doe@okhdfcbank"); // => true
isValidUPI("9876543210@ybl"); // => true
isValidUPI("john@"); // => false
isValidUPI("john doe@ybl"); // => false
```

#### `isValidIndianPincode(pincode)`

Checks for 6 digits where the first digit is 1–9. A single space after the third digit is allowed.

| Parameter | Type      | Description                     |
| --------- | --------- | ------------------------------- |
| `pincode` | `unknown` | The PIN code (string or number) |

**Returns** `boolean`

```js
isValidIndianPincode("110001"); // => true
isValidIndianPincode("110 001"); // => true
isValidIndianPincode(560001); // => true
isValidIndianPincode("011001"); // => false
```

#### `isValidIndianVehicleNumber(vehicleNumber)`

Checks a vehicle registration number in one of two formats:

- **Regular:** a state code, an RTO code of 1–2 digits, a series of 0–3 letters and 4 digits.
- **Bharat (BH) series:** a 2-digit year, `BH`, 4 digits and 1–2 letters.

Spaces, hyphens and letter case are ignored.

| Parameter       | Type      | Description             |
| --------------- | --------- | ----------------------- |
| `vehicleNumber` | `unknown` | The registration number |

**Returns** `boolean`

```js
isValidIndianVehicleNumber("MH12AB1234"); // => true
isValidIndianVehicleNumber("DL 3C AB 1234"); // => true
isValidIndianVehicleNumber("ka-01-a-1234"); // => true
isValidIndianVehicleNumber("22 BH 1234 AB"); // => true
isValidIndianVehicleNumber("XX12AB1234"); // => false
isValidIndianVehicleNumber("MH12AB123"); // => false
```

### Web and network

#### `isValidUUID(uuid, version?)`

Checks an RFC 9562 UUID of versions 1 to 8. The nil UUID (all zeros) and the max UUID (all `f`) are
also accepted. Letter case is ignored. Pass `version` to require a specific version.

| Parameter | Type                          | Description          |
| --------- | ----------------------------- | -------------------- |
| `uuid`    | `unknown`                     | The UUID             |
| `version` | `1 \| 2 \| … \| 8` (optional) | Require this version |

**Returns** `boolean`

```js
isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f"); // => true
isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f", 4); // => true
isValidUUID("9f1c2b4e-3a5d-4c7e-8f90-1a2b3c4d5e6f", 7); // => false
isValidUUID("00000000-0000-0000-0000-000000000000"); // => true
isValidUUID("not-a-uuid"); // => false
```

#### `isValidIPv4(ip)` / `isValidIPv6(ip)` / `isValidIP(ip, version?)`

- `isValidIPv4` checks a dotted-decimal address and rejects leading zeros such as `01.2.3.4`.
- `isValidIPv6` accepts the full form, the compressed form (`::1`) and the IPv4-mapped form
  (`::ffff:192.0.2.1`). Zone IDs such as `%eth0` are not accepted.
- `isValidIP` accepts either version, or only the one you pass as `version`.

| Parameter | Type                | Description          |
| --------- | ------------------- | -------------------- |
| `ip`      | `unknown`           | The address          |
| `version` | `4 \| 6` (optional) | Restrict the version |

**Returns** `boolean`

```js
isValidIPv4("192.168.1.1"); // => true
isValidIPv4("256.1.1.1"); // => false
isValidIPv4("01.2.3.4"); // => false
isValidIPv6("2001:db8::1"); // => true
isValidIPv6("::ffff:192.0.2.1"); // => true
isValidIPv6("1::2::3"); // => false
isValidIP("10.0.0.1"); // => true
isValidIP("10.0.0.1", 6); // => false
```

#### `isValidMACAddress(mac)`

Checks a 48-bit MAC address with colons or hyphens (the same separator throughout), or in Cisco
dotted form.

| Parameter | Type      | Description     |
| --------- | --------- | --------------- |
| `mac`     | `unknown` | The MAC address |

**Returns** `boolean`

```js
isValidMACAddress("01:23:45:67:89:ab"); // => true
isValidMACAddress("01-23-45-67-89-AB"); // => true
isValidMACAddress("0123.4567.89ab"); // => true
isValidMACAddress("01:23-45:67:89:ab"); // => false
```

#### `isValidJWT(token)`

Checks the **structure** of a JWT. The rules are:

- the token has three base64url parts;
- the header is JSON with an `alg` field;
- the payload is a JSON object;
- the signature is base64url, and may be empty only when `alg` is `"none"`.

The signature is **not** verified. Use a JWT library such as `jose` to verify tokens.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `token`   | `unknown` | The token   |

**Returns** `boolean`

```js
isValidJWT(
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c",
); // => true
isValidJWT("abc.def.ghi"); // => false
isValidJWT("only.two"); // => false
```

#### `isValidBase64(value, options?)`

Checks standard Base64 text, which must have correct `=` padding. With `{ urlSafe: true }` it checks
the URL-safe alphabet (`-` and `_`) instead, and padding is optional. Empty strings are rejected.

| Parameter         | Type      | Default | Description                |
| ----------------- | --------- | ------- | -------------------------- |
| `value`           | `unknown` |         | The string                 |
| `options.urlSafe` | `boolean` | `false` | Use the base64url alphabet |

**Returns** `boolean`

```js
isValidBase64("aGVsbG8gd29ybGQ="); // => true
isValidBase64("aGVsbG8gd29ybGQ"); // => false
isValidBase64("aGVsbG8_-w", { urlSafe: true }); // => true
```

#### `isValidHexColor(color)`

Checks a CSS hex colour in the form `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`. The `#` is required.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `color`   | `unknown` | The colour  |

**Returns** `boolean`

```js
isValidHexColor("#1a2b3c"); // => true
isValidHexColor("#FFF"); // => true
isValidHexColor("#1a2b3c80"); // => true
isValidHexColor("1a2b3c"); // => false
isValidHexColor("#12345"); // => false
```

#### `isValidSlug(slug)`

Checks a URL slug: lowercase letters and digits, with single hyphens between words.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `slug`    | `unknown` | The slug    |

**Returns** `boolean`

```js
isValidSlug("my-first-post-2"); // => true
isValidSlug("My-Post"); // => false
isValidSlug("my--post"); // => false
```

#### `isValidJSON(value)`

Returns `true` when a string is valid JSON text. Objects, arrays and primitives all count.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | The string  |

**Returns** `boolean`

```js
isValidJSON('{"a":1}'); // => true
isValidJSON("[1,2,3]"); // => true
isValidJSON("{a:1}"); // => false
isValidJSON({ a: 1 }); // => false
```

#### `isValidSemver(version)`

Checks a Semantic Versioning 2.0.0 string using the official regular expression from semver.org.
A leading `v` is not allowed.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `version` | `unknown` | The version |

**Returns** `boolean`

```js
isValidSemver("1.2.3"); // => true
isValidSemver("1.2.3-beta.1+build.5"); // => true
isValidSemver("v1.2.3"); // => false
isValidSemver("1.2"); // => false
```

### Finance

#### `validateCreditCard(number)`

Checks a card number with the Luhn checksum. The number must have 13–19 digits; spaces and hyphens
between digits are allowed. Pass long numbers as strings, because JavaScript numbers lose precision
above 2^53.

| Parameter | Type      | Description                    |
| --------- | --------- | ------------------------------ |
| `number`  | `unknown` | Card number (string or number) |

**Returns** `boolean`

```js
validateCreditCard("4111 1111 1111 1111"); // => true
validateCreditCard(4111111111111111); // => true
validateCreditCard("4111111111111112"); // => false
validateCreditCard("4111-1111-abcd-1111"); // => false
```

#### `getCreditCardType(number)`

Detects the card network from the first digits of the number (the IIN/BIN). It also works on partial
numbers, so you can use it to show a card logo while the user types. It does **not** check the
length or the Luhn checksum; use `validateCreditCard` for that.

| Parameter | Type      | Description                   |
| --------- | --------- | ----------------------------- |
| `number`  | `unknown` | Card number (full or partial) |

**Returns** `CreditCardType | null`. A `CreditCardType` is one of `"visa"`, `"mastercard"`,
`"amex"`, `"discover"`, `"diners"`, `"jcb"`, `"rupay"`, `"maestro"` or `"unionpay"`.

```js
getCreditCardType("4111 1111 1111 1111"); // => "visa"
getCreditCardType("5555555555554444"); // => "mastercard"
getCreditCardType("2223003122003222"); // => "mastercard"
getCreditCardType("378282246310005"); // => "amex"
getCreditCardType("6521501234567890"); // => "rupay"
getCreditCardType("37"); // => "amex"
getCreditCardType("1234"); // => null
```

#### `isValidIBAN(iban)`

Checks an IBAN against three rules: the country code must appear in the SWIFT IBAN registry, the
length must match that country, and the ISO 7064 mod-97 checksum must pass. Spaces and letter case
are ignored.

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `iban`    | `unknown` | The IBAN    |

**Returns** `boolean`

```js
isValidIBAN("GB82 WEST 1234 5698 7654 32"); // => true
isValidIBAN("DE89370400440532013000"); // => true
isValidIBAN("GB82WEST12345698765433"); // => false
isValidIBAN("XX82WEST12345698765432"); // => false
```

### Geo

#### `isValidLatitude(latitude)` / `isValidLongitude(longitude)` / `isValidCoordinates(latitude, longitude)`

Checks that a latitude is between -90 and 90 and a longitude between -180 and 180. Numbers and
numeric strings are both accepted.

| Parameter   | Type      | Description |
| ----------- | --------- | ----------- |
| `latitude`  | `unknown` | Latitude    |
| `longitude` | `unknown` | Longitude   |

**Returns** `boolean`

```js
isValidLatitude(28.6139); // => true
isValidLatitude("-33.8688"); // => true
isValidLatitude(91); // => false
isValidLongitude(-181); // => false
isValidCoordinates(28.6139, 77.209); // => true
isValidCoordinates(77.209, 200); // => false
```

#### `isValidPostalCode(code, country)`

Checks the format of a postal code for India (`IN`), the United States (`US`, ZIP or ZIP+4), the
United Kingdom (`GB`) or Canada (`CA`). The country code is case-insensitive. Other countries return
`false`.

| Parameter | Type                           | Description      |
| --------- | ------------------------------ | ---------------- |
| `code`    | `string \| number`             | The postal code  |
| `country` | `"IN" \| "US" \| "GB" \| "CA"` | ISO country code |

**Returns** `boolean`

```js
isValidPostalCode("110001", "IN"); // => true
isValidPostalCode("90210-1234", "US"); // => true
isValidPostalCode("SW1A 1AA", "GB"); // => true
isValidPostalCode("K1A 0B1", "CA"); // => true
isValidPostalCode("9021", "US"); // => false
```

## Result shapes

### `DateDifferenceResult`

```ts
interface DateDifferenceResult {
  // success
  days?: number; // total whole days
  hours?: number; // 0-23, after removing whole days
  minutes?: number; // 0-59
  seconds?: number; // 0-59
  totalDays?: number; // whole units
  totalHours?: number;
  totalMinutes?: number;
  totalSeconds?: number;
  totalMilliseconds?: number;
  // failure
  status?: number; // 400 | 404
  error?: string; // "error"
  message?: string;
}
```

| Situation                    | `status` | `message`                                      |
| ---------------------------- | -------- | ---------------------------------------------- |
| `endDate` missing            | `404`    | `"End date is required"`                       |
| A date cannot be parsed      | `400`    | `"Invalid date format"`                        |
| `endDate` before `startDate` | `404`    | `"End date should be greater than start date"` |

To tell the two cases apart, check `"status" in result` or `result.days !== undefined`.

### `PasswordStrength`

```ts
interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "very-weak" | "weak" | "fair" | "strong" | "very-strong";
  checks: {
    length: boolean; // at least 8 characters
    lowercase: boolean;
    uppercase: boolean;
    number: boolean;
    symbol: boolean; // anything that is not an ASCII letter or digit
  };
  suggestions: string[]; // empty when there is nothing to improve
}
```

### Other exported types

`DateInput`, `LanguageDetectionResult`, `PasswordChecks`, `PasswordStrengthLabel`,
`StrongPasswordOptions`, `CreditCardType`, `PostalCodeCountry`, `IPVersion`, `UUIDVersion`,
`Base64Options`, `MixedType`.

## Framework recipes

### React form

```tsx
import { useState } from "react";
import { isValidEmail, getPasswordStrength } from "check-javascript-typescript-validations";

export function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const strength = getPasswordStrength(password);
  const emailError = email && !isValidEmail(email) ? "Enter a valid email" : "";

  return (
    <form>
      <input value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!emailError} />
      {emailError && <p role="alert">{emailError}</p>}

      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <meter min={0} max={4} value={strength.score} />
      <span>{strength.label}</span>
      <ul>
        {strength.suggestions.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>

      <button disabled={!isValidEmail(email) || strength.score < 3}>Sign up</button>
    </form>
  );
}
```

### React Native `TextInput`

```tsx
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { getCreditCardType, validateCreditCard } from "check-javascript-typescript-validations";

export function CardNumberField() {
  const [number, setNumber] = useState("");
  const brand = getCreditCardType(number); // updates while the user types
  const complete = validateCreditCard(number);

  return (
    <View>
      <TextInput
        keyboardType="number-pad"
        value={number}
        onChangeText={setNumber}
        placeholder="Card number"
      />
      <Text>{brand ?? "Unknown card"}</Text>
      {number.length >= 13 && !complete && (
        <Text style={{ color: "red" }}>Invalid card number</Text>
      )}
    </View>
  );
}
```

The package does not need any Node.js built-ins, so it runs on Hermes. `deepClone` falls back to JSON
when `structuredClone` is not available.

### Express

```ts
import express from "express";
import {
  isValidEmail,
  isValidIndianPincode,
  validateIndianPAN,
} from "check-javascript-typescript-validations";

const app = express();
app.use(express.json());

app.post("/customers", (req, res) => {
  const { email, pan, pincode } = req.body ?? {};
  const errors: Record<string, string> = {};
  if (!isValidEmail(email)) errors.email = "Invalid email";
  if (!validateIndianPAN(pan)) errors.pan = "Invalid PAN";
  if (!isValidIndianPincode(pincode)) errors.pincode = "Invalid PIN code";

  if (Object.keys(errors).length) return res.status(400).json({ errors });
  res.status(201).json({ ok: true });
});
```

### NestJS pipe

```ts
import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { isValidUUID } from "check-javascript-typescript-validations";

@Injectable()
export class UuidV7Pipe implements PipeTransform<string, string> {
  transform(value: string) {
    if (!isValidUUID(value, 7)) throw new BadRequestException("id must be a UUID v7");
    return value;
  }
}

// @Get(":id") findOne(@Param("id", UuidV7Pipe) id: string) { ... }
```

### Next.js server action

```ts
"use server";

import { isValidEmail, isValidGSTIN } from "check-javascript-typescript-validations";

export async function registerBusiness(_prev: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const gstin = String(formData.get("gstin") ?? "").trim();

  if (!isValidEmail(email)) return { error: "Please enter a valid email." };
  if (!isValidGSTIN(gstin)) return { error: "Please enter a valid GSTIN." };

  // ...save to the database
  return { error: null };
}
```

### Zod

```ts
import { z } from "zod";
import {
  isValidIBAN,
  isValidAadhaar,
  isStrongPassword,
} from "check-javascript-typescript-validations";

const schema = z.object({
  iban: z.string().refine((v) => isValidIBAN(v), { message: "Invalid IBAN" }),
  aadhaar: z.string().refine((v) => isValidAadhaar(v), { message: "Invalid Aadhaar number" }),
  password: z.string().refine((v) => isStrongPassword(v), { message: "Password is too weak" }),
});

schema.safeParse({ iban: "GB82WEST12345698765432", aadhaar: "234567890124", password: "Passw0rd!" })
  .success; // => true
```

### Yup

```ts
import * as yup from "yup";
import { isValidIFSC, isValidUPI } from "check-javascript-typescript-validations";

const schema = yup.object({
  ifsc: yup
    .string()
    .required()
    .test("ifsc", "Invalid IFSC code", (v) => isValidIFSC(v)),
  upi: yup
    .string()
    .required()
    .test("upi", "Invalid UPI ID", (v) => isValidUPI(v)),
});

schema.isValidSync({ ifsc: "SBIN0000001", upi: "john@oksbi" }); // => true
```

Wrap validators in an arrow function, as above. Zod and Yup call the test function with extra
arguments (Yup passes a context object), and those must not reach optional parameters such as
`version` in `isValidUUID`.

## Migrating from v1 to v2

Version 2.0.0 fixes several bugs in ways that change results. Review each item below.

**1. `differenceOfTwoDates` returns total days.**

```js
// v1
differenceOfTwoDates("2024-01-01", "2025-01-01"); // { days: 0, hours: 0, minutes: 0, seconds: 0 }  ❌
// v2
differenceOfTwoDates("2024-01-01", "2025-01-01").days; // => 366
```

If you need calendar months or years, use `calculateAge` for whole years or a date library for
calendar arithmetic. The result also includes `totalHours`, `totalMinutes` and the other totals.

**2. `removeDuplicatesAndSortArray` removes duplicates, and sorting no longer mutates the input.**

```js
// v1: [1, 2, 3, 3, 5, 5, 8], and the input array was sorted in place
// v2:
removeDuplicatesAndSortArray([5, 3, 8, 1, 2, 3, 5]); // => [1, 2, 3, 5, 8]
```

If your code relied on `sortArray(arr)` sorting `arr` in place, assign the result:
`arr = sortArray(arr)`.

**3. Import from the package root only.** The new `exports` map blocks deep imports.

```js
// v1
const { detectLanguage } = require("check-javascript-typescript-validations/dist/languageCheck");
// v2
const { detectLanguage } = require("check-javascript-typescript-validations");
```

**4. `moment` is no longer installed.** If your app imported `moment` because this package
installed it, add it to your own dependencies. `YYYY-MM-DD` strings are now read as UTC midnight,
where v1 used local time through moment. Differences between two date-only strings are therefore
always whole days.

**5. Stricter validators.**

| Call                                   | v1                            | v2                                                          |
| -------------------------------------- | ----------------------------- | ----------------------------------------------------------- |
| `checkIsNumber(NaN)`                   | `true`                        | `false`                                                     |
| `isValidDate("2024-02-31")`            | `true`                        | `false`                                                     |
| `isValidEmail("a+b@x.com")`            | `false`                       | `true`                                                      |
| `variableIsEmpty(0)`                   | throws                        | `false`                                                     |
| `compareTwoStrings("a", 1)`            | throws                        | `false`                                                     |
| `validateCreditCard(4111111111111111)` | throws                        | `true`                                                      |
| `validateCreditCard("4111-abcd-…")`    | ignored the letters           | `false`                                                     |
| `validateIndianPAN(null)`              | throws                        | `false`                                                     |
| `validateUsername(12345)`              | `true`                        | `false`                                                     |
| `detectLanguage({})`                   | `"Unknown language detected"` | `{ name: "Unknown language detected", country: "Unknown" }` |
| `detectLanguage("Hello world 2")`      | `{ name: "chakma", … }`       | `{ name: "english", … }`                                    |
| `checkDataEmptyOrNot(new Date())`      | `true`                        | `false`                                                     |

**6. Runtime requirements.** The package targets ES2018 and needs Node.js 18 or newer. The ES5
build has been removed; if you still support very old browsers, transpile the package with your
bundler.

The full list is in the [CHANGELOG](./CHANGELOG.md).

## Limitations and FAQ

**Does it check that an email, UPI ID, IBAN or GSTIN actually exists?**
No. Every function checks format and checksums only, and none of them make network requests. A
valid result means "well-formed", not "registered" or "active".

**How accurate is `detectLanguage`?**
It checks which Unicode ranges the characters belong to; it is not a statistical language model.
It identifies scripts (Devanagari, Cyrillic, Arabic, Han and so on) reliably. Languages written in
the Latin alphabet are guessed from their accented letters, and the first match wins. For example,
German text with `ü` is reported as `spanish`, because the Spanish set also contains `ü`. Plain
ASCII text is reported as `english`.

**Is `getPasswordStrength` a replacement for zxcvbn?**
No. It is a lightweight heuristic with no dictionary download. For high-security sign-up flows, use
a full estimator such as zxcvbn as well, and check passwords against breached-password lists on the
server.

**How exact is `getCreditCardType`?**
It uses published IIN ranges. RuPay ranges are an approximation: 508500–508999, 606985–607984,
608001–608500, 652150–653149 and 817200–820199. RuPay–JCB co-branded cards use JCB's range
(3528–3589), so they are reported as `"jcb"`. Card networks change their ranges from time to time.

**Is `isValidJWT` enough to trust a token?**
No. It checks the structure only. Always verify the signature on the server with a JWT library.

**Which state codes do `isValidGSTIN` and `isValidIndianVehicleNumber` accept?**
`isValidGSTIN` accepts GST state codes 01–38, 97 (other territory) and 99 (centre jurisdiction).
`isValidIndianVehicleNumber` accepts current RTO state and union-territory codes, both the old and
new codes where a code changed (for example `OR`/`OD` and `TS`/`TG`), and the BH series.

**Why are `YYYY-MM-DD` strings treated as UTC?**
That is how JavaScript's `Date` parses them. It also keeps day differences independent of the
server's time zone and daylight-saving changes. Strings that include a time but no offset (such as
`2024-01-01T10:00`) are parsed in local time, as `Date` does.

## Contributing

Issues and pull requests are welcome at
[github.com/techhoney15/validations-npm](https://github.com/techhoney15/validations-npm).

```bash
npm install
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Vitest
npm run build       # tsup: ESM, CommonJS and type declarations in dist/
npm run check:pkg   # publint and Are The Types Wrong
npm run format      # Prettier
```

Releases are published from GitHub Actions when a `v*` tag is pushed. The workflow uses npm trusted
publishing with provenance (see `.github/workflows/publish.yml`).

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## License

[ISC](./LICENSE) © Honey Kumar
