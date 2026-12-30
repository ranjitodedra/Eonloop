import { describe, expect, it } from "vitest";
import {
  formatPersonalEventDateInput,
  parsePersonalEventDate,
} from "./parsePersonalEventDate";

describe("parsePersonalEventDate", () => {
  it("parses a CE year", () => {
    expect(parsePersonalEventDate("1998")).toEqual({
      ok: true,
      start: { era: "CE", year: 1998, precision: "year" },
      end: { era: "CE", year: 1998, precision: "year" },
    });
  });

  it("parses an exact CE date", () => {
    expect(parsePersonalEventDate("20 July 1969")).toEqual({
      ok: true,
      start: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
      end: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
    });
  });

  it("parses a CE year range with en-dash", () => {
    expect(parsePersonalEventDate("1914–1918")).toEqual({
      ok: true,
      start: { era: "CE", year: 1914, precision: "year" },
      end: { era: "CE", year: 1918, precision: "year" },
    });
  });

  it("parses a BCE year", () => {
    expect(parsePersonalEventDate("1200 BCE")).toEqual({
      ok: true,
      start: { era: "BCE", year: 1200, precision: "year" },
      end: { era: "BCE", year: 1200, precision: "year" },
    });
  });

  it("rejects year zero", () => {
    expect(parsePersonalEventDate("0")).toEqual({ ok: false });
    expect(parsePersonalEventDate("0 CE")).toEqual({ ok: false });
  });

  it("parses a BCE range with one shared era suffix", () => {
    expect(parsePersonalEventDate("1200–1150 BCE")).toEqual({
      ok: true,
      start: { era: "BCE", year: 1200, precision: "year" },
      end: { era: "BCE", year: 1150, precision: "year" },
    });
  });

  it("round-trips BCE to CE ranges through the input formatter", () => {
    const stored = {
      start: { era: "BCE" as const, year: 50, precision: "year" as const },
      end: { era: "CE" as const, year: 20, precision: "year" as const },
    };
    const formatted = formatPersonalEventDateInput(stored.start, stored.end);
    expect(formatted).toBe("50 BCE–20 CE");
    expect(parsePersonalEventDate(formatted)).toEqual({ ok: true, ...stored });
  });

  it("round-trips stored BCE ranges through the input formatter", () => {
    const stored = {
      start: { era: "BCE" as const, year: 1200, precision: "year" as const },
      end: { era: "BCE" as const, year: 1150, precision: "year" as const },
    };
    const formatted = formatPersonalEventDateInput(stored.start, stored.end);
    expect(formatted).toBe("1200 BCE–1150 BCE");
    expect(parsePersonalEventDate(formatted)).toEqual({ ok: true, ...stored });
  });

  it("parses a BCE range with both eras labeled", () => {
    expect(parsePersonalEventDate("1200 BCE–1150 BCE")).toEqual({
      ok: true,
      start: { era: "BCE", year: 1200, precision: "year" },
      end: { era: "BCE", year: 1150, precision: "year" },
    });
  });

  it("rejects invalid calendar dates and partial ISO strings", () => {
    expect(parsePersonalEventDate("31 February 1969")).toEqual({ ok: false });
    expect(parsePersonalEventDate("1969-07")).toEqual({ ok: false });
    expect(parsePersonalEventDate("2010–2000")).toEqual({ ok: false });
  });
});