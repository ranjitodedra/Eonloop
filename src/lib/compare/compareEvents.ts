import {
  exactDifference,
  wholeYearsBetween,
} from "@/lib/dates/historicalDate";
import type { CompareMethod, HistoricalDate, TimelineEvent } from "@/types/timeline";

export interface ComparisonResult {
  label: string;
  years: number;
  months?: number;
  days?: number;
  method: CompareMethod;
  yearLevel: boolean;
}

export function todayAsEvent(today: HistoricalDate): TimelineEvent {
  return {
    id: "today",
    title: "Today",
    start: today,
    end: today,
    description: "The present day.",
  };
}

function pointFor(event: TimelineEvent, side: "start" | "end"): HistoricalDate {
  return side === "start" ? event.start : event.end;
}

function sides(method: CompareMethod): ["start" | "end", "start" | "end"] {
  if (method === "end-to-start") return ["end", "start"];
  if (method === "end-to-end") return ["end", "end"];
  return ["start", "start"];
}

export function compareEvents(
  a: TimelineEvent,
  b: TimelineEvent,
  method: CompareMethod,
  today: HistoricalDate,
): ComparisonResult {
  void today;
  const [sideA, sideB] = sides(method);
  const dateA = pointFor(a, sideA);
  const dateB = pointFor(b, sideB);
  const yearLevel = dateA.precision !== "exact" || dateB.precision !== "exact";
  if (yearLevel) {
    const years = wholeYearsBetween(dateA, dateB);
    return {
      years,
      method,
      yearLevel: true,
      label: `${years} years apart (${method}), year-level calculation.`,
    };
  }
  const diff = exactDifference(dateA, dateB);
  const labelYears = wholeYearsBetween(dateA, dateB);
  return {
    ...diff,
    method,
    yearLevel: false,
    label: `${labelYears} years apart (${method}).`,
  };
}