import { cleanup, render, screen, waitFor } from "@testing-library/react";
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

  beforeEach(() => {
    scrollIntoView.mockReset();
    Element.prototype.scrollIntoView = scrollIntoView;
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("keeps controls in a sticky header after first load", async () => {
    render(<TimelineApp />);
  await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
    const header = screen.getByRole("banner");
    expect(header).toHaveClass("sticky");
    expect(screen.getByRole("button", { name: "Auto-fit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add my event" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search events, people, or a year")).toBeInTheDocument();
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

    await user.click(screen.getByRole("button", { name: "Today" }));

    expect(screen.getByRole("button", { name: "Full history" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/Visible:.*Today/)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
  });

  it("loads corrupt comparison storage without crashing", () => {
    localStorage.setItem("eonloop.comparisons", "{bad-json");
    render(<TimelineApp />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });
});