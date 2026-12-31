import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMediaQuery } from "./useMediaQuery";

describe("useMediaQuery", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("tracks the current matchMedia result", async () => {
    vi.stubGlobal(
      "matchMedia",
      (query: string) => ({
        matches: query.includes("max-width: 767px"),
        media: query,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
        onchange: null,
      }),
    );

    const { result } = renderHook(() => useMediaQuery("(max-width: 767px)"));
    await waitFor(() => expect(result.current).toBe(true));
  });
});
