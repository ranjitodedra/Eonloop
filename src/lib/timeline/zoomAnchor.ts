export interface ZoomScrollAnchor {
  dayIndex: number;
  viewportAnchorPx: number;
}

export function captureZoomScrollAnchor(params: {
  sectionTopInViewport: number;
  sectionHeight: number;
  viewportAnchorPx: number;
  rangeStart: number;
  pixelsPerDay: number;
  scale: number;
}): ZoomScrollAnchor | null {
  const offsetInSection = params.viewportAnchorPx - params.sectionTopInViewport;
  if (offsetInSection < 0 || offsetInSection > params.sectionHeight) return null;
  const dayIndex =
    params.rangeStart + offsetInSection / (params.pixelsPerDay * params.scale);
  return { dayIndex, viewportAnchorPx: params.viewportAnchorPx };
}

export function computeZoomRestoreScrollTop(
  anchor: ZoomScrollAnchor,
  params: {
    sectionTopInDocument: number;
    rangeStart: number;
    pixelsPerDay: number;
    scale: number;
  },
): number {
  const markerY =
    (anchor.dayIndex - params.rangeStart) * params.pixelsPerDay * params.scale;
  return params.sectionTopInDocument + markerY - anchor.viewportAnchorPx;
}