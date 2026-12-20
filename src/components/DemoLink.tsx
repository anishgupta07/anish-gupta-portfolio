import { ArrowUpRight } from "lucide-react";
import { notesGenDemo } from "../data/demos";

export default function DemoLink({ name, className = "" }: { name: string; className?: string }) {
  if (name !== "NotesGen AI") return null;
  return (
    <a className={`demo-link ${className}`} href={notesGenDemo.liveUrl}
      target="_blank" rel="noreferrer" aria-label={`${name} ${notesGenDemo.liveLabel} — may take a minute to start`}
      title="Hosted on Render. The first visit may take a minute.">
      {notesGenDemo.liveLabel} <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}
