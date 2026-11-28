"use client";
import { useEffect, useRef } from "react";
import { X, Mouse } from "lucide-react";
import { layers, narratives } from "../data/network";
import { projects, otherProjects, contactLinks } from "../data/catalog";
import { useJourney } from "./store";
import Study from "./Study";
export default function Details() {
  const selection = useJourney((s) => s.selection),
    select = useJourney((s) => s.select),
    tech = useJourney((s) => s.tech),
    setTech = useJourney((s) => s.setTech);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const prev = document.activeElement;
    const d = dialog.current;
    d?.show();
    d?.querySelector("button")?.focus({ preventScroll: true });
    return () => {
      d?.close();
      if (prev instanceof HTMLElement) prev.focus({ preventScroll: true });
    };
  }, []);
  if (!selection) return null;
  const { layer, index } = selection,
    n = layers[layer].nodes[index];
  const connected = tech
    ? [...projects, ...otherProjects]
        .filter((p) =>
          p.stack.some((s) => s.toLowerCase() === tech.toLowerCase()),
        )
        .map((p) => p.name)
    : n.links;
  return (
    <dialog
      ref={dialog}
      aria-labelledby="detail-title"
      className="drawer"
      onCancel={() => select(null)}
    >
      <div className="panel" key={n.name}>
        <div className="panel-head">
          <small>
            {layers[layer].label.toUpperCase()} / NEURON{" "}
            {String(index + 1).padStart(2, "0")}
          </small>
          <button aria-label="Close neuron" onClick={() => select(null)}>
            <X size={20} />
          </button>
        </div>
        <h2 id="detail-title">{n.name}</h2>
        {layer === 3 ? (
          <Study name={n.name} />
        ) : layer === 2 ? (
          <>
            <p>{narratives[index]}</p>
            <div className="chips">
              {n.items.map((t) => (
                <button
                  key={t}
                  aria-pressed={tech === t}
                  onClick={() => setTech(tech === t ? null : t)}
                >
                  {t}
                </button>
              ))}
            </div>
            <h3>{tech ? "Projects using " + tech : "Connected projects"}</h3>
            <div className="chips">
              {connected.length ? (
                connected.map((name) => {
                  const i = layers[3].nodes.findIndex((v) => v.name === name);
                  const other = otherProjects.find((p) => p.name === name);
                  return i >= 0 ? (
                    <button
                      key={name}
                      onClick={() => select({ layer: 3, index: i })}
                    >
                      {name}
                    </button>
                  ) : other ? (
                    <a key={name} href={other.url}>
                      {name}
                    </a>
                  ) : (
                    <span key={name}>{name}</span>
                  );
                })
              ) : (
                <p>Project-level evidence is pending for this technology.</p>
              )}
            </div>
          </>
        ) : layer === 4 && index === 1 ? (
          <div className="reader-links">
            {contactLinks.map((c) => (
              <a key={c.label} href={c.url}>
                {c.label}
              </a>
            ))}
          </div>
        ) : (
          <>
            <ul>
              {n.items
                .filter((t) => !["Resume", "Verified achievements"].includes(t))
                .map((t) => (
                  <li key={t}>{t}</li>
                ))}
            </ul>
            {layer === 4 && <a href="/resume/">View Resume</a>}
          </>
        )}
        <button className="resume-journey" onClick={() => select(null)}>
          <Mouse size={14} />
          Resume journey
        </button>
      </div>
    </dialog>
  );
}
