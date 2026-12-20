import { fetchLeetCodeProfile, LEETCODE_USERNAME } from "../src/lib/leetcodeApi";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const forceRefresh = url.searchParams.get("refresh") === "1";

  try {
    const data = await fetchLeetCodeProfile(LEETCODE_USERNAME);
    return Response.json(data, {
      status: 200,
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    console.error("Failed to fetch LeetCode profile:", err);
    return Response.json(
      { error: "Unable to fetch live LeetCode data right now." },
      {
        status: 502,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
