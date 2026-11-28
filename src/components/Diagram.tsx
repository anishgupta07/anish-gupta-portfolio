import { edges, positions } from "../data/network";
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
            stroke="#76988e"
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
            <circle
              r={mini ? 2.1 : 7}
              fill={
                active?.layer === l && active.index === i
                  ? "#166755"
                  : "#71958b"
              }
            />
            {active?.layer === l && active.index === i && (
              <circle r="10" fill="none" stroke="#166755" />
            )}
          </g>
        )),
      )}
    </svg>
  );
}
