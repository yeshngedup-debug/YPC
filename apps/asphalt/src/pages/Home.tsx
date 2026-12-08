import { useMemo } from "react";
import { Link } from "../lib/router";
import {
  YPC,
  IMG,
  BUILDERS,
  MOSAIC_PHOTOS,
  fDateLine,
  fDay,
  fDow,
  fShortDate,
  fTime,
  nextSession,
  upcomingSessions,
} from "../lib/data";
import { useSignups } from "../lib/store";
import { EventCard } from "../components/EventCard";
import { Countdown } from "../components/Countdown";
import { Reveal } from "../components/Reveal";
import { Ticker } from "../components/Ticker";
import { useSignupFlow } from "../components/useSignupFlow";
import { ArrowRight, Clock, Pin, Trophy } from "../components/Icons";

const STATS = [
  { n: YPC.members, l: "Builders in the network", c: "MEMBER COUNT · 2026" },
  { n: "3", l: "Sessions every single week", c: "MON · WED · SAT" },
  { n: YPC.teamsFormed, l: "Teams formed this year", c: "MATCHED AT THE TABLE" },
  { n: "Nu 0", l: "A year. Not a typo.", c: "FREE TO JOIN" },
];

const STEPS = [
  {
    n: "01",
    t: "Come ten minutes early",
    d: "Find the YPC desk and the orange lamp. A host will spot you before you have to ask.",
  },
  {
    n: "02",
    t: "Say what you do, plainly",
    d: "One line: the skill you have, or the thing you are missing. That is the whole icebreaker.",
  },
  {
    n: "03",
    t: "Stay for the last twenty",
    d: "The session is the excuse. The introductions afterwards are where the work actually moves.",
  },
];

export function Home() {
  const runs = useMemo(() => upcomingSessions(3), []);
  const card = useMemo(() => nextSession(), []);
  const { modal, requestSignup } = useSignupFlow();
  const { count, has } = useSignups();

  const cardIn = count(card.id, card.registered);
  const cardPct = Math.min(100, Math.round((cardIn / card.capacity) * 100));
  const cardMine = has(card.id);

  return (
    <>
      {modal}

      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="hero__media">
          <img src={IMG.hero} alt="A room full of people working together at a long table" />
        </div>
        <div className="hero__glow" aria-hidden="true" />

        <div className="shell hero__inner">
          <Reveal className="hero__copy">
            <Link to="/events" className="hero__news">
              <span className="hero__news-tag">Notice</span>
              <span className="hero__news-text">
                Saturday clinic moves to Zhilukha Hall, second floor — from this week.
              </span>
              <ArrowRight size={13} />
            </Link>

            <p className="eyebrow eyebrow--flare" style={{ marginTop: 6 }}>
              <span className="eyebrow__tick" />
              Builder community · Est. {YPC.founded} · {YPC.city}
            </p>

            <h1 className="hero__title display d-1">
              <span>Find work.</span>
              <span>Build</span>
              <span className="flare">Teams.</span>
            </h1>

            <p className="hero__sub">
              Three sessions a week in Thimphu — <strong>Monday Build Night</strong>,{" "}
              <strong>Wednesday Team Match</strong> and <strong>Saturday Founder Clinic</strong>.
              Freelancers, students, professionals and founders in one room, with nothing to sell and
              everything to swap.
            </p>

            <div className="hero__cta">
              <Link to="/events" className="btn btn--flare btn--lg">
                See this week's sessions <span className="btn__arw">→</span>
              </Link>
              <Link to="/guide" className="btn btn--ghost btn--lg">
                Start here
              </Link>
              <span className="hero__cta-note">Free to join · no membership fee</span>
            </div>
          </Reveal>

          {/* next session card */}
          <Reveal delay={1}>
            <div className="next-card">
              <div className="next-card__top">
                <span className="next-card__flag">Next session</span>
                <span className="next-card__badge">{card.tag}</span>
              </div>

              <div>
                <p className="event-card__meta" style={{ color: "var(--muted-2)", marginBottom: 8 }}>
                  {fDateLine(card.start)} · {fTime(card.start)} BTT
                </p>
                <h2 className="next-card__title">{card.name}</h2>
              </div>

              <Countdown target={card.start} />

              <p className="next-card__loc">
                <Pin size={14} />
                {card.location}
              </p>

              <div className="capacity">
                <b>{cardIn}</b> of {card.capacity} in · {cardPct}% full
              </div>

              <button className="btn btn--flare btn--block" onClick={() => requestSignup(card)}>
                {cardMine ? "You're in — manage seat" : "Save my seat"} <span className="btn__arw">→</span>
              </button>

              <p className="mono-sm" style={{ textAlign: "center" }}>
                No account needed · cancel any time
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <Ticker />

      {/* ------------------------------------------------------- the week */}
      <section className="section" id="week">
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <p className="eyebrow">
                <span className="eyebrow__tick" /> 01 — The week
              </p>
              <h2 className="display d-2">
                Three sessions.
                <br />
                <span className="flare">Every week.</span>
              </h2>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
              <p className="lead" style={{ maxWidth: "38ch" }}>
                Same three slots, same three rooms. Rain, haze or a public holiday — if the orange lamp is
                on the desk, the session is on.
              </p>
              <Link to="/events" className="link-arrow">
                Full calendar <span className="link-arrow__arw">→</span>
              </Link>
            </div>
          </Reveal>

          <div className="event-grid">
            {runs.map((run, i) => (
              <Reveal key={run.id} delay={i}>
                <EventCard run={run} index={i} onSignup={requestSignup} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- stats */}
      <section className="section section--tight section--flush-top section--flush-bottom">
        <div className="shell">
          <Reveal className="stats">
            {STATS.map((s) => (
              <div className="stat" key={s.c}>
                <span className="stat__num">{s.n}</span>
                <span className="stat__label">{s.l}</span>
                <span className="stat__code">{s.c}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------- network at a glance */}
      <section className="section">
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <p className="eyebrow">
                <span className="eyebrow__tick" /> 02 — The network
              </p>
              <h2 className="display d-2">
                Work logged.
                <br />
                <span className="stroke stroke--thin">Teams formed.</span>
              </h2>
            </div>
            <p className="lead" style={{ maxWidth: "40ch" }}>
              The build board tracks what people actually shipped, not what they said they would. The
              photo wall is closer to the truth.
            </p>
          </Reveal>

          <div className="two-col">
            <Reveal>
              <div className="panel">
                <div className="panel__head">
                  <div>
                    <p className="eyebrow">
                      <span className="eyebrow__tick" /> Season 2026
                    </p>
                    <h3 className="panel__title">Build board</h3>
                  </div>
                  <Trophy size={18} style={{ color: "var(--flare)" }} />
                </div>

                <div className="lb-list">
                  {BUILDERS.slice(0, 6).map((row) => (
                    <div className="lb-row" key={row.name}>
                      <span className="lb-rank">{String(row.rank).padStart(2, "0")}</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="lb-name">
                          <span>{row.name}</span>
                        </div>
                        <div className="lb-bar">
                          <i style={{ width: `${(row.points / BUILDERS[0].points) * 100}%` }} />
                        </div>
                      </div>
                      <span className="lb-km">
                        {row.points}
                        <small>PTS</small>
                      </span>
                    </div>
                  ))}
                </div>

                <Link to="/leaderboard" className="link-arrow" style={{ marginTop: 18 }}>
                  Full board <span className="link-arrow__arw">→</span>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={1}>
              <div className="panel">
                <div className="panel__head">
                  <div>
                    <p className="eyebrow">
                      <span className="eyebrow__tick" /> Latest uploads
                    </p>
                    <h3 className="panel__title">From the wall</h3>
                  </div>
                  <Link to="/photos" className="mono-sm link-underline">
                    All photos
                  </Link>
                </div>

                <div className="mosaic">
                  {MOSAIC_PHOTOS.map((p) => (
                    <Link to="/photos" className="mosaic__item" key={p.id} aria-label={p.caption}>
                      <img src={p.src} alt={p.caption} loading="lazy" />
                    </Link>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    marginTop: 16,
                    flexWrap: "wrap",
                  }}
                >
                  <span className="mono-sm">Shot at sessions · unedited</span>
                  <Link to="/photos" className="mono-sm link-underline">
                    Open the wall →
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ marquee band */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-band__track">
          {[0, 1].map((dup) => (
            <div style={{ display: "flex" }} key={dup}>
              {["Build nights", "Team matching", "Founder clinics", "Portfolio reviews", "First clients", "Co-founder intros", "Free to join"].map(
                (w) => (
                  <span className="marquee-band__item" key={w + dup}>
                    <b>{w}</b> <span style={{ color: "var(--flare)" }}>✦</span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------- first timer */}
      <section className="section">
        <div className="shell split-diag">
          <Reveal className="frameshot">
            <div className="frameshot__plate" aria-hidden="true" />
            <div className="frameshot__img">
              <img src={IMG.firstTimer} alt="A first-timer arriving at the meeting room" loading="lazy" />
            </div>
            <span className="frameshot__badge">First-timers · every week</span>
          </Reveal>

          <Reveal delay={1}>
            <p className="eyebrow">
              <span className="eyebrow__tick" /> 03 — Your first one
            </p>
            <h2 className="display d-2" style={{ marginBlock: "14px 16px" }}>
              Nobody's first
              <br />
              night is a <span className="flare">test.</span>
            </h2>
            <p className="lead" style={{ marginBottom: 24 }}>
              Roughly one in four people at any Monday session is on their first or second visit. There is no
              CV check at the door, no fee and no portfolio you have to prove.
            </p>

            <div className="steps">
              {STEPS.map((s) => (
                <div className="step" key={s.n}>
                  <span className="step__num">{s.n}</span>
                  <div>
                    <p className="step__title">{s.t}</p>
                    <p className="step__text">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
              <Link to="/guide" className="btn btn--bone">
                Read the guide <span className="btn__arw">→</span>
              </Link>
              <Link to="/events" className="btn btn--ghost">
                <Clock size={14} /> Next: {fDow(card.start)} {fDay(card.start)} · {fTime(card.start)}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------- join CTA */}
      <section className="member-cta">
        <span className="member-cta__watermark" aria-hidden="true">
          YPC
        </span>
        <div className="shell member-cta__inner">
          <p className="member-cta__eyebrow">
            <span className="eyebrow__tick" /> Membership · open now
          </p>
          <h2 className="member-cta__title">
            Free. Every session.
            <br />
            Every week.
          </h2>
          <p className="member-cta__lead">
            The sessions are free, and they stay free. A profile is for the extras — the held table seat,
            the intro list after a match, mentor hours and first refusal on partner briefs.{" "}
            <b>No tiers, no card, no renewal you did not ask for.</b>
          </p>
          <div className="member-cta__perks">
            <span className="perk">Held table seat</span>
            <span className="perk">Intro list</span>
            <span className="perk">Mentor hours</span>
            <span className="perk">Partner briefs</span>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
            <Link to="/join" className="btn btn--ink btn--lg">
              Create your profile <span className="btn__arw">→</span>
            </Link>
            <Link
              to="/events"
              className="btn btn--ghost-ink btn--lg"
              style={{ borderColor: "rgba(13,13,15,0.35)" }}
            >
              Try a session first
            </Link>
          </div>
          <p className="mono-sm" style={{ color: "rgba(13,13,15,0.6)" }}>
            {cardMine ? "You already have a seat at the next session." : `Next session: ${fShortDate(card.start)}`} ·{" "}
            {YPC.city}
          </p>
        </div>
      </section>
    </>
  );
}
