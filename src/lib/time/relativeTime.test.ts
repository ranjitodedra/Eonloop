import { describe, expect, it } from "vitest";
import type { TimelineEvent } from "@/types/timeline";
import { formatRelativeTime } from "./relativeTime";

const today = { era: "CE" as const, year: 2026, month: 12, day: 26, precision: "exact" as const };

function event(partial: Partial<TimelineEvent> & Pick<TimelineEvent, "start" | "end">): TimelineEvent {
  return {
    id: "x",
    title: "Example",
    description: "",
    ...partial,
  };
}

describe("formatRelativeTime", () => {
  it("labels a past point event in years", () => {
    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
          end: { era: "CE", year: 1969, month: 7, day: 20, precision: "exact" },
        }),
        today,
      ),
    ).toBe("57 years ago");
  });

  it("labels approximate ancient events", () => {
    expect(
      formatRelativeTime(
        event({
          start: { era: "BCE", year: 1200, precision: "approximate" },
          end: { era: "BCE", year: 1150, precision: "approximate" },
        }),
        today,
      ),
    ).toBe("Started about 3,225 years ago · Ended about 3,175 years ago");
  });

  it("labels range events with start and end", () => {
    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 1939, month: 9, day: 1, precision: "exact" },
          end: { era: "CE", year: 1945, month: 9, day: 2, precision: "exact" },
        }),
        today,
      ),
    ).toBe("Started 87 years ago · Ended 81 years ago");
  });

  it("labels future and ongoing events", () => {
    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 2038, precision: "year" },
          end: { era: "CE", year: 2038, precision: "year" },
        }),
        today,
      ),
    ).toBe("In 12 years");

    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 2027, precision: "year" },
          end: { era: "CE", year: 2027, precision: "year" },
        }),
        today,
      ),
    ).toBe("In 1 year");

    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 2030, precision: "year" },
          end: { era: "CE", year: 2035, precision: "year" },
        }),
        today,
      ),
    ).toBe("Starts in 4 years · Ends in 9 years");

    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 2022, precision: "year" },
          end: { era: "CE", year: 2022, precision: "year" },
          ongoing: true,
        }),
        today,
      ),
    ).toBe("Started 4 years ago · Ongoing");

    expect(
      formatRelativeTime(
        event({
          start: { era: "CE", year: 2020, precision: "year" },
          end: { era: "CE", year: 2030, precision: "year" },
        }),
        today,
      ),
    ).toBe("Started 6 years ago · Ends in 4 years");
  });
});