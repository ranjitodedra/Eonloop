import type { HistoricalDate } from "@/types/timeline";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function astronomicalYear(date: HistoricalDate): number {
  return date.era === "CE" ? date.year : 1 - date.year;
}

function isLeapAstronomical(year: number): boolean {
  return mod(year, 4) === 0 && (mod(year, 100) !== 0 || mod(year, 400) === 0);
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapAstronomical(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

function daysBeforeYear(astroYear: number): number {
  const year = astroYear - 1;
  return (
    year * 365 +
    Math.floor(year / 4) -
    Math.floor(year / 100) +
    Math.floor(year / 400)
  );
}

export function toDayIndex(date: HistoricalDate, bound: "start" | "end" = "start"): number {
  const astro = astronomicalYear(date);
  const month = date.month ?? (bound === "end" ? 12 : 1);
  const day = date.day ?? (bound === "end" ? daysInMonth(astro, month) : 1);
  let days = daysBeforeYear(astro);
  for (let m = 1; m < month; m += 1) days += daysInMonth(astro, m);
  return days + day;
}

export function formatHistoricalDate(date: HistoricalDate): string {
  const era = date.era === "BCE" ? " BCE" : "";
  if (date.precision === "exact" && date.month && date.day) {
    return `${date.day} ${MONTHS[date.month - 1]} ${date.year}${era}`;
  }
  if (date.precision === "approximate") return `c. ${date.year}${era}`;
  return `${date.year}${era}`;
}

export function formatHistoricalRange(start: HistoricalDate, end: HistoricalDate): string {
  if (toDayIndex(start) === toDayIndex(end, "end") && start.precision !== "exact") {
    return formatHistoricalDate(start);
  }
  if (start.month && start.day && end.month && end.day && start.year === end.year && start.era === end.era) {
    return `${formatHistoricalDate(start)} – ${formatHistoricalDate(end)}`;
  }
  const left = start.precision === "approximate" ? `c. ${start.year}` : `${start.year}`;
  const right = end.precision === "approximate" ? `c. ${end.year}` : `${end.year}`;
  if (start.era === end.era && start.year === end.year && !start.month) {
    return formatHistoricalDate(start);
  }
  if (start.era === "BCE" && end.era === "BCE") return `${left}–${right} BCE`;
  if (start.era !== end.era) {
    const leftLabeled = start.era === "BCE" ? `${left} BCE` : left;
    const rightLabeled = end.era === "BCE" ? `${right} BCE` : right;
    return `${leftLabeled}–${rightLabeled}`;
  }
  if (start.precision === "exact" || end.precision === "exact") {
    return `${start.year}–${end.year}`;
  }
  return `${left}–${right}`;
}

export function wholeYearsBetween(from: HistoricalDate, to: HistoricalDate): number {
  return Math.abs(astronomicalYear(to) - astronomicalYear(from));
}

export function exactDifference(
  from: HistoricalDate,
  to: HistoricalDate,
): { years: number; months: number; days: number } {
  const startFirst = toDayIndex(from) <= toDayIndex(to);
  const a = startFirst ? from : to;
  const b = startFirst ? to : from;
  let years = astronomicalYear(b) - astronomicalYear(a);
  let months = (b.month ?? 1) - (a.month ?? 1);
  let days = (b.day ?? 1) - (a.day ?? 1);
  if (days < 0) {
    months -= 1;
    const prevMonth = (b.month ?? 1) === 1 ? 12 : (b.month ?? 1) - 1;
    const prevYear = (b.month ?? 1) === 1 ? astronomicalYear(b) - 1 : astronomicalYear(b);
    days += daysInMonth(prevYear, prevMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

export function parseYearQuery(query: string): HistoricalDate | null {
  const trimmed = query.trim();
  const match = trimmed.match(/^(\d+)\s*(BCE|BC|CE|AD)?$/i);
  if (!match) return null;
  const year = Number(match[1]);
  if (year === 0) return null;
  const token = (match[2] ?? "CE").toUpperCase();
  const era = token === "BCE" || token === "BC" ? "BCE" : "CE";
  return { era, year, precision: "year" };
}

export function todayDate(now: Date = new Date()): HistoricalDate {
  return {
    era: "CE",
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    precision: "exact",
  };
}