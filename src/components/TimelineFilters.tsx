import type { Category } from "@/types/timeline";

export const FILTER_CATEGORIES: Category[] = [
  "Science",
  "Technology",
  "Wars and Conflict",
  "Politics",
  "Culture",
  "Entertainment",
  "Pop Culture",
  "People",
  "Exploration",
];

export function TimelineFilters({
  selected,
  onChange,
}: {
  selected: Category[];
  onChange: (categories: Category[]) => void;
}) {
  return (
    <div className="mt-4 flex flex-wrap gap-2 font-sans text-xs">
      <button type="button" onClick={() => onChange([])} className="rounded-full border border-[#d8d4ce] px-3 py-1">
        All
      </button>
      {FILTER_CATEGORIES.map((category) => {
        const active = selected.includes(category);
        return (
          <button
            key={category}
            type="button"
            onClick={() =>
              onChange(active ? selected.filter((item) => item !== category) : [...selected, category])
            }
            className={`rounded-full px-3 py-1 ${active ? "bg-[#1c1c1c] text-white" : "border border-[#d8d4ce] text-[#6b6762]"}`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}