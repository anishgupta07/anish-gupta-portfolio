"use client";
import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Line } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as T from "three";
import { route, edges, layers, positions, type Point } from "../data/network";
import { projects } from "../data/catalog";
import { goToNeuron, motion, useJourney } from "./store";
const haloVertex =
  "varying vec2 vUv; void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}";
const haloFragment =
  "uniform vec3 tint;varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;float a=pow(max(0.,1.-r),3.);gl_FragColor=vec4(tint,a*.68);}";
const colorUniforms = layers.map((layer) => ({
  tint: { value: new T.Color(layer.color) },
}));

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
const flat = positions.flat();
const paths = layers.map((_, i) =>
  Array.from({ length: 81 }, (__, j): Point => {
    const a = (j * Math.PI) / 40,
      r = [1.18, 1.68, 2.13, 1.91, 1.24][i];
    return [
      (i - 2) * 2.18 + 0.54 * Math.sin(a) * r,
      Math.cos(a) * r + (i - 2) * 0.22,
      Math.sin(a) * r,
    ];
  }),
);
function Camera() {
  const { camera, size, pointer } = useThree();
  const aim = useMemo(() => new T.Vector3(), []);
  const eye = useMemo(() => new T.Vector3(), []);
  const previous = useMemo(() => new T.Vector3(), []);
  useFrame(({ clock }) => {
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
    const drift = motion.reduced
      ? 0
      : Math.sin(clock.elapsedTime * 0.14) * 0.1 + pointer.x * 0.12;
    eye.set(
      aim.x - distance * 0.2 + drift,
      aim.y + distance * 0.13,
      aim.z + distance,
    );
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
        (p, i) => {
          xyz.push(...p);
          const c = new T.Color(layers[e.layer + i].color).multiplyScalar(
            lit ? 2.2 : selection?.layer === 3 || tech ? 0.17 : 0.58,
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
        blending={T.AdditiveBlending}
      />
    </lineSegments>
  );
}
function Pulses() {
  const mesh = useRef<T.InstancedMesh>(null);
  const tmp = useMemo(() => new T.Object3D(), []);
  const selected = useJourney((s) => route[s.step - 1]);
  const end = useMemo(() => new T.Vector3(), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    edges.forEach((e, i) => {
      const a = positions[e.layer][e.from],
        b = positions[e.layer + 1][e.to],
        f = (i * 0.617 + (motion.reduced ? 0 : clock.elapsedTime * 0.15)) % 1;
      tmp.position.set(...a).lerp(end.set(...b), f);
      tmp.scale.setScalar(
        selected?.layer === 3 && selected.index === e.to && e.layer === 2
          ? 0.035
          : 0.014,
      );
      tmp.updateMatrix();
      mesh.current!.setMatrixAt(i, tmp.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, edges.length]}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial color="#c1d6ff" toneMapped={false} />
    </instancedMesh>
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
  const color = layers[layer].color;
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
  useFrame(({ clock }, dt) => {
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
      orbit.current.rotation.z = motion.reduced
        ? 0
        : Math.sin(clock.elapsedTime * 0.5) * 0.08;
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
        <mesh raycast={() => {}}>
          <planeGeometry args={[1.12, 1.12]} />
          <shaderMaterial
            vertexShader={haloVertex}
            fragmentShader={haloFragment}
            uniforms={colorUniforms[layer]}
            blending={T.AdditiveBlending}
            transparent
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.116, 20, 16]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.25}
            roughness={0.3}
          />
        </mesh>
        <mesh scale={1.6}>
          <icosahedronGeometry args={[0.124, 1]} />
          <meshBasicMaterial
            wireframe
            color={color}
            transparent
            opacity={0.44}
          />
        </mesh>
        <mesh rotation={[0.65, 0.5, index]}>
          <torusGeometry args={[0.23, 0.006, 5, 40]} />
          <meshBasicMaterial color={color} transparent opacity={0.85} />
        </mesh>
        <mesh position={[-0.029, 0.044, 0.094]}>
          <sphereGeometry args={[0.046, 10, 8]} />
          <meshBasicMaterial color="white" />
        </mesh>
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
function Dust({ compact }: { compact: boolean }) {
  const coords = useMemo(
    () =>
      Float32Array.from({ length: compact ? 210 : 750 }, (_, i) => {
        const n = Math.sin(i * 19.831 + 2) * 43971;
        return (n - Math.floor(n) - 0.5) * [18, 8, 6][i % 3];
      }),
    [compact],
  );
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[coords, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.016} color="#95aed6" transparent opacity={0.55} />
    </points>
  );
}
export default function Scene({
  ready,
  fail,
  reduced,
  compact,
}: {
  ready: () => void;
  fail: () => void;
  reduced: boolean;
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
        <Dust compact={compact} />
        {layers.map((l, i) => (
          <Line
            key={l.title}
            points={paths[i]}
            color={l.color}
            transparent
            opacity={0.19}
            lineWidth={0.65}
          />
        ))}
        <Wires />
        <Pulses />
        {flat.length > 0 &&
          positions.map((group, l) =>
            group.map((p, i) => (
              <Orbits key={l + "-" + i} layer={l} index={i} point={p} />
            )),
          )}
        {!compact && !reduced && (
          <EffectComposer multisampling={0}>
            <Bloom intensity={0.64} luminanceThreshold={0.35} mipmapBlur />
          </EffectComposer>
        )}
        <AdaptiveDpr />
      </Canvas>
    </SceneBoundary>
  );
}
