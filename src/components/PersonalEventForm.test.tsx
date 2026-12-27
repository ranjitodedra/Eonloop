import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PersonalEventForm } from "./PersonalEventForm";

describe("PersonalEventForm", () => {
  it("requires a title and date", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<PersonalEventForm onSave={onSave} onCancel={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Title and date are required.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});