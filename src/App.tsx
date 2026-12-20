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
import type { NeuronHoverInfo } from "./components/canvas/NeuralNetwork";
import { contactLinks } from "./data/catalog";
import {
  Orbit,
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Briefcase,
} from "lucide-react";
import "./brain.css";
import "./journey.css";

const sections = ["About", "Education", "Skills", "Projects", "Resume & contact"];
const chapters = neurons.map((node, index) => ({
  ...node,
  step: index + 1,
  section:
    node.id === "education"
      ? sections[1]
      : node.layer === "Input"
        ? sections[0]
        : node.layer === "Output"
          ? sections[4]
          : node.layer,
}));
const projectChapters = chapters.filter((c) => c.layer === "Projects");
const projectsStart = projectChapters[0].step;

function resolveHashStep(hash: string): number {
  const clean = hash.replace(/^#/, "").trim().toLowerCase();
  if (!clean) return 0;
  if (clean === "projects") return projectsStart;
  return chapters.find((c) => c.id === clean)?.step ?? 0;
}

const initialStep = resolveHashStep(location.hash);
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
  const [stop, setStop] = useState(initialStep),
    [visited, setVisited] = useState(
      () => new Set<number>(initialStep ? [initialStep] : []),
    ),
    [resume, setResume] = useState(false),
    [failed, setFailed] = useState(false),
    [menuOpen, setMenuOpen] = useState(false),
    [hoverInfo, setHoverInfo] = useState<NeuronHoverInfo | null>(null);
  const [reduced, setReduced] = useState(
      () => matchMedia("(prefers-reduced-motion:reduce)").matches,
    ),
    [compact, setCompact] = useState(() => innerWidth < 760);
  const current = useRef(initialStep),
    modal = useRef(false),
    menuRef = useRef<HTMLDivElement>(null);
  const overviewExit: OverviewExit = useRef(null);

  const go = useCallback((s: number) => {
    const n = Math.max(0, Math.min(neurons.length, s));
    setMenuOpen(false);
    setHoverInfo(null);
    if (n === current.current || modal.current) return;
    current.current = n;
    const enter = () => {
      history.replaceState(
        null,
        "",
        location.pathname + location.search + (n ? "#" + neurons[n - 1].id : ""),
      );
      setStop(n);
      if (n) setVisited((v) => new Set(v).add(n));
    };
    if (overviewExit.current?.(n ? enter : null)) return;
    enter();
  }, []);

  const openResume = useCallback(() => {
    setMenuOpen(false);
    setHoverInfo(null);
    modal.current = true;
    setResume(true);
  }, []);

  const close = () => {
    modal.current = false;
    setResume(false);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !menuRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", esc, true);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", esc, true);
    };
  }, [menuOpen]);

  useEffect(() => {
    const onHash = () => {
      const target = resolveHashStep(location.hash);
      if (target !== current.current && !modal.current) {
        current.current = target;
        setStop(target);
        if (target) setVisited((v) => new Set(v).add(target));
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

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
      startX: number | null = null,
      startY: number | null = null;

    const nestedSelector =
      ".sphere-copy, .resume-mini-fallback, .cal-scroll, .project-menu";

    const wheel = (e: WheelEvent) => {
      if (modal.current || e.ctrlKey || document.querySelector("dialog[open]"))
        return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("select, .project-menu")) return;
      const scrollable = target?.closest<HTMLElement>(nestedSelector);
      if (
        scrollable &&
        (scrollable.scrollHeight > scrollable.clientHeight + 1 ||
          scrollable.scrollWidth > scrollable.clientWidth + 1)
      ) {
        return;
      }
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
      const target = e.target instanceof Element ? e.target : null;
      if (
        e.touches.length !== 1 ||
        modal.current ||
        document.querySelector("dialog[open]") ||
        target?.closest(
          "nav,dialog,button,a,summary,select,input,.cal-scroll,.resume-mini-fallback,.project-menu",
        )
      ) {
        startX = startY = null;
        return;
      }
      const panel = target?.closest<HTMLElement>(".sphere-copy");
      if (panel && panel.scrollHeight > panel.clientHeight + 1) {
        startX = startY = null;
        return;
      }
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const cancel = () => {
      startX = startY = null;
    };

    const end = (e: TouchEvent) => {
      if (
        modal.current ||
        startY === null ||
        startX === null ||
        e.touches.length
      ) {
        startX = startY = null;
        return;
      }
      const dx = startX - e.changedTouches[0].clientX;
      const dy = startY - e.changedTouches[0].clientY;
      startX = startY = null;
      // Ignore horizontal swipes (e.g., drifting across heatmaps or carousels)
      if (Math.abs(dx) > Math.abs(dy)) return;
      if (Math.abs(dy) > 48) go(current.current + Math.sign(dy));
    };

    const key = (e: KeyboardEvent) => {
      if (
        document.querySelector("dialog[open]") ||
        (e.target instanceof HTMLSelectElement && e.key !== "Escape")
      )
        return;
      if (e.key === "Escape") {
        if (menuOpen) return;
        go(0);
      }
      if (
        e.target instanceof Element &&
        e.target.closest(".sphere-copy, .project-menu") &&
        ["PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].includes(
          e.key,
        )
      )
        return;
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
              ? neurons.length
              : current.current +
                (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)
                  ? 1
                  : -1),
        );
      }
    };

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", begin, { passive: true });
    window.addEventListener("touchcancel", cancel, { passive: true });
    window.addEventListener("touchend", end, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", begin);
      window.removeEventListener("touchcancel", cancel);
      window.removeEventListener("touchend", end);
      window.removeEventListener("keydown", key);
      mq.removeEventListener("change", prefs);
      small.removeEventListener("change", prefs);
    };
  }, [go, menuOpen]);

  const chapter = chapters[stop - 1];
  const inProjects = chapter?.layer === "Projects";

  const tooltipStyle = hoverInfo
    ? {
        left: Math.min(hoverInfo.x + 16, innerWidth - 210),
        top: Math.max(66, Math.min(hoverInfo.y - 18, innerHeight - 76)),
        "--tip-color": hoverInfo.color,
      } as React.CSSProperties
    : undefined;

  return (
    <main className="brain-world" data-stop={stop}>
      <nav className="journey-nav" aria-label="Portfolio">
        <button
          type="button"
          className="journey-brand"
          title={stop ? "Back to brain" : "The Forward Pass"}
          onClick={() => go(0)}
          aria-label={stop ? "Back to brain" : "The Forward Pass"}
        >
          <Orbit size={21} aria-hidden="true" />
          <span className="brand-desktop">
            {stop ? "Back to brain" : "The Forward Pass"}
          </span>
          <span className="brand-mobile">{stop ? "Brain" : "Home"}</span>
        </button>

        <div className="project-menu-wrap" ref={menuRef}>
          <button
            type="button"
            className="nav-action"
            aria-expanded={menuOpen}
            aria-controls="projects-quick-menu"
            aria-current={inProjects ? "true" : undefined}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span>Projects</span>
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          {menuOpen && (
            <div
              id="projects-quick-menu"
              className="project-menu"
              role="menu"
              aria-label="Direct access to projects"
            >
              {projectChapters.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="menuitem"
                  aria-current={stop === p.step ? "page" : undefined}
                  onClick={() => go(p.step)}
                >
                  <span>{p.heading}</span>
                  <small>{p.flow.join(" → ")}</small>
                </button>
              ))}
              <a role="menuitem" href="/recruiter/#projects">
                <span>Compare all in Recruiter Mode</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <button type="button" className="nav-action nav-resume" onClick={openResume}>
          <FileText size={15} aria-hidden="true" />
          <span>Resume</span>
        </button>

        <a className="quick" href="/recruiter/">
          <Briefcase size={15} aria-hidden="true" />
          <span>Recruiter Mode</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </nav>

      <Suspense
        fallback={
          <div className="scene-load" role="status">
            <span className="app-loader">
              <span className="app-loader-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>Loading interactive brain…</span>
            </span>
          </div>
        }
      >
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
            paused={resume}
            onPick={go}
            onHover={setHoverInfo}
            onResume={openResume}
            overviewExit={overviewExit}
            fail={() => setFailed(true)}
          />
        )}
      </Suspense>

      {!stop && hoverInfo && (
        <div
          className="neuron-tooltip"
          role="tooltip"
          style={tooltipStyle}
        >
          <span className="tip-dot" aria-hidden="true" />
          <div>
            <strong>{hoverInfo.title}</strong>
            <small>{hoverInfo.layer} layer · Click to open</small>
          </div>
        </div>
      )}

      {stop === 0 ? (
        <>
          {!reduced && <OpeningDots />}
          <div className="opening-copy">
            <small>RAMDEOBABA UNIVERSITY · CLASS OF 2028</small>
            <h1>Anish Gupta.</h1>
            <h2>AI &amp; Backend Developer</h2>
            <p>
              I build AI tools that help people find answers in documents and lectures. I also build backend services with Java and Spring Boot.
            </p>
            <div className="hero-actions">
              <button type="button" onClick={() => go(projectsStart)}>
                View projects <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(1)}>
                Explore my brain
              </button>
            </div>
          </div>
          <div className="journey-footer">
            <span>
              {failed
                ? "Use Explore my brain to read the chapters"
                : "Hover or select a neuron, or scroll to explore"}
            </span>
            {contactLinks.map((c) => (
              <a
                key={c.label}
                href={c.url}
                target={c.url.startsWith("http") ? "_blank" : undefined}
                rel={c.url.startsWith("http") ? "noreferrer" : undefined}
              >
                {c.label}
                {c.url.startsWith("http") ? " ↗" : ""}
              </a>
            ))}
          </div>
        </>
      ) : (
        <nav className="chapter-bar" aria-label="Journey chapters">
          <button
            type="button"
            onClick={() => go(stop - 1)}
            aria-label={stop === 1 ? "Back to brain" : "Previous chapter"}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span>{stop === 1 ? "Brain" : "Prev"}</span>
          </button>
          <label>
            <span aria-live="polite">
              {chapter.section} · {stop} / {neurons.length}
            </span>
            <select
              aria-label="Jump to chapter"
              value={stop}
              onChange={(e) => go(Number(e.target.value))}
            >
              {sections.map((name) => (
                <optgroup key={name} label={name}>
                  {chapters
                    .filter((c) => c.section === name)
                    .map((c) => (
                      <option key={c.id} value={c.step}>
                        {c.layer === "Projects" ? c.heading : c.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => go(stop === neurons.length ? 0 : stop + 1)}
            aria-label={
              stop === neurons.length ? "Return to brain" : "Next chapter"
            }
          >
            <span>{stop === neurons.length ? "Brain" : "Next"}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </nav>
      )}
      {resume && <ResumeModal onClose={close} />}
    </main>
  );
}
