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
}

export function layoutTimeline(
  events: TimelineEvent[],
  range: DayRange,
  minGapPx = 56,
): TimelineLayout {
  const span = Math.max(range.end - range.start, 1);
  const sorted = [...events].sort((a, b) => {
    const dayDelta = toDayIndex(a.start) - toDayIndex(b.start);
    return dayDelta !== 0 ? dayDelta : a.id.localeCompare(b.id);
  });
  let pixelsPerDay = 720 / span;

  for (let i = 1; i < sorted.length; i += 1) {
    const delta = Math.max(toDayIndex(sorted[i].start) - toDayIndex(sorted[i - 1].start), 1);
    pixelsPerDay = Math.max(pixelsPerDay, minGapPx / delta + Number.EPSILON);
  }

  const items = sorted.map((event) => ({
    id: event.id,
    top: (toDayIndex(event.start) - range.start) * pixelsPerDay,
  }));

  for (let i = 1; i < items.length; i += 1) {
    const minTop = items[i - 1].top + minGapPx;
    if (items[i].top < minTop) {
      items[i].top = minTop;
    }
  }

  const baseHeight = span * pixelsPerDay;
  const stackedHeight =
    items.length > 0 ? items[items.length - 1].top + minGapPx : baseHeight;

  return {
    pixelsPerDay,
    height: Math.max(baseHeight, stackedHeight),
    items,
  };
}