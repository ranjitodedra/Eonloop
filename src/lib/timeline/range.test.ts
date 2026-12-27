import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { toDayIndex } from "@/lib/dates/historicalDate";
import { computeAutoFitRange, computeFullHistoryRange } from "./range";

const today = { era: "CE" as const, year: 2026, month: 12, day: 26, precision: "exact" as const };

describe("timeline ranges", () => {
  it("auto-fits WWI through the Moon landing with padding", () => {
    const events = HISTORICAL_EVENTS.filter((event) =>
      ["world-war-i", "world-war-ii", "moon-landing"].includes(event.id),
    );
    const range = computeAutoFitRange(events);
    expect(range.start).toBeLessThan(toDayIndex(events[0].start));
    expect(range.end).toBeGreaterThan(toDayIndex(events[2].end, "end"));
    expect(range.start).toBeGreaterThan(toDayIndex({ era: "CE", year: 1900, precision: "year" }));
    expect(range.end).toBeLessThan(toDayIndex({ era: "CE", year: 1985, precision: "year" }));
  });

  it("full history spans the oldest event through Today", () => {
    const range = computeFullHistoryRange(HISTORICAL_EVENTS, today);
    expect(range.start).toBeLessThan(toDayIndex(HISTORICAL_EVENTS[0].start));
    expect(range.end).toBeGreaterThanOrEqual(toDayIndex(today));
  });
});