import Link from "../../components/ui/TextLink";
import { Orbit, FileText } from "lucide-react";
import { resume } from "../../data/portfolioData";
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
      <p>{resume.role}</p>
      <section>
        <h2>About</h2>
        <p>
          I study Electronics and Computer Science at Ramdeobaba University. My
          interests span intelligent systems, reliable backend services and
          algorithms. I practice problem solving on LeetCode alongside my projects.
        </p>
      </section>
      <section>
        <h2>What I’m learning</h2>
        {resume.skills.map((n) => (
          <details key={n.title}>
            <summary>{n.title}</summary>
            <p>{n.tools.join(" · ")}</p>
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
