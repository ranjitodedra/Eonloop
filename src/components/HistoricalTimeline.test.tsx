import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { HistoricalTimeline } from "./HistoricalTimeline";

const today = { era: "CE" as const, year: 2026, month: 12, day: 26, precision: "exact" as const };

const moonLandingIndex = HISTORICAL_EVENTS.findIndex((event) => event.id === "moon-landing");
const recentEvents = HISTORICAL_EVENTS.slice(moonLandingIndex, moonLandingIndex + 3);

function TimelineWithExpansion({
  events,
}: {
  events: typeof HISTORICAL_EVENTS;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <HistoricalTimeline
      events={events}
      today={today}
      zoomMode="full-history"
      rangeMode="full-history"
      expandedId={expandedId}
      selectedIds={[]}
      showGaps={false}
      onToggleEvent={(id) => setExpandedId((current) => (current === id ? null : id))}
    />
  );
}

describe("HistoricalTimeline", () => {
  afterEach(() => {
    cleanup();
  });
  it("renders dates on the left and titles on the right", async () => {
    const user = userEvent.setup();
    render(<TimelineWithExpansion events={recentEvents} />);

    expect(screen.getByText("20 July 1969")).toBeInTheDocument();
    expect(screen.getByText("First humans land on the Moon")).toBeInTheDocument();
    expect(screen.queryByText(/Apollo 11/)).not.toBeInTheDocument();

    await user.click(screen.getByText("First humans land on the Moon"));
    expect(screen.getByText(/Apollo 11/)).toBeInTheDocument();
  });

  it("shows inline details when expandedId is set", () => {
    render(
      <HistoricalTimeline
        events={recentEvents}
        today={today}
        zoomMode="full-history"
        rangeMode="full-history"
        expandedId="moon-landing"
        selectedIds={[]}
        showGaps={false}
        onToggleEvent={() => undefined}
      />,
    );

    expect(screen.getByText(/Apollo 11/)).toBeInTheDocument();
  });

  it("keeps the date, marker, and title structure", () => {
    render(
      <HistoricalTimeline
        events={HISTORICAL_EVENTS.slice(-1)}
        today={today}
        zoomMode="full-history"
        rangeMode="full-history"
        expandedId={null}
        selectedIds={[]}
        showGaps={false}
        onToggleEvent={() => undefined}
      />,
    );
    expect(screen.getByTestId("timeline-line")).toBeInTheDocument();
    expect(screen.getByTestId("event-date-chatgpt")).toBeInTheDocument();
    expect(screen.getByTestId("event-title-chatgpt")).toBeInTheDocument();
  });
});