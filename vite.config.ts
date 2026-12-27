import { defineConfig, type Connect } from "vite";
import react from "@vitejs/plugin-react";
// @ts-expect-error Standalone Vercel ESM handler (.mjs) intentionally lives in api/ with no package.json "type": "module"
import { GET as leetcodeGET } from "./api/leetcode.mjs";

function leetcodeMiddleware(): Connect.NextHandleFunction {
  let cached: { body: string; at: number } | null = null;
  const ttlMs = 5 * 60 * 1000;

  return async (req, res, next) => {
    const rawUrl = req.url ?? "";
    if (!rawUrl.startsWith("/api/leetcode")) {
      next();
      return;
    }
    if (req.method !== "GET") {
      res.statusCode = 405;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Method not allowed" }));
      return;
    }

    const url = new URL(rawUrl, "http://127.0.0.1");
    const force = url.searchParams.get("refresh") === "1";

    if (!force && cached && Date.now() - cached.at < ttlMs) {
      res.statusCode = 200;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "public, max-age=300");
      res.end(cached.body);
      return;
    }

    try {
      const apiRes: Response = await leetcodeGET(new Request(url.toString()));
      const body = await apiRes.text();
      if (apiRes.ok) {
        cached = { body, at: Date.now() };
      }
      res.statusCode = apiRes.status;
      res.setHeader("Content-Type", apiRes.headers.get("content-type") ?? "application/json");
      res.setHeader("Cache-Control", force || !apiRes.ok ? "no-store" : "public, max-age=300");
      res.end(body);
    } catch (err) {
      console.error("Vite /api/leetcode failed:", err);
      res.statusCode = 502;
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Cache-Control", "no-store");
      res.end(JSON.stringify({ error: "Unable to fetch live LeetCode data right now." }));
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: "leetcode-dev-api",
      configureServer(server) {
        server.middlewares.use(leetcodeMiddleware());
      },
      configurePreviewServer(server) {
        server.middlewares.use(leetcodeMiddleware());
      },
    },
    {
      name: "portfolio-routes",
      enforce: "post",
      generateBundle(_, bundle) {
        const entry = bundle["index.html"];
        if (entry?.type === "asset")
          for (const route of ["overview", "resume", "recruiter", "journey"])
            this.emitFile({
              type: "asset",
              fileName: route + "/index.html",
              source: entry.source,
            });
      },
    },
  ],
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 900,
    rollupOptions: {output: {manualChunks(id) {
      if(id.includes("/node_modules/three/")) return "three-engine";
    }}}
  },
});
