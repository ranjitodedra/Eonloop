import { formatHistoricalDate } from "@/lib/dates/historicalDate";
import type { HistoricalDate } from "@/types/timeline";

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

function historicalDatesEqual(a: HistoricalDate, b: HistoricalDate): boolean {
  return (
    a.era === b.era &&
    a.year === b.year &&
    a.month === b.month &&
    a.day === b.day &&
    a.precision === b.precision
  );
}

function parseYearToken(
  rawYear: string,
  rawEra: string | undefined,
  fallbackEra: "BCE" | "CE",
): HistoricalDate | null {
  const year = Number(rawYear);
  if (year === 0) return null;
  const era = (rawEra ?? fallbackEra).toUpperCase() === "BCE" ? "BCE" : "CE";
  return { era, year, precision: "year" };
}

function parseExactDate(text: string): { start: HistoricalDate; end: HistoricalDate } | null {
  const match = text.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{1,4})(?:\s*(BCE|CE))?$/i);
  if (!match) return null;
  const day = Number(match[1]);
  const monthIndex = MONTH_NAMES.indexOf(match[2].toLowerCase());
  if (monthIndex < 0) return null;
  const year = Number(match[3]);
  if (year === 0) return null;
  const era = (match[4] ?? "CE").toUpperCase() === "BCE" ? "BCE" : "CE";
  const date: HistoricalDate = {
    era,
    year,
    month: monthIndex + 1,
    day,
    precision: "exact",
  };
  return { start: date, end: date };
}

function parseYearRange(text: string): { start: HistoricalDate; end: HistoricalDate } | null {
  const match = text.match(/^(\d{1,4})(?:\s*(BCE|CE))?\s*[–-]\s*(\d{1,4})(?:\s*(BCE|CE))?$/i);
  if (!match) return null;
  const start = parseYearToken(match[1], match[2], "CE");
  const end = parseYearToken(match[3], match[4], start?.era ?? "CE");
  if (!start || !end) return null;
  return { start, end };
}

function parseSingleYear(text: string): { start: HistoricalDate; end: HistoricalDate } | null {
  const match = text.match(/^(\d{1,4})(?:\s*(BCE|CE))?$/i);
  if (!match) return null;
  const date = parseYearToken(match[1], match[2], "CE");
  if (!date) return null;
  return { start: date, end: date };
}

export function parsePersonalEventDate(
  text: string,
): { ok: true; start: HistoricalDate; end: HistoricalDate } | { ok: false } {
  const trimmed = text.trim();
  const parsed =
    parseExactDate(trimmed) ?? parseYearRange(trimmed) ?? parseSingleYear(trimmed);
  if (!parsed) return { ok: false };
  return { ok: true, ...parsed };
}

export function formatPersonalEventDateInput(start: HistoricalDate, end: HistoricalDate): string {
  if (historicalDatesEqual(start, end)) {
    return formatHistoricalDate(start);
  }
  const left = start.precision === "approximate" ? `c. ${start.year}` : `${start.year}`;
  const right = end.precision === "approximate" ? `c. ${end.year}` : `${end.year}`;
  if (start.era === end.era && start.era === "BCE") return `${left}–${right} BCE`;
  if (start.era === "BCE" && end.era === "CE") return `${left} BCE–${right}`;
  return `${left}–${right}`;
}