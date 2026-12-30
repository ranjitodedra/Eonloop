import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { searchEvents } from "./searchEvents";

describe("searchEvents", () => {
  it("matches titles and people without requiring a year", () => {
    const newton = searchEvents(HISTORICAL_EVENTS, "Newton");
    expect(newton.map((event) => event.id)).toEqual(["newton-born", "principia"]);
    const moon = searchEvents(HISTORICAL_EVENTS, "Armstrong");
    expect(moon.map((event) => event.id)).toEqual(["moon-landing"]);
  });
});