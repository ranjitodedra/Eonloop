import { validateHistoricalDate } from "@/lib/dates/parsePersonalEventDate";
import { toDayIndex } from "@/lib/dates/historicalDate";
import { isOptionalHttpUrl } from "@/lib/urls/httpUrl";
import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

const KEY = "eonloop.personalEvents";

const IMPORT_ERROR = "Could not import personal events." as const;

function isValidHistoricalDate(value: unknown): value is HistoricalDate {
  if (!value || typeof value !== "object") return false;
  return validateHistoricalDate(value as HistoricalDate);
}

function isOptionalStringArray(value: unknown): boolean {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

export function isValidPersonalEvent(value: unknown): value is TimelineEvent {
  if (!value || typeof value !== "object") return false;
  const event = value as TimelineEvent;
  if (typeof event.id !== "string" || !event.id.trim()) return false;
  if (event.personal !== true) return false;
  if (typeof event.title !== "string" || !event.title.trim()) return false;
  if (typeof event.description !== "string") return false;
  if (!isValidHistoricalDate(event.start)) return false;
  if (!isValidHistoricalDate(event.end)) return false;
  if (toDayIndex(event.start) > toDayIndex(event.end, "end")) return false;
  if (event.people !== undefined && !isOptionalStringArray(event.people)) return false;
  if (event.sourceUrls !== undefined && !isOptionalStringArray(event.sourceUrls)) return false;
  if (!isOptionalHttpUrl(event.imageUrl)) return false;
  if (!isOptionalHttpUrl(event.url)) return false;
  if (event.relatedEventIds !== undefined) {
    if (!Array.isArray(event.relatedEventIds)) return false;
    if (!event.relatedEventIds.every((id) => typeof id === "string")) return false;
  }
  return true;
}

export function loadPersonalEvents(): TimelineEvent[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidPersonalEvent);
  } catch {
    return [];
  }
}

export function savePersonalEvents(
  events: TimelineEvent[],
): { ok: true } | { ok: false; message: string } {
  try {
    localStorage.setItem(KEY, JSON.stringify(events));
    return { ok: true };
  } catch {
    return { ok: false, message: "Could not save personal events. Browser storage may be full." };
  }
}

export function exportPersonalEvents(events: TimelineEvent[]): string {
  return JSON.stringify(events, null, 2);
}

export function importPersonalEvents(
  json: string,
): { ok: true; events: TimelineEvent[] } | { ok: false; message: string } {
  try {
    const parsed: unknown = JSON.parse(json);
    if (!Array.isArray(parsed)) throw new Error("invalid");
    if (!parsed.every(isValidPersonalEvent)) throw new Error("invalid");
    return { ok: true, events: parsed };
  } catch {
    return { ok: false, message: IMPORT_ERROR };
  }
}