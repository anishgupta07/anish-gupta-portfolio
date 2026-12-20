import DemoLink from "../DemoLink";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import type { Neuron, ProjectNeuron } from "../../data/portfolioData";
import { projectOutcomes, projects, contactLinks, learningProjects } from "../../data/catalog";
import {
  aiLearningAreas,
  learningProgression,
  projectDetails,
  skillFlows,
  skillNotes,
} from "../../data/chapterDetails";
import { RESUME_TRACKS, type ResumeTrackId } from "../../data/resumes";
import { PracticeSnapshot } from "./PracticeSnapshot";
import { ResumeDocument, setPreferredResumeTrack } from "./ResumeModal";
import "./neuron-chapters.css";

const PROJECT_SCENARIOS: Record<
  string,
  {
    promptA: string;
    promptB: string;
    resultA: string;
    resultB: string;
    highlightA: string;
    highlightB: string;
  }
> = {
  waymark: {
    promptA: "Document question",
    promptB: "Current event",
    resultA: "Waymark looks for matching words and similar meanings, then checks the answer against the passages it found.",
    resultB: "Waymark searches the web for recent information and checks the answer against those sources.",
    highlightA: "Document Index (FAISS + BM25)",
    highlightB: "Web Search",
  },
  genomedl: {
    promptA: "Combined inputs",
    promptB: "Annotations only",
    resultA: "The model uses both the variant’s recorded features and information from the protein sequence.",
    resultB: "I leave out the protein data to see how much it changes the predictions.",
    highlightA: "Combine the inputs",
    highlightB: "Variant Annotations",
  },
  "notesgen-ai": {
    promptA: "Study notes",
    promptB: "Tutor question",
    resultA: "NotesGen splits the transcript into topics and writes notes for each one.",
    resultB: "The tutor finds the relevant part of the lecture and uses it to answer your question.",
    highlightA: "Create study notes",
    highlightB: "Ask about the lecture",
  },
  cinebook: {
    promptA: "Reserve seat A4",
    promptB: "Retry reservation",
    resultA: "CineBook locks A4 while it saves your booking, then clears the old seat map.",
    resultB: "CineBook recognizes the request ID and returns the booking you already made.",
    highlightA: "Lock the seat in PostgreSQL",
    highlightB: "Check for retries and request limits",
  },
  careerai: {
    promptA: "Resume feedback",
    promptB: "Learning roadmap",
    resultA: "The app sends your profile to the server, which checks Gemini’s feedback before showing it to you.",
    resultB: "CareerAI breaks your goal into milestones and saves the plan so you can revisit it.",
    highlightA: "Google Gemini (Structured Output)",
    highlightB: "PostgreSQL & Mobile View",
  },
  voyagent: {
    promptA: "Plan itinerary",
    promptB: "Approve booking",
    resultA: "The assistant checks sample flight, hotel and weather data to put together a trip.",
    resultB: "The assistant waits for your approval before it simulates a booking. No real reservation is made.",
    highlightA: "Flights Tool",
    highlightB: "Review and approve the trip",
  },
};

export function ProgressionTrail({ currentId }: { currentId: string }) {
  const activeId = ["agents", "backend", "systems", "android"].includes(currentId)
    ? "ai"
    : currentId;

  return (
    <nav className="progression-trail" aria-label="Learning progression">
      {learningProgression.map((step, i) => (
        <span
          key={step.id}
          className={step.id === activeId ? "is-current" : undefined}
        >
          {i > 0 && <em aria-hidden="true">→</em>}
          <span>{step.label}</span>
        </span>
      ))}
    </nav>
  );
}

function Diagram({
  rows,
  caption,
  highlight,
}: {
  rows: string[][];
  caption: string;
  highlight?: string;
}) {
  return (
    <figure className="chapter-diagram">
      <figcaption>{caption}</figcaption>
      <ol>
        {rows.map((row) => (
          <li key={row.join("|")}>
            {row.map((cell) => (
              <span
                key={cell}
                className={highlight === cell ? "is-highlighted" : undefined}
              >
                {cell}
              </span>
            ))}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function CineBookSeatMap({ isRetry }: { isRetry: boolean }) {
  const rowA = [
    { id: "A1", state: "booked" },
    { id: "A2", state: "available" },
    { id: "A3", state: "booked" },
    { id: "A4", state: isRetry ? "committed" : "selected" },
    { id: "A5", state: "available" },
    { id: "A6", state: "available" },
  ];
  const rowB = [
    { id: "B1", state: "available" },
    { id: "B2", state: "booked" },
    { id: "B3", state: "available" },
    { id: "B4", state: "available" },
    { id: "B5", state: "booked" },
    { id: "B6", state: "available" },
  ];

  return (
    <figure className="seat-map" aria-label="Cinema seat reservation layout">
      <figcaption className="seat-map-head">
        <span>Seat map · Screen 1</span>
        <span className="seat-status-pill">
          {isRetry ? "A4 · Idempotent replay" : "A4 · Locked in TX"}
        </span>
      </figcaption>
      <div className="screen-bar" aria-hidden="true">
        SCREEN
      </div>
      <div className="seat-rows">
        {[rowA, rowB].map((row, rIdx) => (
          <div key={rIdx} className="seat-row">
            {row.map((seat) => (
              <span key={seat.id} className={`seat seat-${seat.state}`}>
                {seat.id}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="seat-legend" aria-hidden="true">
        <span><i className="seat-dot available" />Available</span>
        <span><i className="seat-dot selected" />Selected / Lock</span>
        <span><i className="seat-dot booked" />Booked</span>
      </div>
    </figure>
  );
}

function ProductImage({ id }: { id: string }) {
  const [index, setIndex] = useState(0);
  const isPhone = id === "careerai";
  const shots = isPhone
    ? [
        { file: "careerai-resume.webp", label: "Resume Analyzer" },
        { file: "careerai-roadmap.webp", label: "Learning Roadmap" },
      ]
    : [
        { file: "notesgen-workspace.png", label: "Lecture workspace" },
        { file: "notesgen-interface.png", label: "Account sign-in" },
      ];
  const active = shots[index] ?? shots[0];

  return (
    <figure className={isPhone ? "product-image phone-image" : "product-image"}>
      <div className={isPhone ? "phone-frame" : "browser-frame"}>
        <a
          href={"/" + active.file}
          target="_blank"
          rel="noreferrer"
          aria-label={"Open full screenshot: " + active.label}
        >
          <img
            src={"/" + active.file}
            alt={`${active.label} screenshot in ${isPhone ? "CareerAI Android app" : "NotesGen AI"}`}
          />
        </a>
      </div>
      <figcaption>
        <div className="shot-tabs">
          {shots.map((shot, i) => (
            <button
              key={shot.file}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {shot.label}
            </button>
          ))}
        </div>
        <a href={"/" + active.file} target="_blank" rel="noreferrer" className="shot-open">
          Full size <ExternalLink size={12} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}

function ProjectChapter({ node }: { node: ProjectNeuron }) {
  const enlarged = useRef<HTMLDialogElement>(null);
  const [alternate, setAlternate] = useState(false);
  const project = projects.find((p) => p.url === node.url)!;
  const details = projectDetails[node.id];
  const scenario = PROJECT_SCENARIOS[node.id];
  const hasScreens = node.id === "careerai" || node.id === "notesgen-ai";

  return (
    <article className="chapter project-chapter">
      <div className="project-header">
        <div>
          <small>{details.category}</small>
          <h1>{project.name}</h1>
        </div>
        <div className="project-header-actions">
          <DemoLink name={project.name} className="chapter-action" />
          {node.id === "genomedl" && (
            <span className="research-badge">Research experiment · Not clinically validated</span>
          )}
          <a
            className="chapter-action"
            href={node.url}
            target="_blank"
            rel="noreferrer"
          >
            <Github size={17} aria-hidden="true" />
            <span>GitHub</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="chapter-split project-split">
        <div className="project-copy">
          <p className="project-summary">{project.summary}</p>

          {projectOutcomes[project.name] && (
            <dl className="project-outcomes" aria-label="Measured outcomes and scope">
              {projectOutcomes[project.name].map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <p className="project-stack-inline">
            {project.stack.slice(0, 6).join(" · ")}
          </p>

          <details className="project-more">
            <summary>Engineering details</summary>
            <div className="project-block">
              <h3>The problem</h3>
              <p>{project.problem}</p>
            </div>

            <div className="project-block">
              <h3>Key features</h3>
              <ul className="feature-list">
                {project.features.slice(0, 4).map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>

            <div className="project-block">
              <h3>What I learned</h3>
              <p>{details.learned}</p>
            </div>

            <div className="project-block">
              <h3>Technologies</h3>
              <p className="tech-line">{project.stack.join(" · ")}</p>
            </div>
          </details>
        </div>

        <div className="chapter-visual">
          {hasScreens && <ProductImage id={node.id} />}
          {node.id === "cinebook" && <CineBookSeatMap isRetry={alternate} />}

          <Diagram
            rows={details.stages}
            caption={details.caption}
            highlight={alternate ? scenario.highlightB : scenario.highlightA}
          />

          <button type="button" className="expand-diagram" onClick={() => enlarged.current?.showModal()}>
            Enlarge diagram ↗
          </button>
          <dialog
            className="diagram-view"
            ref={enlarged}
            aria-label={project.name + " architecture"}
            onClick={(e) => {
              if (e.target === e.currentTarget) enlarged.current?.close();
            }}
          >
            <div className="diagram-view-head">
              <span>{project.name} · Architecture</span>
              <button type="button" onClick={() => enlarged.current?.close()}>
                Close ×
              </button>
            </div>
            <Diagram
              rows={details.stages}
              caption={details.caption}
              highlight={alternate ? scenario.highlightB : scenario.highlightA}
            />
          </dialog>
          {scenario && (
            <div className="scenario-box">
              <div className="scenario-head">
                <span>Try an example</span>
                <div className="scenario-tabs" role="group" aria-label="Scenario toggle">
                  <button
                    type="button"
                    aria-pressed={!alternate}
                    onClick={() => setAlternate(false)}
                  >
                    {scenario.promptA}
                  </button>
                  <button
                    type="button"
                    aria-pressed={alternate}
                    onClick={() => setAlternate(true)}
                  >
                    {scenario.promptB}
                  </button>
                </div>
              </div>
              <output aria-live="polite">
                {alternate ? scenario.resultB : scenario.resultA}
              </output>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function ResumeChapter({
  onResume,
  description,
}: {
  onResume: () => void;
  description: string;
}) {
  const [track, setTrack] = useState<ResumeTrackId>("ai");
  const active = RESUME_TRACKS.find((t) => t.id === track) ?? RESUME_TRACKS[0];

  const linkIcon = (label: string) => {
    if (label === "GitHub") return <Github size={15} aria-hidden="true" />;
    if (label === "LinkedIn") return <Linkedin size={15} aria-hidden="true" />;
    return <Mail size={15} aria-hidden="true" />;
  };

  return (
    <article className="chapter resume-chapter">
      <small>RESUME &amp; CONTACT</small>
      <div className="chapter-split">
        <div>
          <h1>Let’s talk</h1>
          <h2 className="resume-subtitle">AI engineering or Java backend?</h2>
          <p>{description}</p>

          <div className="resume-tracks" role="group" aria-label="Resume focus">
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
          <p className="resume-role-caption">{active.role}</p>

          <div className="chapter-actions">
            <button
              type="button"
              onClick={() => {
                setPreferredResumeTrack(track);
                onResume();
              }}
            >
              <FileText size={17} aria-hidden="true" />
              <span>View Resume</span>
            </button>
            <a
              className="secondary-action"
              href={active.url}
              download={active.filename}
            >
              <Download size={17} aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>

          <div className="chapter-links icon-links">
            {contactLinks.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target={l.url.startsWith("http") ? "_blank" : undefined}
                rel={l.url.startsWith("http") ? "noreferrer" : undefined}
              >
                {linkIcon(l.label)}
                <span>{l.label}</span>
              </a>
            ))}
          </div>
        </div>

        <figure className="resume-preview">
          <figcaption className="resume-preview-head">
            <span>{active.label} · Resume preview</span>
            <a href={active.url} target="_blank" rel="noreferrer">
              Open full PDF <ExternalLink size={12} aria-hidden="true" />
            </a>
          </figcaption>
          <div className="resume-mini-fallback">
            <ResumeDocument track={track} />
          </div>
        </figure>
      </div>
    </article>
  );
}

export function NeuronChapter({
  node,
  onResume,
}: {
  node: Neuron;
  onResume: () => void;
}) {
  if (node.id === "devops") return <PracticeSnapshot />;
  if (node.layer === "Projects") return <ProjectChapter node={node} />;
  if (node.layer === "Output") {
    return <ResumeChapter description={node.description} onResume={onResume} />;
  }

  if (node.id === "education") {
    return (
      <article className="chapter story">
        <small>EDUCATION · 2024–2028</small>
        <h1>Ramdeobaba University</h1>
        <div className="education-details">
          <div className="education-row">
            <GraduationCap size={19} aria-hidden="true" />
            <div>
              <strong>Bachelor of Technology</strong>
              <span>Electronics and Computer Science</span>
            </div>
          </div>
          <div className="education-location">
            <MapPin size={16} aria-hidden="true" />
            <span>Nagpur, India</span>
          </div>
        </div>
        <p className="story-lead">
          My degree covers both electronics and software. Outside class, I put what I learn to work by building mobile apps, web services and AI tools.
        </p>
      </article>
    );
  }

  if (node.id === "goal") {
    return (
      <article className="chapter story">
        <small>CAREER GOAL</small>
        <h1>Why I want to build AI</h1>
        <p className="story-lead">
          I want to build AI tools people can check for themselves. For a study assistant, that means being able to trace an answer back to the lecture.
        </p>
        <ol className="objectives">
          <li>
            <span>01</span>
            <div>Find the passage that answers the student’s question.</div>
          </li>
          <li>
            <span>02</span>
            <div>Check whether the answer agrees with that passage.</div>
          </li>
          <li>
            <span>03</span>
            <div>Show the student where to look in the lecture.</div>
          </li>
        </ol>
      </article>
    );
  }

  if (!skillNotes[node.id]) {
    return (
      <article className="chapter story">
        <small>{node.title.toUpperCase()}</small>
        <h1>{node.heading}</h1>
        <p className="story-lead">{node.description}</p>
        <ProgressionTrail currentId={node.id} />
      </article>
    );
  }

  const isEngineering = ["ml", "dl"].includes(node.id);
  const flow = skillFlows[node.id];

  return (
    <article className="chapter skill-chapter">
      <small>
        {isEngineering
          ? `${node.id === "ml" ? "MOBILE DEVELOPMENT" : "BACKEND ENGINEERING"}`
          : "HOW I USE AI"}
      </small>
      <h1>{node.title}</h1>

      {!isEngineering && (
        <div className="ai-overlap-strip" aria-label="Overlapping AI learning areas">
          {aiLearningAreas.map((area) => (
            <div
              key={area.id}
              className={area.id === node.id ? "overlap-pill is-active" : "overlap-pill"}
            >
              <Cpu size={13} aria-hidden="true" />
              <span>{area.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="chapter-split">
        <div>
          <p>{node.description}</p>
          <div className="project-block">
            <h3>Where I used this</h3>
            <div className="project-links-list">
              {(learningProjects[node.id] ?? []).map((p) => (
                <a key={p.url} href={p.url} target="_blank" rel="noreferrer">
                  <FolderGit2 size={14} aria-hidden="true" />
                  <span>{p.name}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
          {isEngineering && <ProgressionTrail currentId={node.id} />}
        </div>

        <div className="chapter-visual">
          <dl className="skill-notes">
            {skillNotes[node.id].map((n) => (
              <div key={n.label}>
                <dt>{n.label}</dt>
                <dd>{n.text}</dd>
              </div>
            ))}
          </dl>
          {flow && (
            <figure className="flow-diagram">
              <figcaption>{flow.title}</figcaption>
              <div className="flow-steps">
                {flow.steps.map((step, i) => (
                  <span key={step} className="flow-step-item">
                    {i > 0 && <em aria-hidden="true">→</em>}
                    <b>{step}</b>
                  </span>
                ))}
              </div>
            </figure>
          )}
        </div>
      </div>
    </article>
  );
}
