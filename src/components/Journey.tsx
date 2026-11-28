"use client";
import dynamic from "next/dynamic";
import Study from "./Study";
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
  const step = useJourney((s) => s.step),
    stop = route[step - 1];
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [compact, setCompact] = useState(false),
    [menu, setMenu] = useState(false);
  const played = useRef(false),
    track = useRef<HTMLElement>(null),
    visual = useRef<HTMLDivElement>(null);
  const success = useCallback(() => setReady(true), []),
    failure = useCallback(() => setFailed(true), []);
  const move = (to: number) => {
    played.current = true;
    setMenu(false);
    goToStep(to);
  };
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mobile = matchMedia("(max-width:760px)"),
      pref = matchMedia("(prefers-reduced-motion:reduce)");
    const preferences = () => {
      motion.reduced = pref.matches;
      setCompact(mobile.matches);
    };
    preferences();
    mobile.addEventListener("change", preferences);
    pref.addEventListener("change", preferences);
    const measure = () => {
      const root = track.current;
      if (!root) return;
      const opening = root.querySelector<HTMLElement>(".network-opening")!;
      const focusHeight = root.querySelector<HTMLElement>(
        ".network-focus-height",
      )!.offsetHeight;
      motion.stops = [
        0,
        ...Array.from(
          root.querySelectorAll<HTMLElement>(".network-chapter"),
          (el) => el.offsetTop - focusHeight,
        ),
      ];
      return { full: opening.offsetHeight - focusHeight, focus: focusHeight };
    };
    let sizes = measure();
    const sync = () => {
      if (!sizes) return;
      const y = window.scrollY,
        stops = motion.stops;
      let i = 0;
      while (i + 1 < stops.length && y >= stops[i + 1]) i++;
      let t = 0;
      if (i + 1 < stops.length) {
        const travel =
          i === 0
            ? stops[1]
            : Math.min(sizes.full * 0.55, stops[i + 1] - stops[i]);
        t = Math.min(1, Math.max(0, 1 - (stops[i + 1] - y) / travel));
      }
      const cursor = i + t;
      motion.progress = cursor / route.length;
      if (visual.current)
        visual.current.style.height =
          sizes.full +
          (sizes.focus - sizes.full) *
            Math.min(1, motion.reduced ? Math.round(cursor) : cursor) +
          "px";
      if (y > 0) played.current = true;
      useJourney.getState().setStep(Math.round(cursor));
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: sync,
      onRefresh: () => {
        sizes = measure();
        sync();
      },
    });
    sync();
    const observer = new ResizeObserver(() => {
      sizes = measure();
      sync();
    });
    if (track.current) observer.observe(track.current);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(false);
        return;
      }
      if (
        !e.altKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        ["ArrowRight", "ArrowLeft"].includes(e.key)
      ) {
        e.preventDefault();
        played.current = true;
        // Read the current scroll position before handling successive key presses.
        sync();
        goToStep(
          useJourney.getState().step + (e.key === "ArrowRight" ? 1 : -1),
        );
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      observer.disconnect();
      st.kill();
      mobile.removeEventListener("change", preferences);
      pref.removeEventListener("change", preferences);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if ((!ready && !failed) || played.current || motion.reduced) return;
    const timer = window.setTimeout(() => {
      if (
        !played.current &&
        !motion.reduced &&
        !document.hidden &&
        window.scrollY === 0
      ) {
        played.current = true;
        goToStep(1);
      }
    }, 2600);
    return () => clearTimeout(timer);
  }, [ready, failed]);
  return (
    <main ref={track} className="network-reader">
      <div className="network-focus-height" aria-hidden="true" />
      <div ref={visual} className="network-visual">
        {(!ready || failed) && <Diagram active={stop} onPick={goToNeuron} />}
        {!failed && <Scene ready={success} fail={failure} compact={compact} />}
      </div>
      <div className="network-opening">
        <button className="entry-focus" onClick={() => move(1)}>
          Explore the first neuron
        </button>
      </div>
      {step > 0 && (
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
              <Link href="/overview/">Skills overview</Link>
              <Link href="/recruiter/">Recruiter mode</Link>
            </nav>
          )}
        </>
      )}
      {route.map(({ layer, index, node }, i) => {
        const number = i + 1,
          group = layers[layer];
        const evidence =
          layer === 1 || layer === 2
            ? skillEvidence[(layer === 2 ? layers[1].nodes.length : 0) + index]
            : null;
        const description =
          layer === 1
            ? skillDescriptions[index]
            : layer === 2
              ? narratives[index]
              : node.name === "Connect"
                ? "Find me on GitHub and LinkedIn, or get in touch by email."
                : node.items[0];
        return (
          <section
            className="network-chapter"
            key={node.name}
            id={"neuron-" + number}
            style={{ "--accent": group.color } as React.CSSProperties}
            aria-labelledby={"name-" + number}
          >
            <div className="chapter-copy">
              <small>
                {group.label} layer · {String(number).padStart(2, "0")} /{" "}
                {route.length}
              </small>
              <h1 id={"name-" + number}>{node.name}</h1>
              {layer === 3 ? <Study name={node.name} /> : <p>{description}</p>}
              {layer === 1 && (
                <p className="foundation-tools">{node.items.join(" · ")}</p>
              )}
              {evidence && (
                <div className="project-example">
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
                </div>
              )}
              {layer === 2 && (
                <Details index={index} active={step === number} />
              )}
              {node.name === "Connect" && (
                <div className="technology-list">
                  {contactLinks.map((c) => (
                    <a key={c.label} href={c.url}>
                      {c.label}
                    </a>
                  ))}
                </div>
              )}
              {node.name === "Resume" && (
                <a className="resume-action" href="/resume/">
                  View resume
                </a>
              )}
              <nav
                className="neuron-controls"
                aria-label={node.name + " navigation"}
              >
                <button
                  onClick={() => move(number - 1)}
                  aria-label="Previous neuron"
                >
                  <ChevronLeft size={18} />
                </button>
                {number < route.length ? (
                  <button
                    onClick={() => move(number + 1)}
                    aria-label="Next neuron"
                  >
                    {route[i + 1].node.name}
                    <ChevronRight size={17} />
                  </button>
                ) : (
                  <button onClick={() => move(0)} aria-label="Replay journey">
                    <RotateCcw size={16} />
                    Replay journey
                  </button>
                )}
              </nav>
            </div>
          </section>
        );
      })}
    </main>
  );
}
