import { edges, layers, positions } from "../data/network";
export default function Diagram({
  mini = false,
  active,
  onPick,
}: {
  mini?: boolean;
  active?: { layer: number; index: number };
  onPick?: (l: number, i: number) => void;
}) {
  const pts = positions.map((group, l) =>
    group.map(([x, y, z], i) =>
      mini
        ? [12 + l * 24, 7 + ((i + 1) * 32) / (group.length + 1)]
        : [340 + x * 58 + z * 13, 190 - y * 62 + z * 10],
    ),
  );
  return (
    <svg
      viewBox={
        mini
          ? "0 0 120 48"
          : active
            ? [
                pts[active.layer][active.index][0] - 147,
                pts[active.layer][active.index][1] - 60,
                230,
                145,
              ].join(" ")
            : "0 0 680 380"
      }
      className={mini ? "mini-diagram" : "fallback-diagram"}
      aria-hidden="true"
    >
      <defs>
        {!mini &&
          layers.map((l, i) => (
            <radialGradient key={i} id={"halo" + i}>
              <stop stopColor={l.color} stopOpacity=".9" />
              <stop offset=".22" stopColor={l.color} stopOpacity=".5" />
              <stop offset="1" stopColor={l.color} stopOpacity="0" />
            </radialGradient>
          ))}
      </defs>
      {edges.map((e) => {
        const a = pts[e.layer][e.from],
          b = pts[e.layer + 1][e.to];
        return (
          <line
            key={[e.layer, e.from, e.to].join("-")}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={layers[e.layer].color}
            opacity={mini ? 0.36 : 0.52}
            strokeWidth={mini ? 0.55 : 0.85}
          />
        );
      })}
      {pts.map((group, l) =>
        group.map(([x, y], i) => (
          <g
            key={l + "-" + i}
            transform={"translate(" + x + " " + y + ")"}
            onClick={() => onPick?.(l, i)}
          >
            {!mini && (
              <>
                <circle r="22" fill={"url(#halo" + l + ")"} />
                <ellipse
                  rx="12"
                  ry="8"
                  fill="none"
                  stroke={layers[l].color}
                  opacity=".75"
                  transform="rotate(-32)"
                />
              </>
            )}
            <circle r={mini ? 2.1 : 6} fill={layers[l].color} />
            {!mini && <circle r="2.7" cx="-1" cy="-1" fill="white" />}
          </g>
        )),
      )}
    </svg>
  );
}
