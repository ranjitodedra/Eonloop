"use client";

import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { toDayIndex, wholeYearsBetween } from "@/lib/dates/historicalDate";
import { TIMELINE_GRID_CLASS } from "@/lib/timeline/grid";
import { layoutTimeline, TIMELINE_MIN_GAP_PX, topForDayIndex } from "@/lib/timeline/layout";
import { parseHttpUrl } from "@/lib/urls/httpUrl";
import { resolveTimelineRange } from "@/lib/timeline/range";
import type { HistoricalDate, TimelineEvent as TimelineEventType, ZoomMode } from "@/types/timeline";
import { TimelineEvent } from "./TimelineEvent";

const MARKER_CENTER_OFFSET = 9;
const MIN_GAP_PX = TIMELINE_MIN_GAP_PX;

export function HistoricalTimeline({
  events,
  today,
  zoomMode,
  rangeMode,
  scale = 1,
  expandedId,
  selectedIds,
  showGaps,
  onToggleEvent,
  todayMarkerRef,
  compareMode = false,
  onSelectToday,
  todaySelected = false,
  comparisonBracket = null,
  yearScrollTarget = null,
  yearScrollMarkerRef,
  registerEventMarker,
  onEditPersonalEvent,
  onDeletePersonalEvent,
  onItemHeights,
}: {
  events: TimelineEventType[];
  today: HistoricalDate;
  zoomMode: ZoomMode;
  rangeMode: "auto-fit" | "full-history";
  scale?: number;
  expandedId: string | null;
  selectedIds: string[];
  showGaps: boolean;
  onToggleEvent: (id: string) => void;
  todayMarkerRef?: RefObject<HTMLDivElement | null>;
  compareMode?: boolean;
  onSelectToday?: () => void;
  todaySelected?: boolean;
  comparisonBracket?: { topA: number; topB: number; color: string } | null;
  yearScrollTarget?: HistoricalDate | null;
  yearScrollMarkerRef?: RefObject<HTMLDivElement | null>;
  registerEventMarker?: (id: string, element: HTMLElement | null) => void;
  onEditPersonalEvent?: (id: string) => void;
  onDeletePersonalEvent?: (id: string) => void;
  onItemHeights?: (heights: Record<string, number>) => void;
}) {
  const expandedDetailsRef = useRef<HTMLDivElement>(null);
  const expandedArticleRef = useRef<HTMLElement | null>(null);
  const eventNodesRef = useRef(new Map<string, HTMLElement>());
  const [measuredExpandedExtraPx, setMeasuredExpandedExtraPx] = useState<number | null>(null);
  const [itemHeights, setItemHeights] = useState<Record<string, number>>({});
  const itemHeightsRef = useRef(itemHeights);
  itemHeightsRef.current = itemHeights;
  const layoutExpandedId = compareMode ? null : expandedId;

  const measureRows = useCallback(() => {
    const next: Record<string, number> = {};
    for (const [id, node] of eventNodesRef.current) {
      const height = Math.ceil(node.getBoundingClientRect().height);
      if (height > 0) next[id] = height / Math.max(scale, Number.EPSILON);
    }
    const current = itemHeightsRef.current;
    const currentKeys = Object.keys(current);
    const nextKeys = Object.keys(next);
    const unchanged =
      currentKeys.length === nextKeys.length &&
      nextKeys.every((key) => current[key] === next[key]);
    if (!unchanged) {
      itemHeightsRef.current = next;
      setItemHeights(next);
      onItemHeights?.(next);
    }

    if (!layoutExpandedId) {
      setMeasuredExpandedExtraPx(null);
      return;
    }
    const node = expandedArticleRef.current;
    if (!node) return;
    const articleHeight = Math.ceil(node.getBoundingClientRect().height);
    setMeasuredExpandedExtraPx(Math.max(0, articleHeight - MIN_GAP_PX * scale));
  }, [layoutExpandedId, onItemHeights, scale]);

  useLayoutEffect(() => {
    measureRows();
  }, [measureRows, events, expandedId, compareMode]);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measureRows());
    for (const node of eventNodesRef.current.values()) observer.observe(node);
    return () => observer.disconnect();
  }, [measureRows, events, expandedId]);

  const range = resolveTimelineRange(zoomMode, rangeMode, events, today);
  const todayIndex = toDayIndex(today);
  const showToday = todayIndex >= range.start && todayIndex <= range.end;
  const baseLayout = layoutTimeline(events, range, MIN_GAP_PX, {
    todayDayIndex: showToday ? todayIndex : undefined,
    expandedId: layoutExpandedId,
    expandedExtraPx:
      measuredExpandedExtraPx === null ? undefined : measuredExpandedExtraPx / Math.max(scale, Number.EPSILON),
    itemHeights,
  });
  const layout = {
    pixelsPerDay: baseLayout.pixelsPerDay * scale,
    height: baseLayout.height * scale,
    items: baseLayout.items.map((item) => ({ ...item, top: item.top * scale })),
  };
  const todayTop = baseLayout.todayTop === null ? null : baseLayout.todayTop * scale;
  const yearScrollTop =
    yearScrollTarget === null
      ? null
      : topForDayIndex(baseLayout, events, toDayIndex(yearScrollTarget), showToday ? todayIndex : undefined) *
        scale;
  const titles = new Map(events.map((event) => [event.id, event.title]));
  const reserveImageColumn = events.some((event) => Boolean(parseHttpUrl(event.imageUrl)));

  const bracketTop =
    comparisonBracket === null
      ? null
      : Math.min(comparisonBracket.topA, comparisonBracket.topB) + MARKER_CENTER_OFFSET;
  const bracketHeight =
    comparisonBracket === null
      ? null
      : Math.abs(comparisonBracket.topB - comparisonBracket.topA);

  return (
    <div className="relative mt-4 md:mt-6" style={{ height: layout.height + 80 }}>
      <div data-testid="timeline-line" className="timeline-line absolute bottom-0 top-0 w-px bg-[#d4d0ca]" />
      {comparisonBracket && bracketHeight !== null && bracketTop !== null && bracketHeight > 0 ? (
        <div
          className={`pointer-events-none absolute left-0 right-0 ${TIMELINE_GRID_CLASS}`}
          aria-hidden
        >
          <div />
          <div className="relative flex justify-center">
            <span
              data-testid="comparison-bracket"
              className="absolute"
              style={{
                top: bracketTop,
                height: bracketHeight,
                width: "1.5px",
                backgroundColor: comparisonBracket.color,
              }}
            />
            <span
              className="absolute h-px w-2"
              style={{
                top: bracketTop,
                backgroundColor: comparisonBracket.color,
              }}
            />
            <span
              className="absolute h-px w-2"
              style={{
                top: bracketTop + bracketHeight,
                backgroundColor: comparisonBracket.color,
              }}
            />
          </div>
        </div>
      ) : null}
      {layout.items.map((item) => {
        const event = events.find((entry) => entry.id === item.id);
        if (!event) return null;
        return (
          <TimelineEvent
            key={event.id}
            event={event}
            today={today}
            top={item.top}
            expanded={!compareMode && expandedId === event.id}
            selected={selectedIds.includes(event.id)}
            relatedTitles={(event.relatedEventIds ?? []).map((id) => titles.get(id) ?? id)}
            onToggle={() => onToggleEvent(event.id)}
            markerRef={(element) => {
              if (element) eventNodesRef.current.set(event.id, element);
              else eventNodesRef.current.delete(event.id);
              registerEventMarker?.(event.id, element);
            }}
            onEditPersonal={
              event.personal && onEditPersonalEvent
                ? () => onEditPersonalEvent(event.id)
                : undefined
            }
            onDeletePersonal={
              event.personal && onDeletePersonalEvent
                ? () => onDeletePersonalEvent(event.id)
                : undefined
            }
            expandedDetailsRef={
              !compareMode && expandedId === event.id ? expandedDetailsRef : undefined
            }
            expandedArticleRef={
              !compareMode && expandedId === event.id ? expandedArticleRef : undefined
            }
            reserveImageColumn={reserveImageColumn}
            linksEnabled={!compareMode}
          />
        );
      })}
      {showGaps
        ? layout.items.map((item, index) => {
            if (index === 0) return null;
            const previous = events.find((entry) => entry.id === layout.items[index - 1].id);
            const current = events.find((entry) => entry.id === item.id);
            if (!previous || !current) return null;
            const years = wholeYearsBetween(previous.start, current.start);
            if (years < 2) return null;
            const top = (layout.items[index - 1].top + item.top) / 2;
            const label = years === 1 ? "1 year later" : `${years} years later`;
            return (
              <div
                key={`gap-${item.id}`}
                className={`pointer-events-none absolute left-0 right-0 ${TIMELINE_GRID_CLASS}`}
                style={{ top }}
              >
                <div />
                <div />
                <p className="font-sans text-xs text-[#8a8680]">{label}</p>
              </div>
            );
          })
        : null}
      {yearScrollTop !== null && yearScrollMarkerRef ? (
        <div
          ref={yearScrollMarkerRef}
          data-testid="year-scroll-marker"
          className="pointer-events-none absolute left-0 h-px w-full opacity-0"
          style={{ top: yearScrollTop }}
          aria-hidden
        />
      ) : null}
      {showToday && todayTop !== null ? (
        <div
          ref={todayMarkerRef}
          data-testid="today-marker"
          className={`absolute left-0 right-0 ${TIMELINE_GRID_CLASS}`}
          style={{ top: todayTop }}
        >
          <div className="pt-0.5 text-right font-sans text-xs text-[#5c5854]">Today</div>
          <div className="flex justify-center">
            {compareMode ? (
              <button
                type="button"
                aria-label="Today"
                onClick={onSelectToday}
                className="relative z-10 mt-1 flex h-2.5 w-2.5 items-center justify-center rounded-full border bg-[#faf9f7]"
                style={
                  todaySelected
                    ? { borderColor: "#1c1c1c", backgroundColor: "#1c1c1c" }
                    : { borderColor: "#8a8680" }
                }
              />
            ) : (
              <span className="mt-1 h-2.5 w-2.5 rounded-full border border-[#8a8680] bg-[#faf9f7]" />
            )}
          </div>
          {compareMode ? (
            <button type="button" onClick={onSelectToday} className="text-left font-sans text-sm text-[#8a8680]">
              Present
            </button>
          ) : (
            <p className="font-sans text-sm text-[#8a8680]">Present</p>
          )}
        </div>
      ) : null}
    </div>
  );
}