import type { TimelineEvent } from "@/types/timeline";

const KEY = "eonloop.personalEvents";

export function loadPersonalEvents(): TimelineEvent[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TimelineEvent[];
    return Array.isArray(parsed) ? parsed : [];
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
    const parsed = JSON.parse(json) as TimelineEvent[];
    if (!Array.isArray(parsed)) throw new Error("invalid");
    return { ok: true, events: parsed };
  } catch {
    return { ok: false, message: "Could not import personal events." };
  }
}