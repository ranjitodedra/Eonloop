import { beforeEach, describe, expect, it } from "vitest";
import { importPersonalEvents, loadPersonalEvents, savePersonalEvents } from "./personalEvents";

const sample = [
  {
    id: "mine",
    title: "Started university",
    start: { era: "CE" as const, year: 1998, precision: "year" as const },
    end: { era: "CE" as const, year: 1998, precision: "year" as const },
    description: "",
    personal: true as const,
  },
];

const importError = {
  ok: false as const,
  message: "Could not import personal events.",
};

describe("personalEvents storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips personal events", () => {
    expect(savePersonalEvents(sample)).toEqual({ ok: true });
    expect(loadPersonalEvents()).toEqual(sample);
  });

  it("rejects invalid import JSON and keeps going", () => {
    expect(importPersonalEvents("{nope")).toEqual(importError);
  });

  it("drops entries with invalid relatedEventIds when loading from storage", () => {
    const valid = sample[0];
    localStorage.setItem(
      "eonloop.personalEvents",
      JSON.stringify([
        valid,
        {
          ...valid,
          id: "bad-related-string",
          relatedEventIds: "chatgpt",
        },
        {
          ...valid,
          id: "bad-related-mixed",
          relatedEventIds: ["chatgpt", 42],
        },
      ]),
    );
    expect(loadPersonalEvents()).toEqual(sample);
  });

  it("drops invalid entries when loading from storage", () => {
    const valid = sample[0];
    localStorage.setItem(
      "eonloop.personalEvents",
      JSON.stringify([
        valid,
        { id: "", title: "No id", personal: true, start: valid.start, end: valid.end },
        { title: "Missing id", personal: true, start: valid.start, end: valid.end },
        {
          id: "not-personal",
          title: "Not personal",
          personal: false,
          start: valid.start,
          end: valid.end,
        },
        {
          id: "bad-year",
          title: "Year zero",
          personal: true,
          start: { era: "CE", year: 0, precision: "year" },
          end: valid.end,
        },
        { id: "x", title: "  ", personal: true, start: valid.start, end: valid.end },
      ]),
    );
    expect(loadPersonalEvents()).toEqual(sample);
  });

  it("returns empty array for corrupt or non-array stored JSON", () => {
    localStorage.setItem("eonloop.personalEvents", "{nope");
    expect(loadPersonalEvents()).toEqual([]);
    localStorage.setItem("eonloop.personalEvents", JSON.stringify({ not: "array" }));
    expect(loadPersonalEvents()).toEqual([]);
  });

  it("rejects imports with invalid relatedEventIds", () => {
    const base = {
      id: "x",
      title: "Ok",
      personal: true,
      start: { era: "CE" as const, year: 2000, precision: "year" as const },
      end: { era: "CE" as const, year: 2000, precision: "year" as const },
    };
    expect(importPersonalEvents(JSON.stringify([{ ...base, relatedEventIds: "chatgpt" }]))).toEqual(
      importError,
    );
    expect(
      importPersonalEvents(JSON.stringify([{ ...base, relatedEventIds: ["chatgpt", null] }])),
    ).toEqual(importError);
  });

  it("rejects imports with invalid personal event entries", () => {
    expect(importPersonalEvents(JSON.stringify([{ id: "x", title: "  " }]))).toEqual(importError);
    expect(importPersonalEvents(JSON.stringify([{ id: "x", title: "Ok", start: null }]))).toEqual(
      importError,
    );
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            id: "x",
            title: "Bad year",
            personal: true,
            start: { era: "CE", year: 0, precision: "year" },
            end: { era: "CE", year: 1999, precision: "year" },
          },
        ]),
      ),
    ).toEqual(importError);
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            title: "No id",
            personal: true,
            start: { era: "CE", year: 2000, precision: "year" },
            end: { era: "CE", year: 2000, precision: "year" },
          },
        ]),
      ),
    ).toEqual(importError);
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            id: "x",
            title: "Not personal",
            personal: false,
            start: { era: "CE", year: 2000, precision: "year" },
            end: { era: "CE", year: 2000, precision: "year" },
          },
        ]),
      ),
    ).toEqual(importError);
  });

  it("leaves stored events unchanged when import validation fails", () => {
    expect(savePersonalEvents(sample)).toEqual({ ok: true });
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            id: "new",
            title: "Valid",
            personal: true,
            start: { era: "CE", year: 2001, precision: "year" },
            end: { era: "CE", year: 0, precision: "year" },
          },
        ]),
      ),
    ).toEqual(importError);
    expect(loadPersonalEvents()).toEqual(sample);
  });

  it("accepts a valid personal events array", () => {
    const payload = JSON.stringify(sample);
    expect(importPersonalEvents(payload)).toEqual({ ok: true, events: sample });
  });

  it("rejects invalid optional fields and invalid month/day ranges", () => {
    const base = {
      id: "x",
      title: "Ok",
      personal: true,
      start: { era: "CE" as const, year: 2000, precision: "year" as const },
      end: { era: "CE" as const, year: 2000, precision: "year" as const },
      description: "",
    };
    expect(importPersonalEvents(JSON.stringify([{ ...base, people: "Ada" }]))).toEqual(importError);
    expect(importPersonalEvents(JSON.stringify([{ ...base, sourceUrls: 42 }]))).toEqual(importError);
    expect(importPersonalEvents(JSON.stringify([{ ...base, imageUrl: "javascript:alert(1)" }]))).toEqual(
      importError,
    );
    expect(importPersonalEvents(JSON.stringify([{ ...base, url: 12 }]))).toEqual(importError);
    expect(importPersonalEvents(JSON.stringify([{ ...base, description: 99 }]))).toEqual(importError);
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            ...base,
            start: { era: "CE", year: 2000, month: 2, day: 31, precision: "exact" },
            end: { era: "CE", year: 2000, month: 2, day: 31, precision: "exact" },
          },
        ]),
      ),
    ).toEqual(importError);
    expect(
      importPersonalEvents(
        JSON.stringify([
          {
            ...base,
            start: { era: "CE", year: 2010, precision: "year" },
            end: { era: "CE", year: 2000, precision: "year" },
          },
        ]),
      ),
    ).toEqual(importError);
  });
});