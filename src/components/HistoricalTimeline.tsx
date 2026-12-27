"use client";

import { toDayIndex } from "@/lib/dates/historicalDate";
import { layoutTimeline } from "@/lib/timeline/layout";
import { computeAutoFitRange, computeFullHistoryRange } from "@/lib/timeline/range";
import type { HistoricalDate, TimelineEvent as TimelineEventType, ZoomMode } from "@/types/timeline";
import { TimelineEvent } from "./TimelineEvent";

export function HistoricalTimeline({
  events,
  today,
  zoomMode,
  expandedId,
  selectedIds,
  showGaps,
  onToggleEvent,
}: {
  events: TimelineEventType[];
  today: HistoricalDate;
  zoomMode: ZoomMode;
  expandedId: string | null;
  selectedIds: string[];
  showGaps: boolean;
  onToggleEvent: (id: string) => void;
}) {
  const range =
    zoomMode === "full-history"
      ? computeFullHistoryRange(events, today)
      : computeAutoFitRange(events);
  const layout = layoutTimeline(events, range);
  const todayIndex = toDayIndex(today);
  const showToday = todayIndex >= range.start && todayIndex <= range.end;
  const todayTop = (todayIndex - range.start) * layout.pixelsPerDay;
  const titles = new Map(events.map((event) => [event.id, event.title]));

  return (
    <div className="relative mt-10" style={{ height: layout.height + 80 }}>
      <div
        data-testid="timeline-line"
        className="absolute bottom-0 top-0 w-px bg-[#d4d0ca] left-[calc(5.5rem+0.75rem+0.625rem)] md:left-[calc(7.5rem+0.75rem+0.625rem)]"
      />
      {layout.items.map((item) => {
        const event = events.find((entry) => entry.id === item.id);
        if (!event) return null;
        return (
          <TimelineEvent
            key={event.id}
            event={event}
            today={today}
            top={item.top}
            expanded={expandedId === event.id}
            selected={selectedIds.includes(event.id)}
            relatedTitles={(event.relatedEventIds ?? []).map((id) => titles.get(id) ?? id)}
            onToggle={() => onToggleEvent(event.id)}
          />
        );
      })}
      {showToday ? (
        <div
          className="absolute left-0 right-0 grid grid-cols-[5.5rem_1.25rem_1fr] gap-x-3 md:grid-cols-[7.5rem_1.25rem_1fr]"
          style={{ top: todayTop }}
        >
          <div className="pt-0.5 text-right font-sans text-xs text-[#5c5854]">Today</div>
          <div className="flex justify-center">
            <span className="mt-1 h-2.5 w-2.5 rounded-full border border-[#8a8680] bg-[#faf9f7]" />
          </div>
          <p className="font-sans text-sm text-[#8a8680]">Present</p>
        </div>
      ) : null}
      {showGaps ? null : null}
    </div>
  );
}