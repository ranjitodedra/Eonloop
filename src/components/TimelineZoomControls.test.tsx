import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TimelineZoomControls } from "./TimelineZoomControls";

describe("TimelineZoomControls", () => {
  it("exposes the required navigation actions", async () => {
    const user = userEvent.setup();
    const onAutoFit = vi.fn();
    render(
      <TimelineZoomControls
        mode="full-history"
        rangeLabel="Visible: 1200 BCE – Today"
        onAutoFit={onAutoFit}
        onFullHistory={() => undefined}
        onZoomIn={() => undefined}
        onZoomOut={() => undefined}
        onReset={() => undefined}
        onToday={() => undefined}
      />,
    );
    expect(screen.getByText("Visible: 1200 BCE – Today")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Auto-fit" }));
    expect(onAutoFit).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Full history" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zoom in" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zoom out" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
  });
});