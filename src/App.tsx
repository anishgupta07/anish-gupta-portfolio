import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { neurons } from "./data/portfolioData";
import ResumeModal from "./components/ui/ResumeModal";
import OpeningDots from "./components/ui/OpeningDots";
import type { OverviewExit } from "./components/canvas/OverviewTilt";
import "./brain.css";
const BrainScene = lazy(() => import("./components/canvas/BrainScene"));
const FallbackText = lazy(() =>
  import("./components/canvas/NeuronInterior").then((m) => ({
    default: m.ChapterText,
  })),
);
function Outline() {
  return (
    <svg
      className="brain-outline"
      viewBox="-3 -2 6 4.4"
      aria-label="Neural network inside the brain"
    >
      <path
        d="M-2.64 .2C-2.95-.98-1.67-1.78-.35-1.64S2.54-1.74 2.69-.22Q2.82 .69 2.07 .95Q1.97 1.67 1.14 1.49L.98 2.17 .62 2.11 .39 1.1Q-.64 1.65-1.04 .87Q-2.38 1.12-2.64 .2Z"
        fill="#10132b"
        stroke="#657bd1"
        strokeWidth=".025"
      />
      {neurons.map((n) => (
        <circle
          key={n.id}
          cx={n.position[0]}
          cy={-n.position[1]}
          r=".07"
          fill={n.color}
        />
      ))}
    </svg>
  );
}
export default function App() {
  const [stop, setStop] = useState(0),
    [visited, setVisited] = useState(() => new Set<number>()),
    [resume, setResume] = useState(false),
    [failed, setFailed] = useState(false);
  const [reduced, setReduced] = useState(
      () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    ),
    [compact, setCompact] = useState(() => innerWidth < 760);
  const current = useRef(0),
    modal = useRef(false);
  const overviewExit: OverviewExit = useRef(null);
  const go = useCallback((s: number) => {
    const n = Math.max(0, Math.min(neurons.length, s));
    if (n === current.current || modal.current) return;
    current.current = n;
    const enter = () => {
      setStop(n);
      if (n) setVisited((v) => new Set(v).add(n));
    };
    if (overviewExit.current?.(n ? enter : null)) return;
    enter();
  }, []);
  const openResume = useCallback(() => {
    modal.current = true;
    setResume(true);
  }, []);
  const close = () => {
    modal.current = false;
    setResume(false);
  };
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion:reduce)"),
      small = matchMedia("(max-width:759px)");
    const prefs = () => {
      setReduced(mq.matches);
      setCompact(small.matches);
    };
    mq.addEventListener("change", prefs);
    small.addEventListener("change", prefs);
    let sum = 0,
      locked = false,
      last = 0,
      lastStep = -1000,
      startY = 0;
    const wheel = (e: WheelEvent) => {
      if (modal.current || e.ctrlKey) return;
      const copy =
        e.target instanceof Element
          ? e.target.closest<HTMLElement>(".sphere-copy")
          : null;
      if (
        copy &&
        ((e.deltaY > 0 &&
          copy.scrollTop + copy.clientHeight < copy.scrollHeight - 1) ||
          (e.deltaY < 0 && copy.scrollTop > 1))
      )
        return;
      e.preventDefault();
      const now = performance.now();
      if (now - last > 160) {
        sum = 0;
        locked = false;
      }
      last = now;
      if (locked) return;
      const d =
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.sign(sum) !== Math.sign(d)) sum = 0;
      sum += d;
      if (Math.abs(sum) >= 38 && now - lastStep > 420) {
        locked = true;
        lastStep = now;
        go(current.current + Math.sign(sum));
        sum = 0;
      }
    };
    const begin = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      if (modal.current) return;
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 45) go(current.current + Math.sign(dy));
    };
    const key = (e: KeyboardEvent) => {
      if (modal.current || e.repeat || e.altKey || e.ctrlKey || e.metaKey)
        return;
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "ArrowLeft",
          "ArrowRight",
          "PageDown",
          "PageUp",
          "Home",
          "End",
        ].includes(e.key)
      ) {
        e.preventDefault();
        go(
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? 19
              : current.current +
                (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)
                  ? 1
                  : -1),
        );
      }
    };
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchend", end);
      window.removeEventListener("keydown", key);
      mq.removeEventListener("change", prefs);
      small.removeEventListener("change", prefs);
    };
  }, [go]);
  return (
    <main className="brain-world" data-stop={stop}>
      <Suspense fallback={<Outline />}>
        {failed ? (
          <>
            {stop === 0 ? (
              <Outline />
            ) : (
              <div className="accessible-neuron sphere-copy">
                <FallbackText
                  key={stop}
                  node={neurons[stop - 1]}
                  onResume={openResume}
                />
              </div>
            )}
          </>
        ) : (
          <BrainScene
            stop={stop}
            visited={visited}
            compact={compact}
            reduced={reduced}
            onPick={go}
            onResume={openResume}
            overviewExit={overviewExit}
            fail={() => setFailed(true)}
          />
        )}
      </Suspense>
      {stop === 0 ? (
        <>
          {!reduced && <OpeningDots />}
          <div className="opening-copy">
            <small>WELCOME TO MY PORTFOLIO</small>
            <h1>Anish Gupta.</h1>
            <h2>What's Inside My Brain?</h2>
            <p>A journey from my first line of code to artificial intelligence.</p>
            {!failed && !reduced && <span className="cursor-instruction">Move your cursor to interact.</span>}
          </div>
          <button className="scroll-hint" onClick={() => go(1)}>
            Scroll to explore my journey <span aria-hidden="true">↓</span>
          </button>
        </>
      ) : (
        <nav className="neuron-thread" aria-label="Neuron progress">
          {neurons.map((n, i) => (
            <button
              key={n.id}
              title={n.title}
              aria-label={n.title}
              aria-current={i + 1 === stop ? "step" : undefined}
              onClick={() => go(i + 1)}
              style={{ "--thread-color": n.color } as React.CSSProperties}
            />
          ))}
        </nav>
      )}
      {resume && <ResumeModal onClose={close} />}
    </main>
  );
}
