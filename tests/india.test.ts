import { describe, expect, it } from "vitest";
import {
  isValidAadhaar,
  isValidGSTIN,
  isValidIFSC,
  isValidIndianPincode,
  isValidIndianVehicleNumber,
  isValidUPI,
} from "../src";

describe("isValidAadhaar", () => {
  it.each(["234567890124", "2345 6789 0124", "2345-6789-0124", "499118665246", "999999999999"])(
    "accepts %s",
    (value) => expect(isValidAadhaar(value)).toBe(true),
  );
  it.each([
    "234567890125", // bad checksum
    "123456789012", // starts with 1
    "034567890124", // starts with 0
    "23456789012", // 11 digits
    "2345678901245", // 13 digits
    "2345a6789012",
    " 234567890124",
    "",
  ])("rejects %s", (value) => expect(isValidAadhaar(value)).toBe(false));
  it("accepts numbers and rejects nullish values", () => {
    expect(isValidAadhaar(234567890124)).toBe(true);
    expect(isValidAadhaar(null)).toBe(false);
    expect(isValidAadhaar(undefined)).toBe(false);
  });
});

describe("isValidGSTIN", () => {
  it.each(["27AAPFU0939F1ZV", "29AAGCB7383J1Z4", "27aapfu0939f1zv"])("accepts %s", (value) =>
    expect(isValidGSTIN(value)).toBe(true),
  );
  it.each([
    "27AAPFU0939F1ZX", // bad checksum
    "40AAPFU0939F1ZV", // unknown state code
    "27AAPFU0939F1AV", // 14th character must be Z
    "27AAPFU0939F0ZV", // entity number cannot be 0
    "27AAPFU0939F1Z",
    "",
    null,
    123,
  ])("rejects %s", (value) => expect(isValidGSTIN(value)).toBe(false));
});

describe("isValidIFSC", () => {
  it("validates IFSC codes", () => {
    expect(isValidIFSC("SBIN0000001")).toBe(true);
    expect(isValidIFSC("HDFC0ABC123")).toBe(true);
    expect(isValidIFSC("sbin0000001")).toBe(true);
    expect(isValidIFSC("SBIN1000001")).toBe(false);
    expect(isValidIFSC("SBI00000001")).toBe(false);
    expect(isValidIFSC("SBIN000001")).toBe(false);
    expect(isValidIFSC(null)).toBe(false);
  });
});

describe("isValidUPI", () => {
  it.each(["john.doe@okhdfcbank", "9876543210@ybl", "user_1-a@paytm", "ab@upi"])(
    "accepts %s",
    (value) => expect(isValidUPI(value)).toBe(true),
  );
  it.each(["john", "@ybl", "a@ybl", "john@", "john@1bank", "john doe@ybl", "john@ok.hdfc", null])(
    "rejects %s",
    (value) => expect(isValidUPI(value)).toBe(false),
  );
});

describe("isValidIndianPincode", () => {
  it("validates PIN codes", () => {
    expect(isValidIndianPincode("110001")).toBe(true);
    expect(isValidIndianPincode("110 001")).toBe(true);
    expect(isValidIndianPincode(560001)).toBe(true);
    expect(isValidIndianPincode("011001")).toBe(false);
    expect(isValidIndianPincode("11001")).toBe(false);
    expect(isValidIndianPincode("1100011")).toBe(false);
    expect(isValidIndianPincode(null)).toBe(false);
  });
});

describe("isValidIndianVehicleNumber", () => {
  it.each([
    "MH12AB1234",
    "DL 3C AB 1234",
    "KA-01-A-1234",
    "tn 09 bz 0001",
    "GJ011234",
    "22BH1234AB",
    "21 BH 0001 A",
  ])("accepts %s", (value) => expect(isValidIndianVehicleNumber(value)).toBe(true));
  it.each([
    "XX12AB1234", // unknown state
    "MH00AB1234", // RTO 00
    "MH12AB0000",
    "MH12ABCD1234",
    "MH12AB123",
    "22BH1234IO", // I and O are not used in BH series
    "",
    null,
  ])("rejects %s", (value) => expect(isValidIndianVehicleNumber(value)).toBe(false));
});
