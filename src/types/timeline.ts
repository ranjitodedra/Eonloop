export type Era = "BCE" | "CE";
export type DatePrecision = "exact" | "year" | "approximate" | "traditional";

export type Category =
  | "Science"
  | "Technology"
  | "Wars and Conflict"
  | "Politics"
  | "Culture"
  | "Entertainment"
  | "Pop Culture"
  | "People"
  | "Exploration";

export interface HistoricalDate {
  era: Era;
  year: number;
  month?: number;
  day?: number;
  precision: DatePrecision;
}

export interface TimelineEvent {
  id: string;
  title: string;
  start: HistoricalDate;
  end: HistoricalDate;
  description: string;
  category?: Category;
  people?: string[];
  relatedEventIds?: string[];
  sourceUrls?: string[];
  /** Optional public image address. Must be http or https. */
  imageUrl?: string;
  /** Optional article or video link. Must be http or https. */
  url?: string;
  ongoing?: boolean;
  personal?: boolean;
}

export type CompareMethod = "start-to-start" | "end-to-start" | "end-to-end";
export type ZoomMode = "auto-fit" | "full-history" | "custom";

export interface ComparisonPair {
  id: string;
  name: string;
  eventAId: string;
  eventBId: string;
  method: CompareMethod;
  color: string;
}