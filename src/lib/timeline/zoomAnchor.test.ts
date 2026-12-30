import { describe, expect, it } from "vitest";
import { captureZoomScrollAnchor, computeZoomRestoreScrollTop } from "./zoomAnchor";

describe("zoom scroll anchor", () => {
  it("restores the same viewport position after scale changes", () => {
    const viewportAnchorPx = 400;
    const scaleBefore = 1;
    const sectionTopInViewport = 100;
    const sectionTopInDocument = 8_000;

    const anchor = captureZoomScrollAnchor({
      sectionTopInViewport,
      sectionHeight: 500_000,
      viewportAnchorPx,
      scale: scaleBefore,
    });
    expect(anchor).not.toBeNull();

    const scaleAfter = 1.25;
    const scrollTop = computeZoomRestoreScrollTop(anchor!, {
      sectionTopInDocument,
      scale: scaleAfter,
    });

    const offsetInSection = viewportAnchorPx - sectionTopInViewport;
    expect(scrollTop).toBe(sectionTopInDocument + offsetInSection * scaleAfter - viewportAnchorPx);
  });

  it("does not mix viewport anchor with document offset", () => {
    const anchor = { offsetInSection: 1_200, scale: 1, viewportAnchorPx: 333 };
    expect(
      computeZoomRestoreScrollTop(anchor, {
        sectionTopInDocument: 12_345,
        scale: 2,
      }),
    ).toBe(12_345 + 1_200 * 2 - 333);
  });
});
