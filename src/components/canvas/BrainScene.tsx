import { Component, useMemo, useEffect, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as T from "three";
import HolographicBrain from "./HolographicBrain";
import CameraRig from "./CameraRig";
import OverviewTilt, { type OverviewExit } from "./OverviewTilt";
import NeuralNetwork from "./NeuralNetwork";
import NeuronInterior from "./NeuronInterior";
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
  onPick,
  onResume,
  overviewExit,
  fail,
}: {
  stop: number;
  visited: Set<number>;
  reduced: boolean;
  compact: boolean;
  onPick: (s: number) => void;
  onResume: () => void;
  overviewExit: OverviewExit;
  fail: () => void;
}) {
  const [interior, setInterior] = useState(stop);
  useEffect(() => {
    if (!stop || !interior || reduced) {
      setInterior(stop);
      return;
    }
    const timer = window.setTimeout(() => setInterior(stop), 220);
    return () => window.clearTimeout(timer);
  }, [stop, interior, reduced]);
  return (
    <Boundary fail={fail}>
      <Canvas
        camera={{ position: [-1.4, 0.85, 5.8], near: 0.008, far: 80, fov: 42 }}
        dpr={[1, compact ? 1 : 1.25]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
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
        <OverviewTilt active={stop === 0 && !reduced} exit={overviewExit}>
          <HolographicBrain stop={stop} reduced={reduced} />
          <NeuralNetwork
            stop={stop}
            visited={visited}
            reduced={reduced}
            onPick={onPick}
          />
        </OverviewTilt>
        <CameraRig stop={stop} reduced={reduced} />
        {stop > 0 && interior > 0 && (
          <NeuronInterior
            key={interior}
            node={neurons[interior - 1]}
            leaving={interior !== stop}
            reduced={reduced}
            onResume={onResume}
          />
        )}
        {stop > 0 && !compact && !reduced && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={0.55} intensity={0.39} />
          </EffectComposer>
        )}
      </Canvas>
    </Boundary>
  );
}
