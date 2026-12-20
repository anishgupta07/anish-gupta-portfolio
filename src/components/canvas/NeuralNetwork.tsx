import { useState, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { neurons } from "../../data/portfolioData";

type SynapseLink = {
  from: number;
  to: number;
  curve: T.CubicBezierCurve3;
  primary: boolean;
};

function makeCurve(
  fromPos: [number, number, number],
  toPos: [number, number, number],
  archSign = 1,
) {
  const a = new T.Vector3(...fromPos);
  const b = new T.Vector3(...toPos);
  const d = a.distanceTo(b);
  // Axons enter the membrane. Leave the interior free for its model and text.
  const axis = b.clone().sub(a).normalize();
  a.addScaledVector(axis, Math.min(0.284, d * 0.4));
  b.addScaledVector(axis, -Math.min(0.284, d * 0.4));
  const p = a.clone().lerp(b, 0.28);
  const q = a.clone().lerp(b, 0.72);
  p.y += 0.11 * d * archSign;
  q.z += 0.12 * d * archSign;
  return new T.CubicBezierCurve3(a, p, q, b);
}

const primaryLinks: SynapseLink[] = neurons.flatMap((n, to) => {
  const sources =
    n.layer === "Skills"
      ? neurons.slice(0, 3)
      : n.layer === "Projects"
        ? neurons.filter((s) => n.dependencies.includes(s.id))
        : n.layer === "Output"
          ? neurons.filter((s) => s.layer === "Projects")
          : [];
  return sources.map((source) => {
    const from = neurons.indexOf(source);
    return {
      from,
      to,
      curve: makeCurve(source.position, n.position, 1),
      primary: true,
    };
  });
});

const primaryPairs = new Set(
  primaryLinks.map(({ from, to }) => `${Math.min(from, to)}-${Math.max(from, to)}`),
);

const ambientLinks: SynapseLink[] = (() => {
  const candidates: { from: number; to: number; d: number }[] = [];
  for (let i = 0; i < neurons.length; i++) {
    for (let j = i + 1; j < neurons.length; j++) {
      if (primaryPairs.has(`${i}-${j}`)) continue;
      const a = new T.Vector3(...neurons[i].position);
      const b = new T.Vector3(...neurons[j].position);
      const d = a.distanceTo(b);
      if (d >= 0.4 && d <= 2.35) {
        candidates.push({ from: i, to: j, d });
      }
    }
  }
  candidates.sort((a, b) => a.d - b.d);
  const counts = new Array(neurons.length).fill(0);
  const chosen: SynapseLink[] = [];
  for (const { from, to } of candidates) {
    if (counts[from] >= 7 && counts[to] >= 7) continue;
    counts[from] += 1;
    counts[to] += 1;
    const archSign = (from + to) % 2 === 0 ? 1 : -1;
    chosen.push({
      from,
      to,
      curve: makeCurve(neurons[from].position, neurons[to].position, archSign),
      primary: false,
    });
    if (chosen.length >= 84) break;
  }
  return chosen;
})();

const links: SynapseLink[] = [...primaryLinks, ...ambientLinks];

// Subtle posterior/cortical association fibers so neurons facing -Z also see animated thin pathways.
const cortexFibers: {
  curve: T.CubicBezierCurve3;
  fromColor: string;
  toColor: string;
}[] = Array.from({ length: 42 }, (_, i) => {
  const row = (i % 7) - 3;
  const band = Math.floor(i / 7);
  const x1 = -2.0 + band * 0.45 + (i % 2) * 0.2;
  const x2 = x1 + 1.35 + ((i * 3) % 5) * 0.24;
  const y1 = row * 0.32 + 0.08;
  const y2 = row * 0.26 + (i % 2 === 0 ? 0.22 : -0.18);
  const z1 = -0.66 - (i % 4) * 0.12;
  const z2 = -0.72 - ((i + 2) % 4) * 0.12;
  const a = new T.Vector3(Math.max(-2.15, x1), Math.max(-0.95, Math.min(1.12, y1)), z1);
  const b = new T.Vector3(Math.min(1.95, x2), Math.max(-0.95, Math.min(1.12, y2)), z2);
  const p = a.clone().lerp(b, 0.32);
  const q = a.clone().lerp(b, 0.68);
  p.y += (i % 2 === 0 ? 1 : -1) * 0.16;
  q.z -= 0.14;
  const c1 = neurons[i % 3].color;
  const c2 = neurons[3 + (i % 15)].color;
  return { curve: new T.CubicBezierCurve3(a, p, q, b), fromColor: c1, toColor: c2 };
});

const allPulses = [
  ...links.map((l) => ({ curve: l.curve, to: l.to, from: l.from, primary: l.primary })),
  ...cortexFibers.map((f) => ({ curve: f.curve, to: -1, from: -1, primary: false })),
];

// Precompute static synapse vertex positions once; only vertex colors update per stop/visited change.
const edgePositions = (() => {
  const pos: number[] = [];
  const pushCurve = (curve: T.CubicBezierCurve3) => {
    const path = curve.getPoints(22);
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const curr = path[i];
      pos.push(prev.x, prev.y, prev.z, curr.x, curr.y, curr.z);
    }
  };
  links.forEach(({ curve }) => pushCurve(curve));
  cortexFibers.forEach(({ curve }) => pushCurve(curve));
  return new Float32Array(pos);
})();

const edgeColorScratchA = new T.Color();
const edgeColorScratchB = new T.Color();
const neuronColors = neurons.map((n) => new T.Color(n.color));
const cortexColorPairs = cortexFibers.map((f) => ({
  from: new T.Color(f.fromColor),
  to: new T.Color(f.toColor),
}));

export type NeuronHoverInfo = {
  title: string;
  layer: string;
  color: string;
  x: number;
  y: number;
};

export default function NeuralNetwork({
  stop,
  visited,
  reduced,
  onPick,
  onHover,
}: {
  stop: number;
  visited: Set<number>;
  reduced: boolean;
  onPick: (s: number) => void;
  onHover?: (info: NeuronHoverInfo | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const selected = neurons[stop - 1];
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    gl.domElement.style.cursor = !stop && hovered ? "pointer" : "";
    return () => {
      gl.domElement.style.cursor = "";
    };
  }, [gl, stop, hovered]);
  useEffect(() => {
    if (stop) {
      setHovered(false);
      onHover?.(null);
    }
  }, [stop, onHover]);
  const pulse = useRef<T.InstancedMesh>(null);
  const dummy = useMemo(() => new T.Object3D(), []);
  const geometry = useMemo(() => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(edgePositions, 3));
    g.setAttribute(
      "color",
      new T.BufferAttribute(new Float32Array(edgePositions.length), 3),
    );
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    const colorAttr = geometry.getAttribute("color") as T.BufferAttribute;
    const arr = colorAttr.array as Float32Array;
    let offset = 0;
    links.forEach(({ from, to, primary }) => {
      const active = stop === 19 || to === stop - 1 || from === stop - 1;
      const level = primary
        ? active
          ? 0.95
          : visited.has(from + 1) && visited.has(to + 1)
            ? 0.58
            : stop
              ? 0.38
              : 0.42
        : active
          ? 0.48
          : 0.3;
      const cFrom = neuronColors[from];
      const cTo = neuronColors[to];
      for (let i = 0; i < 22; i++) {
        const t0 = i / 22;
        const t1 = (i + 1) / 22;
        edgeColorScratchA.copy(cFrom).lerp(cTo, t0).multiplyScalar(level);
        edgeColorScratchB.copy(cFrom).lerp(cTo, t1).multiplyScalar(level);
        arr[offset++] = edgeColorScratchA.r;
        arr[offset++] = edgeColorScratchA.g;
        arr[offset++] = edgeColorScratchA.b;
        arr[offset++] = edgeColorScratchB.r;
        arr[offset++] = edgeColorScratchB.g;
        arr[offset++] = edgeColorScratchB.b;
      }
    });
    const cortexLevel = stop ? 0.28 : 0.2;
    cortexColorPairs.forEach(({ from: cFrom, to: cTo }) => {
      for (let i = 0; i < 22; i++) {
        const t0 = i / 22;
        const t1 = (i + 1) / 22;
        edgeColorScratchA.copy(cFrom).lerp(cTo, t0).multiplyScalar(cortexLevel);
        edgeColorScratchB.copy(cFrom).lerp(cTo, t1).multiplyScalar(cortexLevel);
        arr[offset++] = edgeColorScratchA.r;
        arr[offset++] = edgeColorScratchA.g;
        arr[offset++] = edgeColorScratchA.b;
        arr[offset++] = edgeColorScratchB.r;
        arr[offset++] = edgeColorScratchB.g;
        arr[offset++] = edgeColorScratchB.b;
      }
    });
    colorAttr.needsUpdate = true;
  }, [geometry, stop, visited]);
  useFrame(({ clock, camera }) => {
    if (!pulse.current) return;
    allPulses.forEach(({ curve, to, from, primary }, i) => {
      const t =
        (i * 0.178 +
          (reduced ? 0 : clock.elapsedTime * (stop === 19 ? 0.48 : 0.24))) %
        1;
      curve.getPoint(t, dummy.position);
      const active = to === stop - 1 || from === stop - 1 || stop === 19;
      const radius = primary
        ? active
          ? 0.013
          : 0.009
        : active
          ? 0.01
          : 0.0075;
      dummy.scale.setScalar(
        Math.min(radius, camera.position.distanceTo(dummy.position) * 0.0044),
      );
      dummy.updateMatrix();
      pulse.current!.setMatrixAt(i, dummy.matrix);
    });
    pulse.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.94}
          depthWrite={false}
          blending={T.AdditiveBlending}
        />
      </lineSegments>
      <instancedMesh ref={pulse} args={[undefined, undefined, allPulses.length]}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshBasicMaterial color="#9bdfff" toneMapped={false} />
      </instancedMesh>
      {neurons.map((n, i) => {
        const active = i + 1 === stop,
          linked =
            selected?.layer === "Projects" &&
            selected.dependencies.includes(n.id);
        const alpha = active
          ? 0.19
          : linked
            ? 0.34
            : visited.has(i + 1)
              ? 0.2
              : 0.13;
        return (
          <group
            key={n.id}
            position={n.position}
            onPointerOver={
              stop
                ? undefined
                : (e) => {
                    e.stopPropagation();
                    setHovered(true);
                    onHover?.({
                      title: n.layer === "Projects" && n.heading ? n.heading : n.title,
                      layer: n.layer,
                      color: n.color,
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }
            }
            onPointerMove={
              stop
                ? undefined
                : (e) => {
                    e.stopPropagation();
                    onHover?.({
                      title: n.layer === "Projects" && n.heading ? n.heading : n.title,
                      layer: n.layer,
                      color: n.color,
                      x: e.clientX,
                      y: e.clientY,
                    });
                  }
            }
            onPointerOut={() => {
              setHovered(false);
              onHover?.(null);
            }}
            onClick={(e) => {
              setHovered(false);
              onHover?.(null);
              e.stopPropagation();
              onPick(i + 1);
            }}
          >
            <mesh>
              <sphereGeometry args={[0.285, 32, 24]} />
              <meshPhysicalMaterial
                transparent
                opacity={alpha}
                color={n.color}
                metalness={0.25}
                roughness={0.18}
                clearcoat={1}
                depthWrite={false}
                side={T.DoubleSide}
              />
            </mesh>
            {!active && (
              <mesh>
                <sphereGeometry args={[linked ? 0.09 : 0.062, 18, 12]} />
                <meshBasicMaterial
                  color={new T.Color(n.color).multiplyScalar(
                    linked ? 2.8 : 1.7,
                  )}
                  toneMapped={false}
                />
              </mesh>
            )}
            <mesh rotation={[0.65 + i * 0.18, 0.5, i * 0.4]}>
              <torusGeometry args={[0.205, 0.004, 6, 52]} />
              <meshBasicMaterial
                color={n.color}
                transparent
                opacity={active ? 0.16 : 0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
