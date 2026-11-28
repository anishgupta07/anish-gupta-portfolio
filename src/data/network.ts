import layers from "./layers.json";
export { layers };
// Step zero is the wide shot. All following stops are individual neurons.
export const route = layers.flatMap((layer, l) =>
  layer.nodes.map((node, index) => ({ layer: l, index, node })),
);
export const stepFor = (layer: number, index: number) =>
  route.findIndex((entry) => entry.layer === layer && entry.index === index) +
  1;
export type Point = [number, number, number];
export const positions: Point[][] = layers.map((layer, l) =>
  layer.nodes.map((_, i) => {
    const a =
      (Math.PI * 2 * i) / layer.nodes.length +
      [0.28, 0.32, 0.09, 0.53, 0.25][l];
    const r = [1.18, 1.68, 2.13, 1.91, 1.24][l];
    return [
      (l - 2) * 2.18 + 0.54 * Math.sin(a) * r,
      Math.cos(a) * r + (l - 2) * 0.22,
      Math.sin(a) * r,
    ];
  }),
);
export const edges = positions.slice(0, -1).flatMap((group, l) =>
  group.flatMap((_, i) =>
    positions[l + 1].flatMap((__, j) => {
      if (
        l === 2 &&
        !layers[2].nodes[i].links.includes(layers[3].nodes[j].name)
      )
        return [];
      return [{ layer: l, from: i, to: j }];
    }),
  ),
);
export const narratives = [
  "I explore how agents retrieve context, choose tools and verify their answers.",
  "I study how different representations can work together to make predictions.",
  "I build service boundaries that keep application logic and persistence understandable.",
  "I explore how systems stay consistent when many requests arrive together.",
  "I connect user interfaces to the data and services that power them.",
  "I use testing, packaging and observability to understand how systems behave.",
];
