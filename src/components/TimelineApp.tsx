"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HISTORICAL_EVENTS } from "@/data/events";
import { todayDate, toDayIndex } from "@/lib/dates/historicalDate";
import {
  computeAutoFitRange,
  computeFullHistoryRange,
  formatVisibleRangeLabel,
} from "@/lib/timeline/range";
import type { ZoomMode } from "@/types/timeline";
import { HistoricalTimeline } from "./HistoricalTimeline";
import { TimelineZoomControls } from "./TimelineZoomControls";

function scrollToTodayMarker(marker: HTMLDivElement | null) {
  if (!marker || typeof marker.scrollIntoView !== "function") return;
  requestAnimationFrame(() => {
    marker.scrollIntoView({ block: "center" });
  });
}

export function TimelineApp() {
  const today = useMemo(() => todayDate(), []);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [zoomMode, setZoomMode] = useState<ZoomMode>("full-history");
  const [rangeMode, setRangeMode] = useState<"auto-fit" | "full-history">("full-history");
  const [scale, setScale] = useState(1);
  const todayMarkerRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);
  const pendingTodayScrollRef = useRef(false);

  const resolvedRangeMode =
    zoomMode === "custom"
      ? rangeMode
      : zoomMode === "full-history"
        ? "full-history"
        : "auto-fit";
  const range =
    resolvedRangeMode === "full-history"
      ? computeFullHistoryRange(HISTORICAL_EVENTS, today)
      : computeAutoFitRange(HISTORICAL_EVENTS);
  const rangeLabel = formatVisibleRangeLabel(range, today);

  const scrollToToday = useCallback(() => {
    scrollToTodayMarker(todayMarkerRef.current);
  }, []);

  useEffect(() => {
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    scrollToToday();
  }, [scrollToToday]);

  useEffect(() => {
    if (!pendingTodayScrollRef.current) return;
    pendingTodayScrollRef.current = false;
    scrollToToday();
  }, [zoomMode, rangeMode, scale, scrollToToday]);

  const handleToday = () => {
    const todayIndex = toDayIndex(today);
    const currentRange =
      resolvedRangeMode === "full-history"
        ? computeFullHistoryRange(HISTORICAL_EVENTS, today)
        : computeAutoFitRange(HISTORICAL_EVENTS);
    if (todayIndex < currentRange.start || todayIndex > currentRange.end) {
      setZoomMode("full-history");
      setRangeMode("full-history");
      pendingTodayScrollRef.current = true;
      return;
    }
    scrollToToday();
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-sans text-xs uppercase tracking-[0.08em] text-[#8a8680]">Human History</p>
      <h1 className="mt-1 text-3xl font-normal">Human History</h1>
      <HistoricalTimeline
        events={HISTORICAL_EVENTS}
        today={today}
        zoomMode={zoomMode}
        rangeMode={rangeMode}
        scale={scale}
        expandedId={expandedId}
        selectedIds={[]}
        showGaps={false}
        onToggleEvent={(id) => setExpandedId((current) => (current === id ? null : id))}
        todayMarkerRef={todayMarkerRef}
      />
      <TimelineZoomControls
        mode={zoomMode}
        rangeLabel={rangeLabel}
        onAutoFit={() => {
          setZoomMode("auto-fit");
          setRangeMode("auto-fit");
        }}
        onFullHistory={() => {
          setZoomMode("full-history");
          setRangeMode("full-history");
        }}
        onZoomIn={() => {
          setZoomMode("custom");
          setScale((current) => current * 1.25);
        }}
        onZoomOut={() => {
          setZoomMode("custom");
          setScale((current) => current * 0.8);
        }}
        onReset={() => {
          setZoomMode("auto-fit");
          setRangeMode("auto-fit");
          setScale(1);
        }}
        onToday={handleToday}
      />
    </main>
  );
}