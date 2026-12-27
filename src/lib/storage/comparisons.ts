import type { ComparisonPair } from "@/types/timeline";

const KEY = "eonloop.comparisons";

export function loadComparisons(): ComparisonPair[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ComparisonPair[];
    return Array.isArray(parsed) ? parsed : [];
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