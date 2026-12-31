import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { todayDate, toDayIndex } from "@/lib/dates/historicalDate";
import { computeFullHistoryRange } from "./range";
import { layoutTimeline, topForDayIndex } from "./layout";

const range = {
  start: toDayIndex({ era: "CE", year: 1900, precision: "year" }),
  end: toDayIndex({ era: "CE", year: 1950, precision: "year" }),
};

const events = [
  {
    id: "a",
    title: "A",
    start: { era: "CE" as const, year: 1910, precision: "year" as const },
    end: { era: "CE" as const, year: 1910, precision: "year" as const },
    description: "",
  },
  {
    id: "b",
    title: "B",
    start: { era: "CE" as const, year: 1920, precision: "year" as const },
    end: { era: "CE" as const, year: 1920, precision: "year" as const },
    description: "",
  },
  {
    id: "c",
    title: "C",
    start: { era: "CE" as const, year: 1940, precision: "year" as const },
    end: { era: "CE" as const, year: 1940, precision: "year" as const },
    description: "",
  },
];

describe("layoutTimeline", () => {
  it("keeps the same compact gap between events regardless of the years between them", () => {
    const minGapPx = 56;
    const layout = layoutTimeline(events, range, minGapPx);
    const gapAB = layout.items[1].top - layout.items[0].top;
    const gapBC = layout.items[2].top - layout.items[1].top;
    expect(gapAB).toBe(minGapPx);
    expect(gapBC).toBe(minGapPx);
  });

  it("separates events that share the same start day", () => {
    const sameDay = [
      events[0],
      {
        id: "a2",
        title: "A2",
        start: events[0].start,
        end: events[0].end,
        description: "",
      },
    ];
    const minGapPx = 48;
    const layout = layoutTimeline(sameDay, range, minGapPx);
    const gap = layout.items[1].top - layout.items[0].top;
    expect(gap).toBeGreaterThanOrEqual(minGapPx);
  });

  it("keeps Today separated from the nearest event when stacked", () => {
    const minGapPx = 48;
    const today = todayDate(new Date("2026-12-26T12:00:00Z"));
    const todayIndex = toDayIndex(today);
    const nearToday = [
      {
        id: "recent",
        title: "Recent",
        start: { era: "CE" as const, year: 2026, month: 12, day: 20, precision: "exact" as const },
        end: { era: "CE" as const, year: 2026, month: 12, day: 20, precision: "exact" as const },
        description: "",
      },
    ];
    const tightRange = { start: todayIndex - 30, end: todayIndex + 30 };
    const layout = layoutTimeline(nearToday, tightRange, minGapPx, {
      todayDayIndex: todayIndex,
    });
    expect(layout.todayTop).not.toBeNull();
    expect(layout.todayTop! - layout.items[0].top).toBeGreaterThanOrEqual(minGapPx);
  });

  it("does not explode height for same-year or same-day events", () => {
    const sameYear = [
      {
        id: "y1",
        title: "Y1",
        start: { era: "CE" as const, year: 1998, precision: "year" as const },
        end: { era: "CE" as const, year: 1998, precision: "year" as const },
        description: "",
      },
      {
        id: "y2",
        title: "Y2",
        start: { era: "CE" as const, year: 1998, precision: "year" as const },
        end: { era: "CE" as const, year: 1998, precision: "year" as const },
        description: "",
      },
    ];
    const wideRange = {
      start: toDayIndex({ era: "CE", year: 1900, precision: "year" }),
      end: toDayIndex({ era: "CE", year: 2020, precision: "year" }),
    };
    const layout = layoutTimeline(sameYear, wideRange, 48);
    expect(layout.height).toBeLessThan(10_000);
    expect(layout.items[1].top - layout.items[0].top).toBeGreaterThanOrEqual(48);
  });

  it("stacks one-day-apart events on full history instead of exploding height", () => {
    const minGapPx = 56;
    const today = todayDate(new Date("2026-12-26T12:00:00Z"));
    const events = [
      ...HISTORICAL_EVENTS,
      {
        id: "personal-day-after-chatgpt",
        title: "Day after ChatGPT",
        start: { era: "CE" as const, year: 2022, month: 12, day: 1, precision: "exact" as const },
        end: { era: "CE" as const, year: 2022, month: 12, day: 1, precision: "exact" as const },
        description: "",
        personal: true as const,
      },
    ];
    const range = computeFullHistoryRange(events, today);
    const layout = layoutTimeline(events, range, minGapPx);
    expect(layout.height).toBeLessThan(2_000_000);
    const chatgptTop = layout.items.find((item) => item.id === "chatgpt")!.top;
    const personalTop = layout.items.find((item) => item.id === "personal-day-after-chatgpt")!.top;
    expect(personalTop - chatgptTop).toBeGreaterThanOrEqual(minGapPx);
  });

  it("pushes later markers down by expandedExtraPx when an event is expanded", () => {
    const minGapPx = 56;
    const withoutExtra = layoutTimeline(events, range, minGapPx, {
      expandedId: "b",
      expandedExtraPx: 0,
    });
    const withExtra = layoutTimeline(events, range, minGapPx, {
      expandedId: "b",
      expandedExtraPx: 240,
    });
    const gapWithout = withoutExtra.items[2].top - withoutExtra.items[1].top;
    const gapWith = withExtra.items[2].top - withExtra.items[1].top;
    expect(gapWith - gapWithout).toBeGreaterThanOrEqual(200);
  });

  it("uses the same gap for close events as for distant events", () => {
    const close = [
      events[0],
      {
        ...events[1],
        start: { era: "CE" as const, year: 1911, precision: "year" as const },
        end: { era: "CE" as const, year: 1911, precision: "year" as const },
      },
    ];
    const layout = layoutTimeline(close, range, 48);
    expect(layout.items[1].top - layout.items[0].top).toBe(48);
  });

  it("grows the gap when a measured event row is taller than the minimum", () => {
    const minGapPx = 56;
    const layout = layoutTimeline(events, range, minGapPx, {
      itemHeights: { a: 96 },
      rowPaddingPx: 12,
    });
    expect(layout.items[1].top - layout.items[0].top).toBe(108);
    expect(layout.items[2].top - layout.items[1].top).toBe(minGapPx);
  });

  it("places Today in chronological order with the same compact gap", () => {
    const minGapPx = 56;
    const layout = layoutTimeline(events, range, minGapPx, {
      todayDayIndex: toDayIndex({ era: "CE", year: 1930, precision: "year" }),
    });
    expect(layout.todayTop).toBe(layout.items[1].top + minGapPx);
    expect(layout.items[2].top - layout.todayTop!).toBe(minGapPx);
  });
});

describe("topForDayIndex", () => {
  it("places a year between two events inside their compact gap", () => {
    const layout = layoutTimeline(events, range, 56);
    const midpoint = topForDayIndex(
      layout,
      events,
      toDayIndex({ era: "CE", year: 1915, precision: "year" }),
    );
    expect(midpoint).toBeGreaterThan(layout.items[0].top);
    expect(midpoint).toBeLessThan(layout.items[1].top);
  });
});