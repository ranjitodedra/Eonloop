import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TimelineApp } from "./TimelineApp";

const fixedToday = {
  era: "CE" as const,
  year: 2026,
  month: 12,
  day: 26,
  precision: "exact" as const,
};

vi.mock("@/lib/dates/historicalDate", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/dates/historicalDate")>();
  return {
    ...actual,
    todayDate: () => fixedToday,
  };
});

describe("TimelineApp zoom navigation", () => {
  const scrollIntoView = vi.fn();
  let scrollIntoViewCalls: { target: Element; options?: ScrollIntoViewOptions }[] = [];

  beforeEach(() => {
    scrollIntoView.mockReset();
    scrollIntoViewCalls = [];
    Element.prototype.scrollIntoView = vi.fn(function (
      this: Element,
      options?: ScrollIntoViewOptions,
    ) {
      scrollIntoViewCalls.push({ target: this, options });
      scrollIntoView(options);
    }) as typeof Element.prototype.scrollIntoView;
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function getTimelineScale(): number {
    const section = document.querySelector("[data-timeline-section]");
    return section ? parseFloat(section.getAttribute("data-timeline-scale") ?? "1") : 1;
  }

  it("keeps Today below a tall sticky header on first load", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) => ({
        matches: query.includes("max-width: 767px") || query.includes("max-height: 500px"),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }),
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        private readonly callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          if (target.classList.contains("timeline-mobile-bar")) {
            target.getBoundingClientRect = () =>
              ({
                height: 399,
                width: 375,
                top: 0,
                left: 0,
                bottom: 399,
                right: 375,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }) as DOMRect;
            this.callback([{ target, contentRect: { height: 399 } as DOMRectReadOnly } as ResizeObserverEntry], this);
          }
        }
        unobserve() {}
        disconnect() {}
      },
    );
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 667 });

    render(<TimelineApp />);
    await waitFor(() =>
      expect(
        scrollIntoViewCalls.some(
          (call) =>
            call.target.getAttribute("data-testid") === "today-marker" &&
            call.options?.block === "start" &&
            (call.target as HTMLElement).style.scrollMarginTop === "407px",
        ),
      ).toBe(true),
    );

    vi.unstubAllGlobals();
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 768 });
  });

  it("keeps sidebar controls available without nesting page scroll", async () => {
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const sidebar = screen.getByTestId("timeline-sidebar");
    expect(sidebar.className).not.toMatch(/max-h-\[/);
    expect(screen.getByRole("button", { name: "Add my event" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Export JSON" })).toBeVisible();
  });

  it("scrolls to Today only after stored personal events are applied", async () => {
    localStorage.setItem(
      "eonloop.personalEvents",
      JSON.stringify([
        {
          id: "personal-future",
          title: "Future milestone",
          personal: true,
          description: "A stored personal event after the historical set.",
          start: { era: "CE", year: 2030, precision: "year" },
          end: { era: "CE", year: 2030, precision: "year" },
        },
      ]),
    );
    let scrolledBeforePersonal = false;
    Element.prototype.scrollIntoView = vi.fn(function (
      this: Element,
      options?: ScrollIntoViewOptions,
    ) {
      if (!document.body.textContent?.includes("Future milestone")) {
        scrolledBeforePersonal = true;
      }
      scrollIntoViewCalls.push({ target: this, options });
      scrollIntoView(options);
    }) as typeof Element.prototype.scrollIntoView;

    render(<TimelineApp />);
    await waitFor(() => expect(screen.getByText("Future milestone")).toBeInTheDocument());
    expect(scrolledBeforePersonal).toBe(false);
    await waitFor(() =>
      expect(
        scrollIntoViewCalls.some((call) => call.target.getAttribute("data-testid") === "today-marker"),
      ).toBe(true),
    );
  });

  it("resets custom scale when All clears the last category filter", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: "Culture" }));
    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(getTimelineScale()).toBeCloseTo(1.25, 2);

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getByRole("button", { name: "Auto-fit" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(getTimelineScale()).toBeCloseTo(1, 2));
  });

  it("resets custom scale when Today switches back to Full history", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(getTimelineScale()).toBeCloseTo(1.25, 2);
    await user.click(screen.getByRole("button", { name: "Culture" }));
    expect(screen.queryByTestId("today-marker")).not.toBeInTheDocument();

    await user.click(within(screen.getByTestId("timeline-sidebar")).getByRole("button", { name: "Today" }));
    expect(screen.getByRole("button", { name: "Full history" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(screen.getByTestId("today-marker")).toBeInTheDocument());
    await waitFor(() => expect(getTimelineScale()).toBeCloseTo(1, 2));
  });

  it("resets custom scale when jumping to a year outside the current range", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: "Culture" }));
    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(getTimelineScale()).toBeCloseTo(1.25, 2);

    await user.type(screen.getByPlaceholderText("Search events, people, or a year"), "1200");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Full history" })).toHaveAttribute("aria-pressed", "true");
    await waitFor(() => expect(getTimelineScale()).toBeCloseTo(1, 2));
  });

  it("keeps controls in the sidebar after first load", async () => {
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const sidebar = screen.getByTestId("timeline-sidebar");
    expect(sidebar).toContainElement(screen.getByRole("button", { name: "Auto-fit" }));
    expect(sidebar).toContainElement(screen.getByRole("button", { name: "Add my event" }));
    expect(sidebar).toContainElement(screen.getByPlaceholderText("Search events, people, or a year"));
    expect(screen.getByTestId("timeline-sidebar").closest("main")).toHaveClass("timeline-app");
  });

  it("Reset returns to Auto-fit and updates the visible range label", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);

    expect(screen.getByRole("button", { name: "Full history" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Visible:.*Today/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Culture" }));
    await user.click(screen.getByRole("button", { name: "Reset" }));

    expect(screen.getByRole("button", { name: "Auto-fit" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Visible:.*BCE/)).toBeInTheDocument();
    expect(screen.queryByText(/Visible:.*Today/)).not.toBeInTheDocument();
  });

  it("jumps to an in-range year after the year marker is positioned", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollIntoView.mockClear();

    await user.click(screen.getByRole("button", { name: "Auto-fit" }));
    await user.type(screen.getByPlaceholderText("Search events, people, or a year"), "1642");
    await user.keyboard("{Enter}");

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Auto-fit" })).toHaveAttribute("aria-pressed", "true");
  });

  it("clears category filters before scrolling to a hidden search match", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollIntoView.mockClear();

    await user.click(screen.getByRole("button", { name: "Culture" }));
    expect(screen.queryByText("Isaac Newton is born")).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Search events, people, or a year"), "Newton");
    await user.click(screen.getByText("Isaac Newton is born"));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    expect(screen.getByTestId("event-title-newton-born")).toBeInTheDocument();
  });

  it("Today switches to Full history when today is outside the range", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollIntoView.mockClear();

    await user.click(screen.getByRole("button", { name: "Culture" }));
    expect(screen.queryByText(/Visible:.*Today/)).not.toBeInTheDocument();

    await user.click(within(screen.getByTestId("timeline-sidebar")).getByRole("button", { name: "Today" }));

    expect(screen.getByRole("button", { name: "Full history" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Visible:.*Today/)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
  });

  it("loads corrupt comparison storage without crashing", () => {
    localStorage.setItem("eonloop.comparisons", "{bad-json");
    render(<TimelineApp />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("keeps the viewport place when zooming in", async () => {
    const user = userEvent.setup();
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollTo.mockClear();

    Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
    const section = document.querySelector("[data-timeline-section]");
    expect(section).toBeTruthy();
    vi.spyOn(section!, "getBoundingClientRect").mockReturnValue({
      top: 120,
      height: 900_000,
      bottom: 0,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: 0,
      toJSON() {
        return {};
      },
    });
    Object.defineProperty(window, "scrollY", { configurable: true, value: 10_000 });

    await user.click(screen.getByRole("button", { name: "Zoom in" }));

    await waitFor(() => expect(scrollTo).toHaveBeenCalled());
    const scrollArg = scrollTo.mock.calls.at(-1)?.[0] as ScrollToOptions | number | undefined;
    const restoredTop = typeof scrollArg === "number" ? scrollArg : scrollArg?.top;
    expect(restoredTop).toBeGreaterThan(9_000);
    expect(restoredTop).toBeLessThan(11_000);
    scrollTo.mockRestore();
  });

  it("restores scale on Reset after zooming in", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByRole("button", { name: "Auto-fit" })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByRole("button", { name: "Auto-fit" })).toHaveAttribute("aria-pressed", "true");
  });

  it("adds a personal event from the form", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    await user.click(screen.getByRole("button", { name: "Add my event" }));
    await user.type(screen.getByLabelText(/^Title$/i), "Graduation");
    await user.type(screen.getByLabelText(/^Date or range$/i), "2015");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Graduation")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("eonloop.personalEvents") ?? "[]")).toEqual(
      expect.arrayContaining([expect.objectContaining({ title: "Graduation" })]),
    );
  });

  it("saves a comparison after selecting two events", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    await user.click(screen.getByRole("button", { name: "Compare" }));
    await user.click(screen.getByTestId("event-title-chatgpt"));
    await user.click(screen.getByTestId("event-title-moon-landing"));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(JSON.parse(localStorage.getItem("eonloop.comparisons") ?? "[]")).toHaveLength(1);
  });

  it("keeps personal form and comparison panel outside the sticky header", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const header = screen.getByRole("banner");
    await user.click(screen.getByRole("button", { name: "Add my event" }));
    expect(screen.getByLabelText(/^Date or range$/i)).toBeInTheDocument();
    expect(header).not.toContainElement(screen.getByLabelText(/^Date or range$/i));
  });

  function expectInsideTimelineStage(childMatcher: (stage: Element) => boolean) {
    const stage = document.querySelector(".timeline-stage");
    expect(stage).toBeTruthy();
    expect(childMatcher(stage!)).toBe(true);
  }

  it("scrolls the personal event form into view after Add my event", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollIntoView.mockClear();

    await user.click(screen.getByRole("button", { name: "Add my event" }));

    const dateField = screen.getByLabelText(/^Date or range$/i);
    const formRegion = screen.getByTestId("personal-event-form-region");
    expectInsideTimelineStage((stage) => stage.contains(dateField));
    expect(formRegion).toContainElement(dateField);
    await waitFor(() => {
      expect(
        scrollIntoViewCalls.some(
          (call) =>
            call.target.getAttribute("data-testid") === "personal-event-form-region" &&
            call.options?.block === "start",
        ),
      ).toBe(true);
    });
  });

  it("uses measured mobile bar height as scroll-margin on personal form and comparison panel", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) => ({
        matches: query.includes("max-width: 767px") || query.includes("max-height: 500px"),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }),
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        private readonly callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          if (!target.classList.contains("timeline-mobile-bar")) return;
          target.getBoundingClientRect = () =>
            ({
              height: 280,
              width: 100,
              top: 0,
              left: 0,
              bottom: 280,
              right: 100,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            }) as DOMRect;
          this.callback([{ target, contentRect: { height: 280 } as DOMRectReadOnly } as ResizeObserverEntry], this);
        }
        unobserve() {}
        disconnect() {}
      },
    );

    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: "Add my event" }));
    await waitFor(() => {
      expect(screen.getByTestId("personal-event-form-region")).toHaveStyle({ scrollMarginTop: "280px" });
    });

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "Compare" }));
    await waitFor(() => {
      expect(screen.getByTestId("comparison-panel-region")).toHaveStyle({ scrollMarginTop: "280px" });
    });

    vi.unstubAllGlobals();
  });

  it("scrolls the comparison panel into view when Compare is turned on", async () => {
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    scrollIntoView.mockClear();

    await user.click(screen.getByRole("button", { name: "Compare" }));

    const panelHint = screen.getByText("Select two events.");
    const panelRegion = screen.getByTestId("comparison-panel-region");
    expectInsideTimelineStage((stage) => stage.contains(panelHint));
    expect(panelRegion).toContainElement(panelHint);
    await waitFor(() => {
      expect(
        scrollIntoViewCalls.some(
          (call) =>
            call.target.getAttribute("data-testid") === "comparison-panel-region" &&
            call.options?.block === "start",
        ),
      ).toBe(true);
    });
  });

  it("opens the phone controls drawer without covering the timeline permanently", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) => ({
        matches: query.includes("max-width: 767px") || query.includes("max-height: 500px"),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }),
    );
    const user = userEvent.setup();
    render(<TimelineApp />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Controls" })).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Controls" }));
    expect(screen.getByTestId("timeline-sidebar")).toHaveAttribute("data-open", "true");
    expect(screen.getByPlaceholderText("Search events, people, or a year")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Compare" }));
    expect(screen.getByTestId("timeline-sidebar")).toHaveAttribute("data-open", "false");
    expect(screen.getByText("Select two events.")).toBeInTheDocument();

    vi.unstubAllGlobals();
  });

  it("links Contribute to the add-event form", () => {
    render(<TimelineApp />);
    const contribute = screen.getByRole("link", { name: "Contribute" });
    expect(contribute).toHaveAttribute(
      "href",
      "https://github.com/ranjitodedra/Eonloop/issues/new?template=add-event.yml",
    );
  });
});