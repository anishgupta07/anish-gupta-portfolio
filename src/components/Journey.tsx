"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight, Menu, RotateCcw, X } from "lucide-react";
import { layers, narratives, route, stepFor } from "../data/network";
import { contactLinks, projects } from "../data/catalog";
import { goToNeuron, goToStep, motion, useJourney } from "./store";
import Diagram from "./Diagram";
import Details from "./Details";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
const skillDescriptions = [
  "I work with Java, Python, Kotlin, C and TypeScript, using object-oriented design to organize programs.",
  "Solving more than 500 data structure and algorithm problems has shaped how I break down unfamiliar problems.",
  "Operating systems, networks and databases form the foundation of my backend work.",
  "Linear algebra, probability, statistics and optimization underpin my work in machine learning.",
];
const skillEvidence = [
  ["CareerAI", "Its Android screens use Kotlin and its services use Java."],
  ["Waymark", "Keyword and semantic results are merged into a single ranking."],
  ["CineBook", "A database transaction protects a seat during booking."],
  [
    "GenomeDL",
    "Calibration checks how closely prediction confidence matches observed results.",
  ],
  [
    "Waymark",
    "The workflow routes a question, retrieves passages and checks the answer.",
  ],
  [
    "GenomeDL",
    "A PyTorch model combines variant annotations with protein representations.",
  ],
  ["CineBook", "Repeated booking requests reuse the recorded result."],
  [
    "CineBook",
    "Database locks coordinate bookings while Redis caches seat availability.",
  ],
  ["CareerAI", "Jetpack Compose screens display personalized career roadmaps."],
  ["CareerAI", "Docker Compose starts the database and backend together."],
];
export default function Journey() {
  const { step, selection, select } = useJourney();
  const stop = route[step - 1],
    layer = stop && layers[stop.layer];
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [compact, setCompact] = useState(false),
    [reduced, setReduced] = useState(false),
    [menu, setMenu] = useState(false);
  const played = useRef(false);
  const success = useCallback(() => setReady(true), []),
    failure = useCallback(() => setFailed(true), []);
  const move = (to: number) => {
    played.current = true;
    setMenu(false);
    select(null);
    goToStep(to);
  };
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const small = matchMedia("(max-width:760px)"),
      pref = matchMedia("(prefers-reduced-motion:reduce)");
    const update = () => {
      setCompact(small.matches);
      motion.reduced = pref.matches;
      setReduced(pref.matches);
    };
    update();
    small.addEventListener("change", update);
    pref.addEventListener("change", update);
    const sync = (p: number) => {
      motion.progress = p;
      if (p > 0) played.current = true;
      useJourney.getState().setStep(Math.round(p * route.length));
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
        return;
      }
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement ||
        useJourney.getState().selection
      )
        return;
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        e.preventDefault();
        played.current = true;
        setMenu(false);
        goToStep(
          useJourney.getState().step + (e.key === "ArrowRight" ? 1 : -1),
        );
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      st.kill();
      small.removeEventListener("change", update);
      pref.removeEventListener("change", update);
      window.removeEventListener("keydown", key);
    };
  }, [select]);
  useEffect(() => {
    if ((!ready && !failed) || reduced || played.current) return;
    const timer = window.setTimeout(() => {
      if (!played.current && window.scrollY === 0 && !document.hidden) {
        played.current = true;
        goToStep(1);
      }
    }, 2600);
    return () => clearTimeout(timer);
  }, [ready, failed, reduced]);
  const description = stop
    ? stop.layer === 1
      ? skillDescriptions[stop.index]
      : stop.layer === 2
        ? narratives[stop.index]
        : stop.layer === 3
          ? projects[stop.index].summary
          : stop.node.name === "Connect"
            ? "Find me on GitHub and LinkedIn, or get in touch by email."
            : stop.node.items[0]
    : "";
  const evidence =
    stop && (stop.layer === 1 || stop.layer === 2)
      ? skillEvidence[
          (stop.layer === 2 ? layers[1].nodes.length : 0) + stop.index
        ]
      : null;
  return (
    <main
      className="neuron-track"
      style={{ height: (1 + 0.85 * route.length) * 100 + "svh" }}
    >
      <div className="neuron-screen">
        <div className="neuron-space">
          {(!ready || failed) && <Diagram active={stop} onPick={goToNeuron} />}
          {!failed && (
            <Scene ready={success} fail={failure} compact={compact} />
          )}
        </div>
        {!stop && (
          <button className="entry-focus" onClick={() => move(1)}>
            Explore the first neuron
          </button>
        )}
        {stop && layer && (
          <>
            <button
              className="journey-menu"
              aria-label="Journey navigation"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
            {menu && (
              <nav className="journey-links" aria-label="Jump to layer">
                <button onClick={() => move(0)}>Network overview</button>
                {layers.map((l, i) => (
                  <button key={l.title} onClick={() => move(stepFor(i, 0))}>
                    {l.label} · {l.title}
                  </button>
                ))}
                <a href="/recruiter/">Recruiter mode</a>
                <Link href="/overview/">Skills overview</Link>
              </nav>
            )}
            {!selection && (
              <section className="neuron-story" aria-live="polite">
                <div key={step} className="neuron-caption">
                  <small>
                    {layer.label} layer
                    {stop.layer > 0 && stop.layer < 4
                      ? " / " + layer.title
                      : ""}
                  </small>
                  <h1>{stop.node.name}</h1>
                  <p>{description}</p>
                  {evidence && (
                    <aside className="neuron-example">
                      <button
                        onClick={() =>
                          goToNeuron(
                            3,
                            projects.findIndex((p) => p.name === evidence[0]),
                          )
                        }
                      >
                        Project example · {evidence[0]}
                      </button>
                      <p>{evidence[1]}</p>
                    </aside>
                  )}
                  {(stop.layer === 2 || stop.layer === 3) && (
                    <button className="story-link" onClick={() => select(stop)}>
                      {stop.layer === 3
                        ? "Read case study"
                        : "Explore technologies"}
                    </button>
                  )}
                  {stop.node.name === "Connect" && (
                    <div className="reader-links">
                      {contactLinks.map((c) => (
                        <a key={c.label} href={c.url}>
                          {c.label}
                        </a>
                      ))}
                    </div>
                  )}
                  {stop.node.name === "Resume" && (
                    <a className="primary" href="/resume/">
                      View resume
                    </a>
                  )}
                </div>
                <nav className="neuron-controls" aria-label="Neuron navigation">
                  <button
                    onClick={() => move(step - 1)}
                    aria-label="Previous neuron"
                  >
                    <ChevronLeft size={19} />
                  </button>
                  <span>
                    {String(step).padStart(2, "0")} / {route.length}
                  </span>
                  {step < route.length ? (
                    <button
                      onClick={() => move(step + 1)}
                      aria-label="Next neuron"
                    >
                      <ChevronRight size={19} />
                    </button>
                  ) : (
                    <button onClick={() => move(0)} aria-label="Replay journey">
                      <RotateCcw size={16} />
                    </button>
                  )}
                </nav>
              </section>
            )}
          </>
        )}
        {selection && <Details />}
      </div>
    </main>
  );
}
