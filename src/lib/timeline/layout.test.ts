import { describe, expect, it } from "vitest";
import { toDayIndex } from "@/lib/dates/historicalDate";
import { layoutTimeline } from "./layout";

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
  it("keeps a 20-year gap twice as tall as a 10-year gap", () => {
    const layout = layoutTimeline(events, range, 8);
    const gapAB = layout.items[1].top - layout.items[0].top;
    const gapBC = layout.items[2].top - layout.items[1].top;
    expect(gapBC / gapAB).toBeCloseTo(2, 3);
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

  it("grows the scale when events would otherwise overlap", () => {
    const close = [
      events[0],
      {
        ...events[1],
        start: { era: "CE" as const, year: 1911, precision: "year" as const },
        end: { era: "CE" as const, year: 1911, precision: "year" as const },
      },
    ];
    const layout = layoutTimeline(close, range, 48);
    expect(layout.items[1].top - layout.items[0].top).toBeGreaterThanOrEqual(48);
  });
});