import { astronomicalYear, toDayIndex } from "@/lib/dates/historicalDate";
import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

function formatYears(count: number): string {
  return count.toLocaleString("en-US");
}

function futureYearsLabel(years: number, approximate: boolean): string {
  const prefix = approximate ? "about " : "";
  if (years === 1) return `In ${prefix}1 year`;
  return `In ${prefix}${formatYears(years)} years`;
}

function yearsAgoLabel(from: HistoricalDate, today: HistoricalDate, approximate: boolean): string {
  const years = Math.abs(astronomicalYear(today) - astronomicalYear(from));
  const prefix = approximate ? "about " : "";
  if (toDayIndex(from) > toDayIndex(today)) return futureYearsLabel(years, approximate);
  if (years === 0) return approximate ? "about this year" : "this year";
  if (years === 1) return `${prefix}1 year ago`;
  return `${prefix}${formatYears(years)} years ago`;
}

function futureRangeEndpointLabel(
  endpoint: HistoricalDate,
  today: HistoricalDate,
  approximate: boolean,
  role: "start" | "end",
): string {
  const years = Math.abs(astronomicalYear(endpoint) - astronomicalYear(today));
  const prefix = approximate ? "about " : "";
  const verb = role === "start" ? "Starts" : "Ends";
  if (years === 1) return `${verb} in ${prefix}1 year`;
  return `${verb} in ${prefix}${formatYears(years)} years`;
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
    const startFuture = toDayIndex(event.start) > toDayIndex(today);
    const endFuture = toDayIndex(event.end, "end") > toDayIndex(today);
    if (startFuture && endFuture) {
      return `${futureRangeEndpointLabel(event.start, today, approximate, "start")} · ${futureRangeEndpointLabel(event.end, today, approximate, "end")}`;
    }
    if (!startFuture && endFuture) {
      return `Started ${yearsAgoLabel(event.start, today, approximate)} · ${futureRangeEndpointLabel(event.end, today, approximate, "end")}`;
    }
    return `Started ${yearsAgoLabel(event.start, today, approximate)} · Ended ${yearsAgoLabel(event.end, today, approximate)}`;
  }
  return yearsAgoLabel(event.start, today, approximate);
}