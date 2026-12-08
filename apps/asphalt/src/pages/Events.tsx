import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import {
  MONTHS,
  TEMPLATES,
  fShortDate,
  fTime,
  sessionsForMonth,
  bttWall,
  type SessionKind,
  type Session,
} from "../lib/data";
import { useSignups } from "../lib/store";
import { Reveal } from "../components/Reveal";
import { useSignupFlow } from "../components/useSignupFlow";
import { ArrowRight, ChevronLeft, ChevronRight, Pin } from "../components/Icons";

const DOWS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const KINDS: { value: "all" | SessionKind; label: string }[] = [
  { value: "all", label: "All sessions" },
  { value: "build", label: "Build night" },
  { value: "match", label: "Team match" },
  { value: "clinic", label: "Founder clinic" },
];

const KIND_CLASS: Record<SessionKind, string> = {
  build: "cal-run",
  match: "cal-run cal-run--thu",
  clinic: "cal-run cal-run--sat",
};

export function Events() {
  const today = useMemo(() => bttWall(new Date()), []);
  const [cursor, setCursor] = useState(() => ({ y: today.y, m: today.m }));
  const [filter, setFilter] = useState<"all" | SessionKind>("all");
  const { modal, requestSignup } = useSignupFlow();
  const { has, count } = useSignups();

  const runs = useMemo(() => sessionsForMonth(cursor.y, cursor.m), [cursor]);
  const visible = filter === "all" ? runs : runs.filter((r) => r.kind === filter);

  const byDay = useMemo(() => {
    const map = new Map<number, Session[]>();
    for (const run of visible) {
      const d = bttWall(run.start).d;
      map.set(d, [...(map.get(d) ?? []), run]);
    }
    return map;
  }, [visible]);

  const daysInMonth = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
  const firstDow = new Date(Date.UTC(cursor.y, cursor.m, 1)).getUTCDay();
  const lead = (firstDow + 6) % 7;
  const prevMonthDays = new Date(Date.UTC(cursor.y, cursor.m, 0)).getUTCDate();
  const totalCells = Math.ceil((lead + daysInMonth) / 7) * 7;

  const shift = (delta: number) => {
    const d = new Date(Date.UTC(cursor.y, cursor.m + delta, 1));
    setCursor({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  };

  const jumpToday = () => setCursor({ y: today.y, m: today.m });

  const agenda = useMemo(() => {
    const now = Date.now();
    const upcoming = visible.filter((r) => r.start.getTime() >= now - 3600_000).slice(0, 6);
    return upcoming.length ? upcoming : visible.slice(0, 6);
  }, [visible]);

  return (
    <>
      {modal}

      <section className="page-head">
        <span className="page-head__ghost" aria-hidden="true">
          Calendar
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Session calendar
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Every Monday, Wednesday and Saturday
          </p>
          <h1 className="page-head__title display">
            Session
            <br />
            calendar.
          </h1>
          <p className="page-head__lead">
            Three fixed slots a week, {TEMPLATES.length * 4}+ sessions a month. Pick a date, read the room,
            save a seat. Free for members and free for first-timers — always.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="cal-toolbar">
            <div className="cal-nav">
              <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
                <ChevronLeft size={16} />
              </button>
              <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month">
                <ChevronRight size={16} />
              </button>
              <button className="btn btn--ghost btn--sm" onClick={jumpToday} style={{ marginLeft: 4 }}>
                Today
              </button>
            </div>

            <p className="cal-month">
              {MONTHS[cursor.m]} <small>{cursor.y}</small>
            </p>

            <div className="filters" role="group" aria-label="Filter by session type">
              {KINDS.map((k) => (
                <button
                  key={k.value}
                  className="chip"
                  aria-pressed={filter === k.value}
                  onClick={() => setFilter(k.value)}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <div className="cal-wrap">
            <div className="cal-dows">
              {DOWS.map((d) => (
                <div className="cal-dow" key={d}>
                  {d}
                </div>
              ))}
            </div>

            <div className="cal-grid">
              {Array.from({ length: totalCells }, (_, i) => {
                const dayNum = i - lead + 1;
                const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
                const display = inMonth
                  ? dayNum
                  : dayNum < 1
                    ? prevMonthDays + dayNum
                    : dayNum - daysInMonth;
                const isToday = inMonth && today.y === cursor.y && today.m === cursor.m && today.d === dayNum;
                const dayRuns = inMonth ? (byDay.get(dayNum) ?? []) : [];

                return (
                  <div
                    className={`cal-cell ${inMonth ? "" : "cal-cell--out"} ${isToday ? "cal-cell--today" : ""}`}
                    key={i}
                  >
                    <span className="cal-day">{display}</span>
                    {dayRuns.map((run) => (
                      <Link
                        key={run.id}
                        to={`/events/${run.id}`}
                        className={KIND_CLASS[run.kind]}
                        title={`${run.name} · ${fTime(run.start)}`}
                      >
                        {fTime(run.start)} · {run.kind === "match" ? "Match" : run.kind === "clinic" ? "Clinic" : "Build"}
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="cal-legend">
            <span>
              <i /> Monday · Build Night
            </span>
            <span>
              <i className="thu" /> Wednesday · Team Match
            </span>
            <span>
              <i className="sat" /> Saturday · Founder Clinic
            </span>
            <span style={{ marginLeft: "auto" }}>All times BTT (UTC+6)</span>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <p className="eyebrow">
                <span className="eyebrow__tick" /> Up next
              </p>
              <h2 className="display d-3">
                Coming <span className="flare">up.</span>
              </h2>
            </div>
            <span className="mono-sm">{agenda.length} sessions in view</span>
          </Reveal>

          <div className="run-list">
            {agenda.map((run) => {
              const mine = has(run.id);
              return (
                <div className="run-row" key={run.id}>
                  <div className="run-row__date">
                    {fShortDate(run.start)}
                    <small>{fTime(run.start)} BTT</small>
                  </div>

                  <div className="run-row__info">
                    <p className="run-row__name">
                      <Link to={`/events/${run.id}`} className="link-underline">
                        {run.name}
                      </Link>
                    </p>
                    <p className="run-row__where">
                      <Pin size={11} style={{ display: "inline", verticalAlign: "-1px", marginRight: 5 }} />
                      {run.location}
                    </p>
                  </div>

                  <div className="run-row__meta">
                    <span>
                      <b>Length</b>
                      {run.length}
                    </span>
                    <span>
                      <b>Seats</b>
                      {run.capacity - count(run.id, run.registered)}
                    </span>
                  </div>

                  <button
                    className={mine ? "btn btn--ghost btn--sm" : "btn btn--flare btn--sm"}
                    onClick={() => requestSignup(run)}
                  >
                    {mine ? "You're in ✓" : "Save a seat"} {!mine && <ArrowRight size={13} />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
