import { describe, expect, it } from "vitest";
import {
  calculateAge,
  differenceOfTwoDates,
  isDateAfter,
  isDateBefore,
  isDateBetween,
} from "../src";

describe("differenceOfTwoDates", () => {
  it("returns total days across years (v1 returned 0)", () => {
    expect(differenceOfTwoDates("2024-01-01", "2025-01-01")).toMatchObject({
      days: 366,
      hours: 0,
      totalDays: 366,
    });
  });
  it("returns total days across months (v1 returned 9)", () => {
    expect(differenceOfTwoDates("2024-01-01", "2024-02-10")).toEqual({
      days: 40,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 40,
      totalHours: 960,
      totalMinutes: 57600,
      totalSeconds: 3456000,
      totalMilliseconds: 3456000000,
    });
  });
  it("returns remaining hours, minutes and seconds", () => {
    expect(differenceOfTwoDates("2024-01-01T00:00:00Z", "2024-01-02T03:04:05Z")).toMatchObject({
      days: 1,
      hours: 3,
      minutes: 4,
      seconds: 5,
      totalHours: 27,
      totalSeconds: 97445,
    });
  });
  it("is not affected by daylight saving time for date-only strings", () => {
    expect(differenceOfTwoDates("2024-03-01", "2024-04-01")).toMatchObject({ days: 31, hours: 0 });
    expect(differenceOfTwoDates("2024-10-01", "2024-11-30")).toMatchObject({ days: 60, hours: 0 });
  });
  it("accepts Date objects and timestamps", () => {
    const start = new Date("2024-01-01T00:00:00Z");
    expect(differenceOfTwoDates(start, start.getTime() + 90_000)).toMatchObject({
      days: 0,
      minutes: 1,
      seconds: 30,
    });
    expect(differenceOfTwoDates(start, start)).toMatchObject({ days: 0, totalMilliseconds: 0 });
  });
  it("defaults the start date to now", () => {
    const result = differenceOfTwoDates(undefined, new Date(Date.now() + 2 * 86_400_000 + 5000));
    expect(result.days).toBe(2);
  });
  it("keeps the v1 error shapes", () => {
    expect(differenceOfTwoDates("2024-01-01", undefined as unknown as string)).toEqual({
      status: 404,
      error: "error",
      message: "End date is required",
    });
    expect(differenceOfTwoDates("nope", "2024-01-01")).toEqual({
      status: 400,
      error: "error",
      message: "Invalid date format",
    });
    expect(differenceOfTwoDates("2024-01-01", "2024-02-31")).toMatchObject({ status: 400 });
    expect(differenceOfTwoDates("2024-02-01", "2024-01-01")).toEqual({
      status: 404,
      error: "error",
      message: "End date should be greater than start date",
    });
  });
});

describe("isDateBefore / isDateAfter", () => {
  it("compares dates", () => {
    expect(isDateBefore("2024-01-01", "2024-01-02")).toBe(true);
    expect(isDateBefore("2024-01-02", "2024-01-01")).toBe(false);
    expect(isDateBefore("2024-01-01", "2024-01-01")).toBe(false);
    expect(isDateAfter("2024-01-02", new Date("2024-01-01"))).toBe(true);
    expect(isDateAfter("2024-01-01", "2024-01-01")).toBe(false);
  });
  it("returns false for invalid dates", () => {
    expect(isDateBefore("invalid", "2024-01-01")).toBe(false);
    expect(isDateAfter("2024-01-01", null as unknown as string)).toBe(false);
  });
});

describe("isDateBetween", () => {
  it("is inclusive by default", () => {
    expect(isDateBetween("2024-01-15", "2024-01-01", "2024-01-31")).toBe(true);
    expect(isDateBetween("2024-01-01", "2024-01-01", "2024-01-31")).toBe(true);
    expect(isDateBetween("2024-01-01", "2024-01-01", "2024-01-31", false)).toBe(false);
    expect(isDateBetween("2024-02-01", "2024-01-01", "2024-01-31")).toBe(false);
  });
  it("accepts the range in either order and rejects invalid input", () => {
    expect(isDateBetween("2024-01-15", "2024-01-31", "2024-01-01")).toBe(true);
    expect(isDateBetween("bad", "2024-01-01", "2024-01-31")).toBe(false);
  });
});

describe("calculateAge", () => {
  it("counts completed years", () => {
    expect(calculateAge("1990-06-15", "2024-06-14")).toBe(33);
    expect(calculateAge("1990-06-15", "2024-06-15")).toBe(34);
    expect(calculateAge(new Date(2000, 0, 15), new Date(2024, 0, 14, 23))).toBe(23);
  });
  it("handles 29 February birthdays", () => {
    expect(calculateAge("2000-02-29", "2001-02-28")).toBe(0);
    expect(calculateAge("2000-02-29", "2001-03-01")).toBe(1);
    expect(calculateAge("2000-02-29", "2004-02-29")).toBe(4);
  });
  it("defaults to today", () => {
    const tenYearsAgo = new Date(new Date().getFullYear() - 10, 0, 1);
    expect(calculateAge(tenYearsAgo)).toBe(10);
  });
  it("returns null for invalid or future dates of birth", () => {
    expect(calculateAge("2030-01-01", "2024-01-01")).toBeNull();
    expect(calculateAge("not a date")).toBeNull();
    expect(calculateAge("2024-02-30")).toBeNull();
  });
});
