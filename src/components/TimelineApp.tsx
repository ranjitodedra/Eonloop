"use client";

import { useMemo, useState } from "react";
import { HISTORICAL_EVENTS } from "@/data/events";
import { todayDate } from "@/lib/dates/historicalDate";
import { HistoricalTimeline } from "./HistoricalTimeline";

export function TimelineApp() {
  const today = useMemo(() => todayDate(), []);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <p className="font-sans text-xs uppercase tracking-[0.08em] text-[#8a8680]">Human History</p>
      <h1 className="mt-1 text-3xl font-normal">Human History</h1>
      <HistoricalTimeline
        events={HISTORICAL_EVENTS}
        today={today}
        zoomMode="full-history"
        expandedId={expandedId}
        selectedIds={[]}
        showGaps={false}
        onToggleEvent={(id) => setExpandedId((current) => (current === id ? null : id))}
      />
    </main>
  );
}