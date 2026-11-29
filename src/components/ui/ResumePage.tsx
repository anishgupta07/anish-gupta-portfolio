import { useState } from "react";
import { ResumeDocument } from "./ResumeModal";
import { RESUME_TRACKS, type ResumeTrackId } from "../../data/resumes";
import "../../brain.css";
import TextLink from "./TextLink";

export default function ResumePage() {
  const [track, setTrack] = useState<ResumeTrackId>("ai");
  const active = RESUME_TRACKS.find((t) => t.id === track) ?? RESUME_TRACKS[0];

  return (
    <main className="resume-page">
      <nav className="resume-tools">
        <TextLink href="/">The Forward Pass</TextLink>
        <div className="resume-track-switch" role="group" aria-label="Select resume">
          {RESUME_TRACKS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={track === item.id}
              onClick={() => setTrack(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="resume-tool-actions">
          <a href={active.url} target="_blank" rel="noreferrer">
            Open PDF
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
        <object
          key={active.id}
          type="application/pdf"
          data={active.url + "#view=FitH"}
          aria-label={`Anish Gupta ${active.label} resume PDF`}
        >
          <ResumeDocument track={track} />
        </object>
      </div>
    </main>
  );
}
