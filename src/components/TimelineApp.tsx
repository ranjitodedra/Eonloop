"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { HISTORICAL_EVENTS } from "@/data/events";
import { compareEvents, todayAsEvent } from "@/lib/compare/compareEvents";
import { todayDate, toDayIndex } from "@/lib/dates/historicalDate";
import { filterEvents } from "@/lib/filters/filterEvents";
import {
  exportPersonalEvents,
  importPersonalEvents,
  loadPersonalEvents,
  savePersonalEvents,
} from "@/lib/storage/personalEvents";
import { loadComparisons, saveComparisons } from "@/lib/storage/comparisons";
import { layoutTimeline, TIMELINE_MIN_GAP_PX } from "@/lib/timeline/layout";
import { NARROW_VIEWPORT_QUERY } from "@/lib/timeline/viewport";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { formatVisibleRangeLabel, resolveTimelineRange } from "@/lib/timeline/range";
import {
  captureZoomScrollAnchor,
  computeZoomRestoreScrollTop,
  type ZoomScrollAnchor,
} from "@/lib/timeline/zoomAnchor";
import type { Category, CompareMethod, ComparisonPair, HistoricalDate, TimelineEvent, ZoomMode } from "@/types/timeline";
import { ComparisonPanel } from "./ComparisonPanel";
import { HistoricalTimeline } from "./HistoricalTimeline";
import { PersonalEventForm } from "./PersonalEventForm";
import { useStickyHeaderOffset } from "@/hooks/useStickyHeaderOffset";
import { TimelineSidebar } from "./TimelineSidebar";

const COMPARISON_COLORS = ["#8a7358", "#6d7c6b", "#6b7280"];

function headerClearancePx(headerOffsetPx: number): number {
  return (headerOffsetPx > 0 ? headerOffsetPx : 16) + 8;
}

function scrollToMarker(marker: HTMLElement | null, headerOffsetPx = 0) {
  if (!marker || typeof marker.scrollIntoView !== "function") return;
  requestAnimationFrame(() => {
    marker.style.scrollMarginTop = `${headerClearancePx(headerOffsetPx)}px`;
    const preferStart = headerOffsetPx > window.innerHeight / 2 - 48;
    marker.scrollIntoView({ block: preferStart ? "start" : "center" });
  });
}

function scrollIntoViewBelowHeader(region: HTMLElement | null) {
  if (!region || typeof region.scrollIntoView !== "function") return;
  requestAnimationFrame(() => {
    region.scrollIntoView({ block: "start" });
  });
}

function scrollToTodayMarker(marker: HTMLDivElement | null, headerOffsetPx = 0) {
  scrollToMarker(marker, headerOffsetPx);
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
  expandedId: string | null,
  itemHeights: Record<string, number> = {},
): number | null {
  const todayIndex = toDayIndex(today);
  const showToday = todayIndex >= range.start && todayIndex <= range.end;
  if (id === "today" && !showToday) return null;
  const baseLayout = layoutTimeline(events, range, TIMELINE_MIN_GAP_PX, {
    todayDayIndex: showToday ? todayIndex : undefined,
    expandedId: null,
    itemHeights,
  });
  if (id === "today") {
    return baseLayout.todayTop === null ? null : baseLayout.todayTop * scale;
  }
  const item = baseLayout.items.find((entry) => entry.id === id);
  return item ? item.top * scale : null;
}

function useLiveToday(): HistoricalDate {
  const [today, setToday] = useState<HistoricalDate>(() => todayDate());
  useEffect(() => {
    const sync = () => {
      const next = todayDate();
      setToday((current) =>
        current.year === next.year && current.month === next.month && current.day === next.day
          ? current
          : next,
      );
    };
    sync();
    const timer = window.setInterval(sync, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return today;
}

export function TimelineApp() {
  const today = useLiveToday();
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
  const [saveError, setSaveError] = useState<string | null>(null);
  const [personalEvents, setPersonalEvents] = useState<TimelineEvent[]>([]);
  const [personalFormOpen, setPersonalFormOpen] = useState(false);
  const [editingPersonal, setEditingPersonal] = useState<TimelineEvent | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [showGaps, setShowGaps] = useState(false);
  const [yearScrollTarget, setYearScrollTarget] = useState<HistoricalDate | null>(null);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [itemHeights, setItemHeights] = useState<Record<string, number>>({});
  const isNarrow = useMediaQuery(NARROW_VIEWPORT_QUERY);
  const todayMarkerRef = useRef<HTMLDivElement>(null);
  const yearScrollMarkerRef = useRef<HTMLDivElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const eventMarkerRefs = useRef(new Map<string, HTMLElement>());
  const didInitialScrollRef = useRef(false);
  const initialScrollHeaderOffsetRef = useRef(0);
  const pendingTodayScrollRef = useRef(false);
  const pendingEventScrollId = useRef<string | null>(null);
  const pendingYearScrollRef = useRef(false);
  const timelineSectionRef = useRef<HTMLDivElement>(null);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const stickyHeaderOffsetPx = useStickyHeaderOffset(stickyHeaderRef, isNarrow);
  const personalFormRegionRef = useRef<HTMLDivElement>(null);
  const comparisonPanelRegionRef = useRef<HTMLDivElement>(null);
  const zoomScrollAnchorRef = useRef<ZoomScrollAnchor | null>(null);

  const events = useMemo(
    () => [...HISTORICAL_EVENTS, ...personalEvents],
    [personalEvents],
  );

  const visibleEvents = useMemo(() => filterEvents(events, categories), [events, categories]);

  useEffect(() => {
    setPairs(loadComparisons());
    setPersonalEvents(loadPersonalEvents());
    setStorageReady(true);
  }, []);

  const range = resolveTimelineRange(zoomMode, rangeMode, visibleEvents, today);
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
    const topA = markerTopForId(selectedIds[0], visibleEvents, range, scale, today, null, itemHeights);
    const topB = markerTopForId(selectedIds[1], visibleEvents, range, scale, today, null, itemHeights);
    if (topA === null || topB === null) return null;
    return { topA, topB, color: bracketColor };
  }, [selectedIds, visibleEvents, range, scale, today, bracketColor, itemHeights]);

  const persistPersonalEvents = useCallback((next: TimelineEvent[]) => {
    const result = savePersonalEvents(next);
    if (!result.ok) {
      setSaveError(result.message);
      return false;
    }
    setPersonalEvents(next);
    setSaveError(null);
    return true;
  }, []);

  const applyAutoFit = useCallback(() => {
    setZoomMode("auto-fit");
    setRangeMode("auto-fit");
    setScale(1);
  }, []);

  const captureZoomAnchor = useCallback(() => {
    const section = timelineSectionRef.current;
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const viewportAnchorPx = window.innerHeight / 2;
    zoomScrollAnchorRef.current = captureZoomScrollAnchor({
      sectionTopInViewport: rect.top,
      sectionHeight: rect.height,
      viewportAnchorPx,
      scale,
    });
  }, [scale]);

  const personalEventDatesChanged = (before: TimelineEvent, after: TimelineEvent) => {
    const sameDate = (a: TimelineEvent["start"], b: TimelineEvent["start"]) =>
      a.era === b.era &&
      a.year === b.year &&
      a.month === b.month &&
      a.day === b.day &&
      a.precision === b.precision;
    return !sameDate(before.start, after.start) || !sameDate(before.end, after.end);
  };

  const handlePersonalSave = (event: TimelineEvent) => {
    const existing = personalEvents.find((entry) => entry.id === event.id);
    const isEdit = Boolean(existing);
    const next = isEdit
      ? personalEvents.map((entry) => (entry.id === event.id ? event : entry))
      : [...personalEvents, event];
    if (!persistPersonalEvents(next)) return;
    setPersonalFormOpen(false);
    setEditingPersonal(null);
    setExpandedId(event.id);
    if (!isEdit || (existing && personalEventDatesChanged(existing, event))) {
      applyAutoFit();
    }
  };

  const handlePersonalDelete = (id: string) => {
    const next = personalEvents.filter((entry) => entry.id !== id);
    if (!persistPersonalEvents(next)) return;
    setExpandedId(null);
    setEditingPersonal(null);
    setPersonalFormOpen(false);
    applyAutoFit();
  };

  const handleExportPersonal = () => {
    const blob = new Blob([exportPersonalEvents(personalEvents)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "personal-events.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    const text = await file.text();
    const result = importPersonalEvents(text);
    if (!result.ok) {
      setImportError(result.message);
      return;
    }
    const merged = [...personalEvents];
    for (const event of result.events) {
      if (!merged.some((entry) => entry.id === event.id)) {
        merged.push({ ...event, personal: true });
      }
    }
    if (!persistPersonalEvents(merged)) return;
    applyAutoFit();
  };

  const showPersonalForm = personalFormOpen || editingPersonal !== null;

  const persistPairs = useCallback((next: ComparisonPair[]) => {
    const result = saveComparisons(next);
    if (!result.ok) {
      setSaveError(result.message);
      return false;
    }
    setPairs(next);
    setSaveError(null);
    return true;
  }, []);

  const scrollToToday = useCallback(() => {
    scrollToTodayMarker(todayMarkerRef.current, stickyHeaderOffsetPx);
  }, [stickyHeaderOffsetPx]);

  useEffect(() => {
    if (!storageReady) return;
    if (didInitialScrollRef.current && initialScrollHeaderOffsetRef.current > 0) return;
    let cancelled = false;
    let attempts = 0;
    const tryScroll = () => {
      if (cancelled) return;
      if (didInitialScrollRef.current && initialScrollHeaderOffsetRef.current > 0) return;
      if (todayMarkerRef.current) {
        didInitialScrollRef.current = true;
        initialScrollHeaderOffsetRef.current = stickyHeaderOffsetPx;
        scrollToToday();
        return;
      }
      attempts += 1;
      if (attempts < 8) requestAnimationFrame(tryScroll);
    };
    requestAnimationFrame(tryScroll);
    return () => {
      cancelled = true;
    };
  }, [storageReady, visibleEvents, scrollToToday, stickyHeaderOffsetPx]);

  useEffect(() => {
    if (!showPersonalForm) return;
    scrollIntoViewBelowHeader(personalFormRegionRef.current);
  }, [showPersonalForm, editingPersonal?.id, stickyHeaderOffsetPx]);

  useEffect(() => {
    if (!compareEnabled) return;
    scrollIntoViewBelowHeader(comparisonPanelRegionRef.current);
  }, [compareEnabled, stickyHeaderOffsetPx]);

  useEffect(() => {
    if (!pendingTodayScrollRef.current) return;
    pendingTodayScrollRef.current = false;
    scrollToToday();
  }, [zoomMode, rangeMode, scale, scrollToToday]);

  const registerEventMarker = useCallback((id: string, element: HTMLElement | null) => {
    if (element) eventMarkerRefs.current.set(id, element);
    else eventMarkerRefs.current.delete(id);
  }, []);

  useEffect(() => {
    const anchor = zoomScrollAnchorRef.current;
    if (!anchor) return;
    zoomScrollAnchorRef.current = null;
    const section = timelineSectionRef.current;
    if (!section) return;
    const sectionTopInDocument = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: computeZoomRestoreScrollTop(anchor, {
        sectionTopInDocument,
        scale,
      }),
    });
  }, [scale]);

  useEffect(() => {
    if (pendingEventScrollId.current) {
      const marker = eventMarkerRefs.current.get(pendingEventScrollId.current);
      if (marker) {
        scrollToMarker(marker, stickyHeaderOffsetPx);
        pendingEventScrollId.current = null;
      }
    }
    if (pendingYearScrollRef.current) {
      pendingYearScrollRef.current = false;
      scrollToMarker(yearScrollMarkerRef.current, stickyHeaderOffsetPx);
    }
  }, [zoomMode, rangeMode, scale, visibleEvents, yearScrollTarget, stickyHeaderOffsetPx]);

  const handleSelectSearchEvent = (id: string) => {
    setControlsOpen(false);
    setExpandedId(id);
    const isVisible = visibleEvents.some((event) => event.id === id);
    if (!isVisible) {
      setCategories([]);
      applyAutoFit();
      pendingEventScrollId.current = id;
      return;
    }
    const marker = eventMarkerRefs.current.get(id);
    if (marker) scrollToMarker(marker, stickyHeaderOffsetPx);
    else pendingEventScrollId.current = id;
  };

  const handleJumpToYear = (date: HistoricalDate) => {
    setYearScrollTarget(date);
    const dayIndex = toDayIndex(date);
    const currentRange = resolveTimelineRange(zoomMode, rangeMode, visibleEvents, today);
    if (dayIndex < currentRange.start || dayIndex > currentRange.end) {
      setZoomMode("full-history");
      setRangeMode("full-history");
      setScale(1);
    }
    pendingYearScrollRef.current = true;
  };

  const handleToday = () => {
    setControlsOpen(false);
    const todayIndex = toDayIndex(today);
    const currentRange = resolveTimelineRange(zoomMode, rangeMode, visibleEvents, today);
    if (todayIndex < currentRange.start || todayIndex > currentRange.end) {
      setZoomMode("full-history");
      setRangeMode("full-history");
      setScale(1);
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
    setSaveError(null);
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
    if (!persistPairs([...pairs, pair])) return;
    setActivePairId(pair.id);
  };

  const handleSelectPair = (pair: ComparisonPair) => {
    setCompareEnabled(true);
    setSelectedIds([pair.eventAId, pair.eventBId]);
    setCompareMethod(pair.method);
    setActivePairId(pair.id);
  };

  const stickyScrollMarginClass =
    stickyHeaderOffsetPx > 0 ? undefined : "scroll-mt-4 md:scroll-mt-6";
  const stickyScrollMarginStyle =
    stickyHeaderOffsetPx > 0 ? { scrollMarginTop: `${stickyHeaderOffsetPx}px` } : undefined;
  const mainScrollPaddingStyle =
    stickyHeaderOffsetPx > 0
      ? ({
          scrollPaddingTop: `${stickyHeaderOffsetPx}px`,
          ["--sticky-header-offset" as string]: `${stickyHeaderOffsetPx}px`,
        } as CSSProperties)
      : undefined;

  const closeControls = () => setControlsOpen(false);

  useEffect(() => {
    if (!isNarrow || !controlsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setControlsOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isNarrow, controlsOpen]);

  return (
    <main className="timeline-app" style={mainScrollPaddingStyle}>
      <header role="banner" className="timeline-shell-header">
        <div ref={stickyHeaderRef} className="timeline-mobile-bar">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-[0.08em] text-[#8a8680]">Human History</p>
            <p className="text-base leading-tight">Human History</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="border border-[#d8d4ce] px-3 py-1.5 font-sans text-sm"
              onClick={handleToday}
            >
              Today
            </button>
            <button
              type="button"
              className="border border-[#d8d4ce] px-3 py-1.5 font-sans text-sm"
              aria-expanded={controlsOpen}
              aria-controls="timeline-sidebar"
              onClick={() => setControlsOpen((current) => !current)}
            >
              {controlsOpen ? "Close" : "Controls"}
            </button>
          </div>
        </div>
        <aside
          id="timeline-sidebar"
          className="timeline-sidebar"
          data-open={controlsOpen ? "true" : "false"}
          data-testid="timeline-sidebar"
        >
          {isNarrow ? (
            <div className="flex items-center justify-between border-b border-[#e4e0da] px-4 py-3">
              <p className="font-sans text-sm text-[#5c5854]">Timeline controls</p>
              <button
                type="button"
                className="border border-[#d8d4ce] px-3 py-1.5 font-sans text-sm"
                onClick={closeControls}
              >
                Close
              </button>
            </div>
          ) : null}
          <TimelineSidebar
            events={events}
            categories={categories}
            zoomMode={zoomMode}
            rangeLabel={rangeLabel}
            compareEnabled={compareEnabled}
            showGaps={showGaps}
            importError={importError}
            saveError={saveError}
            importInputRef={importInputRef}
            onCategoriesChange={(next) => {
              setCategories(next);
              applyAutoFit();
            }}
            onSelectEvent={handleSelectSearchEvent}
            onJumpToYear={(date) => {
              closeControls();
              handleJumpToYear(date);
            }}
            onAutoFit={applyAutoFit}
            onFullHistory={() => {
              setZoomMode("full-history");
              setRangeMode("full-history");
              setScale(1);
            }}
            onZoomIn={() => {
              captureZoomAnchor();
              setZoomMode("custom");
              setScale((current) => current * 1.25);
            }}
            onZoomOut={() => {
              captureZoomAnchor();
              setZoomMode("custom");
              setScale((current) => current * 0.8);
            }}
            onReset={applyAutoFit}
            onToday={handleToday}
            onCompareToggle={() => {
              closeControls();
              handleCompareToggle();
            }}
            onAddPersonal={() => {
              closeControls();
              setEditingPersonal(null);
              setPersonalFormOpen(true);
              setImportError(null);
            }}
            onExportPersonal={handleExportPersonal}
            onImportClick={() => importInputRef.current?.click()}
            onImportFile={handleImportFile}
            onShowGapsChange={setShowGaps}
          />
        </aside>
      </header>
      <div className="timeline-stage">
        {showPersonalForm ? (
          <div
            ref={personalFormRegionRef}
            data-testid="personal-event-form-region"
            className={stickyScrollMarginClass}
            style={stickyScrollMarginStyle}
          >
            <PersonalEventForm
              key={editingPersonal ? `edit-${editingPersonal.id}` : "new-personal-event"}
              initial={editingPersonal ?? undefined}
              onSave={handlePersonalSave}
              onCancel={() => {
                setPersonalFormOpen(false);
                setEditingPersonal(null);
              }}
            />
          </div>
        ) : null}
        {compareEnabled ? (
          <div
            ref={comparisonPanelRegionRef}
            data-testid="comparison-panel-region"
            className={stickyScrollMarginClass}
            style={stickyScrollMarginStyle}
          >
            <ComparisonPanel
              collapsed={panelCollapsed}
              activeComparison={comparison}
              method={compareMethod}
              pairs={pairs}
              saveDisabled={selectedIds.length !== 2 || !comparison}
              saveError={saveError}
              onMethodChange={(next) => {
                setCompareMethod(next);
                setSaveError(null);
              }}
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
          </div>
        ) : null}
        <div
          ref={timelineSectionRef}
          data-timeline-section
          data-timeline-scale={scale}
          className={stickyScrollMarginClass}
          style={stickyScrollMarginStyle}
        >
          <HistoricalTimeline
            events={visibleEvents}
            today={today}
            zoomMode={zoomMode}
            rangeMode={rangeMode}
            scale={scale}
            expandedId={expandedId}
            selectedIds={selectedIds}
            showGaps={showGaps}
            compareMode={compareEnabled}
            todaySelected={selectedIds.includes("today")}
            comparisonBracket={comparisonBracket}
            yearScrollTarget={yearScrollTarget}
            yearScrollMarkerRef={yearScrollMarkerRef}
            registerEventMarker={registerEventMarker}
            onItemHeights={setItemHeights}
            onSelectToday={() => handleCompareSelect("today")}
            onToggleEvent={(id) => {
              if (compareEnabled) {
                handleCompareSelect(id);
                return;
              }
              setExpandedId((current) => (current === id ? null : id));
            }}
            onEditPersonalEvent={(id) => {
              const eventToEdit = personalEvents.find((entry) => entry.id === id) ?? null;
              if (!eventToEdit) return;
              setPersonalFormOpen(false);
              setEditingPersonal(eventToEdit);
            }}
            onDeletePersonalEvent={handlePersonalDelete}
            todayMarkerRef={todayMarkerRef}
          />
        </div>
      </div>
    </main>
  );
}