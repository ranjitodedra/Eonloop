import { cleanup, render, screen, waitFor } from "@testing-library/react";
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

    await user.click(screen.getByTestId("event-date-moon-landing"));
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

  it("pushes the next event below a tall expanded details section", async () => {
    const verboseDescription = "Detail line. ".repeat(40);
    const pair = [
      {
        id: "verbose-a",
        title: "Verbose event",
        start: { era: "CE" as const, year: 1969, month: 7, day: 20, precision: "exact" as const },
        end: { era: "CE" as const, year: 1969, month: 7, day: 20, precision: "exact" as const },
        description: verboseDescription,
      },
      {
        id: "verbose-b",
        title: "Following event",
        start: { era: "CE" as const, year: 1969, month: 7, day: 21, precision: "exact" as const },
        end: { era: "CE" as const, year: 1969, month: 7, day: 21, precision: "exact" as const },
        description: "Next day.",
      },
    ];
    const user = userEvent.setup();
    render(<TimelineWithExpansion events={pair} />);

    const following = () => screen.getByTestId("event-title-verbose-b").closest("article") as HTMLElement;

    await user.click(screen.getByText("Verbose event"));
    await waitFor(() => {
      const detailsBottom = screen.getByText(/Detail line\./).getBoundingClientRect().bottom;
      const followingTop = following().getBoundingClientRect().top;
      expect(followingTop).toBeGreaterThanOrEqual(detailsBottom - 2);
    });
  });

  it("keeps expanded details from covering the next event after zoom out", async () => {
    const pair = [
      {
        id: "verbose-a",
        title: "Verbose event",
        start: { era: "CE" as const, year: 1969, month: 7, day: 20, precision: "exact" as const },
        end: { era: "CE" as const, year: 1969, month: 7, day: 20, precision: "exact" as const },
        description: "Detail line. ".repeat(40),
      },
      {
        id: "verbose-b",
        title: "Following event",
        start: { era: "CE" as const, year: 1969, month: 7, day: 21, precision: "exact" as const },
        end: { era: "CE" as const, year: 1969, month: 7, day: 21, precision: "exact" as const },
        description: "Next day.",
      },
    ];
    const user = userEvent.setup();
    const detailsHeight = 180;
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
      if (this.textContent?.includes("Detail line.")) {
        return {
          height: detailsHeight,
          width: 200,
          top: 0,
          left: 0,
          bottom: detailsHeight,
          right: 200,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return originalRect.call(this);
    };

    try {
      render(
        <HistoricalTimeline
          events={pair}
          today={today}
          zoomMode="custom"
          rangeMode="full-history"
          scale={0.8}
          expandedId={null}
          selectedIds={[]}
          showGaps={false}
          onToggleEvent={() => undefined}
        />,
      );
      const collapsedFollowingTop = parseFloat(
        (screen.getByTestId("event-title-verbose-b").closest("article") as HTMLElement).style.top,
      );

      cleanup();
      render(
        <HistoricalTimeline
          events={pair}
          today={today}
          zoomMode="custom"
          rangeMode="full-history"
          scale={0.8}
          expandedId="verbose-a"
          selectedIds={[]}
          showGaps={false}
          onToggleEvent={() => undefined}
        />,
      );

      await waitFor(() => {
        const expanded = screen.getByTestId("event-title-verbose-a").closest("article") as HTMLElement;
        const following = screen.getByTestId("event-title-verbose-b").closest("article") as HTMLElement;
        const expandedTop = parseFloat(expanded.style.top);
        const followingTop = parseFloat(following.style.top);
        expect(followingTop - expandedTop).toBeGreaterThanOrEqual(detailsHeight - 1);
        expect(followingTop).toBeGreaterThan(collapsedFollowingTop);
      });
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
    }
  });

  it("keeps the same vertical gap between consecutive events", () => {
    render(
      <HistoricalTimeline
        events={HISTORICAL_EVENTS}
        today={today}
        zoomMode="full-history"
        rangeMode="full-history"
        expandedId={null}
        selectedIds={[]}
        showGaps={false}
        onToggleEvent={() => undefined}
      />,
    );
    const tops = HISTORICAL_EVENTS.map((event) =>
      parseFloat((screen.getByTestId(`event-title-${event.id}`).closest("article") as HTMLElement).style.top),
    ).sort((a, b) => a - b);
    const gaps = tops.slice(1).map((top, index) => top - tops[index]);
    expect(gaps.length).toBeGreaterThan(1);
    expect(new Set(gaps.map((gap) => Math.round(gap))).size).toBe(1);
    expect(gaps[0]).toBe(72);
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

  it("renders one cropped image from a URL beside the event text", () => {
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
    const image = document.querySelector("img.timeline-event-image") as HTMLImageElement;
    expect(image).toBeTruthy();
    expect(image.getAttribute("src")).toMatch(/^https:\/\//);
    expect(image.className).toContain("timeline-event-image");
  });

  it("makes a linked event title a link that looks plain until hover", () => {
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
    const title = screen.getByTestId("event-title-chatgpt");
    const link = title.closest("a");
    expect(link).toHaveAttribute("href", "https://en.wikipedia.org/wiki/ChatGPT");
    expect(link).toHaveClass("timeline-event-title");
    expect(link?.className).not.toContain("underline");
  });
});