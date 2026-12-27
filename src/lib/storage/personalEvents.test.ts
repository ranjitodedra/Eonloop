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

describe("personalEvents storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips personal events", () => {
    expect(savePersonalEvents(sample)).toEqual({ ok: true });
    expect(loadPersonalEvents()).toEqual(sample);
  });

  it("rejects invalid import JSON and keeps going", () => {
    expect(importPersonalEvents("{nope")).toEqual({
      ok: false,
      message: "Could not import personal events.",
    });
  });
});