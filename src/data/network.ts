import layers from "./layers.json";
export { layers };
export const stops = [0.12, 0.3, 0.49, 0.72, 0.9];
export const anchors = [0, ...stops, 1];
export const stageAt = (p: number) =>
  p < 0.05
    ? -1
    : p < 0.2
      ? 0
      : p < 0.4
        ? 1
        : p < 0.6
          ? 2
          : p < 0.85
            ? 3
            : p < 0.966
              ? 4
              : 5;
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
