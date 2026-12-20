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
  const { camera, size, invalidate } = useThree();
  const path = useRef<{
    p: T.CubicBezierCurve3;
    a: T.Vector3;
    b: T.Vector3;
    time: number;
    duration: number;
  } | null>(null);
  const look = useRef(new T.Vector3(0, -0.18, 0));
  const lastStop = useRef<number | null>(null);
  const v = useRef(new T.Vector3());
  useLayoutEffect(() => {
    const n = neurons[stop - 1],
      target = n ? new T.Vector3(...n.position) : new T.Vector3(0, -0.2, 0);
    const aspect = size.width / size.height;
    const stacked = aspect < 1.1;
    const wide = stacked ? Math.max(11.8, 8.4 / aspect) : Math.max(7.55, 13.6 / aspect);
    // Frame the overview beside the introduction, keeping chapter targets centered.
    if (!n) {
      const offset = stacked ? new T.Vector3(0, 1, 0) : new T.Vector3(-1, 0, -0.24);
      target.addScaledVector(offset.normalize(), wide * 0.768 * (stacked ? 0.109 : 0.19 * aspect));
    }
    const end = n
      ? target.clone().addScaledVector(viewDirection, insideDistance)
      : target
          .clone()
          .add(new T.Vector3(-0.24, 0.18, 1).normalize().multiplyScalar(wide));
    const resizeOrMount = lastStop.current === null || lastStop.current === stop;
    lastStop.current = stop;
    if (resizeOrMount || reduced) {
      camera.position.copy(end);
      look.current.copy(target);
      camera.lookAt(target);
      path.current = null;
      invalidate();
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
      duration: Math.min(1.3, 0.65 + span * 0.12),
    };
  }, [stop, reduced, camera, size.width, size.height, invalidate]);
  useFrame((_, dt) => {
    const f = path.current;
    if (!f) return;
    f.time = Math.min(f.duration, f.time + dt);
    const t = f.time / f.duration,
      e = t * t * (3 - 2 * t);
    f.p.getPoint(e, v.current);
    camera.position.copy(v.current);
    look.current.lerpVectors(f.a, f.b, e);
    camera.lookAt(look.current);
    if (t === 1) path.current = null;
    else invalidate();
  }, -1);
  return null;
}
