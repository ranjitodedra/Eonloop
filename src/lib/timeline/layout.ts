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
  const sorted = [...events].sort((a, b) => toDayIndex(a.start) - toDayIndex(b.start));
  let pixelsPerDay = 720 / span;

  for (let i = 1; i < sorted.length; i += 1) {
    const delta = Math.max(toDayIndex(sorted[i].start) - toDayIndex(sorted[i - 1].start), 1);
    pixelsPerDay = Math.max(pixelsPerDay, minGapPx / delta + Number.EPSILON);
  }

  const items = sorted.map((event) => ({
    id: event.id,
    top: (toDayIndex(event.start) - range.start) * pixelsPerDay,
  }));

  return {
    pixelsPerDay,
    height: span * pixelsPerDay,
    items,
  };
}