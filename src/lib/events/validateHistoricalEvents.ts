import { toDayIndex } from "@/lib/dates/historicalDate";
import { validateHistoricalDate } from "@/lib/dates/parsePersonalEventDate";
import { parseHttpUrl } from "@/lib/urls/httpUrl";
import type { Category, TimelineEvent } from "@/types/timeline";

const CATEGORIES = new Set<Category>([
  "Science",
  "Technology",
  "Wars and Conflict",
  "Politics",
  "Culture",
  "Entertainment",
  "Pop Culture",
  "People",
  "Exploration",
]);

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateHistoricalEvents(events: TimelineEvent[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();

  for (const event of events) {
    const label = event.id || event.title || "untitled event";

    if (!event.id?.trim()) {
      errors.push(`${label}: id is required.`);
    } else if (event.id === "today") {
      errors.push(`${label}: id "today" is reserved.`);
    } else if (!ID_PATTERN.test(event.id)) {
      errors.push(`${label}: id must be lowercase words joined by hyphens.`);
    } else if (ids.has(event.id)) {
      errors.push(`${label}: id is duplicated.`);
    } else {
      ids.add(event.id);
    }

    if (!event.title?.trim()) errors.push(`${label}: title is required.`);
    if (!event.description?.trim()) errors.push(`${label}: description is required.`);

    if (!validateHistoricalDate(event.start)) {
      errors.push(`${label}: start date is invalid.`);
    }
    if (!validateHistoricalDate(event.end)) {
      errors.push(`${label}: end date is invalid.`);
    } else if (
      validateHistoricalDate(event.start) &&
      toDayIndex(event.start) > toDayIndex(event.end, "end")
    ) {
      errors.push(`${label}: start date is after end date.`);
    }

    if (event.category !== undefined && !CATEGORIES.has(event.category)) {
      errors.push(`${label}: category is not in the allowed list.`);
    }

    if (event.imageUrl !== undefined && event.imageUrl.trim() && !parseHttpUrl(event.imageUrl)) {
      errors.push(`${label}: imageUrl must be an http or https URL.`);
    }
    if (event.url !== undefined && event.url.trim() && !parseHttpUrl(event.url)) {
      errors.push(`${label}: url must be an http or https article or video link.`);
    }
    if (event.sourceUrls) {
      for (const sourceUrl of event.sourceUrls) {
        if (!parseHttpUrl(sourceUrl)) {
          errors.push(`${label}: sourceUrls must be http or https URLs.`);
        }
      }
    }
  }

  for (const event of events) {
    for (const relatedId of event.relatedEventIds ?? []) {
      if (relatedId === event.id) {
        errors.push(`${event.id}: relatedEventIds cannot include itself.`);
      } else if (!ids.has(relatedId)) {
        errors.push(`${event.id}: relatedEventIds includes unknown id "${relatedId}".`);
      }
    }
  }

  for (let index = 1; index < events.length; index += 1) {
    if (toDayIndex(events[index].start) < toDayIndex(events[index - 1].start)) {
      errors.push(`${events[index].id}: events must stay in chronological order.`);
    }
  }

  return errors;
}
