import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { compareEvents } from "@/lib/compare/compareEvents";
import { ComparisonPanel } from "./ComparisonPanel";

const today = { era: "CE" as const, year: 2026, month: 12, day: 26, precision: "exact" as const };

describe("ComparisonPanel", () => {
  it("shows the active comparison and saved pairs", () => {
    const wwii = HISTORICAL_EVENTS.find((event) => event.id === "world-war-ii")!;
    const moon = HISTORICAL_EVENTS.find((event) => event.id === "moon-landing")!;
    const activeComparison = compareEvents(wwii, moon, "end-to-start", today);

    render(
      <ComparisonPanel
        collapsed={false}
        activeComparison={activeComparison}
        method="end-to-start"
        pairs={[
          {
            id: "1",
            name: "WWII → Moon landing",
            eventAId: "world-war-ii",
            eventBId: "moon-landing",
            method: "start-to-start",
            color: "#8a7358",
          },
        ]}
        onMethodChange={() => undefined}
        onSave={() => undefined}
        onRename={() => undefined}
        onDelete={() => undefined}
        onToggle={() => undefined}
      />,
    );

    expect(screen.getByText("World War II")).toBeInTheDocument();
    expect(screen.getByText(/2 September 1945/)).toBeInTheDocument();
    expect(screen.getByText("First humans land on the Moon")).toBeInTheDocument();
    expect(screen.getByText(/20 July 1969/)).toBeInTheDocument();
    expect(screen.getByText(activeComparison.label)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start to start" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "End to start" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "End to end" })).toBeInTheDocument();
    expect(screen.getByText("WWII → Moon landing")).toBeInTheDocument();
  });

  it("shows save errors inline", () => {
    render(
      <ComparisonPanel
        collapsed={false}
        activeComparison={null}
        method="start-to-start"
        pairs={[]}
        saveError="Could not save comparisons. Browser storage may be full."
        onMethodChange={() => undefined}
        onSave={() => undefined}
        onRename={() => undefined}
        onDelete={() => undefined}
        onToggle={() => undefined}
      />,
    );

    expect(screen.getByText("Could not save comparisons. Browser storage may be full.")).toBeInTheDocument();
  });
});