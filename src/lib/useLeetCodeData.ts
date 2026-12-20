import { useCallback, useEffect, useState } from "react";
import snapshot from "../data/leetcode.json";
import { isValidLeetCodeData, type LeetCodeData } from "./leetcodeApi";

const CACHE_KEY = "leetcode-live-cache-v1";
const STALE_AFTER_MS = 5 * 60 * 1000;

export const SNAPSHOT_LEETCODE_DATA: LeetCodeData = {
  ...snapshot,
  source: "snapshot",
};

type SyncStatus = "idle" | "loading" | "ready" | "fallback";

let memoryCache: { data: LeetCodeData; fetchedAt: number } | null = null;
let inFlight: Promise<LeetCodeData> | null = null;

function readCachedLive(): { data: LeetCodeData; fetchedAt: number } | null {
  if (memoryCache) return memoryCache;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data?: unknown; fetchedAt?: unknown };
    if (
      typeof parsed.fetchedAt === "number" &&
      isValidLeetCodeData(parsed.data) &&
      parsed.data.source === "live"
    ) {
      memoryCache = { data: parsed.data, fetchedAt: parsed.fetchedAt };
      return memoryCache;
    }
  } catch {
    // Ignore storage access or malformed JSON errors.
  }
  return null;
}

function writeCachedLive(data: LeetCodeData) {
  const entry = { data, fetchedAt: Date.now() };
  memoryCache = entry;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors.
  }
}

async function fetchLiveFromApi(force: boolean): Promise<LeetCodeData> {
  if (!force && inFlight) return inFlight;

  const endpoint = force ? "/api/leetcode?refresh=1" : "/api/leetcode";
  const req = fetch(endpoint, {
    headers: { Accept: "application/json" },
    cache: force ? "no-store" : "default",
  }).then(async (res) => {
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload: unknown = await res.json();
    if (!isValidLeetCodeData(payload)) {
      throw new Error("Invalid LeetCode payload");
    }
    const normalized: LeetCodeData = {
      ...payload,
      source: "live",
    };
    writeCachedLive(normalized);
    return normalized;
  });

  if (!force) {
    inFlight = req;
    void req.then(
      () => {
        if (inFlight === req) inFlight = null;
      },
      () => {
        if (inFlight === req) inFlight = null;
      },
    );
  }

  return req;
}

export function useLeetCodeData() {
  const [data, setData] = useState<LeetCodeData>(() => {
    const cached = readCachedLive();
    return cached?.data ?? SNAPSHOT_LEETCODE_DATA;
  });
  const [status, setStatus] = useState<SyncStatus>(() => {
    const cached = readCachedLive();
    return cached ? "ready" : "loading";
  });

  const refresh = useCallback(async (force = false) => {
    setStatus("loading");
    try {
      const live = await fetchLiveFromApi(force);
      setData(live);
      setStatus("ready");
    } catch {
      setStatus("fallback");
    }
  }, []);

  useEffect(() => {
    let active = true;
    const cached = readCachedLive();
    const isFresh = cached && Date.now() - cached.fetchedAt < STALE_AFTER_MS;

    if (!isFresh) {
      void fetchLiveFromApi(false)
        .then((live) => {
          if (!active) return;
          setData(live);
          setStatus("ready");
        })
        .catch(() => {
          if (!active) return;
          setStatus("fallback");
        });
    }

    const revalidateIfStale = () => {
      if (document.visibilityState === "hidden") return;
      const latest = readCachedLive();
      if (!latest || Date.now() - latest.fetchedAt >= STALE_AFTER_MS) {
        void fetchLiveFromApi(false)
          .then((live) => {
            if (!active) return;
            setData(live);
            setStatus("ready");
          })
          .catch(() => {
            if (!active) return;
            setStatus((prev) => (prev === "ready" ? prev : "fallback"));
          });
      }
    };

    document.addEventListener("visibilitychange", revalidateIfStale);
    window.addEventListener("focus", revalidateIfStale);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", revalidateIfStale);
      window.removeEventListener("focus", revalidateIfStale);
    };
  }, []);

  return { data, status, refresh };
}
