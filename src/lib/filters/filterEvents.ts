import type { Category, TimelineEvent } from "@/types/timeline";

export function filterEvents(events: TimelineEvent[], categories: Category[]): TimelineEvent[] {
  if (categories.length === 0) return events;
  return events.filter((event) => event.category && categories.includes(event.category));
}