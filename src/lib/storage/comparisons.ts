import type { CompareMethod, ComparisonPair } from "@/types/timeline";

const KEY = "eonloop.comparisons";

const METHODS: CompareMethod[] = ["start-to-start", "end-to-start", "end-to-end"];

function isValidComparisonPair(value: unknown): value is ComparisonPair {
  if (!value || typeof value !== "object") return false;
  const pair = value as ComparisonPair;
  if (typeof pair.id !== "string" || !pair.id.trim()) return false;
  if (typeof pair.name !== "string" || !pair.name.trim()) return false;
  if (typeof pair.eventAId !== "string" || !pair.eventAId.trim()) return false;
  if (typeof pair.eventBId !== "string" || !pair.eventBId.trim()) return false;
  if (typeof pair.color !== "string" || !pair.color.trim()) return false;
  return METHODS.includes(pair.method);
}

export function loadComparisons(): ComparisonPair[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidComparisonPair);
  } catch {
    return [];
  }
}

export function saveComparisons(
  pairs: ComparisonPair[],
): { ok: true } | { ok: false; message: string } {
  try {
    localStorage.setItem(KEY, JSON.stringify(pairs));
    return { ok: true };
  } catch {
    return { ok: false, message: "Could not save comparisons. Browser storage may be full." };
  }
}