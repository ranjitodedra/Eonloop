import { describe, expect, it } from "vitest";
import { captureZoomScrollAnchor, computeZoomRestoreScrollTop } from "./zoomAnchor";

describe("zoom scroll anchor", () => {
  it("restores the same viewport position after scale changes", () => {
    const viewportAnchorPx = 400;
    const rangeStart = 1_000_000;
    const pixelsPerDay = 0.5;
    const scaleBefore = 1;
    const sectionTopInViewport = 100;
    const sectionTopInDocument = 8_000;

    const anchor = captureZoomScrollAnchor({
      sectionTopInViewport,
      sectionHeight: 500_000,
      viewportAnchorPx,
      rangeStart,
      pixelsPerDay,
      scale: scaleBefore,
    });
    expect(anchor).not.toBeNull();

    const scaleAfter = 1.25;
    const scrollTop = computeZoomRestoreScrollTop(anchor!, {
      sectionTopInDocument,
      rangeStart,
      pixelsPerDay,
      scale: scaleAfter,
    });

    const offsetInSection = viewportAnchorPx - sectionTopInViewport;
    const dayIndex = rangeStart + offsetInSection / (pixelsPerDay * scaleBefore);
    const markerYAfter = (dayIndex - rangeStart) * pixelsPerDay * scaleAfter;
    expect(scrollTop).toBe(sectionTopInDocument + markerYAfter - viewportAnchorPx);
  });

  it("does not mix viewport anchor with document offset", () => {
    const anchor = { dayIndex: 2_000_000, viewportAnchorPx: 333 };
    expect(
      computeZoomRestoreScrollTop(anchor, {
        sectionTopInDocument: 12_345,
        rangeStart: 1_900_000,
        pixelsPerDay: 0.25,
        scale: 2,
      }),
    ).toBe(12_345 + (100_000 * 0.25 * 2) - 333);
  });
});