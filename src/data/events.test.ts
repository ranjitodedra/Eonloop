import { describe, expect, it } from "vitest";
import { toDayIndex } from "@/lib/dates/historicalDate";
import { validateHistoricalEvents } from "@/lib/events/validateHistoricalEvents";
import { HISTORICAL_EVENTS } from "./events";

describe("HISTORICAL_EVENTS", () => {
  it("contains the 21 demonstration events in chronological order", () => {
    expect(HISTORICAL_EVENTS).toHaveLength(21);
    expect(HISTORICAL_EVENTS[0].title).toBe("Bronze Age Collapse");
    expect(HISTORICAL_EVENTS.at(-1)?.title).toBe("ChatGPT launches");
    for (let i = 1; i < HISTORICAL_EVENTS.length; i += 1) {
      expect(toDayIndex(HISTORICAL_EVENTS[i].start)).toBeGreaterThanOrEqual(
        toDayIndex(HISTORICAL_EVENTS[i - 1].start),
      );
    }
  });

  it("does not store Today as a permanent event", () => {
    expect(HISTORICAL_EVENTS.some((event) => event.id === "today")).toBe(false);
  });

  it("passes contribution checks for ids, dates, URLs, and related events", () => {
    expect(validateHistoricalEvents(HISTORICAL_EVENTS)).toEqual([]);
  });

  it("includes an optional image URL and article or video link on demonstration events", () => {
    for (const event of HISTORICAL_EVENTS) {
      expect(event.imageUrl).toMatch(/^https:\/\//);
      expect(event.url).toMatch(/^https:\/\//);
    }
  });
});