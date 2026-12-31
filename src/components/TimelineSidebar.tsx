import type { RefObject } from "react";
import { ADD_EVENT_ISSUE_URL } from "@/lib/contribute";
import type { Category, HistoricalDate, TimelineEvent, ZoomMode } from "@/types/timeline";
import { ComparisonMode } from "./ComparisonMode";
import { DateNavigator } from "./DateNavigator";
import { TimelineFilters } from "./TimelineFilters";
import { TimelineZoomControls } from "./TimelineZoomControls";

export function TimelineSidebar({
  events,
  categories,
  zoomMode,
  rangeLabel,
  compareEnabled,
  showGaps,
  importError,
  saveError,
  importInputRef,
  onCategoriesChange,
  onSelectEvent,
  onJumpToYear,
  onAutoFit,
  onFullHistory,
  onZoomIn,
  onZoomOut,
  onReset,
  onToday,
  onCompareToggle,
  onAddPersonal,
  onExportPersonal,
  onImportClick,
  onImportFile,
  onShowGapsChange,
}: {
  events: TimelineEvent[];
  categories: Category[];
  zoomMode: ZoomMode;
  rangeLabel: string;
  compareEnabled: boolean;
  showGaps: boolean;
  importError: string | null;
  saveError: string | null;
  importInputRef: RefObject<HTMLInputElement | null>;
  onCategoriesChange: (categories: Category[]) => void;
  onSelectEvent: (id: string) => void;
  onJumpToYear: (date: HistoricalDate) => void;
  onAutoFit: () => void;
  onFullHistory: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToday: () => void;
  onCompareToggle: () => void;
  onAddPersonal: () => void;
  onExportPersonal: () => void;
  onImportClick: () => void;
  onImportFile: (file: File) => Promise<void>;
  onShowGapsChange: (show: boolean) => void;
}) {
  return (
    <div className="timeline-sidebar-body">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-sans text-xs uppercase tracking-[0.08em] text-[#8a8680]">Human History</p>
          <h1 className="mt-1 text-xl font-normal">Human History</h1>
        </div>
        <ComparisonMode enabled={compareEnabled} onToggle={onCompareToggle} />
      </div>
      <a
        href={ADD_EVENT_ISSUE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-block font-sans text-sm text-[#5c5854] underline underline-offset-2"
      >
        Contribute
      </a>
      <DateNavigator events={events} onSelectEvent={onSelectEvent} onJumpToYear={onJumpToYear} />
      <TimelineFilters selected={categories} onChange={onCategoriesChange} />
      <TimelineZoomControls
        mode={zoomMode}
        rangeLabel={rangeLabel}
        onAutoFit={onAutoFit}
        onFullHistory={onFullHistory}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onReset={onReset}
        onToday={onToday}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2 font-sans text-sm">
        <button type="button" className="border border-[#d8d4ce] px-3 py-1.5" onClick={onAddPersonal}>
          Add my event
        </button>
        <button type="button" className="border border-[#d8d4ce] px-3 py-1.5" onClick={onExportPersonal}>
          Export JSON
        </button>
        <button type="button" className="border border-[#d8d4ce] px-3 py-1.5" onClick={onImportClick}>
          Import JSON
        </button>
        <label className="flex items-center gap-2 text-xs text-[#6b6762]">
          <input type="checkbox" checked={showGaps} onChange={(event) => onShowGapsChange(event.target.checked)} />
          Show time gaps
        </label>
        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) await onImportFile(file);
          }}
        />
      </div>
      {importError ? <p className="mt-3 font-sans text-xs text-[#8a3b32]">{importError}</p> : null}
      {saveError && !compareEnabled ? <p className="mt-3 font-sans text-xs text-[#8a3b32]">{saveError}</p> : null}
    </div>
  );
}
