import Link from "next/link";
import { Orbit } from "lucide-react";
import { projects, contactLinks } from "../../data/catalog";
import PrintButton from "../../components/PrintButton";
export const metadata = { title: "Resume | Anish Gupta" };
export default function Resume() {
  return (
    <main className="reader">
      <nav className="reader-nav">
        <Link href="/">
          <Orbit size={22} />
          The Forward Pass
        </Link>
        <PrintButton />
      </nav>
      <span className="reader-kicker">RESUME</span>
      <h1>Anish Gupta</h1>
      <p>AI/ML &amp; Backend Developer</p>
      <div className="reader-links">
        {contactLinks.map((c) => (
          <a key={c.label} href={c.url}>
            {c.label}
          </a>
        ))}
      </div>
      <section>
        <h2>Education</h2>
        <p>
          B.Tech in Electronics and Computer Science · Ramdeobaba University
        </p>
      </section>
      <section>
        <h2>Foundations</h2>
        <p>
          Java, Python, Kotlin, C and TypeScript. Algorithms, data structures,
          operating systems, computer networks and database management. 500+ DSA
          problems solved.
        </p>
      </section>
      <section>
        <h2>Selected engineering projects</h2>
        {projects.map((p) => (
          <article key={p.name}>
            <h3>
              <a className="inline" href={p.url}>
                {p.name}
              </a>
            </h3>
            <p>
              {p.summary} {p.stack.slice(0, 5).join(" · ")}.
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
