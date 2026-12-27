export const LEETCODE_USERNAME = "AnishGupta_0708";
export const LEETCODE_PROFILE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;

export type LeetCodeCounts = {
  All: number;
  Easy: number;
  Medium: number;
  Hard: number;
};

export type LeetCodeData = {
  date: string;
  updatedAt?: string;
  counts: LeetCodeCounts;
  rating: number;
  contests: number;
  activeDays: number;
  years: Record<string, Record<string, number>>;
  source: "live" | "snapshot";
};

export function isValidLeetCodeData(value: unknown): value is LeetCodeData {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<LeetCodeData>;
  if (typeof v.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.date)) return false;
  if (!v.counts || typeof v.counts !== "object") return false;
  const { All, Easy, Medium, Hard } = v.counts as Partial<LeetCodeCounts>;
  if (
    typeof All !== "number" ||
    typeof Easy !== "number" ||
    typeof Medium !== "number" ||
    typeof Hard !== "number" ||
    !Number.isFinite(All) ||
    All <= 0
  ) {
    return false;
  }
  if (typeof v.rating !== "number" || !Number.isFinite(v.rating)) return false;
  if (typeof v.contests !== "number" || !Number.isFinite(v.contests)) return false;
  if (typeof v.activeDays !== "number" || !Number.isFinite(v.activeDays)) return false;
  if (!v.years || typeof v.years !== "object" || Array.isArray(v.years)) return false;
  return Object.keys(v.years).length > 0;
}
