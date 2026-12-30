export interface ZoomScrollAnchor {
  offsetInSection: number;
  scale: number;
  viewportAnchorPx: number;
}

export function captureZoomScrollAnchor(params: {
  sectionTopInViewport: number;
  sectionHeight: number;
  viewportAnchorPx: number;
  scale: number;
}): ZoomScrollAnchor | null {
  const offsetInSection = params.viewportAnchorPx - params.sectionTopInViewport;
  if (offsetInSection < 0 || offsetInSection > params.sectionHeight) return null;
  return {
    offsetInSection,
    scale: params.scale,
    viewportAnchorPx: params.viewportAnchorPx,
  };
}

export function computeZoomRestoreScrollTop(
  anchor: ZoomScrollAnchor,
  params: {
    sectionTopInDocument: number;
    scale: number;
  },
): number {
  const markerY = anchor.offsetInSection * (params.scale / Math.max(anchor.scale, Number.EPSILON));
  return params.sectionTopInDocument + markerY - anchor.viewportAnchorPx;
}
