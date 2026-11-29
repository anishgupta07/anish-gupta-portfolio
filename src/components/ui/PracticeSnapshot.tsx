import { useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Activity, CalendarDays, ExternalLink, Flame, Trophy } from "lucide-react";
import snapshot from "../../data/leetcode.json";

const calendars: Record<string, Record<string, number>> = snapshot.years;
const mergedCalendar: Record<string, number> = {
  ...calendars["2025"],
  ...calendars["2026"],
};
const years = Object.keys(calendars).sort().reverse();
const dayMs = 86400000;
const EARLIEST_RECORDED_2025 = "2025-05-29";
const PROFILE_URL = "https://leetcode.com/u/AnishGupta_0708/";

const palette = [
  "#241d3e", // 0 submissions: dark violet
  "#523f82", // 1 submission
  "#785cb5", // 2-3 submissions
  "#a386e3", // 4-5 submissions
  "#d7c6ff", // 6+ submissions
] as const;

const difficulties = [
  { label: "Easy", count: snapshot.counts.Easy, color: "#2dd4bf" },
  { label: "Medium", count: snapshot.counts.Medium, color: "#fbbf24" },
  { label: "Hard", count: snapshot.counts.Hard, color: "#f87171" },
] as const;

const iso = (time: number) => new Date(time).toISOString().slice(0, 10);

function formatDay(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getLevel(count: number) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

type DayCell = {
  date: string;
  count: number;
  unavailable?: boolean;
  col: number;
  row: number;
};

type MonthMark = {
  label: string;
  col: number;
};

function buildCalendarData(period: string) {
  const snapshotTime = Date.parse(snapshot.date + "T00:00:00Z");
  let startTime: number;
  let endTime: number;

  if (period === "rolling") {
    endTime = snapshotTime;
    startTime = endTime - 364 * dayMs;
  } else {
    const y = Number(period);
    startTime = Date.UTC(y, 0, 1);
    const yearEnd = Date.UTC(y, 11, 31);
    endTime = Math.min(yearEnd, snapshotTime);
  }

  const offset = new Date(startTime).getUTCDay();
  const totalDays = Math.floor((endTime - startTime) / dayMs) + 1;
  const totalWeeks = Math.ceil((offset + totalDays) / 7);

  const cells: DayCell[] = [];
  const months: MonthMark[] = [];
  let lastMonthCol = -3;
  let activeDaysCount = 0;
  let totalSubmissions = 0;

  for (let i = 0; i < totalDays; i++) {
    const t = startTime + i * dayMs;
    const dateStr = iso(t);
    const dt = new Date(t);
    const col = 2 + Math.floor((offset + i) / 7);
    const row = 2 + ((offset + i) % 7);
    const unavailable = period === "2025" && dateStr < EARLIEST_RECORDED_2025;
    const count = unavailable
      ? 0
      : (period === "rolling" ? mergedCalendar[dateStr] : calendars[period]?.[dateStr]) ?? 0;

    if (!unavailable && count > 0) {
      activeDaysCount += 1;
      totalSubmissions += count;
    }

    if (dt.getUTCDate() === 1 || (i === 0 && dt.getUTCDate() <= 15)) {
      if (col - lastMonthCol >= 3 && col <= totalWeeks + 1) {
        months.push({
          label: dt.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
          col,
        });
        lastMonthCol = col;
      }
    }

    cells.push({ date: dateStr, count, unavailable, col, row });
  }

  return { cells, months, totalWeeks, activeDaysCount, totalSubmissions };
}

function SolvedDonut() {
  const total = snapshot.counts.All;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const gap = 4.5;
  const usable = circumference - difficulties.length * gap;

  let offset = 0;
  const arcs = difficulties.map((item) => {
    const length = (item.count / total) * usable;
    const currentOffset = offset;
    offset += length + gap;
    return { ...item, length, offset: currentOffset };
  });

  return (
    <div className="solved-donut-wrap">
      <svg
        className="solved-donut"
        viewBox="0 0 156 156"
        role="img"
        aria-label={`${total} solved problems: ${snapshot.counts.Easy} Easy, ${snapshot.counts.Medium} Medium, ${snapshot.counts.Hard} Hard`}
      >
        <circle
          cx="78"
          cy="78"
          r={radius}
          fill="none"
          stroke="#1d223b"
          strokeWidth="13"
        />
        <g transform="rotate(-90 78 78)">
          {arcs.map((arc) => (
            <circle
              key={arc.label}
              cx="78"
              cy="78"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth="13"
              strokeDasharray={`${arc.length} ${circumference}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="butt"
            />
          ))}
        </g>
      </svg>
      <div className="solved-center">
        <strong>{total}</strong>
        <span>Solved</span>
      </div>
    </div>
  );
}

function Calendar({
  period,
  data,
}: {
  period: string;
  data: ReturnType<typeof buildCalendarData>;
}) {
  const defaultIdx = Math.max(0, data.cells.length - 1);
  const [selected, setSelected] = useState(defaultIdx);
  const activeCell = data.cells[Math.min(selected, data.cells.length - 1)];

  function navigate(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const steps: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
      Home: -data.cells.length,
      End: data.cells.length,
    };
    if (!(e.key in steps)) return;
    e.stopPropagation();
    e.preventDefault();
    const next = Math.max(0, Math.min(data.cells.length - 1, i + steps[e.key]));
    setSelected(next);
    e.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`[data-day="${next}"]`)
      ?.focus();
  }

  return (
    <>
      <div className="cal-scroll">
        <div
          className="cal-grid"
          style={{ "--weeks": data.totalWeeks } as CSSProperties}
        >
          {data.months.map((m) => (
            <span
              className="cal-month"
              key={`${period}-${m.label}-${m.col}`}
              style={{ gridRow: 1, gridColumn: `${m.col} / span 3` }}
            >
              {m.label}
            </span>
          ))}
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => (
            <span
              key={d}
              className="cal-day"
              style={{ gridRow: i + 2, gridColumn: 1 }}
            >
              {i % 2 === 1 ? d : ""}
            </span>
          ))}
          {data.cells.map((cell, i) => {
            const label = cell.unavailable
              ? `${formatDay(cell.date)} · No snapshot data prior to May 29, 2025`
              : `${formatDay(cell.date)} · ${cell.count} ${cell.count === 1 ? "submission" : "submissions"}`;
            const level = getLevel(cell.count);
            return (
              <button
                key={cell.date}
                type="button"
                data-day={i}
                data-unavailable={cell.unavailable ? "true" : undefined}
                title={label}
                aria-label={label}
                tabIndex={i === selected ? 0 : -1}
                onFocus={() => setSelected(i)}
                onMouseEnter={() => setSelected(i)}
                onClick={() => setSelected(i)}
                onKeyDown={(e) => navigate(e, i)}
                style={{
                  gridColumn: cell.col,
                  gridRow: cell.row,
                  background: cell.unavailable ? "#131126" : palette[level],
                }}
              />
            );
          })}
        </div>
      </div>
      <div className="calendar-foot">
        <output aria-live="polite">
          {activeCell?.unavailable
            ? `${formatDay(activeCell.date)} · Prior to recorded snapshot (May 29, 2025)`
            : `${formatDay(activeCell.date)} · ${activeCell.count} ${activeCell.count === 1 ? "submission" : "submissions"}`}
        </output>
        <div className="calendar-legend" aria-label="Activity scale from less to more">
          <span>Less</span>
          {palette.map((c) => (
            <i key={c} style={{ background: c }} />
          ))}
          <span>More</span>
        </div>
      </div>
    </>
  );
}

export function PracticeSnapshot() {
  const [period, setPeriod] = useState("rolling");
  const calendarData = useMemo(() => buildCalendarData(period), [period]);

  const periodSubtitle =
    period === "rolling"
      ? `${calendarData.totalSubmissions} submissions across ${calendarData.activeDaysCount} active days (Nov 30, 2025 – Nov 29, 2026)`
      : period === "2026"
        ? `${calendarData.totalSubmissions} submissions across ${calendarData.activeDaysCount} active days (Jan 1 – Nov 29, 2026)`
        : `${calendarData.totalSubmissions} submissions across ${calendarData.activeDaysCount} active days (recorded from May 29, 2025)`;

  return (
    <section className="chapter practice" aria-label="LeetCode problem-solving dashboard">
      <div className="practice-header">
        <div>
          <small>PROBLEM SOLVING · LEETCODE</small>
          <h1>Learning to Think</h1>
        </div>
        <a
          className="profile-chip"
          href={PROFILE_URL}
          target="_blank"
          rel="noreferrer"
        >
          <span>AnishGupta_0708</span>
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      <div className="practice-top">
        <div className="solved-card">
          <SolvedDonut />
          <dl className="difficulty">
            {difficulties.map(({ label, count, color }) => (
              <div key={label}>
                <dt>
                  <i style={{ background: color }} />
                  <span>{label}</span>
                </dt>
                <dd style={{ color }}>{count}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="metrics">
          <div className="metric-card">
            <div className="metric-top">
              <Trophy size={16} aria-hidden="true" />
              <span>Contest rating</span>
            </div>
            <strong>{snapshot.rating.toLocaleString("en-US")}</strong>
            <small>{snapshot.contests} contests</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <CalendarDays size={16} aria-hidden="true" />
              <span>Active days</span>
            </div>
            <strong>{snapshot.activeDays}</strong>
            <small>Past 12 months</small>
          </div>
          <div className="metric-card">
            <div className="metric-top">
              <Activity size={16} aria-hidden="true" />
              <span>Submissions</span>
            </div>
            <strong>{calendarData.totalSubmissions}</strong>
            <small>
              {period === "rolling"
                ? "Past 12 months"
                : period === "2026"
                  ? "Jan – Nov 2026"
                  : "May – Dec 2025"}
            </small>
          </div>
        </div>
      </div>

      <div className="calendar-panel">
        <div className="calendar-head">
          <div>
            <h2>Submission activity</h2>
            <p className="calendar-sub">{periodSubtitle}</p>
          </div>
          <label className="year-select">
            <Flame size={14} aria-hidden="true" />
            <select
              aria-label="Submission activity period"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="rolling">Past year</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
        <Calendar key={period} period={period} data={calendarData} />
      </div>

      <footer>
        <a href={PROFILE_URL} target="_blank" rel="noreferrer">
          View LeetCode Profile <ExternalLink size={13} aria-hidden="true" />
        </a>
        <span>Snapshot · {formatDay(snapshot.date)}</span>
      </footer>
    </section>
  );
}
