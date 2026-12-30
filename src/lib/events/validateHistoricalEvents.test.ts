import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import type { TimelineEvent } from "@/types/timeline";
import { validateHistoricalEvents } from "./validateHistoricalEvents";

const sample: TimelineEvent = {
  id: "sample-event",
  title: "Sample event",
  start: { era: "CE", year: 2000, precision: "year" },
  end: { era: "CE", year: 2000, precision: "year" },
  description: "A sample event used to test contribution checks.",
  category: "Science",
  imageUrl: "https://example.com/photo.jpg",
  url: "https://example.com/article",
};

describe("validateHistoricalEvents", () => {
  it("accepts the public historical dataset", () => {
    expect(validateHistoricalEvents(HISTORICAL_EVENTS)).toEqual([]);
  });

  it("rejects a duplicate id, a bad image URL, and a missing related event", () => {
    const errors = validateHistoricalEvents([
      sample,
      {
        ...sample,
        id: "sample-event",
        imageUrl: "javascript:alert(1)",
        relatedEventIds: ["missing-event"],
      },
    ]);

    expect(errors).toEqual(
      expect.arrayContaining([
        "sample-event: id is duplicated.",
        "sample-event: imageUrl must be an http or https URL.",
        'sample-event: relatedEventIds includes unknown id "missing-event".',
      ]),
    );
  });
});
