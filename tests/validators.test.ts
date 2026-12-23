import { describe, expect, it } from "vitest";
import {
  checkDataEmptyOrNot,
  checkIsNumber,
  compareTwoStrings,
  deepClone,
  deepCloneArray,
  isNumeric,
  isValidDate,
  isValidEmail,
  isValidPhoneNumber,
  removeDuplicatesAndSortArray,
  removeDuplicatesFromArray,
  sortArray,
  validateCreditCard,
  validateIndianPAN,
  validateURL,
  validateUsername,
  variableIsEmpty,
} from "../src";

describe("isValidEmail", () => {
  it.each(["a+b@x.com", "user@mail.example.co.in", "first.last@domain.io", "x_y-z@sub-domain.org"])(
    "accepts %s",
    (email) => expect(isValidEmail(email)).toBe(true),
  );
  it.each([
    "a..b@x.com",
    ".a@x.com",
    "a.@x.com",
    "a@b.c",
    "a@b",
    "a@-b.com",
    "@x.com",
    "a b@x.com",
    "",
  ])("rejects %s", (email) => expect(isValidEmail(email)).toBe(false));
  it("rejects non-strings", () => {
    expect(isValidEmail(null)).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
    expect(isValidEmail(123)).toBe(false);
  });
});

describe("deepClone / deepCloneArray", () => {
  it("keeps Dates and creates new references", () => {
    const date = new Date(2020, 0, 1);
    const source = [date, { nested: { a: 1 } }];
    const clone = deepCloneArray(source);
    expect(clone[0]).toBeInstanceOf(Date);
    expect(clone[0]).not.toBe(date);
    expect(clone).toEqual(source);
    (clone[1] as { nested: { a: number } }).nested.a = 2;
    expect((source[1] as { nested: { a: number } }).nested.a).toBe(1);
  });
  it("clones Maps and returns primitives as-is", () => {
    const map = new Map([["a", 1]]);
    expect(deepClone(map)).not.toBe(map);
    expect(deepClone(map).get("a")).toBe(1);
    expect(deepClone(5)).toBe(5);
    expect(deepClone(null)).toBe(null);
  });
  it("falls back to JSON for values structuredClone cannot handle", () => {
    expect(deepClone({ a: 1, fn: () => 1 })).toEqual({ a: 1 });
  });
});

describe("variableIsEmpty", () => {
  it("does not throw for non-strings (v1 bug)", () => {
    expect(variableIsEmpty(0)).toBe(false);
    expect(variableIsEmpty({})).toBe(false);
    expect(variableIsEmpty([])).toBe(false);
    expect(variableIsEmpty(false)).toBe(false);
  });
  it("detects empty values", () => {
    expect(variableIsEmpty(null)).toBe(true);
    expect(variableIsEmpty(undefined)).toBe(true);
    expect(variableIsEmpty("")).toBe(true);
    expect(variableIsEmpty("   ")).toBe(true);
    expect(variableIsEmpty("a")).toBe(false);
  });
});

describe("checkIsNumber / isNumeric", () => {
  it("rejects NaN and Infinity (v1 bug)", () => {
    expect(checkIsNumber(NaN)).toBe(false);
    expect(checkIsNumber(Infinity)).toBe(false);
    expect(checkIsNumber(-Infinity)).toBe(false);
  });
  it("accepts finite numbers only", () => {
    expect(checkIsNumber(0)).toBe(true);
    expect(checkIsNumber(-1.5)).toBe(true);
    expect(checkIsNumber("5")).toBe(false);
    expect(checkIsNumber(null)).toBe(false);
  });
  it.each(["42", "-3.14", "+1", "1e3", ".5", "5.", 7])("isNumeric accepts %s", (v) =>
    expect(isNumeric(v)).toBe(true),
  );
  it.each(["", " ", "abc", "1,000", "0x10", "Infinity", NaN, null, undefined, {}])(
    "isNumeric rejects %s",
    (v) => expect(isNumeric(v)).toBe(false),
  );
});

describe("isValidPhoneNumber", () => {
  it("validates E.164-like numbers", () => {
    expect(isValidPhoneNumber("+919876543210")).toBe(true);
    expect(isValidPhoneNumber(9876543210)).toBe(true);
    expect(isValidPhoneNumber("12345")).toBe(false);
    expect(isValidPhoneNumber("12345", 5)).toBe(true);
    expect(isValidPhoneNumber("0123456789")).toBe(false);
    expect(isValidPhoneNumber(null as unknown as string)).toBe(false);
  });
});

describe("isValidDate", () => {
  it("rejects impossible calendar dates (v1 bug)", () => {
    expect(isValidDate("2024-02-31")).toBe(false);
    expect(isValidDate("2023-02-29")).toBe(false);
    expect(isValidDate("2024-13-01")).toBe(false);
    expect(isValidDate("2024-04-31T10:00:00Z")).toBe(false);
  });
  it("accepts real dates", () => {
    expect(isValidDate("2024-02-29")).toBe(true);
    expect(isValidDate("2024-02-29T10:00:00Z")).toBe(true);
    expect(isValidDate(new Date())).toBe(true);
    expect(isValidDate(0)).toBe(true);
  });
  it("rejects invalid input", () => {
    expect(isValidDate("not a date")).toBe(false);
    expect(isValidDate("")).toBe(false);
    expect(isValidDate(null)).toBe(false);
    expect(isValidDate(undefined)).toBe(false);
    expect(isValidDate(new Date("x"))).toBe(false);
    expect(isValidDate(NaN)).toBe(false);
  });
});

describe("array helpers", () => {
  it("removeDuplicatesAndSortArray actually removes duplicates (v1 bug)", () => {
    expect(removeDuplicatesAndSortArray([5, 3, 8, 1, 2, 3, 5])).toEqual([1, 2, 3, 5, 8]);
    expect(removeDuplicatesAndSortArray(["b", "a", "b"], false)).toEqual(["b", "a"]);
  });
  it("sortArray does not mutate its input (v1 bug)", () => {
    const input = [3, 1, 2];
    expect(sortArray(input)).toEqual([1, 2, 3]);
    expect(sortArray(input, false)).toEqual([3, 2, 1]);
    expect(input).toEqual([3, 1, 2]);
  });
  it("removeDuplicatesFromArray keeps first occurrence and handles NaN", () => {
    const input = [1, 2, 1, NaN, NaN];
    expect(removeDuplicatesFromArray(input)).toEqual([1, 2, NaN]);
    expect(input).toHaveLength(5);
  });
  it("returns [] for non-arrays", () => {
    expect(removeDuplicatesFromArray(null as unknown as number[])).toEqual([]);
    expect(sortArray(undefined as unknown as number[])).toEqual([]);
  });
});

describe("compareTwoStrings", () => {
  it("does not throw for mixed types (v1 bug)", () => {
    expect(compareTwoStrings("a", 1)).toBe(false);
    expect(compareTwoStrings(1, "a")).toBe(false);
    expect(compareTwoStrings(null, undefined)).toBe(false);
  });
  it("compares strings", () => {
    expect(compareTwoStrings("hello", "hello")).toBe(true);
    expect(compareTwoStrings("hello", "Hello")).toBe(false);
    expect(compareTwoStrings("", "")).toBe(false);
  });
});

describe("checkDataEmptyOrNot", () => {
  it("detects empty data", () => {
    for (const value of [null, undefined, "", "  ", [], {}, new Map(), new Set()]) {
      expect(checkDataEmptyOrNot(value)).toBe(true);
    }
  });
  it("treats non-plain objects and primitives as non-empty", () => {
    for (const value of [0, false, "a", [1], { a: 1 }, new Date()]) {
      expect(checkDataEmptyOrNot(value)).toBe(false);
    }
  });
});

describe("validateUsername", () => {
  it("validates usernames", () => {
    expect(validateUsername("john_doe")).toBe(true);
    expect(validateUsername("jo")).toBe(false);
    expect(validateUsername("john doe")).toBe(false);
    expect(validateUsername("a".repeat(17))).toBe(false);
    expect(validateUsername("ab", 2, 4)).toBe(true);
    expect(validateUsername(12345)).toBe(false);
    expect(validateUsername(null)).toBe(false);
  });
});

describe("validateURL", () => {
  it("validates URLs", () => {
    expect(validateURL("https://example.com/path?q=1")).toBe(true);
    expect(validateURL("example.com")).toBe(false);
    expect(validateURL("")).toBe(false);
    expect(validateURL(null)).toBe(false);
  });
});

describe("validateCreditCard", () => {
  it("accepts numbers as well as strings (v1 bug)", () => {
    expect(validateCreditCard(4111111111111111)).toBe(true);
  });
  it("validates with Luhn", () => {
    expect(validateCreditCard("4111 1111 1111 1111")).toBe(true);
    expect(validateCreditCard("4111-1111-1111-1111")).toBe(true);
    expect(validateCreditCard("4111111111111112")).toBe(false);
    expect(validateCreditCard("4111abcd11111111")).toBe(false);
    expect(validateCreditCard("123")).toBe(false);
    expect(validateCreditCard(null)).toBe(false);
    expect(validateCreditCard(undefined)).toBe(false);
  });
});

describe("validateIndianPAN", () => {
  it("does not throw for null (v1 bug)", () => {
    expect(validateIndianPAN(null)).toBe(false);
    expect(validateIndianPAN(undefined)).toBe(false);
    expect(validateIndianPAN(12345)).toBe(false);
  });
  it("validates PAN format", () => {
    expect(validateIndianPAN("ABCDE1234F")).toBe(true);
    expect(validateIndianPAN("abcde1234f")).toBe(true);
    expect(validateIndianPAN("ABCD1234F")).toBe(false);
  });
});
