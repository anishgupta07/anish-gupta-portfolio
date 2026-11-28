import { projects } from "../data/catalog";
export default function Study({ name }: { name: string }) {
  const project = projects.find((p) => p.name === name);
  if (!project) return null;
  return (
    <article className="study">
      <p>{project.summary}</p>
      {[
        ["Problem", project.problem],
        ["Solution", project.solution],
        ["System architecture", project.architecture],
        ["Technical challenges", project.challenges],
        ["Engineering decisions", project.decisions],
      ].map(([heading, body]) => (
        <section key={heading}>
          <h3>{heading}</h3>
          <p>{body}</p>
        </section>
      ))}
      <h3>Key features</h3>
      <ul>
        {project.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <div className="chips">
        {project.stack.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <a href={project.url}>View GitHub repository</a>
    </article>
  );
}
