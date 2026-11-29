import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, MathUtils, Vector2, Vector3 } from "three";

export type OverviewExit = RefObject<((depart: (() => void) | null) => boolean) | null>;
const limit = MathUtils.degToRad(10);
const pointerQuery = "(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))";

export default function OverviewTilt({ active, exit, children }: {
  active: boolean;
  exit: OverviewExit;
  children: ReactNode;
}) {
  const group = useRef<Group>(null);
  const target = useRef(new Vector2());
  const lastCamera = useRef(new Vector3());
  const pending = useRef<(() => void) | null>(null);
  const enabled = useRef(false);

  useLayoutEffect(() => {
    if (!active) return;
    const media = matchMedia(pointerQuery);
    const reset = () => target.current.set(0, 0);
    const sync = () => {
      enabled.current = media.matches;
      if (!media.matches) {
        reset();
        group.current?.rotation.set(0, 0, 0);
      }
    };
    const move = (event: PointerEvent) => {
      if (!enabled.current || pending.current || event.pointerType !== "mouse") return;
      target.current.set(
        MathUtils.clamp(2 * event.clientY / innerHeight - 1, -1, 1) * limit,
        MathUtils.clamp(2 * event.clientX / innerWidth - 1, -1, 1) * limit,
      );
    };
    const leave = (event: PointerEvent) => { if (!event.relatedTarget) reset(); };
    exit.current = (depart) => {
      reset();
      const rotation = group.current?.rotation;
      pending.current = depart && rotation && (rotation.x || rotation.y) ? depart : null;
      return !!pending.current;
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerout", leave);
    window.addEventListener("blur", reset);
    return () => {
      enabled.current = false;
      exit.current = null;
      reset();
      group.current?.rotation.set(0, 0, 0);
      const depart = pending.current;
      pending.current = null;
      depart?.();
      media.removeEventListener("change", sync);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("blur", reset);
    };
  }, [active, exit]);

  useFrame(({ camera }, dt) => {
    const stationary = lastCamera.current.equals(camera.position);
    lastCamera.current.copy(camera.position);
    if (!active || !group.current || (!enabled.current && !pending.current)) return;
    const rotation = group.current.rotation;
    const speed = pending.current ? 30 : 8;
    const blend = 1 - Math.exp(-speed * Math.min(dt, 0.05));
    rotation.x = MathUtils.lerp(rotation.x, stationary ? target.current.x : 0, blend);
    rotation.y = MathUtils.lerp(rotation.y, stationary ? target.current.y : 0, blend);
    if (!target.current.lengthSq() && Math.max(Math.abs(rotation.x), Math.abs(rotation.y)) < 0.001) {
      rotation.set(0, 0, 0);
      const depart = pending.current;
      pending.current = null;
      depart?.();
    }
  });
  return <group ref={group} name="Overview brain">{children}</group>;
}
