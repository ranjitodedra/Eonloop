import { describe, expect, it } from "vitest";
import { parsePersonalEventDate } from "./parsePersonalEventDate";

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
});