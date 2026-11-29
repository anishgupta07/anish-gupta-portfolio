import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { neurons } from "../../data/portfolioData";
const links = neurons.flatMap((n, to) => {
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
    const a = new T.Vector3(...source.position),
      b = new T.Vector3(...n.position);
    const d = a.distanceTo(b);
    // Axons enter the membrane. Leave the interior free for its model and text.
    const axis = b.clone().sub(a).normalize();
    a.addScaledVector(axis, Math.min(0.284, d * 0.4));
    b.addScaledVector(axis, -Math.min(0.284, d * 0.4));
    const p = a.clone().lerp(b, 0.28),
      q = a.clone().lerp(b, 0.72);
    p.y += 0.11 * d;
    q.z += 0.12 * d;
    return { from, to, curve: new T.CubicBezierCurve3(a, p, q, b) };
  });
});
export default function NeuralNetwork({
  stop,
  visited,
  reduced,
  onPick,
}: {
  stop: number;
  visited: Set<number>;
  reduced: boolean;
  onPick: (s: number) => void;
}) {
  const selected = neurons[stop - 1];
  const pulse = useRef<T.InstancedMesh>(null);
  const dummy = useMemo(() => new T.Object3D(), []);
  const edges = useMemo(() => {
    const pos: number[] = [],
      rgb: number[] = [];
    links.forEach(({ from, to, curve }) => {
      const active = stop === 19 || to === stop - 1 || from === stop - 1;
      const level = active
        ? 0.95
        : visited.has(from + 1) && visited.has(to + 1)
          ? 0.48
          : stop
            ? 0.09
            : 0.35;
      const path = curve.getPoints(22);
      path.slice(1).forEach((v, i) => {
        for (const [p, t] of [
          [path[i], i / 22],
          [v, (i + 1) / 22],
        ] as const) {
          pos.push(p.x, p.y, p.z);
          const c = new T.Color(neurons[from].color)
            .lerp(new T.Color(neurons[to].color), t)
            .multiplyScalar(level);
          rgb.push(c.r, c.g, c.b);
        }
      });
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
    return g;
  }, [stop, visited]);
  useEffect(() => () => edges.dispose(), [edges]);
  useFrame(({ clock, camera }) => {
    if (!pulse.current) return;
    links.forEach(({ curve, to }, i) => {
      const t =
        (i * 0.178 +
          (reduced ? 0 : clock.elapsedTime * (stop === 19 ? 0.48 : 0.21))) %
        1;
      curve.getPoint(t, dummy.position);
      const radius = to === stop - 1 || stop === 19 ? 0.013 : 0.005;
      dummy.scale.setScalar(
        Math.min(radius, camera.position.distanceTo(dummy.position) * 0.003),
      );
      dummy.updateMatrix();
      pulse.current!.setMatrixAt(i, dummy.matrix);
    });
    pulse.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <lineSegments geometry={edges}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={T.AdditiveBlending}
        />
      </lineSegments>
      <instancedMesh ref={pulse} args={[undefined, undefined, links.length]}>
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
            onClick={(e) => {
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
