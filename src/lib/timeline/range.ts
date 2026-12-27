import { toDayIndex } from "@/lib/dates/historicalDate";
import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

export interface DayRange {
  start: number;
  end: number;
}

const DAYS_PER_YEAR = 365.2425;

function padDays(spanDays: number): number {
  return Math.max(2 * DAYS_PER_YEAR, spanDays * 0.08);
}

export function computeAutoFitRange(events: TimelineEvent[]): DayRange {
  if (events.length === 0) {
    const today = toDayIndex({ era: "CE", year: 2026, precision: "year" });
    return { start: today - 10 * DAYS_PER_YEAR, end: today + 10 * DAYS_PER_YEAR };
  }
  const starts = events.map((event) => toDayIndex(event.start));
  const ends = events.map((event) => toDayIndex(event.end, "end"));
  let start = Math.min(...starts);
  let end = Math.max(...ends);
  if (events.length === 1 && start === end) {
    start -= 10 * DAYS_PER_YEAR;
    end += 10 * DAYS_PER_YEAR;
  }
  const padding = padDays(Math.max(end - start, 1));
  return { start: start - padding, end: end + padding };
}

export function computeFullHistoryRange(events: TimelineEvent[], today: HistoricalDate): DayRange {
  const fitted = computeAutoFitRange(events);
  return {
    start: fitted.start,
    end: Math.max(fitted.end, toDayIndex(today) + 2 * DAYS_PER_YEAR),
  };
}