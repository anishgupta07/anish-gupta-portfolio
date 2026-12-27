const LEETCODE_USERNAME = "AnishGupta_0708";
const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";
const FETCH_TIMEOUT_MS = 8000;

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

function parseSubmissionCalendar(raw) {
  if (!raw || typeof raw !== "string") return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out = {};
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

function mergeIntoYears(years, entries) {
  for (const [dateStr, count] of Object.entries(entries)) {
    const year = dateStr.slice(0, 4);
    if (!years[year]) years[year] = {};
    const prev = years[year][dateStr] ?? 0;
    if (count > prev) years[year][dateStr] = count;
  }
}

function sortYears(years) {
  const sorted = {};
  for (const year of Object.keys(years).sort()) {
    const days = {};
    for (const day of Object.keys(years[year]).sort()) {
      days[day] = years[year][day];
    }
    sorted[year] = days;
  }
  return sorted;
}

async function queryLeetCode(query, variables, username) {
  const response = await fetch(LEETCODE_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Referer: `https://leetcode.com/u/${encodeURIComponent(username)}/`,
      Origin: "https://leetcode.com",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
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

  return response.json();
}

async function fetchLeetCodeProfile(username = LEETCODE_USERNAME) {
  const now = new Date();
  const yearCurr = now.getUTCFullYear();
  const yearPrev = yearCurr - 1;

  const primary = await queryLeetCode(
    PROFILE_QUERY,
    { username, yearPrev, yearCurr },
    username,
  );

  const user = primary?.data?.matchedUser;
  if (!user) {
    const msg = primary?.errors?.[0]?.message ?? "matchedUser missing";
    throw new Error(`LeetCode profile unavailable: ${msg}`);
  }

  const statList = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const statMap = new Map();
  for (const row of statList) {
    if (row?.difficulty && typeof row.count === "number" && Number.isFinite(row.count)) {
      statMap.set(row.difficulty, row.count);
    }
  }

  const counts = {
    All: statMap.get("All") ?? 0,
    Easy: statMap.get("Easy") ?? 0,
    Medium: statMap.get("Medium") ?? 0,
    Hard: statMap.get("Hard") ?? 0,
  };

  if (counts.All <= 0) {
    throw new Error("LeetCode returned empty solved counts");
  }

  const years = {};
  const rollingCalendar = parseSubmissionCalendar(user.calRolling?.submissionCalendar);
  mergeIntoYears(years, rollingCalendar);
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
      const extraUser = extra?.data?.matchedUser;
      if (extraUser) {
        for (const y of olderYears) {
          const entry = extraUser[`cal${y}`];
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

  const contest = primary?.data?.userContestRanking;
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
      : Object.keys(rollingCalendar).length;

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

export async function GET(request) {
  let forceRefresh = false;
  try {
    const reqUrl = request?.url ?? "https://localhost/api/leetcode";
    const url = new URL(reqUrl, "https://localhost");
    forceRefresh = url.searchParams.get("refresh") === "1";

    const data = await fetchLeetCodeProfile(LEETCODE_USERNAME);
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Unknown upstream error";
    console.error("Failed to fetch LeetCode profile:", err);
    return new Response(
      JSON.stringify({
        error: "Unable to fetch live LeetCode data right now.",
        reason,
      }),
      {
        status: 502,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
