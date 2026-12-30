import { describe, expect, it } from "vitest";
import {
  exactDifference,
  formatHistoricalDate,
  formatHistoricalRange,
  parseYearQuery,
  toDayIndex,
  wholeYearsBetween,
} from "./historicalDate";

const bce = (year: number, precision: "year" | "approximate" | "traditional" = "year") =>
  ({ era: "BCE" as const, year, precision });
const ce = (
  year: number,
  month?: number,
  day?: number,
  precision: "exact" | "year" = month ? "exact" : "year",
) => ({ era: "CE" as const, year, month, day, precision });

describe("historicalDate", () => {
  it("formats BCE years without negatives or year zero", () => {
    expect(formatHistoricalDate(bce(1200, "approximate"))).toBe("c. 1200 BCE");
    expect(formatHistoricalDate(bce(776, "traditional"))).toBe("776 BCE");
  });

  it("formats exact CE dates and ranges", () => {
    expect(formatHistoricalDate(ce(1969, 7, 20))).toBe("20 July 1969");
    expect(formatHistoricalRange(ce(1914, 7, 28), ce(1918, 11, 11))).toBe("1914–1918");
  });

  it("treats 1 BCE as immediately before 1 CE", () => {
    expect(toDayIndex(bce(1)) + 365).toBeLessThanOrEqual(toDayIndex(ce(1)));
    expect(wholeYearsBetween(bce(1), ce(1))).toBe(1);
    expect(wholeYearsBetween(bce(2), ce(2))).toBe(3);
  });

  it("computes whole-year gaps used by the sample wars", () => {
    expect(wholeYearsBetween(ce(1914), ce(1939))).toBe(25);
    expect(wholeYearsBetween(ce(1918), ce(1939))).toBe(21);
  });

  it("computes exact month and day differences", () => {
    expect(exactDifference(ce(1969, 7, 20), ce(2026, 12, 26))).toEqual({
      years: 57,
      months: 5,
      days: 6,
    });
  });

  it("parses year queries including BCE", () => {
    expect(parseYearQuery("1969")).toEqual(ce(1969));
    expect(parseYearQuery("1200 BCE")).toEqual(bce(1200));
    expect(parseYearQuery("776 BCE")).toEqual(bce(776));
    expect(parseYearQuery("Newton")).toBeNull();
  });

  it("rejects year zero in parseYearQuery", () => {
    expect(parseYearQuery("0")).toBeNull();
    expect(parseYearQuery("0 BCE")).toBeNull();
    expect(parseYearQuery("0 CE")).toBeNull();
  });

  it("formats mixed BCE–CE year-level ranges with era labels", () => {
    expect(formatHistoricalRange(bce(1200), ce(1))).toBe("1200 BCE–1");
    expect(formatHistoricalRange(bce(500, "approximate"), ce(100))).toBe("c. 500 BCE–100");
    expect(formatHistoricalRange(ce(100), bce(50))).toBe("100–50 BCE");
  });

  it("exactDifference across the BCE/CE boundary skips year zero", () => {
    expect(exactDifference(bce(1), ce(1))).toEqual({ years: 1, months: 0, days: 0 });
  });
});