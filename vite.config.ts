import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [
    react(),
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
