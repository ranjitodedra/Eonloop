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
            start: { era: "CE", year: 0, precision: "year" },
            end: { era: "CE", year: 1999, precision: "year" },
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
});