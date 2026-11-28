# Architecture
Next.js static routes share typed portfolio records. The journey reads scroll through ScrollTrigger. A mutable progress signal drives one camera, while Zustand stores discrete selections. Recruiter and printable resume pages render on the server.

## Running locally

From this directory, use Node 22 and run `npm ci` followed by `npm run dev`. The production checks are `npm run lint`, `npm run typecheck` and `npm run build`. Next exports the deployable files to `out/`. On Vercel, select this directory as the project root and use the Next.js preset.

## Extending the journey

The homepage opens on a dark network with a distinct color for each layer. The canvas stays above the current chapter as the visitor reads. Camera stops are measured from the natural document positions of the neuron chapters. Long case studies keep their neuron in focus while the visitor scrolls through the text. Technology filters, project examples and repository links appear inline beneath the neuron. The text overview at `/overview/` shares the same project data.

Layer descriptions and neuron content live in `src/data/layers.json`. The topology generator in `src/data/network.ts` distributes each group in three dimensions and resolves capability-to-project edges by name. Update the matching project record when adding a project neuron. Camera stops and stage boundaries are shared with navigation.

The scene opens with the complete network. A short opening pause leads into Introduction, except when reduced motion is enabled. Native scroll, arrow keys, point selection and navigation controls share a route flattened from the ordered neuron records. Each stop supplies the camera target, active neuron and caption. The final stop opens the printable resume. When WebGL is unavailable, the projected network follows the same route. Recruiter and resume routes render independently of WebGL.
