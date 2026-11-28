# Architecture
Next.js static routes share typed portfolio records. The journey reads scroll through ScrollTrigger. A mutable progress signal drives one camera, while Zustand stores discrete selections. Recruiter and printable resume pages render on the server.

## Running locally

From this directory, use Node 22 and run `npm ci` followed by `npm run dev`. The production checks are `npm run lint`, `npm run typecheck` and `npm run build`. Next exports the deployable files to `out/`. On Vercel, select this directory as the project root and use the Next.js preset.

## Extending the journey

Layer descriptions and neuron content live in `src/data/layers.json`. The topology generator in `src/data/network.ts` distributes each group in three dimensions and resolves capability-to-project edges by name. Update the matching project record when adding a project neuron. Camera stops and stage boundaries are shared with navigation.

The scene loads on demand. Native scrolling drives progress in both directions. Screen readers and keyboards can reach each neuron through the stage list. When WebGL is unavailable, a projected network uses the same coordinates and connections. Recruiter and resume routes render independently of WebGL. Resume printing uses the browser's PDF export.
