// Public LeetCode GraphQL snapshot for AnishGupta_0708, retrieved 2026-11-29.
// Consecutive UTC days from November 1 through November 28.
const submissions = [2, 0, 3, 1, 1, 2, 0, 1, 1, 0, 1, 1, 1, 1, 4, 2, 0, 1, 1, 1, 1, 1, 0, 1, 1, 7, 1, 1];

export function PracticeSnapshot() {
  return (
    <section className="practice-snapshot" aria-label="LeetCode activity snapshot">
      <strong>458 solved</strong> · 232 easy · 207 medium · 19 hard
      <div>Contest rating 1,375 · 302 active days in the past year</div>
      <figure>
        <svg viewBox="0 0 140 40" role="img" aria-label="Daily submissions, November 1 through 28, in four weekly rows. Brighter squares mean more submissions.">
          {submissions.map((count, i) => (
            <rect key={i} x={(i % 7) * 20} y={Math.floor(i / 7) * 10} width="18" height="8" rx="2" fill="currentColor" opacity={count ? Math.min(1, 0.36 + count * 0.1) : 0.13}>
              <title>November {i + 1} · {count} submissions</title>
            </rect>
          ))}
        </svg>
        <figcaption>Daily submissions · Nov 1–28<br />Snapshot · Nov 29, 2026</figcaption>
      </figure>
      <div>AnishGupta_0708 · <a href="https://leetcode.com/u/AnishGupta_0708/" target="_blank" rel="noreferrer">View LeetCode Profile</a></div>
    </section>
  );
}
