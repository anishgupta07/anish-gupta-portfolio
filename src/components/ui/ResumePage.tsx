import { useState } from "react";
import { ArrowLeft, Briefcase } from "lucide-react";
import { ResumeDocument } from "./ResumeModal";
import { RESUME_TRACKS, type ResumeTrackId } from "../../data/resumes";
import "../../brain.css";
import TextLink from "./TextLink";

function getInitialTrack(): ResumeTrackId {
  const param = new URLSearchParams(location.search).get("track");
  return param === "backend" ? "backend" : "ai";
}

export default function ResumePage() {
  const [track, setTrack] = useState<ResumeTrackId>(getInitialTrack);
  const [mode, setMode] = useState<"html" | "pdf">("html");
  const active = RESUME_TRACKS.find((t) => t.id === track) ?? RESUME_TRACKS[0];

  const selectTrack = (next: ResumeTrackId) => {
    setTrack(next);
    const url = new URL(location.href);
    url.searchParams.set("track", next);
    history.replaceState(null, "", url.pathname + url.search);
  };

  return (
    <main className="resume-page">
      <nav className="resume-tools" aria-label="Resume navigation">
        <div className="resume-nav-links">
          <TextLink href="/">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to brain</span>
          </TextLink>
          <a href="/recruiter/">
            <Briefcase size={15} aria-hidden="true" />
            <span>Recruiter Mode</span>
          </a>
        </div>
        <div className="resume-track-switch" role="group" aria-label="Select resume">
          {RESUME_TRACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={track === item.id}
              onClick={() => selectTrack(item.id)}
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
          <button type="button" onClick={() => window.print()}>
            Print / Save PDF
          </button>
        </div>
      </nav>
      <div className="resume-page-viewer">
        {mode === "pdf" ? (
          <object
            key={active.id}
            type="application/pdf"
            data={active.url + "#view=FitH"}
            aria-label={`Anish Gupta ${active.label} resume PDF`}
          >
            <ResumeDocument track={track} />
          </object>
        ) : (
          <ResumeDocument track={track} />
        )}
      </div>
    </main>
  );
}
