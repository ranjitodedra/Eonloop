import type { TimelineEvent } from "@/types/timeline";

export function searchEvents(events: TimelineEvent[], query: string): TimelineEvent[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return events.filter((event) => {
    const haystack = [event.title, ...(event.people ?? [])].join(" ").toLowerCase();
    return haystack.includes(needle);
  });
}