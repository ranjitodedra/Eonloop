import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { filterEvents } from "./filterEvents";

const personal = {
  id: "mine",
  title: "Started university",
  start: { era: "CE" as const, year: 1998, precision: "year" as const },
  end: { era: "CE" as const, year: 1998, precision: "year" as const },
  description: "",
  personal: true,
};

describe("filterEvents", () => {
  it("returns every event when no category is selected", () => {
    expect(filterEvents([...HISTORICAL_EVENTS, personal], [])).toHaveLength(22);
  });

  it("keeps matching categories and hides uncategorized personal events", () => {
    const science = filterEvents([...HISTORICAL_EVENTS, personal], ["Science"]);
    expect(science.every((event) => event.category === "Science")).toBe(true);
    expect(science.some((event) => event.id === "mine")).toBe(false);
  });
});