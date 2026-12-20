import { lazy, Suspense, Component, useMemo, useEffect, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import * as T from "three";
import HolographicBrain from "./HolographicBrain";
import CameraRig from "./CameraRig";
import OverviewTilt, { type OverviewExit } from "./OverviewTilt";
import NeuralNetwork, { type NeuronHoverInfo } from "./NeuralNetwork";
const NeuronInterior = lazy(() => import("./NeuronInterior"));
import { neurons } from "../../data/portfolioData";
class Boundary extends Component<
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
function Dust() {
  const geometry = useMemo(() => {
    const g = new T.BufferGeometry();
    const a = Float32Array.from({ length: 780 }, (_, i) => {
      const n = Math.sin(i * 17.3 + 0.34) * 43275;
      return (n - Math.floor(n) - 0.5) * 16;
    });
    g.setAttribute("position", new T.Float32BufferAttribute(a, 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#658cb0"
        size={0.012}
        transparent
        opacity={0.38}
        depthWrite={false}
      />
    </points>
  );
}
export default function BrainScene({
  stop,
  visited,
  reduced,
  compact,
  paused = false,
  onPick,
  onHover,
  onResume,
  overviewExit,
  fail,
}: {
  stop: number;
  visited: Set<number>;
  reduced: boolean;
  compact: boolean;
  paused?: boolean;
  onPick: (s: number) => void;
  onHover?: (info: NeuronHoverInfo | null) => void;
  onResume: () => void;
  overviewExit: OverviewExit;
  fail: () => void;
}) {
  const light = compact || reduced || navigator.hardwareConcurrency <= 4;
  const [hidden, setHidden] = useState(() => document.hidden);
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  const [moving, setMoving] = useState(true);
  useEffect(() => {
    setMoving(true);
    const timer = window.setTimeout(() => setMoving(false), reduced ? 250 : 1800);
    return () => window.clearTimeout(timer);
  }, [stop, reduced, compact]);
  const [interior, setInterior] = useState(stop);
  useEffect(() => {
    if (!stop || !interior || reduced) {
      setInterior(stop);
      return;
    }
    const timer = window.setTimeout(() => setInterior(stop), 220);
    return () => window.clearTimeout(timer);
  }, [stop, interior, reduced]);
  const animate = !hidden && !paused && !reduced && (moving || (!stop && !light));
  return (
    <Boundary fail={fail}>
      <Canvas
        camera={{ position: [-1.4, 0.85, 5.8], near: 0.008, far: 80, fov: 42 }}
        frameloop={animate ? "always" : "demand"}
        dpr={[1, light ? 1 : 1.25]}
        gl={{ antialias: !light, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) =>
          gl.domElement.addEventListener("webglcontextlost", fail, {
            once: true,
          })
        }
      >
        <color attach="background" args={["#02040a"]} />
        <ambientLight intensity={0.6} />
        <pointLight position={[-3, 3, 3]} color="#38bdf8" intensity={16} />
        <pointLight position={[2, 2, -2]} color="#a855f7" intensity={14} />
        <Dust />
        <OverviewTilt active={stop === 0 && !reduced && !paused} exit={overviewExit}>
          <HolographicBrain light={light} stop={stop} reduced={reduced} />
          <NeuralNetwork
            stop={stop}
            visited={visited}
            reduced={reduced}
            onPick={onPick}
            onHover={onHover}
          />
        </OverviewTilt>
        <CameraRig stop={stop} reduced={reduced} />
        {stop > 0 && interior > 0 && (
          <Suspense fallback={null}>
            <NeuronInterior
              key={interior}
              node={neurons[interior - 1]}
              leaving={interior !== stop}
              reduced={reduced}
              onResume={onResume}
            />
          </Suspense>
        )}
      </Canvas>
    </Boundary>
  );
}
