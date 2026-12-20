export const LEETCODE_USERNAME = "AnishGupta_0708";
export const LEETCODE_PROFILE_URL = `https://leetcode.com/u/${LEETCODE_USERNAME}/`;
const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
const FETCH_TIMEOUT_MS = 8000;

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

type SubmissionStat = {
  difficulty?: string;
  count?: number;
};

type GraphQLResponse = {
  data?: {
    matchedUser?: {
      submitStatsGlobal?: {
        acSubmissionNum?: SubmissionStat[];
      };
      calRolling?: {
        activeYears?: number[];
        totalActiveDays?: number;
        submissionCalendar?: string | null;
      } | null;
      calPrev?: {
        submissionCalendar?: string | null;
      } | null;
      calCurr?: {
        submissionCalendar?: string | null;
      } | null;
      [key: string]: unknown;
    } | null;
    userContestRanking?: {
      rating?: number | null;
      attendedContestsCount?: number | null;
    } | null;
  };
  errors?: Array<{ message?: string }>;
};

const PROFILE_QUERY = `
query getLeetCodeProfile($username: String!, $yearPrev: Int!, $yearCurr: Int!) {
  matchedUser(username: $username) {
    submitStatsGlobal {
      acSubmissionNum {
        difficulty
        count
      }
    }
    calRolling: userCalendar {
      activeYears
      totalActiveDays
      submissionCalendar
    }
    calPrev: userCalendar(year: $yearPrev) {
      submissionCalendar
    }
    calCurr: userCalendar(year: $yearCurr) {
      submissionCalendar
    }
  }
  userContestRanking(username: $username) {
    rating
    attendedContestsCount
  }
}`;

function parseSubmissionCalendar(raw?: string | null): Record<string, number> {
  if (!raw || typeof raw !== "string") return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, number> = {};
    for (const [tsKey, val] of Object.entries(parsed)) {
      const ts = Number(tsKey);
      const count = Number(val);
      if (!Number.isFinite(ts) || !Number.isFinite(count) || count <= 0) continue;
      const dateStr = new Date(ts * 1000).toISOString().slice(0, 10);
      out[dateStr] = (out[dateStr] ?? 0) + count;
    }
    return out;
  } catch {
    return {};
  }
}

function mergeIntoYears(
  years: Record<string, Record<string, number>>,
  entries: Record<string, number>,
) {
  for (const [dateStr, count] of Object.entries(entries)) {
    const year = dateStr.slice(0, 4);
    if (!years[year]) years[year] = {};
    const prev = years[year][dateStr] ?? 0;
    if (count > prev) years[year][dateStr] = count;
  }
}

function sortYears(years: Record<string, Record<string, number>>) {
  const sorted: Record<string, Record<string, number>> = {};
  for (const year of Object.keys(years).sort()) {
    const days: Record<string, number> = {};
    for (const day of Object.keys(years[year]).sort()) {
      days[day] = years[year][day];
    }
    sorted[year] = days;
  }
  return sorted;
}

async function queryLeetCode(
  query: string,
  variables: Record<string, unknown>,
  username: string,
): Promise<GraphQLResponse> {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Referer: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
      "User-Agent": "Mozilla/5.0 (compatible; PortfolioLeetCodeSync/1.0)",
    },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(`Unexpected LeetCode content-type: ${contentType || "unknown"}`);
  }

  return (await response.json()) as GraphQLResponse;
}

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

export async function fetchLeetCodeProfile(
  username = LEETCODE_USERNAME,
): Promise<LeetCodeData> {
  const now = new Date();
  const yearCurr = now.getUTCFullYear();
  const yearPrev = yearCurr - 1;

  const primary = await queryLeetCode(
    PROFILE_QUERY,
    { username, yearPrev, yearCurr },
    username,
  );

  const user = primary.data?.matchedUser;
  if (!user) {
    const msg = primary.errors?.[0]?.message ?? "matchedUser missing";
    throw new Error(`LeetCode profile unavailable: ${msg}`);
  }

  const statList = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const statMap = new Map<string, number>();
  for (const row of statList) {
    if (row.difficulty && typeof row.count === "number" && Number.isFinite(row.count)) {
      statMap.set(row.difficulty, row.count);
    }
  }

  const counts: LeetCodeCounts = {
    All: statMap.get("All") ?? 0,
    Easy: statMap.get("Easy") ?? 0,
    Medium: statMap.get("Medium") ?? 0,
    Hard: statMap.get("Hard") ?? 0,
  };

  if (counts.All <= 0) {
    throw new Error("LeetCode returned empty solved counts");
  }

  const years: Record<string, Record<string, number>> = {};
  mergeIntoYears(years, parseSubmissionCalendar(user.calRolling?.submissionCalendar));
  mergeIntoYears(years, parseSubmissionCalendar(user.calPrev?.submissionCalendar));
  mergeIntoYears(years, parseSubmissionCalendar(user.calCurr?.submissionCalendar));

  const olderYears = (user.calRolling?.activeYears ?? []).filter(
    (y) => Number.isInteger(y) && y < yearPrev && y >= 2015,
  );

  if (olderYears.length > 0) {
    const aliases = olderYears
      .map((y) => `cal${y}: userCalendar(year: ${y}) { submissionCalendar }`)
      .join("\n");
    const extraQuery = `query getOlderCalendars($username: String!) { matchedUser(username: $username) { ${aliases} } }`;
    try {
      const extra = await queryLeetCode(extraQuery, { username }, username);
      const extraUser = extra.data?.matchedUser;
      if (extraUser) {
        for (const y of olderYears) {
          const entry = extraUser[`cal${y}`] as { submissionCalendar?: string | null } | undefined;
          mergeIntoYears(years, parseSubmissionCalendar(entry?.submissionCalendar));
        }
      }
    } catch {
      // Non-fatal: keep rolling and current/previous year calendars.
    }
  }

  const sortedYears = sortYears(years);
  if (Object.keys(sortedYears).length === 0) {
    throw new Error("LeetCode returned empty submission calendars");
  }

  const contest = primary.data?.userContestRanking;
  const rating =
    typeof contest?.rating === "number" && Number.isFinite(contest.rating)
      ? Math.round(contest.rating)
      : 0;
  const contests =
    typeof contest?.attendedContestsCount === "number" &&
    Number.isFinite(contest.attendedContestsCount)
      ? contest.attendedContestsCount
      : 0;

  const activeDays =
    typeof user.calRolling?.totalActiveDays === "number" &&
    Number.isFinite(user.calRolling.totalActiveDays)
      ? user.calRolling.totalActiveDays
      : Object.keys(parseSubmissionCalendar(user.calRolling?.submissionCalendar)).length;

  const updatedAt = now.toISOString();

  return {
    date: updatedAt.slice(0, 10),
    updatedAt,
    counts,
    rating,
    contests,
    activeDays,
    years: sortedYears,
    source: "live",
  };
}
