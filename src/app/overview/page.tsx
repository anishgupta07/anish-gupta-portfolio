import DemoLink from "../../components/DemoLink";
import Link from "../../components/ui/TextLink";
import {
  BookOpen,
  Braces,
  Database,
  FileText,
  GitBranch,
  Mail,
  Smartphone,
} from "lucide-react";
import { orderedProjects as projects, contactLinks } from "../../data/catalog";
import styles from "../portfolio.module.css";

const skills = [
  {
    title: "Retrieval & AI agents",
    icon: GitBranch,
    description:
      "I build systems that find relevant documents, choose tools and check whether an answer is supported.",
    tools: "LangGraph · FAISS · BM25",
    example: "Waymark",
  },
  {
    title: "Backend engineering",
    icon: Database,
    description:
      "I design APIs that keep records consistent when users make simultaneous or repeated requests.",
    tools: "Spring Boot · PostgreSQL · Redis",
    example: "CineBook",
  },
  {
    title: "Machine learning",
    icon: Braces,
    description:
      "I combine different types of data in a model and evaluate how well its predictions hold up on unseen examples.",
    tools: "PyTorch · scikit-learn · NumPy",
    example: "GenomeDL",
  },
  {
    title: "Application development",
    icon: Smartphone,
    description:
      "I built an Android app that shows resume feedback and a step-by-step learning plan.",
    tools: "Kotlin · Jetpack Compose · Retrofit",
    example: "CareerAI",
  },
];
const projectId = (name: string) =>
  "project-" + name.toLowerCase().replaceAll(" ", "-");

export default function Page() {
  return (
    <main className={styles.page} id="top">
      <div className={styles.wrap}>
        <nav className={styles.nav} aria-label="Portfolio navigation">
          <a className={styles.signature} href="#top">
            <b>AG</b>
            <span>Anish Gupta</span>
          </a>
          <div>
            <Link href="/">← Back to brain</Link>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
            <Link className={styles.resume} href="/resume/">
              <FileText size={15} /> Resume
            </Link>
          </div>
        </nav>
        <section className={styles.hero} aria-labelledby="intro-title">
          <div>
            <p className={styles.role}>AI/ML &amp; Backend Developer</p>
            <h1 id="intro-title">
              Anish Gupta<span>.</span>
            </h1>
            <p className={styles.lead}>
              I build systems that find answers in documents, learn from data
              and keep applications reliable when requests arrive together.
            </p>
            <p className={styles.education}>
              <BookOpen size={17} /> Electronics &amp; Computer Science ·
              Ramdeobaba University
            </p>
            <div className={styles.actions}>
              <a className={styles.button} href="#projects">
                Explore my work
              </a>
              <a href={contactLinks[0].url}>GitHub</a>
            </div>
          </div>
          <figure className={styles.figure}>
            <figcaption>Inside Waymark</figcaption>
            <p>How Waymark checks an answer against your documents</p>
            <ol>
              <li>
                <strong>Route the question</strong>
                <span>
                  Choose the document index for a question about uploaded
                  material.
                </span>
              </li>
              <li>
                <strong>Find relevant passages</strong>
                <span>Combine keyword matches with semantic search.</span>
              </li>
              <li>
                <strong>Check the answer</strong>
                <span>Verify the response against the retrieved context.</span>
              </li>
            </ol>
            <a href="#project-waymark">View project</a>
          </figure>
        </section>
        <section id="skills" className={styles.section}>
          <h2>Engineering skills</h2>
          <div className={styles.skills}>
            {skills.map(
              ({ title, icon: Icon, description, tools, example }) => (
                <article key={title}>
                  <Icon aria-hidden="true" size={21} />
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <small>{tools}</small>
                  <a href={"#" + projectId(example)}>In practice · {example}</a>
                </article>
              ),
            )}
          </div>
        </section>
        <section id="projects" className={styles.section}>
          <h2>Selected projects</h2>
          {projects.map((p) => (
            <article
              key={p.name}
              id={projectId(p.name)}
              className={styles.project}
            >
              <div>
                <h3>{p.name}</h3>
                <DemoLink name={p.name} />
                <a href={p.url} aria-label={p.name + " on GitHub"}>
                  Source on GitHub
                </a>
              </div>
              <div>
                <p>{p.summary}</p>
                <details>
                  <summary>Engineering decisions</summary>
                  <p>{p.decisions}</p>
                  <p>{p.architecture}</p>
                </details>
              </div>
            </article>
          ))}
        </section>
        <section id="contact" className={styles.contact}>
          <h2>Get in touch</h2>
          <div>
            {contactLinks.map((c) => (
              <a key={c.label} href={c.url}>
                {c.label === "Email" && <Mail size={16} />} {c.label}
              </a>
            ))}
          </div>
        </section>
        <div className={styles.foot}>
          <span>Anish Gupta</span>
          <Link href="/">Explore the 3D network</Link>
        </div>
      </div>
    </main>
  );
}
