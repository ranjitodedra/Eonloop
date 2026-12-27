import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import {
  compareEvents,
  formatComparisonSecondaryDetail,
  todayAsEvent,
} from "./compareEvents";

const today = { era: "CE" as const, year: 2026, month: 12, day: 26, precision: "exact" as const };
const wwi = HISTORICAL_EVENTS.find((event) => event.id === "world-war-i")!;
const wwii = HISTORICAL_EVENTS.find((event) => event.id === "world-war-ii")!;
const moon = HISTORICAL_EVENTS.find((event) => event.id === "moon-landing")!;

describe("compareEvents", () => {
  it("compares WWI and WWII start-to-start and end-to-start", () => {
    const startToStart = compareEvents(wwi, wwii, "start-to-start", today);
    expect(startToStart.label).toBe("25 years apart (start-to-start).");
    expect(startToStart.eventAComparedDate).toBe("28 July 1914");
    expect(startToStart.eventBComparedDate).toBe("1 September 1939");
    expect(formatComparisonSecondaryDetail(startToStart)).toBe("1 month, 4 days");

    const endToStart = compareEvents(wwi, wwii, "end-to-start", today);
    expect(endToStart.years).toBe(20);
    expect(endToStart.label).toBe("20 years apart (end-to-start).");
    expect(endToStart.eventAComparedDate).toBe("11 November 1918");
    expect(endToStart.eventBComparedDate).toBe("1 September 1939");
    expect(formatComparisonSecondaryDetail(endToStart)).toBe("9 months, 21 days");
  });

  it("compares an event with Today", () => {
    const result = compareEvents(moon, todayAsEvent(today), "start-to-start", today);
    expect(result.years).toBe(57);
    expect(result.months).toBe(5);
    expect(result.days).toBe(6);
  });
});