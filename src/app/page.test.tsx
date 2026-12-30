import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the site title", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: "Human History" })).toBeInTheDocument();
  });
});