import { beforeEach, describe, expect, it } from "vitest";
import { loadComparisons, saveComparisons } from "./comparisons";

const validPair = {
  id: "pair-1",
  name: "Test",
  eventAId: "a",
  eventBId: "b",
  method: "start-to-start" as const,
  color: "#000",
};

describe("comparisons storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips valid comparison pairs", () => {
    expect(saveComparisons([validPair])).toEqual({ ok: true });
    expect(loadComparisons()).toEqual([validPair]);
  });

  it("skips corrupt or invalid stored comparison records", () => {
    localStorage.setItem("eonloop.comparisons", "{nope");
    expect(loadComparisons()).toEqual([]);

    localStorage.setItem(
      "eonloop.comparisons",
      JSON.stringify([
        validPair,
        { id: "", name: "Bad", eventAId: "a", eventBId: "b", method: "start-to-start", color: "#0" },
        { name: "No id", eventAId: "a", eventBId: "b" },
      ]),
    );
    expect(loadComparisons()).toEqual([validPair]);
  });
});