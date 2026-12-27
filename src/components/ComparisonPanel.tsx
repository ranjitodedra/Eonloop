import {
  formatComparisonSecondaryDetail,
  type ComparisonResult,
} from "@/lib/compare/compareEvents";
import type { CompareMethod, ComparisonPair } from "@/types/timeline";

const METHOD_LABELS: Record<CompareMethod, string> = {
  "start-to-start": "Start to start",
  "end-to-start": "End to start",
  "end-to-end": "End to end",
};

export function ComparisonPanel({
  collapsed,
  activeComparison,
  method,
  pairs,
  onMethodChange,
  onSave,
  onRename,
  onDelete,
  onSelectPair,
  onToggle,
  saveDisabled,
  saveError,
}: {
  collapsed: boolean;
  activeComparison: ComparisonResult | null;
  method: CompareMethod;
  pairs: ComparisonPair[];
  onMethodChange: (method: CompareMethod) => void;
  onSave: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onSelectPair?: (pair: ComparisonPair) => void;
  onToggle: () => void;
  saveDisabled?: boolean;
  saveError?: string | null;
}) {
  const handleRenameClick = (pair: ComparisonPair) => {
    const next = window.prompt("Rename comparison", pair.name);
    if (next === null) return;
    const trimmed = next.trim();
    if (trimmed) onRename(pair.id, trimmed);
  };

  const secondaryDetail = activeComparison ? formatComparisonSecondaryDetail(activeComparison) : null;

  return (
    <aside className="mt-6 border border-[#e4e0da] bg-white p-4 font-sans text-sm">
      <button type="button" onClick={onToggle} className="text-xs uppercase tracking-wide text-[#8a8680]">
        Comparisons · {pairs.length}
      </button>
      {collapsed ? null : (
        <div className="mt-3">
          {activeComparison ? (
            <div className="space-y-2">
              <ul className="space-y-1 text-[#1c1c1c]">
                <li>
                  <span className="font-medium">{activeComparison.eventATitle}</span>
                  <span className="text-[#5c5854]"> · {activeComparison.eventAComparedDate}</span>
                </li>
                <li>
                  <span className="font-medium">{activeComparison.eventBTitle}</span>
                  <span className="text-[#5c5854]"> · {activeComparison.eventBComparedDate}</span>
                </li>
              </ul>
              <p className="font-medium text-[#1c1c1c]">{activeComparison.label}</p>
              {secondaryDetail ? <p className="text-xs text-[#8a8680]">{secondaryDetail}</p> : null}
            </div>
          ) : (
            <p className="text-[#8a8680]">Select two events.</p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(METHOD_LABELS) as CompareMethod[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={method === key}
                onClick={() => onMethodChange(key)}
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  method === key
                    ? "bg-[#1c1c1c] text-[#faf9f7]"
                    : "border border-[#d8d4ce] text-[#5c5854]"
                }`}
              >
                {METHOD_LABELS[key]}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onSave}
            disabled={saveDisabled}
            className="mt-3 border border-[#d8d4ce] px-2 py-1 text-xs disabled:opacity-40"
          >
            Save
          </button>
          {saveError ? <p className="mt-2 text-xs text-[#8a4a44]">{saveError}</p> : null}
          <ul className="mt-4 space-y-2 text-xs text-[#5c5854]">
            {pairs.map((pair) => (
              <li key={pair.id} className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPair?.(pair)}
                  className="truncate text-left"
                  style={{ color: pair.color }}
                >
                  {pair.name}
                </button>
                <span className="shrink-0">
                  <button type="button" onClick={() => handleRenameClick(pair)}>
                    Rename
                  </button>
                  <button type="button" onClick={() => onDelete(pair.id)} className="ml-2">
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}