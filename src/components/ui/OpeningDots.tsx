import { useEffect, useRef } from "react";
import "./opening-dots.css";

const palette = ["130, 218, 253", "133, 167, 249", "178, 156, 245"];
const fraction = (value: number) => value - Math.floor(value);

export default function OpeningDots() {
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = field.current;
    if (!layer) return;
    const mouse = matchMedia("(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))");
    let stop: (() => void) | undefined;

    function start(container: HTMLDivElement) {
      let pointerX = Infinity, pointerY = Infinity;
      let frame = 0, last = 0;
      let dots: { el: HTMLSpanElement; x: number; y: number; dx: number; dy: number }[] = [];
      function layout() {
        const w = container.clientWidth, h = container.clientHeight;
        const count = Math.min(96, Math.ceil(w * h / 14500));
        const fragment = document.createDocumentFragment();
        dots = Array.from({ length: count }, (_, i) => {
          // A low-discrepancy sequence distributes a sparse field without clusters.
          const u = fraction(0.5 + (i + 1) * 0.754877666);
          const v = fraction(0.5 + (i + 1) * 0.569840291);
          const x = u * w, y = v * h;
          const el = document.createElement("span");
          el.style.left = x + "px";
          el.style.top = y + "px";
          el.style.setProperty("--dot-color", palette[i % palette.length]);
          const center = Math.hypot((u - 0.5) / 0.4, (v - 0.49) / 0.48);
          el.style.opacity = String((center < 1 ? 0.24 : 0.52) * (0.75 + 0.25 * u));
          fragment.append(el);
          return { el, x, y, dx: 0, dy: 0 };
        });
        container.replaceChildren(fragment);
        schedule();
      }
      function draw(time: number) {
        frame = 0;
        if (document.hidden) return;
        const blend = 1 - Math.exp(-12 * Math.min((time - last) / 1000, 0.05));
        last = time;
        let moving = false;
        for (const dot of dots) {
          const x = dot.x - pointerX, y = dot.y - pointerY;
          const d = Math.hypot(x, y);
          let tx = 0, ty = 0;
          if (d < 145) {
            const push = 26 * (1 - d / 145) ** 2;
            tx = d ? x / d * push : push;
            ty = d ? y / d * push : 0;
          }
          if (dot.dx === tx && dot.dy === ty) continue;
          if (Math.abs(tx - dot.dx) + Math.abs(ty - dot.dy) < 0.08) {
            dot.dx = tx;
            dot.dy = ty;
          } else {
            dot.dx += (tx - dot.dx) * blend;
            dot.dy += (ty - dot.dy) * blend;
            moving = true;
          }
          dot.el.style.transform = dot.dx || dot.dy ? `translate(${dot.dx}px, ${dot.dy}px)` : "";
        }
        if (moving) frame = requestAnimationFrame(draw);
      }
      function schedule() {
        if (!frame) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      }
      function move(e: PointerEvent) {
        if (e.pointerType !== "mouse") return;
        pointerX = e.clientX;
        pointerY = e.clientY;
        schedule();
      }
      function reset() {
        pointerX = pointerY = Infinity;
        schedule();
      }
      function leave(e: PointerEvent) { if (!e.relatedTarget) reset(); }
      layout();
      window.addEventListener("resize", layout);
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerout", leave);
      window.addEventListener("blur", reset);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", layout);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerout", leave);
        window.removeEventListener("blur", reset);
        container.replaceChildren();
      };
    }
    const sync = () => {
      stop?.();
      stop = mouse.matches ? start(layer) : undefined;
    };
    sync();
    mouse.addEventListener("change", sync);
    return () => { mouse.removeEventListener("change", sync); stop?.(); };
  }, []);
  return <div ref={field} className="opening-dots" aria-hidden="true" />;
}
