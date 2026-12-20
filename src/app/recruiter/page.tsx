import { useEffect, useState } from "react";
import DemoLink from "../../components/DemoLink";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Download,
  FileText,
  GraduationCap,
} from "lucide-react";
import {
  contactLinks,
  highlights,
  otherProjects,
  projectSlug,
  orderedProjects as projects,
} from "../../data/catalog";
import { RESUME_TRACKS } from "../../data/resumes";
import { LEETCODE_PROFILE_URL } from "../../lib/leetcodeApi";
import { useLeetCodeData } from "../../lib/useLeetCodeData";
import Study from "../../components/Study";
import "./recruiter.css";

const filters = {
  All: [],
  "AI & ML": ["Waymark", "NotesGen AI", "GenomeDL", "CareerAI", "Voyagent"],
  Backend: ["CineBook", "CareerAI", "NotesGen AI", "Waymark"],
} as const;
type Filter = keyof typeof filters;

const projectTools: Record<string, string> = {
  Waymark: "Python · LangGraph · LangChain",
  CineBook: "Java · Spring Boot · PostgreSQL · Redis",
  "NotesGen AI": "FastAPI · LangChain · SQLite",
  GenomeDL: "PyTorch · Scikit-learn · NumPy",
  CareerAI: "Kotlin · Spring Boot · PostgreSQL",
  Voyagent: "Python · LangChain",
};

const skills = [
  ["Languages", "Python, Java, Kotlin, C, TypeScript"],
  ["AI & Retrieval", "PyTorch, LangGraph, LangChain, FAISS, BM25, TF-IDF, RRF, Guardrails, LangSmith"],
  ["Backend & Data", "Spring Boot, FastAPI, Spring Security, JPA/Hibernate, PostgreSQL, Redis, SQLite"],
  ["Apps & Tooling", "Jetpack Compose, MVVM, Retrofit, React, Pydantic, Docker, Git, Testcontainers"],
];

export default function Recruiter() {
  const { data: leetcode } = useLeetCodeData();
  const { counts, date, rating, source } = leetcode;
  const quickMetrics = [
    { value: "9.22 / 10", label: "CGPA" },
    { value: `${counts.All}`, label: `LeetCode solved` },
    { value: `${rating.toLocaleString("en-US")}`, label: "LeetCode rating" },
    { value: String(projects.length), label: "Projects" },
  ];
  const [filter, setFilter] = useState<Filter>("All");
  const names: readonly string[] = filters[filter];
  const visible = filter === "All" ? projects : projects
    .filter(p => names.includes(p.name))
    .sort((a, b) => names.indexOf(a.name) - names.indexOf(b.name));

  useEffect(() => {
    if (location.hash === "#projects") document.getElementById("projects")?.scrollIntoView();
  }, []);

  return (
    <main className="recruit-profile">
      <nav aria-label="Portfolio navigation">
        <a className="recruit-back" href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to brain</span>
        </a>
        <div className="recruit-nav-right">
          <a href="#projects">Projects ↓</a>
          <a className="recruit-resume-cta" href="/resume/">
            <FileText size={15} aria-hidden="true" />
            <span>Resume</span>
          </a>
        </div>
      </nav>

      <header className="candidate">
        <small>Recruiter mode</small>
        <h1>Anish Gupta</h1>
        <p className="candidate-role">AI &amp; Backend Developer</p>
        <p className="candidate-meta">
          <GraduationCap size={17} aria-hidden="true" />
          <span>B.Tech, Electronics &amp; Computer Science · Ramdeobaba University, Nagpur · 2024–2028</span>
        </p>

        <div className="recruit-resumes" role="group" aria-label="Role-specific resumes">
          {RESUME_TRACKS.map((track) => (
            <div className="resume-pair" key={track.id}>
              <a className="resume-open" aria-label={`View ${track.label} resume`} href={`/resume/?track=${track.id}`}>
                <FileText size={15} aria-hidden="true" />
                <span className="resume-full">{track.label} Resume</span>
                <span className="resume-short">{track.id === "ai" ? "AI" : "Java"} Resume</span>
              </a>
              <a
                className="resume-dl"
                href={track.url}
                download={track.filename}
                aria-label={`Download ${track.label} resume PDF`}
              >
                <Download size={14} aria-hidden="true" />
                <span>PDF</span>
              </a>
            </div>
          ))}
        </div>

        <div className="recruit-links">
          {contactLinks.map((c) => (
            <a
              href={c.url}
              key={c.label}
              target={c.url.startsWith("http") ? "_blank" : undefined}
              rel={c.url.startsWith("http") ? "noreferrer" : undefined}
            >
              <span>{c.label}</span>
              {c.url.startsWith("http") && <ArrowUpRight size={13} aria-hidden="true" />}
            </a>
          ))}
          <a
            href="https://leetcode.com/u/AnishGupta_0708/"
            target="_blank"
            rel="noreferrer"
          >
            <span>LeetCode</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </header>

      <section className="metric-strip" aria-label="Key highlights">
        {quickMetrics.map((m) => (
          <div key={m.label}>
            <strong>{m.value}</strong>
            <span>{m.label}</span>
          </div>
        ))}
      </section>

      <section id="projects">
        <div className="section-head">
          <h2>Projects</h2>
          <div className="project-filters" role="group" aria-label="Filter projects">
            {(Object.keys(filters) as Filter[]).map(option => (
              <button key={option} type="button" aria-pressed={filter === option}
                onClick={() => setFilter(option)}>{option}</button>
            ))}
          </div>
        </div>
        <div className="featured">
          {visible.map((p) => (
            <article key={p.name}>
              <h3>{p.name}</h3>
              <small>{projectTools[p.name] ?? p.stack.slice(0, 3).join(" · ")}</small>
              <p>{p.summary}</p>
              {highlights[p.name] && <p className="evidence">{highlights[p.name]}</p>}
              <div className="recruit-links">
                <DemoLink name={p.name} />
                <a href={p.url} target="_blank" rel="noreferrer">
                  <span>GitHub</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <a href={"/#" + projectSlug(p.name)}>3D walkthrough →</a>
              </div>
              <details>
                <summary>Engineering details</summary>
                <Study name={p.name} />
              </details>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>Technical skills</h2>
        <dl className="skills-table">
          {skills.map(([group, tools]) => (
            <div key={group}>
              <dt>{group}</dt>
              <dd>{tools}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="recruit-split-info">
        <div>
          <h2>Problem solving</h2>
          <p>
            <a href={LEETCODE_PROFILE_URL} target="_blank" rel="noreferrer">
              {counts.All} LeetCode problems solved ↗
            </a>{" "}
            ({counts.Easy} Easy, {counts.Medium} Medium, {counts.Hard} Hard, contest rating {rating.toLocaleString("en-US")}) ·{" "}
            {source === "live" ? `live as of ${date}` : `snapshot ${date}`}.
          </p>
        </div>
        <div>
          <h2>Achievements &amp; recognition</h2>
          <ul className="achievements-list">
            <li>
              <Award size={15} aria-hidden="true" />
              <span>Solved 500+ coding problems and competed in 17 LeetCode and 7 CodeChef contests.</span>
            </li>
            <li>
              <Award size={15} aria-hidden="true" />
              <span>Government of India Design Registration No. 499390-001 (Class 24-01), registered April 24, 2026.</span>
            </li>
          </ul>
        </div>
      </section>

      <details>
        <summary>Other repositories</summary>
        <div className="recruit-links repo-pills">
          {otherProjects.map((p) => (
            <a href={p.url} key={p.name} target="_blank" rel="noreferrer">
              <span>{p.name}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ))}
          <a
            href="https://github.com/anishgupta07?tab=repositories"
            target="_blank"
            rel="noreferrer"
          >
            <span>All GitHub repositories</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </details>
    </main>
  );
}
