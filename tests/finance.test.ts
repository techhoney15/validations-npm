import { describe, expect, it } from "vitest";
import { getCreditCardType, isValidIBAN } from "../src";

describe("isValidIBAN", () => {
  it.each([
    "GB82 WEST 1234 5698 7654 32",
    "GB82WEST12345698765432",
    "DE89370400440532013000",
    "FR1420041010050500013M02606",
    "NL91ABNA0417164300",
    "BE68539007547034",
    "gb82west12345698765432",
  ])("accepts %s", (iban) => expect(isValidIBAN(iban)).toBe(true));
  it.each([
    "GB82WEST12345698765433", // bad checksum
    "GB82WEST1234569876543", // wrong length for GB
    "XX82WEST12345698765432", // unknown country
    "GB82-WEST-1234-5698-7654-32",
    "",
    null,
    12345,
  ])("rejects %s", (iban) => expect(isValidIBAN(iban)).toBe(false));
});

describe("getCreditCardType", () => {
  it.each([
    ["4111111111111111", "visa"],
    ["4111 1111 1111 1111", "visa"],
    ["5555555555554444", "mastercard"],
    ["2223003122003222", "mastercard"],
    ["378282246310005", "amex"],
    ["371449635398431", "amex"],
    ["6011111111111117", "discover"],
    ["6445644564456445", "discover"],
    ["30569309025904", "diners"],
    ["3589000000000000", "jcb"],
    ["3530111333300000", "jcb"],
    ["3566002020360505", "jcb"],
    ["6521501234567890", "rupay"],
    ["6070001234567890", "rupay"],
    ["5085001234567890", "rupay"],
    ["8172001234567890", "rupay"],
    ["6200000000000005", "unionpay"],
    ["6759649826438453", "maestro"],
    ["5018000000000009", "maestro"],
  ])("detects %s as %s", (number, type) => expect(getCreditCardType(number)).toBe(type));
  it("works with partial input and numbers", () => {
    expect(getCreditCardType("4")).toBe("visa");
    expect(getCreditCardType("37")).toBe("amex");
    expect(getCreditCardType(5555555555554444)).toBe("mastercard");
  });
  it("returns null for unknown or invalid input", () => {
    expect(getCreditCardType("0000000000000000")).toBeNull();
    expect(getCreditCardType("1234")).toBeNull();
    expect(getCreditCardType("4111abcd")).toBeNull();
    expect(getCreditCardType("")).toBeNull();
    expect(getCreditCardType(null)).toBeNull();
    expect(getCreditCardType(undefined)).toBeNull();
  });
});
