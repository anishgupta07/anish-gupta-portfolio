import { useLayoutEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { neurons } from "../../data/portfolioData";
export const viewDirection = new T.Vector3(0.12, 0.07, 1).normalize();
export const insideDistance = 0.215;
export default function CameraRig({
  stop,
  reduced,
}: {
  stop: number;
  reduced: boolean;
}) {
  const { camera, size } = useThree();
  const path = useRef<{
    p: T.CubicBezierCurve3;
    a: T.Vector3;
    b: T.Vector3;
    time: number;
    duration: number;
  } | null>(null);
  const look = useRef(new T.Vector3(0, -0.18, 0));
  const start = useRef(true);
  const v = useRef(new T.Vector3());
  useLayoutEffect(() => {
    const n = neurons[stop - 1],
      target = n ? new T.Vector3(...n.position) : new T.Vector3(0, -0.2, 0);
    const wide = Math.max(5.65, 8.3 / (size.width / size.height));
    const end = n
      ? target.clone().addScaledVector(viewDirection, insideDistance)
      : target
          .clone()
          .add(new T.Vector3(-0.24, 0.18, 1).normalize().multiplyScalar(wide));
    if (start.current || reduced) {
      camera.position.copy(end);
      look.current.copy(target);
      camera.lookAt(target);
      path.current = null;
      start.current = false;
      return;
    }
    const origin = camera.position.clone(),
      span = origin.distanceTo(end);
    const lift = Math.min(1.6, 0.42 + span * 0.32);
    const a = origin.clone().addScaledVector(viewDirection, lift);
    a.y += lift * 0.2;
    const b = end.clone().addScaledVector(viewDirection, lift);
    b.x += lift * 0.2;
    path.current = {
      p: new T.CubicBezierCurve3(origin, a, b, end),
      a: look.current.clone(),
      b: target,
      time: 0,
      duration: Math.min(2.2, 1.05 + span * 0.18),
    };
  }, [stop, reduced, camera, size.width, size.height]);
  useFrame((_, dt) => {
    const f = path.current;
    if (!f) return;
    f.time = Math.min(f.duration, f.time + Math.min(dt, 0.085));
    const t = f.time / f.duration,
      e = t * t * (3 - 2 * t);
    f.p.getPoint(e, v.current);
    camera.position.copy(v.current);
    look.current.lerpVectors(f.a, f.b, e);
    camera.lookAt(look.current);
    if (t === 1) path.current = null;
  }, -1);
  return null;
}
