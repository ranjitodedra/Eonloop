import { toDayIndex } from "@/lib/dates/historicalDate";
import type { TimelineEvent } from "@/types/timeline";
import type { DayRange } from "./range";

export const TIMELINE_MIN_GAP_PX = 72;

export interface LayoutItem {
  id: string;
  top: number;
}

export interface TimelineLayout {
  pixelsPerDay: number;
  height: number;
  items: LayoutItem[];
  todayTop: number | null;
}

export interface LayoutOptions {
  todayDayIndex?: number;
  expandedId?: string | null;
  expandedExtraPx?: number;
  itemHeights?: Record<string, number>;
  rowPaddingPx?: number;
}

type Marker =
  | { kind: "event"; id: string; day: number }
  | { kind: "today"; day: number };

export function layoutTimeline(
  events: TimelineEvent[],
  _range: DayRange,
  minGapPx = TIMELINE_MIN_GAP_PX,
  options: LayoutOptions = {},
): TimelineLayout {
  const sorted = [...events].sort((a, b) => {
    const dayDelta = toDayIndex(a.start) - toDayIndex(b.start);
    return dayDelta !== 0 ? dayDelta : a.id.localeCompare(b.id);
  });

  const markers: Marker[] = sorted.map((event) => ({
    kind: "event",
    id: event.id,
    day: toDayIndex(event.start),
  }));
  if (options.todayDayIndex !== undefined) {
    markers.push({ kind: "today", day: options.todayDayIndex });
  }
  markers.sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    if (a.kind === b.kind) return 0;
    return a.kind === "today" ? 1 : -1;
  });

  const items: LayoutItem[] = [];
  let todayTop: number | null = null;
  let top = 0;
  const rowPaddingPx = options.rowPaddingPx ?? 12;
  const gapAfter = (marker: Marker): number => {
    if (marker.kind !== "event") return minGapPx;
    const measured = options.itemHeights?.[marker.id];
    if (!measured || measured <= 0) return minGapPx;
    return Math.max(minGapPx, measured + rowPaddingPx);
  };
  for (const marker of markers) {
    if (marker.kind === "today") todayTop = top;
    else items.push({ id: marker.id, top });
    top += gapAfter(marker);
  }

  const expandedExtraPx = options.expandedExtraPx ?? 0;
  const expandedMeasured = options.expandedId ? options.itemHeights?.[options.expandedId] : undefined;
  if (options.expandedId && expandedExtraPx > 0 && !(expandedMeasured && expandedMeasured > 0)) {
    const expanded = items.find((item) => item.id === options.expandedId);
    if (expanded) {
      const threshold = expanded.top + minGapPx;
      for (const item of items) {
        if (item.top >= threshold) item.top += expandedExtraPx;
      }
      if (todayTop !== null && todayTop >= threshold) {
        todayTop += expandedExtraPx;
      }
      top += expandedExtraPx;
    }
  }

  return {
    pixelsPerDay: minGapPx,
    height: Math.max(top, minGapPx),
    items,
    todayTop,
  };
}

export function topForDayIndex(
  layout: TimelineLayout,
  events: TimelineEvent[],
  dayIndex: number,
  todayDayIndex?: number,
): number {
  const points = layout.items.map((item) => {
    const event = events.find((entry) => entry.id === item.id);
    return { day: event ? toDayIndex(event.start) : 0, top: item.top };
  });
  if (layout.todayTop !== null && todayDayIndex !== undefined) {
    points.push({ day: todayDayIndex, top: layout.todayTop });
  }
  if (points.length === 0) return 0;
  points.sort((a, b) => a.day - b.day || a.top - b.top);

  if (dayIndex <= points[0].day) return points[0].top;
  const last = points[points.length - 1];
  if (dayIndex >= last.day) return last.top;

  for (let i = 1; i < points.length; i += 1) {
    const previous = points[i - 1];
    const current = points[i];
    if (dayIndex > current.day) continue;
    const span = Math.max(current.day - previous.day, 1);
    const ratio = (dayIndex - previous.day) / span;
    return previous.top + (current.top - previous.top) * ratio;
  }
  return last.top;
}
