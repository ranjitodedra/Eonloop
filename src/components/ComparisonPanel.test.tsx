import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ComparisonPanel } from "./ComparisonPanel";

describe("ComparisonPanel", () => {
  it("shows the active comparison and saved pairs", () => {
    render(
      <ComparisonPanel
        collapsed={false}
        activeLabel="25 years apart (start-to-start)."
        method="start-to-start"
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
    expect(screen.getByText("25 years apart (start-to-start).")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start to start" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "End to start" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "End to end" })).toBeInTheDocument();
    expect(screen.getByText("WWII → Moon landing")).toBeInTheDocument();
  });
});