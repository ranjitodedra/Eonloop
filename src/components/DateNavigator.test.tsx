import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HISTORICAL_EVENTS } from "@/data/events";
import { DateNavigator } from "./DateNavigator";

describe("DateNavigator", () => {
  it("lists matching events without filtering the timeline", async () => {
    const user = userEvent.setup();
    const onSelectEvent = vi.fn();
    render(
      <DateNavigator
        events={HISTORICAL_EVENTS}
        onSelectEvent={onSelectEvent}
        onJumpToYear={() => undefined}
      />,
    );
    await user.type(screen.getByPlaceholderText("Search events, people, or a year"), "Newton");
    expect(screen.getByText("Isaac Newton is born")).toBeInTheDocument();
    await user.click(screen.getByText("Isaac Newton is born"));
    expect(onSelectEvent).toHaveBeenCalledWith("newton-born");
  });
});