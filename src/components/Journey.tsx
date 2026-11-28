"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Activity,
  Box,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  Focus,
  Github,
  Layers3,
  Menu,
  Mouse,
  Network,
  Orbit,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { layers, stageAt } from "../data/network";
import Diagram from "./Diagram";
import { jump, motion, useJourney } from "./store";
import Details from "./Details";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
const nav = [
  ["Home", -1],
  ["About", 0],
  ["Skills", 2],
  ["Projects", 3],
  ["Contact", 4],
] as const;
const names = ["Input", "Foundations", "Capabilities", "Projects", "Output"];
export default function Journey() {
  const stage = useJourney((s) => s.stage),
    focus = useJourney((s) => s.focus),
    selected = useJourney((s) => s.selection),
    select = useJourney((s) => s.select);
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [compact, setCompact] = useState(false),
    [reduced, setReduced] = useState(false),
    [menu, setMenu] = useState(false);
  const percent = useRef<HTMLSpanElement>(null),
    rail = useRef<HTMLDivElement>(null);
  const success = useCallback(() => setReady(true), []),
    failure = useCallback(() => setFailed(true), []);
  const move = (l: number) => {
    select(null);
    jump(l);
    setMenu(false);
  };
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mq = matchMedia("(prefers-reduced-motion: reduce)"),
      small = matchMedia("(max-width: 760px)");
    const update = () => {
      motion.reduced = mq.matches;
      setReduced(mq.matches);
      setCompact(small.matches);
    };
    update();
    mq.addEventListener("change", update);
    small.addEventListener("change", update);
    const sync = (p: number) => {
      motion.progress = p;
      const stage = stageAt(p);
      const bounds = [0.05, 0.2, 0.4, 0.6, 0.85, 0.966];
      const count = layers[stage]?.nodes.length || 0;
      const focus = count
        ? Math.min(
            count - 1,
            Math.floor(
              ((p - bounds[stage]) / (bounds[stage + 1] - bounds[stage])) *
                count,
            ),
          )
        : -1;
      useJourney.getState().setStage(stage, focus);
      if (rail.current) rail.current.style.transform = "scaleX(" + p + ")";
      if (percent.current)
        percent.current.textContent =
          Math.round(p * 100)
            .toString()
            .padStart(2, "0") + "%";
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (s) => sync(s.progress),
      onRefresh: (s) => sync(s.progress),
    });
    sync(st.progress);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        select(null);
        setMenu(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      st.kill();
      mq.removeEventListener("change", update);
      small.removeEventListener("change", update);
      window.removeEventListener("keydown", key);
    };
  }, [select]);
  const layer = layers[stage],
    accent = layer?.color || "#b9a4ff";
  return (
    <main className="scroll-track">
      <div
        className="experience"
        style={{ "--accent": accent } as React.CSSProperties}
      >
        <header>
          <button className="brand" onClick={() => move(-1)}>
            <span className="brand-icon">
              <Orbit size={27} />
            </span>
            The Forward Pass<span className="brand-dot">.</span>
          </button>
          <nav className={menu ? "open" : ""} aria-label="Main navigation">
            {nav.map(([t, l]) => (
              <button
                key={t}
                className={
                  stage === l ||
                  (l === 0 && stage === 1) ||
                  (l === 4 && stage === 5)
                    ? "current"
                    : ""
                }
                onClick={() => move(l)}
              >
                {t}
              </button>
            ))}
            <a href="/resume/">Resume</a>
          </nav>
          <a className="recruit" href="/recruiter/">
            <BriefcaseBusiness size={15} /> <span>Recruiter Mode</span>
          </a>
          <button
            className="mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </header>
        <div className="surface">
          <section className="workspace">
            <div className="copy" key={stage}>
              <div className="eyebrow">
                <i />{" "}
                {stage < 0
                  ? "MODEL INITIALIZATION"
                  : stage === 5
                    ? "PROPAGATION COMPLETE"
                    : "LAYER 0" +
                      (stage + 1) +
                      " / " +
                      layer.label.toUpperCase()}
              </div>
              {stage < 0 ? (
                <>
                  <h1>
                    Anish
                    <br />
                    <em>Gupta</em>
                    <span>.</span>
                  </h1>
                  <h2>AI/ML &amp; Backend Developer</h2>
                  <p className="intro">
                    From curiosity to intelligent systems.
                  </p>
                  <button className="primary" onClick={() => move(0)}>
                    <Play size={16} fill="currentColor" />
                    Begin Forward Propagation
                  </button>
                  <div className="secondary">
                    <a href="/resume/">
                      <FileText />
                      View Resume
                    </a>
                    <button onClick={() => move(3)}>
                      <Layers3 />
                      Explore Projects
                    </button>
                    <a href="https://github.com/anishgupta07">
                      <Github />
                      GitHub
                    </a>
                  </div>
                </>
              ) : stage === 5 ? (
                <>
                  <h1 className="story-title">
                    Forward Pass <em>Complete.</em>
                  </h1>
                  <p className="intro">
                    Not a finished model. A continuously learning one.
                  </p>
                  <button className="primary" onClick={() => move(-1)}>
                    <RotateCcw size={16} />
                    Replay Journey
                  </button>
                </>
              ) : (
                <>
                  <h1 className="story-title">
                    {layer.title}
                    <span>.</span>
                  </h1>
                  <p className="intro">{layer.story}</p>
                  <div className="node-list">
                    {layer.nodes.map((n, i) => (
                      <button
                        key={n.name}
                        className={i === focus ? "focused" : undefined}
                        onClick={() => select({ layer: stage, index: i })}
                      >
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        {n.name}
                      </button>
                    ))}
                  </div>
                  {stage === 3 && (
                    <a href="/recruiter/#projects" className="text-link">
                      Explore All Projects
                    </a>
                  )}
                  {stage === 4 && (
                    <button className="text-link" onClick={() => move(5)}>
                      Complete Forward Pass
                    </button>
                  )}
                </>
              )}
            </div>
            <div className="visual">
              <div className="scope-label">
                <span className="signal" />
                {stage === -1 || stage === 5
                  ? "NETWORK OVERVIEW"
                  : layer.title.toUpperCase() + " LAYER"}
              </div>
              <div className="scope-id">
                <Focus size={14} /> 3D VIEW
              </div>
              <div className="viewport">
                <div className="floor" />
                {(!ready || failed) && (
                  <Diagram onPick={(l, i) => select({ layer: l, index: i })} />
                )}
                {!failed && (
                  <Scene
                    ready={success}
                    fail={failure}
                    compact={compact}
                    reduced={reduced}
                  />
                )}
              </div>
              <div className="visual-foot">
                <span>
                  <i /> {selected ? "NEURON SELECTED" : "SELECT A NEURON"}
                </span>
                <span className="axis">
                  <Box size={13} /> XYZ
                </span>
              </div>
            </div>
          </section>
          <section className="map" aria-label="Network minimap">
            <div className="map-head">
              <div>
                <Network size={17} />
                <h2>Network topology</h2>
                <Diagram mini />
              </div>
              <span>
                {String(layers.length).padStart(2, "0")} LAYERS <b>/</b>{" "}
                {layers.reduce((sum, l) => sum + l.nodes.length, 0)} NEURONS
              </span>
            </div>
            <div className="map-row">
              {layers.map((l, i) => (
                <button
                  key={l.title}
                  onClick={() => move(i)}
                  style={{ "--color": l.color } as React.CSSProperties}
                  className={"map-node " + (i === stage ? "active" : "")}
                  aria-current={i === stage ? "step" : undefined}
                >
                  <span className="rail-dot" />
                  <span className="map-text">
                    <small>
                      {l.label.startsWith("Hidden")
                        ? l.label.toUpperCase()
                        : "LAYER 0" + (i + 1)}
                    </small>
                    <strong>{names[i]}</strong>
                  </span>
                </button>
              ))}
            </div>
          </section>
          <footer>
            <span className="operational">
              <i /> SYSTEM ONLINE{" "}
              <span className="tagline">A continuously learning model.</span>
            </span>
            <button onClick={() => move(stage === 5 ? -1 : stage + 1)}>
              <Mouse size={14} />
              {stage === 5 ? "Replay journey" : "Scroll to propagate"}
              <ChevronDown size={12} />
            </button>
            <span className="progress">
              <Activity size={14} />
              <span ref={percent}>00%</span>
              <span className="meter">
                <i ref={rail} />
              </span>
            </span>
          </footer>
        </div>
        {selected && <Details />}
      </div>
    </main>
  );
}
