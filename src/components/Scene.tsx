"use client";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as T from "three";
import { route, edges, layers, positions, type Point } from "../data/network";
import { projects } from "../data/catalog";
import { goToNeuron, motion, useJourney } from "./store";
class SceneBoundary extends Component<
  { children: ReactNode; fail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Camera() {
  const { camera, size } = useThree();
  const aim = useMemo(() => new T.Vector3(), []);
  const eye = useMemo(() => new T.Vector3(), []);
  const previous = useMemo(() => new T.Vector3(), []);
  useFrame(() => {
    const n = route.length;
    const cursor = motion.reduced
      ? Math.round(motion.progress * n)
      : motion.progress * n;
    const left = Math.min(n, Math.floor(cursor)),
      right = Math.min(left + 1, n);
    // Hold each close-up through the center of its scroll interval.
    const t = T.MathUtils.smoothstep(cursor - left, 0.12, 0.88);
    const from = route[left - 1],
      to = route[right - 1];
    aim.set(0, 0, 0);
    previous.set(0, 0, 0);
    if (from) aim.set(...positions[from.layer][from.index]);
    if (to) previous.set(...positions[to.layer][to.index]);
    aim.lerp(previous, t);
    const zoom = left === 0 ? t : 1;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.8;
    const roll = portrait ? 1.26 : 0;
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    const wide = portrait
        ? Math.max(16, 9.2 / aspect)
        : Math.max(9.5, 17 / aspect),
      near = aspect < 1 ? 4.9 : 4.2;
    const distance = T.MathUtils.lerp(wide, near, zoom);
    // Leave room for the caption beside the neuron, or below it on phones.
    if (aspect >= 1) aim.x -= zoom * Math.min(1.8, aspect * 0.8);
    else aim.addScaledVector(camera.up, -zoom * 0.78);
    eye.set(aim.x - distance * 0.2, aim.y + distance * 0.13, aim.z + distance);
    camera.position.copy(eye);
    camera.lookAt(aim);
  });
  return null;
}
function Wires() {
  const selection = useJourney((s) => route[s.step - 1]),
    tech = useJourney((s) => s.tech);
  const geo = useMemo(() => {
    const xyz: number[] = [],
      colors: number[] = [];
    edges.forEach((e) => {
      const lit =
        e.layer === 2 &&
        ((selection?.layer === 3 && selection.index === e.to) ||
          (selection?.layer === 2 &&
            selection.index === e.from &&
            !!tech &&
            projects[e.to].stack.includes(tech)));
      [positions[e.layer][e.from], positions[e.layer + 1][e.to]].forEach(
        (p) => {
          xyz.push(...p);
          const touches =
            selection &&
            ((e.layer === selection.layer && e.from === selection.index) ||
              (e.layer + 1 === selection.layer && e.to === selection.index));
          const c = new T.Color(
            lit || touches ? "#4b8277" : selection ? "#c9d3d1" : "#aabdb8",
          );
          colors.push(c.r, c.g, c.b);
        },
      );
    });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    return g;
  }, [selection, tech]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial
        vertexColors
        transparent
        opacity={0.84}
        toneMapped={false}
      />
    </lineSegments>
  );
}
function Orbits({
  layer,
  index,
  point,
}: {
  layer: number;
  index: number;
  point: Point;
}) {
  const node = layers[layer].nodes[index],
    selected = useJourney((s) => route[s.step - 1]),
    tech = useJourney((s) => s.tech);
  const setTech = useJourney((s) => s.setTech);
  const focus = useJourney((s) => s.focus),
    active = useJourney((s) => s.stage);
  const open = selected
    ? selected.layer === layer && selected.index === index
    : active === layer && focus === index;
  const linked =
    (selected?.layer === 3 &&
      layer === 2 &&
      node.links.includes(layers[3].nodes[selected.index].name)) ||
    (layer === 3 && !!tech && projects[index].stack.includes(tech));
  const scale = useRef<T.Group>(null);
  const orbit = useRef<T.Group>(null);
  const color = open
    ? "#126552"
    : linked
      ? "#569786"
      : selected
        ? "#9aafab"
        : ["#729991", "#63877e", "#4b756c", "#63877e", "#729991"][layer];
  const stage = useJourney((s) => s.stage),
    tmp = useMemo(() => new T.Vector3(), []);
  const skills = useMemo(
    () =>
      node.items.map((_, i): Point => {
        const a = (i * 2 * Math.PI) / node.items.length;
        return [0.63 * Math.cos(a), 0.63 * Math.sin(a), 0.1 * Math.cos(a * 2)];
      }),
    [node],
  );
  useFrame((_, dt) => {
    if (scale.current) {
      const size = open
        ? 1.46
        : linked
          ? 1.3
          : selected?.layer === layer
            ? 0.76
            : stage === layer || stage === 5
              ? 1.2
              : 1;
      scale.current.scale.lerp(tmp.setScalar(size), Math.min(dt * 8, 1));
    }
    if (orbit.current) {
      const v = open ? 1 : 0;
      orbit.current.scale.lerp(tmp.setScalar(v), Math.min(dt * 9, 1));
    }
  });
  return (
    <group position={point}>
      <group
        ref={scale}
        onClick={(e) => {
          e.stopPropagation();
          goToNeuron(layer, index);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <mesh>
          <sphereGeometry args={[0.15, 32, 20]} />
          <meshStandardMaterial
            color={color}
            roughness={0.67}
            metalness={0.04}
          />
        </mesh>
        {open && (
          <mesh rotation={[0.3, -0.24, 0]}>
            <torusGeometry args={[0.235, 0.009, 8, 64]} />
            <meshBasicMaterial color="#398272" />
          </mesh>
        )}
      </group>
      {layer === 2 && open && (
        <group ref={orbit} scale={0}>
          {skills.map((p, i) => (
            <group key={i}>
              <lineSegments>
                <bufferGeometry>
                  <bufferAttribute
                    attach="attributes-position"
                    args={[new Float32Array([0, 0, 0, ...p]), 3]}
                  />
                </bufferGeometry>
                <lineBasicMaterial color={color} />
              </lineSegments>
              <mesh
                position={p}
                onClick={(e) => {
                  e.stopPropagation();
                  useJourney.getState().select({ layer, index });
                  setTech(node.items[i]);
                }}
              >
                <sphereGeometry
                  args={[tech === node.items[i] ? 0.09 : 0.061, 10, 8]}
                />
                <meshBasicMaterial
                  color={tech === node.items[i] ? "white" : color}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
export default function Scene({
  ready,
  fail,
  compact,
}: {
  ready: () => void;
  fail: () => void;
  compact: boolean;
}) {
  return (
    <SceneBoundary fail={fail}>
      <Canvas
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        camera={{ fov: 39, position: [-2.3, 1.4, 9] }}
        dpr={[1, compact ? 1.25 : 1.6]}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", fail, {
            once: true,
          });
          ready();
        }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[-3, 5, 6]} intensity={3} />
        <Camera />
        <Wires />
        {positions.map((group, l) =>
          group.map((p, i) => (
            <Orbits key={l + "-" + i} layer={l} index={i} point={p} />
          )),
        )}
        <AdaptiveDpr />
      </Canvas>
    </SceneBoundary>
  );
}
