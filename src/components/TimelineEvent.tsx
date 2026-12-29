import type { RefObject } from "react";
import { formatHistoricalDate, formatHistoricalRange } from "@/lib/dates/historicalDate";
import { formatRelativeTime } from "@/lib/time/relativeTime";
import type { HistoricalDate, TimelineEvent as TimelineEventType } from "@/types/timeline";
import { EventDetails } from "./EventDetails";
import { RelativeTimeLabel } from "./RelativeTimeLabel";

export function TimelineEvent({
  event,
  today,
  top,
  expanded,
  selected,
  relatedTitles,
  onToggle,
  markerRef,
  onEditPersonal,
  onDeletePersonal,
  expandedDetailsRef,
  expandedArticleRef,
}: {
  event: TimelineEventType;
  today: HistoricalDate;
  top: number;
  expanded: boolean;
  selected: boolean;
  relatedTitles: string[];
  onToggle: () => void;
  markerRef?: (element: HTMLElement | null) => void;
  onEditPersonal?: () => void;
  onDeletePersonal?: () => void;
  expandedDetailsRef?: RefObject<HTMLDivElement | null>;
  expandedArticleRef?: RefObject<HTMLElement | null>;
}) {
  const sameCalendarDay =
    event.start.year === event.end.year &&
    event.start.era === event.end.era &&
    event.start.month === event.end.month &&
    event.start.day === event.end.day &&
    event.start.precision === event.end.precision;

  const dateLabel = sameCalendarDay
    ? formatHistoricalDate(event.start)
    : formatHistoricalRange(event.start, event.end);

  return (
    <article
      ref={(element) => {
        markerRef?.(element);
        if (expandedArticleRef) expandedArticleRef.current = element;
      }}
      className="absolute left-0 right-0 grid grid-cols-[5.5rem_1.25rem_1fr] gap-x-3 md:grid-cols-[7.5rem_1.25rem_1fr]"
      style={{ top }}
    >
      <div
        data-testid={`event-date-${event.id}`}
        className={`timeline-event-date min-w-0 pt-0.5 text-right font-sans text-xs leading-snug ${event.personal ? "text-[#6a5a48]" : "text-[#5c5854]"}`}
      >
        {dateLabel}
      </div>
      <div className="relative flex justify-center">
        <span
          className={`relative z-10 mt-1 h-2.5 w-2.5 rounded-full border ${
            selected
              ? "border-[#1c1c1c] bg-[#1c1c1c]"
              : event.personal
                ? "border-[#8a7358] bg-[#faf9f7]"
                : "border-[#3a3835] bg-[#faf9f7]"
          }`}
        />
      </div>
      <div>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={selected}
          className="text-left text-[17px] leading-snug"
        >
          <span data-testid={`event-title-${event.id}`}>{event.title}</span>
          {event.personal ? (
            <span className="ml-2 font-sans text-[11px] tracking-wide text-[#8a7358]">YOURS</span>
          ) : null}
        </button>
        <RelativeTimeLabel text={formatRelativeTime(event, today)} />
        {expanded ? (
          <div ref={expandedDetailsRef}>
            <EventDetails event={event} relatedTitles={relatedTitles} />
            {event.personal && onEditPersonal && onDeletePersonal ? (
              <div className="mt-3 flex gap-2 font-sans text-sm">
                <button
                  type="button"
                  className="border border-[#d8d4ce] px-3 py-1"
                  onClick={onEditPersonal}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="border border-[#d8d4ce] px-3 py-1"
                  onClick={onDeletePersonal}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}