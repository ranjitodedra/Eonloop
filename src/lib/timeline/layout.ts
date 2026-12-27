import { toDayIndex } from "@/lib/dates/historicalDate";
import type { TimelineEvent } from "@/types/timeline";
import type { DayRange } from "./range";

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
}

/** When scale-from-gap would exceed this, stack close events at minGapPx instead. */
const MAX_PROPORTIONAL_HEIGHT_PX = 2_000_000;

export function layoutTimeline(
  events: TimelineEvent[],
  range: DayRange,
  minGapPx = 56,
  options: LayoutOptions = {},
): TimelineLayout {
  const span = Math.max(range.end - range.start, 1);
  const sorted = [...events].sort((a, b) => {
    const dayDelta = toDayIndex(a.start) - toDayIndex(b.start);
    return dayDelta !== 0 ? dayDelta : a.id.localeCompare(b.id);
  });
  let pixelsPerDay = 720 / span;

  for (let i = 1; i < sorted.length; i += 1) {
    const delta = toDayIndex(sorted[i].start) - toDayIndex(sorted[i - 1].start);
    if (delta <= 0) continue;
    const gapScale = minGapPx / delta + Number.EPSILON;
    const nextPixelsPerDay = Math.max(pixelsPerDay, gapScale);
    if (span * nextPixelsPerDay > MAX_PROPORTIONAL_HEIGHT_PX) continue;
    pixelsPerDay = nextPixelsPerDay;
  }

  const items = sorted.map((event) => ({
    id: event.id,
    top: (toDayIndex(event.start) - range.start) * pixelsPerDay,
  }));

  let todayTop =
    options.todayDayIndex === undefined
      ? null
      : (options.todayDayIndex - range.start) * pixelsPerDay;

  type StackEntry = { kind: "event"; index: number } | { kind: "today" };
  const stackOrder: StackEntry[] = items.map((_, index) => ({ kind: "event", index }));
  if (todayTop !== null) stackOrder.push({ kind: "today" });
  stackOrder.sort((a, b) => {
    const topA =
      a.kind === "today" ? todayTop! : items[a.index].top;
    const topB =
      b.kind === "today" ? todayTop! : items[b.index].top;
    return topA - topB;
  });

  for (let i = 1; i < stackOrder.length; i += 1) {
    const prev = stackOrder[i - 1];
    const current = stackOrder[i];
    const prevBottom =
      (prev.kind === "today" ? todayTop! : items[prev.index].top) + minGapPx;
    const currentTop = current.kind === "today" ? todayTop! : items[current.index].top;
    if (currentTop < prevBottom) {
      if (current.kind === "today") todayTop = prevBottom;
      else items[current.index].top = prevBottom;
    }
  }

  const expandedExtraPx = options.expandedExtraPx ?? 120;
  if (options.expandedId) {
    const expandedIndex = items.findIndex((item) => item.id === options.expandedId);
    if (expandedIndex >= 0) {
      const threshold = items[expandedIndex].top + minGapPx;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].top >= threshold) {
          items[i].top += expandedExtraPx;
        }
      }
      if (todayTop !== null && todayTop >= threshold) {
        todayTop += expandedExtraPx;
      }
    }
  }

  const baseHeight = span * pixelsPerDay;
  const eventBottom =
    items.length > 0 ? Math.max(...items.map((item) => item.top)) + minGapPx : 0;
  const todayBottom = todayTop === null ? 0 : todayTop + minGapPx;
  const stackedHeight = Math.max(eventBottom, todayBottom, baseHeight);

  return {
    pixelsPerDay,
    height: stackedHeight,
    items,
    todayTop,
  };
}