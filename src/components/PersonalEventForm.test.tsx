import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalEventForm } from "./PersonalEventForm";

describe("PersonalEventForm", () => {
  afterEach(() => {
    cleanup();
  });

  it("starts blank when adding while an edit form is mounted", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const editing = {
      id: "personal-1",
      title: "Existing",
      start: { era: "CE" as const, year: 2000, precision: "year" as const },
      end: { era: "CE" as const, year: 2000, precision: "year" as const },
      description: "",
      personal: true as const,
    };
    const { rerender } = render(
      <PersonalEventForm key="edit-personal-1" initial={editing} onSave={onSave} onCancel={() => undefined} />,
    );
    expect(screen.getByDisplayValue("Existing")).toBeInTheDocument();

    rerender(
      <PersonalEventForm key="new-personal-event" onSave={onSave} onCancel={() => undefined} />,
    );
    expect(screen.queryByDisplayValue("Existing")).not.toBeInTheDocument();
    const titleInput = screen.getByLabelText(/^Title$/i);
    await user.type(titleInput, "Fresh event");
    expect(titleInput).toHaveValue("Fresh event");
  });

  it("preserves stored dates when the date text is unchanged on edit", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const editing = {
      id: "personal-1",
      title: "Roman era",
      start: { era: "BCE" as const, year: 50, precision: "approximate" as const },
      end: { era: "CE" as const, year: 20, precision: "year" as const },
      description: "",
      personal: true as const,
    };
    render(<PersonalEventForm initial={editing} onSave={onSave} onCancel={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        start: editing.start,
        end: editing.end,
      }),
    );
  });

  it("requires a title and date", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<PersonalEventForm onSave={onSave} onCancel={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Title and date are required.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});