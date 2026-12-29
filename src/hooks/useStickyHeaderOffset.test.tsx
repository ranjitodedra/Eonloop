import { render, screen, waitFor } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useStickyHeaderOffset } from "./useStickyHeaderOffset";

function StickyHeaderProbe() {
  const headerRef = useRef<HTMLElement>(null);
  const offsetPx = useStickyHeaderOffset(headerRef);
  return (
    <>
      <header ref={headerRef} data-testid="sticky-header">
        header
      </header>
      <div
        data-testid="offset"
        data-offset={String(offsetPx)}
        style={{ scrollMarginTop: offsetPx > 0 ? `${offsetPx}px` : undefined }}
      />
    </>
  );
}

describe("useStickyHeaderOffset", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("measures header height for scroll-margin", async () => {
    const observed: Element[] = [];
    const originalRect = HTMLElement.prototype.getBoundingClientRect;
    HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
      if (this.getAttribute("data-testid") === "sticky-header") {
        return {
          height: 280,
          width: 100,
          top: 0,
          left: 0,
          bottom: 280,
          right: 100,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return originalRect.call(this);
    };

    vi.stubGlobal(
      "ResizeObserver",
      class {
        private readonly callback: ResizeObserverCallback;
        constructor(callback: ResizeObserverCallback) {
          this.callback = callback;
        }
        observe(target: Element) {
          observed.push(target);
          this.callback(
            [
              {
                target,
                contentRect: { height: 280 } as DOMRectReadOnly,
              } as ResizeObserverEntry,
            ],
            this,
          );
        }
        unobserve() {}
        disconnect() {}
      },
    );

    try {
      render(<StickyHeaderProbe />);
      await waitFor(() => expect(observed).toHaveLength(1));

      const probe = screen.getByTestId("offset");
      await waitFor(() => expect(probe).toHaveAttribute("data-offset", "280"));
      expect(probe).toHaveStyle({ scrollMarginTop: "280px" });
    } finally {
      HTMLElement.prototype.getBoundingClientRect = originalRect;
    }
  });
});
