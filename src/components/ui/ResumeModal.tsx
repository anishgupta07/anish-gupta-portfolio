import { useEffect, useRef } from "react";
import { resume } from "../../data/portfolioData";
export async function downloadResume() {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
  let y = 22;
  function line(text: string, size = 10, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(text, 168) as string[];
    for (const l of lines) {
      if (y > 275) {
        pdf.addPage();
        y = 22;
      }
      pdf.text(l, 21, y);
      y += size * 0.48;
    }
    y += 2;
  }
  line(resume.name, 24, true);
  line(resume.role, 13);
  line(resume.education);
  resume.contact.forEach((c) =>
    line(c.label + " - " + c.url.replace("mailto:", "")),
  );
  y += 3;
  line("Engineering skills", 15, true);
  resume.skills.forEach((s) => line(s.title + " - " + s.tools.join(", ")));
  y += 3;
  line("Selected projects", 15, true);
  resume.projects.forEach((p) => {
    line(p.name, 12, true);
    line(p.summary.replace(/[’]/g, "'"));
    line(p.url, 9);
  });
  pdf.save("Anish-Gupta-Resume.pdf");
}
export function ResumeDocument() {
  return (
    <article className="resume-document">
      <h1>{resume.name}</h1>
      <p>{resume.role}</p>
      <div>
        {resume.contact.map((c) => (
          <a key={c.label} href={c.url}>
            {c.label}
          </a>
        ))}
      </div>
      <h2>Education</h2>
      <p>{resume.education}</p>
      <h2>Engineering skills</h2>
      {resume.skills.map((s) => (
        <p key={s.title}>
          <strong>{s.title}</strong> · {s.tools.join(", ")}
        </p>
      ))}
      <h2>Selected projects</h2>
      {resume.projects.map((p) => (
        <section key={p.name}>
          <h3>
            <a href={p.url}>{p.name}</a>
          </h3>
          <p>{p.summary}</p>
        </section>
      ))}
    </article>
  );
}
export default function ResumeModal({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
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
      aria-label="Anish Gupta resume"
      onCancel={onClose}
    >
      <div className="resume-tools">
        <button onClick={() => window.print()}>Print</button>
        <button onClick={downloadResume}>Download PDF</button>
        <button onClick={onClose}>Close</button>
      </div>
      <ResumeDocument />
    </dialog>
  );
}
