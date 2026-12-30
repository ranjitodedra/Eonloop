"use client";

import { useState } from "react";
import {
  formatPersonalEventDateInput,
  parsePersonalEventDate,
} from "@/lib/dates/parsePersonalEventDate";
import { parseHttpUrl } from "@/lib/urls/httpUrl";
import type { Category, TimelineEvent } from "@/types/timeline";
import { FILTER_CATEGORIES } from "./TimelineFilters";

export function PersonalEventForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: TimelineEvent;
  onSave: (event: TimelineEvent) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [dateText, setDateText] = useState(
    initial ? formatPersonalEventDateInput(initial.start, initial.end) : "",
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<Category | "">(initial?.category ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrls?.[0] ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [eventUrl, setEventUrl] = useState(initial?.url ?? "");
  const [ongoing, setOngoing] = useState(Boolean(initial?.ongoing));
  const [error, setError] = useState<string | null>(null);
  const initialDateText = initial
    ? formatPersonalEventDateInput(initial.start, initial.end)
    : "";

  return (
    <form
      className="mt-4 border border-[#e4e0da] bg-white p-4 font-sans text-sm"
      onSubmit={(event) => {
        event.preventDefault();
        if (!title.trim() || !dateText.trim()) {
          setError("Title and date are required.");
          return;
        }
        const keepStoredDates = Boolean(initial && dateText.trim() === initialDateText);
        const parsed = keepStoredDates
          ? { ok: true as const, start: initial!.start, end: initial!.end }
          : parsePersonalEventDate(dateText);
        if (!parsed.ok) {
          setError("Enter a valid date or date range.");
          return;
        }
        const trimmedImageUrl = imageUrl.trim();
        const trimmedEventUrl = eventUrl.trim();
        if (trimmedImageUrl && !parseHttpUrl(trimmedImageUrl)) {
          setError("Enter a valid image URL.");
          return;
        }
        if (trimmedEventUrl && !parseHttpUrl(trimmedEventUrl)) {
          setError("Enter a valid article or video URL.");
          return;
        }
        onSave({
          id: initial?.id ?? `personal-${Date.now()}`,
          title: title.trim(),
          start: parsed.start,
          end: parsed.end,
          description: description.trim(),
          category: category || undefined,
          sourceUrls: sourceUrl.trim() ? [sourceUrl.trim()] : undefined,
          imageUrl: trimmedImageUrl || undefined,
          url: trimmedEventUrl || undefined,
          ongoing,
          personal: true,
        });
      }}
    >
      <label className="block">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 block">
        Date or range
        <input
          value={dateText}
          onChange={(e) => setDateText(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 block">
        Description
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 block">
        Category
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category | "")}
          className="mt-1 w-full border border-[#d8d4ce] bg-white px-2 py-1"
        >
          <option value="">None</option>
          {FILTER_CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-3 block">
        Image URL
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 block">
        Article or video URL
        <input
          value={eventUrl}
          onChange={(e) => setEventUrl(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 block">
        Source URL
        <input
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          className="mt-1 w-full border border-[#d8d4ce] px-2 py-1"
        />
      </label>
      <label className="mt-3 flex items-center gap-2">
        <input type="checkbox" checked={ongoing} onChange={(e) => setOngoing(e.target.checked)} />
        Ongoing
      </label>
      {error ? <p className="mt-3 text-[#8a3b32]">{error}</p> : null}
      <div className="mt-4 flex gap-2">
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}