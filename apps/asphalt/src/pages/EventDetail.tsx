import { useMemo } from "react";
import { Link } from "../lib/router";
import {
  fDateLine,
  fShortDate,
  fTime,
  nextSession,
  sessionById,
  bttWall,
} from "../lib/data";
import { useSignups } from "../lib/store";
import { Countdown } from "../components/Countdown";
import { Reveal } from "../components/Reveal";
import { useSignupFlow } from "../components/useSignupFlow";
import { ArrowRight, Check, Clock, Pin, Users } from "../components/Icons";

const BRING = [
  "A laptop and a charger — the room has power strips",
  "One line describing what you do, and what you need",
  "Something half-finished you want to move forward",
  "A notebook for the intros you will otherwise forget",
];

export function EventDetail({ id }: { id: string }) {
  const run = useMemo(() => sessionById(id), [id]);
  const { modal, requestSignup } = useSignupFlow();
  const { count, has } = useSignups();

  const fallback = useMemo(() => nextSession(), []);

  if (!run) {
    return (
      <>
        <section className="page-head">
          <div className="shell page-head__inner">
            <p className="crumb">
              <Link to="/">Home</Link> / <Link to="/events">Calendar</Link> / Not found
            </p>
            <h1 className="page-head__title display">
              That session
              <br />
              <span className="flare">has finished.</span>
            </h1>
            <p className="page-head__lead">
              The link you followed does not match a session in the calendar. The next one is{" "}
              {fShortDate(fallback.start)}.
            </p>
            <Link to="/events" className="btn btn--flare" style={{ marginTop: 8 }}>
              Back to the calendar <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </>
    );
  }

  const registered = count(run.id, run.registered);
  const mine = has(run.id);
  const pct = Math.min(100, Math.round((registered / run.capacity) * 100));
  const full = registered >= run.capacity && !mine;
  const spots = Math.max(0, run.capacity - registered);
  const past = run.start.getTime() < Date.now();
  const wall = bttWall(run.start);

  const dots = 48;
  const filledDots = Math.round((pct / 100) * dots);

  return (
    <>
      {modal}

      <section className="event-hero">
        <div className="event-hero__media">
          <img src={run.image} alt="" />
        </div>
        <div className="shell event-hero__inner">
          <Reveal className="event-hero__copy">
            <p className="crumb">
              <Link to="/">Home</Link> / <Link to="/events">Calendar</Link> / {run.tag}
            </p>
            <p className="eyebrow eyebrow--flare">
              <span className="eyebrow__tick" /> {run.tag} · {wall.y}
            </p>
            <h1 className="event-hero__title display">{run.name}</h1>
            <p className="lead" style={{ maxWidth: "48ch" }}>
              {run.blurb}
            </p>

            <div className="event-hero__meta">
              <div className="meta-item">
                <dt>Date</dt>
                <dd>{fDateLine(run.start)}</dd>
              </div>
              <div className="meta-item">
                <dt>Start</dt>
                <dd>
                  {fTime(run.start)} BTT
                  {past ? " · completed" : ""}
                </dd>
              </div>
              <div className="meta-item">
                <dt>Room</dt>
                <dd>{run.locationShort}</dd>
              </div>
            </div>
          </Reveal>

          <Reveal delay={1}>
            <div className="signup-card">
              <div className="signup-card__price">
                <b>{past ? "Done" : run.price === 0 ? "Free" : `Nu ${run.price}`}</b>
                <span>{past ? "this one has run" : "members & first-timers"}</span>
              </div>

              <div className="signup-card__facts">
                <div>
                  <dt>Seats left</dt>
                  <dd>
                    {full ? "Waitlist only" : `${spots} of ${run.capacity}`}
                  </dd>
                </div>
                <div>
                  <dt>Length</dt>
                  <dd>{run.length}</dd>
                </div>
                <div>
                  <dt>Tables</dt>
                  <dd>{run.tables.length} table groups</dd>
                </div>
              </div>

              {!past && <Countdown target={run.start} />}

              <div>
                <div className="progress__top" style={{ marginBottom: 8 }}>
                  <span>
                    <b>{registered}</b> registered
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="roster" aria-hidden="true">
                  {Array.from({ length: dots }, (_, i) => (
                    <i key={i} className={i < filledDots ? "on" : ""} />
                  ))}
                </div>
              </div>

              <button
                className={mine ? "btn btn--ghost btn--block" : "btn btn--flare btn--block"}
                onClick={() => requestSignup(run)}
                disabled={past}
                style={past ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
              >
                {past ? "Session complete" : mine ? "You're in ✓ — manage seat" : full ? "Join the waitlist" : "Save my seat"}
              </button>

              <p className="mono-sm" style={{ textAlign: "center" }}>
                {past ? "See the calendar for the next one" : "One tap · no payment now"}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="spec-grid">
            <div className="spec">
              <dt>Length</dt>
              <dd>{run.length}</dd>
              <p>Three blocks, with a stand-up in the middle.</p>
            </div>
            <div className="spec">
              <dt>Start</dt>
              <dd>{fTime(run.start)}</dd>
              <p>Doors and tea ten minutes before.</p>
            </div>
            <div className="spec">
              <dt>Tables</dt>
              <dd>{run.tables.length}</dd>
              <p>Every table has a host who knows the room.</p>
            </div>
            <div className="spec">
              <dt>Room</dt>
              <dd>Wifi, power &amp; tea</dd>
              <p>Tea, power strips and a chair from ten minutes before.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell with-rail">
          <div style={{ display: "flex", flexDirection: "column", gap: 44 }}>
            <Reveal className="prose-block">
              <p className="h3-label">What to expect</p>
              <h2 className="h2-small">The shape of the session</h2>
              <ul className="bullet-list">
                {run.expect.map((line) => (
                  <li key={line}>
                    <Check size={14} />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="prose-block" style={{ maxWidth: "100%" }}>
              <p className="h3-label">Table groups</p>
              <h2 className="h2-small">Pick your table</h2>
              <p className="body-sm" style={{ marginBottom: 6 }}>
                Choose the table that matches the thing you are stuck on. Hosts move between tables, so
                nobody sits alone for more than five minutes.
              </p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Table</th>
                      <th>Focus</th>
                      <th>Who it's for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.tables.map((p) => (
                      <tr key={p.name}>
                        <td>
                          <b style={{ color: "var(--bone)" }}>{p.name}</b>
                        </td>
                        <td className="num">{p.target}</td>
                        <td>{p.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Reveal>

            <Reveal className="prose-block">
              <p className="h3-label">Getting there</p>
              <h2 className="h2-small">The room</h2>
              <p className="body-sm">{run.meeting}</p>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "14px 16px",
                  border: "1px solid var(--line)",
                  borderLeft: "2px solid var(--flare)",
                  background: "rgba(21,21,24,0.4)",
                  fontSize: 13.5,
                  lineHeight: 1.6,
                  color: "var(--bone-2)",
                }}
              >
                <Pin size={15} style={{ flex: "none", marginTop: 2, color: "var(--flare)" }} />
                <div>
                  <b style={{ color: "var(--bone)" }}>{run.location}</b>
                  <br />
                  Look for the YPC desk and the orange lamp. If you cannot see it, call the number in your
                  confirmation.
                </div>
              </div>
            </Reveal>
          </div>

          <aside className="rail">
            <div className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Bring
                  </p>
                  <h3 className="panel__title">The short list</h3>
                </div>
              </div>
              <ul className="bullet-list">
                {BRING.map((b) => (
                  <li key={b} style={{ gridTemplateColumns: "14px 1fr", fontSize: 13 }}>
                    <Check size={13} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="panel">
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Also this week
              </p>
              <div className="lb-list">
                {[
                  { to: "/events", label: "Full calendar", icon: <Clock size={14} /> },
                  { to: "/routes", label: "Roadmaps from the room", icon: <Pin size={14} /> },
                  { to: "/leaderboard", label: "Season build board", icon: <Users size={14} /> },
                  { to: "/guide", label: "Start-here guide", icon: <Check size={14} /> },
                ].map((l) => (
                  <Link
                    to={l.to}
                    key={l.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 0",
                      borderTop: "1px solid var(--line)",
                      fontSize: 13.5,
                      color: "var(--bone-2)",
                    }}
                  >
                    <span style={{ color: "var(--flare)" }}>{l.icon}</span>
                    <span style={{ flex: 1 }}>{l.label}</span>
                    <ArrowRight size={13} />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
