import { useEffect, useRef, useState } from "react";
import { contactLinks } from "../../data/catalog";
import { RESUME_TRACKS, type ResumeTrackId } from "../../data/resumes";

let preferredTrack: ResumeTrackId = "ai";

export function setPreferredResumeTrack(track: ResumeTrackId) {
  preferredTrack = track;
}

export function getPreferredResumeTrack(): ResumeTrackId {
  return preferredTrack;
}

export function ResumeDocument({ track = "ai" }: { track?: ResumeTrackId }) {
  const active = RESUME_TRACKS.find((t) => t.id === track) ?? RESUME_TRACKS[0];

  return (
    <article className="resume-document">
      <div className="resume-doc-header">
        <h1>Anish Gupta</h1>
        <p className="resume-doc-role">{active.role}</p>
        <div className="resume-doc-links">
          <span>Nagpur, India</span>
          <a href={`tel:${active.phone.replace(/\s+/g, "")}`}>{active.phone}</a>
          {contactLinks.map((c) => (
            <a
              key={c.label}
              href={c.url}
              target={c.url.startsWith("http") ? "_blank" : undefined}
              rel={c.url.startsWith("http") ? "noreferrer" : undefined}
            >
              {c.label}
            </a>
          ))}
          <a
            href="https://leetcode.com/u/AnishGupta_0708/"
            target="_blank"
            rel="noreferrer"
          >
            LeetCode
          </a>
        </div>
      </div>

      <section className="resume-doc-section">
        <h2>Professional Summary</h2>
        <p>{active.summary}</p>
      </section>

      <section className="resume-doc-section">
        <h2>Education</h2>
        <div className="resume-doc-edu">
          <strong>Ramdeobaba University, Nagpur</strong>
          <span>July 2024 – July 2028 · CGPA: 9.22/10</span>
        </div>
        <p>Bachelor of Technology – Electronics and Computer Science</p>
      </section>

      <section className="resume-doc-section">
        <h2>Technical Projects</h2>
        {active.projects.map((p) => (
          <div className="resume-doc-project" key={p.name}>
            <div className="resume-doc-project-head">
              <h3>
                <a href={p.url} target="_blank" rel="noreferrer">
                  {p.name}
                </a>
              </h3>
              {p.liveUrl && (
                <a
                  className="resume-doc-live"
                  href={p.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {p.liveLabel ?? "Live"} ↗
                </a>
              )}
            </div>
            <p className="resume-doc-stack">{p.stack}</p>
            <ul>
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="resume-doc-section">
        <h2>Technical Skills</h2>
        <dl className="resume-doc-skills">
          {active.skills.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="resume-doc-section">
        <h2>Achievements &amp; Recognition</h2>
        <ul className="resume-doc-achievements">
          {active.achievements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

export default function ResumeModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [track, setTrack] = useState<ResumeTrackId>(() => getPreferredResumeTrack());
  const [mode, setMode] = useState<"html" | "pdf">("html");
  const active = RESUME_TRACKS.find((t) => t.id === track) ?? RESUME_TRACKS[0];

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => {
      d?.close();
    };
  }, []);

  return (
    <dialog
      className="brain-resume"
      ref={ref}
      aria-label="Anish Gupta resumes"
      onCancel={onClose}
    >
      <div className="resume-tools">
        <div className="resume-track-switch" role="group" aria-label="Select resume">
          {RESUME_TRACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={track === item.id}
              onClick={() => {
                setTrack(item.id);
                setPreferredResumeTrack(item.id);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="resume-tool-actions">
          <button
            type="button"
            className="resume-mode-toggle"
            aria-pressed={mode === "pdf"}
            onClick={() => setMode((m) => (m === "html" ? "pdf" : "html"))}
          >
            {mode === "pdf" ? "Readable view" : "PDF preview"}
          </button>
          <a href={active.url} target="_blank" rel="noreferrer">
            Open PDF ↗
          </a>
          <a href={active.url} download={active.filename}>
            Download PDF
          </a>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className="resume-modal-viewer">
        {mode === "pdf" ? (
          <object
            key={active.id}
            type="application/pdf"
            data={active.url + "#toolbar=1&navpanes=0&view=FitH"}
            aria-label={`Anish Gupta ${active.label} resume PDF`}
          >
            <ResumeDocument track={track} />
          </object>
        ) : (
          <ResumeDocument track={track} />
        )}
      </div>
    </dialog>
  );
}
