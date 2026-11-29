import { downloadResume, ResumeDocument } from "./ResumeModal";
import "../../brain.css";
import TextLink from "./TextLink";
export default function ResumePage() {
  return (
    <main className="resume-page">
      <nav className="resume-tools">
        <TextLink href="/">The Forward Pass</TextLink>
        <button onClick={downloadResume}>Download PDF</button>
        <button onClick={() => window.print()}>Print / Save PDF</button>
      </nav>
      <ResumeDocument />
    </main>
  );
}
