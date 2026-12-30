import { toDayIndex } from "@/lib/dates/historicalDate";
import type { HistoricalDate, TimelineEvent, ZoomMode } from "@/types/timeline";

function astronomicalYearFromDayIndex(dayIndex: number): number {
  let lo = -5_000_000;
  let hi = 5_000_000;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const date: HistoricalDate =
      mid <= 0
        ? { era: "BCE", year: 1 - mid, precision: "year" }
        : { era: "CE", year: mid, precision: "year" };
    if (toDayIndex(date) <= dayIndex) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function formatDayIndexAsYear(dayIndex: number): string {
  const astro = astronomicalYearFromDayIndex(dayIndex);
  if (astro <= 0) return `${1 - astro} BCE`;
  return `${astro}`;
}

export function formatVisibleRangeLabel(range: DayRange, today: HistoricalDate): string {
  const startLabel = formatDayIndexAsYear(range.start);
  const todayIndex = toDayIndex(today);
  const endLabel =
    todayIndex >= range.start && todayIndex <= range.end ? "Today" : formatDayIndexAsYear(range.end);
  return `Visible: ${startLabel} – ${endLabel}`;
}

export interface DayRange {
  start: number;
  end: number;
}

const DAYS_PER_YEAR = 365.2425;

function padDays(spanDays: number): number {
  return Math.max(2 * DAYS_PER_YEAR, spanDays * 0.08);
}

function isPointLikeEvent(event: TimelineEvent): boolean {
  return (
    event.start.era === event.end.era &&
    event.start.year === event.end.year &&
    event.start.month === event.end.month &&
    event.start.day === event.end.day
  );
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
  if (events.length === 1 && isPointLikeEvent(events[0])) {
    const center = toDayIndex(events[0].start);
    start = center - 10 * DAYS_PER_YEAR;
    end = center + 10 * DAYS_PER_YEAR;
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

export type TimelineRangeMode = "auto-fit" | "full-history";

export function resolveTimelineRangeMode(
  zoomMode: ZoomMode,
  rangeMode: TimelineRangeMode,
): TimelineRangeMode {
  if (zoomMode === "custom") return rangeMode;
  if (zoomMode === "full-history") return "full-history";
  return "auto-fit";
}

export function resolveTimelineRange(
  zoomMode: ZoomMode,
  rangeMode: TimelineRangeMode,
  events: TimelineEvent[],
  today: HistoricalDate,
): DayRange {
  const resolvedRangeMode = resolveTimelineRangeMode(zoomMode, rangeMode);
  return resolvedRangeMode === "full-history"
    ? computeFullHistoryRange(events, today)
    : computeAutoFitRange(events);
}