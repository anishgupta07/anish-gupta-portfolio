import Link from "next/link";
import { Orbit, FileText } from "lucide-react";
import { layers } from "../../data/network";
import { projects, otherProjects, contactLinks } from "../../data/catalog";
import Study from "../../components/Study";
export const metadata = { title: "Recruiter Mode | Anish Gupta" };
export default function Recruiter() {
  return (
    <main className="reader">
      <nav className="reader-nav">
        <Link href="/">
          <Orbit size={22} />
          The Forward Pass
        </Link>
        <a href="/resume/">
          <FileText size={16} />
          View Resume
        </a>
      </nav>
      <span className="reader-kicker">RECRUITER MODE</span>
      <h1>Anish Gupta.</h1>
      <p>AI/ML &amp; Backend Developer</p>
      <section>
        <h2>About</h2>
        <p>
          I study Electronics and Computer Science at Ramdeobaba University. My
          interests span intelligent systems, reliable backend services and
          algorithms. I have solved 500+ data structures and algorithms
          problems.
        </p>
      </section>
      <section>
        <h2>Engineering capabilities</h2>
        {layers[2].nodes.map((n) => (
          <details key={n.name}>
            <summary>{n.name}</summary>
            <p>{n.items.join(" · ")}</p>
          </details>
        ))}
      </section>
      <section id="projects">
        <h2>Selected projects</h2>
        {projects.map((p) => (
          <details key={p.name}>
            <summary>{p.name}</summary>
            <Study name={p.name} />
          </details>
        ))}
        <h2>Explore all projects</h2>
        <div className="reader-links">
          {otherProjects.map((p) => (
            <a href={p.url} key={p.name}>
              {p.name}
            </a>
          ))}
          <a href="https://github.com/anishgupta07?tab=repositories">
            All GitHub repositories
          </a>
        </div>
      </section>
      <section>
        <h2>Connect</h2>
        <div className="reader-links">
          {contactLinks.map((c) => (
            <a key={c.label} href={c.url}>
              {c.label}
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
