import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { toDayIndex } from "@/lib/dates/historicalDate";
import { computeAutoFitRange, computeFullHistoryRange, formatVisibleRangeLabel } from "./range";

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

  it("centers a single visible event in at least a 20-year window", () => {
    const culture = HISTORICAL_EVENTS.find((event) => event.id === "olympic-games")!;
    const range = computeAutoFitRange([culture]);
    const eventIndex = toDayIndex(culture.start);
    const spanYears = (range.end - range.start) / 365.2425;
    expect(spanYears).toBeGreaterThanOrEqual(20);
    expect(range.start).toBeLessThan(eventIndex);
    expect(range.end).toBeGreaterThan(eventIndex);
  });

  it("full history spans the oldest event through Today", () => {
    const range = computeFullHistoryRange(HISTORICAL_EVENTS, today);
    expect(range.start).toBeLessThan(toDayIndex(HISTORICAL_EVENTS[0].start));
    expect(range.end).toBeGreaterThanOrEqual(toDayIndex(today));
  });
});

describe("formatVisibleRangeLabel", () => {
  it("formats a CE range with year endpoints", () => {
    const range = {
      start: toDayIndex({ era: "CE", year: 1910, precision: "year" }),
      end: toDayIndex({ era: "CE", year: 1975, precision: "year" }, "end"),
    };
    expect(formatVisibleRangeLabel(range, today)).toBe("Visible: 1910 – 1975");
  });

  it("formats a BCE start year", () => {
    const range = {
      start: toDayIndex({ era: "BCE", year: 1200, precision: "year" }),
      end: toDayIndex({ era: "CE", year: 500, precision: "year" }, "end"),
    };
    expect(formatVisibleRangeLabel(range, today)).toBe("Visible: 1200 BCE – 500");
  });

  it("shows Today when today falls inside the range", () => {
    const todayIndex = toDayIndex(today);
    const range = {
      start: toDayIndex({ era: "CE", year: 1900, precision: "year" }),
      end: todayIndex + 365,
    };
    expect(formatVisibleRangeLabel(range, today)).toBe("Visible: 1900 – Today");
  });
});