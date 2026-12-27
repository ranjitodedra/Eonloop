"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HISTORICAL_EVENTS } from "@/data/events";
import { compareEvents, todayAsEvent } from "@/lib/compare/compareEvents";
import { todayDate, toDayIndex } from "@/lib/dates/historicalDate";
import { loadComparisons, saveComparisons } from "@/lib/storage/comparisons";
import { layoutTimeline } from "@/lib/timeline/layout";
import { formatVisibleRangeLabel, resolveTimelineRange } from "@/lib/timeline/range";
import type { CompareMethod, ComparisonPair, TimelineEvent, ZoomMode } from "@/types/timeline";
import { ComparisonMode } from "./ComparisonMode";
import { ComparisonPanel } from "./ComparisonPanel";
import { HistoricalTimeline } from "./HistoricalTimeline";
import { TimelineZoomControls } from "./TimelineZoomControls";

const COMPARISON_COLORS = ["#8a7358", "#6d7c6b", "#6b7280"];

function scrollToTodayMarker(marker: HTMLDivElement | null) {
  if (!marker || typeof marker.scrollIntoView !== "function") return;
  requestAnimationFrame(() => {
    marker.scrollIntoView({ block: "center" });
  });
}

function resolveTimelineEvent(
  id: string,
  events: TimelineEvent[],
  today: ReturnType<typeof todayDate>,
): TimelineEvent | null {
  if (id === "today") return todayAsEvent(today);
  return events.find((event) => event.id === id) ?? null;
}

function markerTopForId(
  id: string,
  events: TimelineEvent[],
  range: { start: number; end: number },
  scale: number,
  today: ReturnType<typeof todayDate>,
): number | null {
  if (id === "today") {
    return (toDayIndex(today) - range.start) * layoutTimeline(events, range).pixelsPerDay * scale;
  }
  const baseLayout = layoutTimeline(events, range);
  const item = baseLayout.items.find((entry) => entry.id === id);
  return item ? item.top * scale : null;
}

function formatComparisonDetail(result: ReturnType<typeof compareEvents>): string | null {
  if (result.yearLevel) return null;
  const parts: string[] = [];
  if (result.months !== undefined && result.months > 0) {
    parts.push(`${result.months} month${result.months === 1 ? "" : "s"}`);
  }
  if (result.days !== undefined && result.days > 0) {
    parts.push(`${result.days} day${result.days === 1 ? "" : "s"}`);
  }
  return parts.length > 0 ? parts.join(", ") : null;
}

export function TimelineApp() {
  const today = useMemo(() => todayDate(), []);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [zoomMode, setZoomMode] = useState<ZoomMode>("full-history");
  const [rangeMode, setRangeMode] = useState<"auto-fit" | "full-history">("full-history");
  const [scale, setScale] = useState(1);
  const [compareEnabled, setCompareEnabled] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [compareMethod, setCompareMethod] = useState<CompareMethod>("start-to-start");
  const [pairs, setPairs] = useState<ComparisonPair[]>([]);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [activePairId, setActivePairId] = useState<string | null>(null);
  const todayMarkerRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);
  const pendingTodayScrollRef = useRef(false);

  const events = HISTORICAL_EVENTS;

  useEffect(() => {
    setPairs(loadComparisons());
  }, []);

  const range = resolveTimelineRange(zoomMode, rangeMode, events, today);
  const rangeLabel = formatVisibleRangeLabel(range, today);

  const comparison = useMemo(() => {
    if (selectedIds.length !== 2) return null;
    const eventA = resolveTimelineEvent(selectedIds[0], events, today);
    const eventB = resolveTimelineEvent(selectedIds[1], events, today);
    if (!eventA || !eventB) return null;
    return compareEvents(eventA, eventB, compareMethod, today);
  }, [selectedIds, compareMethod, events, today]);

  const bracketColor =
    pairs.find((pair) => pair.id === activePairId)?.color ?? COMPARISON_COLORS[0];

  const comparisonBracket = useMemo(() => {
    if (selectedIds.length !== 2) return null;
    const topA = markerTopForId(selectedIds[0], events, range, scale, today);
    const topB = markerTopForId(selectedIds[1], events, range, scale, today);
    if (topA === null || topB === null) return null;
    return { topA, topB, color: bracketColor };
  }, [selectedIds, events, range, scale, today, bracketColor]);

  const persistPairs = useCallback((next: ComparisonPair[]) => {
    setPairs(next);
    saveComparisons(next);
  }, []);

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
    const currentRange = resolveTimelineRange(zoomMode, rangeMode, events, today);
    if (todayIndex < currentRange.start || todayIndex > currentRange.end) {
      setZoomMode("full-history");
      setRangeMode("full-history");
      pendingTodayScrollRef.current = true;
      return;
    }
    scrollToToday();
  };

  const handleCompareToggle = () => {
    setCompareEnabled((current) => {
      if (current) {
        setSelectedIds([]);
        setActivePairId(null);
      }
      return !current;
    });
  };

  const handleCompareSelect = (id: string) => {
    setActivePairId(null);
    setSelectedIds((current) => {
      if (current.includes(id)) {
        return current.filter((entry) => entry !== id);
      }
      if (current.length >= 2) {
        return [current[1], id];
      }
      return [...current, id];
    });
  };

  const handleSaveComparison = () => {
    if (selectedIds.length !== 2 || !comparison) return;
    const eventA = resolveTimelineEvent(selectedIds[0], events, today);
    const eventB = resolveTimelineEvent(selectedIds[1], events, today);
    if (!eventA || !eventB) return;
    const pair: ComparisonPair = {
      id: crypto.randomUUID(),
      name: `${eventA.title} → ${eventB.title}`,
      eventAId: selectedIds[0],
      eventBId: selectedIds[1],
      method: compareMethod,
      color: COMPARISON_COLORS[pairs.length % COMPARISON_COLORS.length],
    };
    persistPairs([...pairs, pair]);
    setActivePairId(pair.id);
  };

  const handleSelectPair = (pair: ComparisonPair) => {
    setCompareEnabled(true);
    setSelectedIds([pair.eventAId, pair.eventBId]);
    setCompareMethod(pair.method);
    setActivePairId(pair.id);
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.08em] text-[#8a8680]">Human History</p>
          <h1 className="mt-1 text-3xl font-normal">Human History</h1>
        </div>
        <ComparisonMode enabled={compareEnabled} onToggle={handleCompareToggle} />
      </div>
      <HistoricalTimeline
        events={events}
        today={today}
        zoomMode={zoomMode}
        rangeMode={rangeMode}
        scale={scale}
        expandedId={expandedId}
        selectedIds={selectedIds}
        showGaps={false}
        compareMode={compareEnabled}
        todaySelected={selectedIds.includes("today")}
        comparisonBracket={comparisonBracket}
        onSelectToday={() => handleCompareSelect("today")}
        onToggleEvent={(id) => {
          if (compareEnabled) {
            handleCompareSelect(id);
            return;
          }
          setExpandedId((current) => (current === id ? null : id));
        }}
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
      {compareEnabled ? (
        <ComparisonPanel
          collapsed={panelCollapsed}
          activeLabel={comparison?.label ?? null}
          activeDetail={comparison ? formatComparisonDetail(comparison) : null}
          method={compareMethod}
          pairs={pairs}
          saveDisabled={selectedIds.length !== 2 || !comparison}
          onMethodChange={setCompareMethod}
          onSave={handleSaveComparison}
          onRename={(id, name) => {
            persistPairs(pairs.map((pair) => (pair.id === id ? { ...pair, name } : pair)));
          }}
          onDelete={(id) => {
            persistPairs(pairs.filter((pair) => pair.id !== id));
            if (activePairId === id) setActivePairId(null);
          }}
          onSelectPair={handleSelectPair}
          onToggle={() => setPanelCollapsed((current) => !current)}
        />
      ) : null}
    </main>
  );
}