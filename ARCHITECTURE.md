# Architecture
Next.js static routes share typed portfolio records. The journey reads scroll through ScrollTrigger. A mutable progress signal drives one camera, while Zustand stores discrete selections. Recruiter and printable resume pages render on the server.

## Running locally

From this directory, use Node 22 and run `npm ci` followed by `npm run dev`. The production checks are `npm run lint`, `npm run typecheck` and `npm run build`. Next exports the deployable files to `out/`. On Vercel, select this directory as the project root and use the Next.js preset.

## Extending the journey

The homepage opens directly on the interactive neural network. A light canvas, matte nodes and a single focus ring distinguish the active stop. Skill neurons link to project examples on the same camera route. A text overview at `/overview/` shares project data with the network and resume.

Layer descriptions and neuron content live in `src/data/layers.json`. The topology generator in `src/data/network.ts` distributes each group in three dimensions and resolves capability-to-project edges by name. Update the matching project record when adding a project neuron. Camera stops and stage boundaries are shared with navigation.

The scene opens with the complete network. A short opening pause leads into Introduction, except when reduced motion is enabled. Native scroll, arrow keys, point selection and navigation controls share a route flattened from the ordered neuron records. Each stop supplies the camera target, active neuron and caption. The final stop opens the printable resume. When WebGL is unavailable, the projected network follows the same route. Recruiter and resume routes render independently of WebGL.
