"use client";

import { useMemo, useState } from "react";
import { parseYearQuery } from "@/lib/dates/historicalDate";
import { searchEvents } from "@/lib/search/searchEvents";
import type { HistoricalDate, TimelineEvent } from "@/types/timeline";

export function DateNavigator({
  events,
  onSelectEvent,
  onJumpToYear,
}: {
  events: TimelineEvent[];
  onSelectEvent: (id: string) => void;
  onJumpToYear: (date: HistoricalDate) => void;
}) {
  const [query, setQuery] = useState("");
  const year = parseYearQuery(query);
  const matches = useMemo(() => (year ? [] : searchEvents(events, query).slice(0, 6)), [events, query, year]);

  return (
    <div className="relative mt-4 max-w-md font-sans text-sm">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && year) onJumpToYear(year);
        }}
        placeholder="Search events, people, or a year"
        className="w-full border border-[#d8d4ce] bg-white px-3 py-2"
      />
      {matches.length > 0 ? (
        <ul className="absolute z-20 w-full border border-[#e4e0da] bg-white">
          {matches.map((event) => (
            <li key={event.id}>
              <button type="button" className="block w-full px-3 py-2 text-left" onClick={() => onSelectEvent(event.id)}>
                {event.title}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}