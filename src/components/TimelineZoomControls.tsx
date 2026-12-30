import type { ZoomMode } from "@/types/timeline";

export function TimelineZoomControls({
  mode,
  rangeLabel,
  onAutoFit,
  onFullHistory,
  onZoomIn,
  onZoomOut,
  onReset,
  onToday,
}: {
  mode: ZoomMode;
  rangeLabel: string;
  onAutoFit: () => void;
  onFullHistory: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToday: () => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-sans text-xs text-[#8a8680]">
      <p>{rangeLabel}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onAutoFit} aria-pressed={mode === "auto-fit"}>
          Auto-fit
        </button>
        <button type="button" onClick={onFullHistory} aria-pressed={mode === "full-history"}>
          Full history
        </button>
        <button type="button" onClick={onZoomOut} aria-label="Zoom out">
          −
        </button>
        <button type="button" onClick={onZoomIn} aria-label="Zoom in">
          +
        </button>
        <button type="button" onClick={onReset}>
          Reset
        </button>
        <button type="button" onClick={onToday}>
          Today
        </button>
      </div>
    </div>
  );
}