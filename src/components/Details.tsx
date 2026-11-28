"use client";
import { layers } from "../data/network";
import { projects, otherProjects } from "../data/catalog";
import { goToNeuron, useJourney } from "./store";
export default function Details({
  index,
  active,
}: {
  index: number;
  active: boolean;
}) {
  const { tech, setTech } = useJourney();
  const node = layers[2].nodes[index],
    filter = active ? tech : null;
  const names = filter
    ? [...projects, ...otherProjects]
        .filter((p) =>
          p.stack.some((t) => t.toLowerCase() === filter.toLowerCase()),
        )
        .map((p) => p.name)
    : node.links;
  return (
    <>
      <h3>Technologies</h3>
      <div className="technology-list">
        {node.items.map((t) => (
          <button
            key={t}
            aria-pressed={filter === t}
            onClick={() => {
              if (!active) goToNeuron(2, index);
              setTech(filter === t ? null : t);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <h3>{filter ? "Projects using " + filter : "Connected projects"}</h3>
      <div className="technology-list">
        {names.length ? (
          names.map((name) => {
            const i = projects.findIndex((p) => p.name === name);
            const other = otherProjects.find((p) => p.name === name);
            return i >= 0 ? (
              <button key={name} onClick={() => goToNeuron(3, i)}>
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
          <span>No verified project example for this technology yet.</span>
        )}
      </div>
    </>
  );
}
