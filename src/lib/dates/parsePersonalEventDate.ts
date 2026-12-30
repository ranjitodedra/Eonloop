import {
  astronomicalYear,
  formatHistoricalDate,
  toDayIndex,
} from "@/lib/dates/historicalDate";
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

function isLeapAstronomical(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInCalendarMonth(date: HistoricalDate, month: number): number {
  const astro = astronomicalYear(date);
  if (month === 2) return isLeapAstronomical(astro) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function validateHistoricalDate(date: HistoricalDate): boolean {
  if (date.era !== "BCE" && date.era !== "CE") return false;
  if (typeof date.year !== "number" || date.year === 0 || !Number.isFinite(date.year)) return false;
  if (typeof date.precision !== "string" || !date.precision) return false;
  return isValidExactDate(date);
}

function isValidExactDate(date: HistoricalDate): boolean {
  if (date.precision !== "exact" || !date.month || !date.day) return true;
  if (date.month < 1 || date.month > 12) return false;
  if (date.day < 1) return false;
  return date.day <= daysInCalendarMonth(date, date.month);
}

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

function parseBceSuffixRange(text: string): { start: HistoricalDate; end: HistoricalDate } | null {
  const match = text.match(/^(\d{1,4})\s*[–-]\s*(\d{1,4})\s+(BCE|CE)$/i);
  if (!match) return null;
  const sharedEra = match[3].toUpperCase() === "BCE" ? "BCE" : "CE";
  const start = parseYearToken(match[1], sharedEra, sharedEra);
  const end = parseYearToken(match[2], sharedEra, sharedEra);
  if (!start || !end) return null;
  return { start, end };
}

function parseYearRange(text: string): { start: HistoricalDate; end: HistoricalDate } | null {
  const suffixRange = parseBceSuffixRange(text);
  if (suffixRange) return suffixRange;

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

function validateRange(start: HistoricalDate, end: HistoricalDate): boolean {
  if (!isValidExactDate(start) || !isValidExactDate(end)) return false;
  return toDayIndex(start) <= toDayIndex(end, "end");
}

export function parsePersonalEventDate(
  text: string,
): { ok: true; start: HistoricalDate; end: HistoricalDate } | { ok: false } {
  const trimmed = text.trim();
  if (/^\d{4}-\d{2}$/.test(trimmed)) return { ok: false };
  const parsed =
    parseExactDate(trimmed) ?? parseYearRange(trimmed) ?? parseSingleYear(trimmed);
  if (!parsed) return { ok: false };
  if (!validateRange(parsed.start, parsed.end)) return { ok: false };
  return { ok: true, ...parsed };
}

export function formatPersonalEventDateInput(start: HistoricalDate, end: HistoricalDate): string {
  if (historicalDatesEqual(start, end)) {
    return formatHistoricalDate(start);
  }
  const left = start.precision === "approximate" ? `c. ${start.year}` : `${start.year}`;
  const right = end.precision === "approximate" ? `c. ${end.year}` : `${end.year}`;
  if (start.era === "BCE" && end.era === "BCE") return `${left} BCE–${right} BCE`;
  if (start.era === "BCE" && end.era === "CE") return `${left} BCE–${right} CE`;
  return `${left}–${right}`;
}