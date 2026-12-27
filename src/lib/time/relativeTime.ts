import { astronomicalYear, toDayIndex } from "@/lib/dates/historicalDate";
import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

function formatYears(count: number): string {
  return count.toLocaleString("en-US");
}

function yearsAgoLabel(from: HistoricalDate, today: HistoricalDate, approximate: boolean): string {
  const years = Math.abs(astronomicalYear(today) - astronomicalYear(from));
  const prefix = approximate ? "about " : "";
  if (toDayIndex(from) > toDayIndex(today)) return `In ${prefix}${formatYears(years)} years`;
  if (years === 0) return approximate ? "about this year" : "this year";
  if (years === 1) return `${prefix}1 year ago`;
  return `${prefix}${formatYears(years)} years ago`;
}

export function formatRelativeTime(event: TimelineEvent, today: HistoricalDate): string {
  const approximate = event.start.precision === "approximate" || event.end.precision === "approximate";
  if (event.ongoing) {
    return `Started ${yearsAgoLabel(event.start, today, approximate)} · Ongoing`;
  }
  const { start, end } = event;
  const isYearPrecisionPoint =
    start.era === end.era && start.year === end.year && !start.month && !end.month;
  const isRange =
    !isYearPrecisionPoint && toDayIndex(start) !== toDayIndex(end, "end");
  if (isRange) {
    return `Started ${yearsAgoLabel(event.start, today, approximate)} · Ended ${yearsAgoLabel(event.end, today, approximate)}`;
  }
  return yearsAgoLabel(event.start, today, approximate);
}