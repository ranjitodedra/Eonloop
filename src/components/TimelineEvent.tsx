import type { RefObject } from "react";
import { formatHistoricalDate, formatHistoricalRange } from "@/lib/dates/historicalDate";
import { formatRelativeTime } from "@/lib/time/relativeTime";
import { parseHttpUrl } from "@/lib/urls/httpUrl";
import type { HistoricalDate, TimelineEvent as TimelineEventType } from "@/types/timeline";
import { EventDetails } from "./EventDetails";
import { EventThumb } from "./EventThumb";
import { RelativeTimeLabel } from "./RelativeTimeLabel";
import { TIMELINE_GRID_CLASS } from "@/lib/timeline/grid";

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
  reserveImageColumn = false,
  linksEnabled = true,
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
  reserveImageColumn?: boolean;
  linksEnabled?: boolean;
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
  const imageSrc = parseHttpUrl(event.imageUrl);
  const href = linksEnabled ? parseHttpUrl(event.url) : null;
  const titleClass = "timeline-event-title text-left text-[16px] leading-snug md:text-[17px]";

  const titleInner = (
    <>
      <span data-testid={`event-title-${event.id}`}>{event.title}</span>
      {event.personal ? (
        <span className="ml-2 font-sans text-[11px] tracking-wide text-[#8a7358]">YOURS</span>
      ) : null}
    </>
  );

  return (
    <article
      ref={(element) => {
        markerRef?.(element);
        if (expandedArticleRef) expandedArticleRef.current = element;
      }}
      className={`absolute left-0 right-0 ${TIMELINE_GRID_CLASS}`}
      style={{ top }}
    >
      <button
        type="button"
        data-testid={`event-date-${event.id}`}
        onClick={onToggle}
        className={`timeline-event-date min-w-0 self-start bg-transparent p-0 pt-0.5 text-right font-sans text-xs leading-snug ${event.personal ? "text-[#6a5a48]" : "text-[#5c5854]"}`}
      >
        {dateLabel}
      </button>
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
      <div className="flex min-w-0 items-start gap-2 md:gap-3">
        {reserveImageColumn ? (
          <button
            type="button"
            onClick={onToggle}
            className="timeline-event-thumb-slot shrink-0 self-start bg-transparent p-0"
            aria-label={`Show details for ${event.title}`}
          >
            {imageSrc ? <EventThumb src={imageSrc} /> : null}
          </button>
        ) : null}
        <div className="min-w-0">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={titleClass}>
              {titleInner}
            </a>
          ) : (
            <button type="button" onClick={onToggle} aria-pressed={selected} className={titleClass}>
              {titleInner}
            </button>
          )}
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
      </div>
    </article>
  );
}
