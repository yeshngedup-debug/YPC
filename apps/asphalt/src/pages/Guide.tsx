import { useState } from "react";
import { Link } from "../lib/router";
import { YPC, FAQS, IMG, fTime, nextSession } from "../lib/data";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Check, Clock, Pin } from "../components/Icons";

const CHECKLIST = [
  {
    t: "A laptop and a charger",
    d: "The room has power strips and wifi. A phone will do for the first night, but not for the third.",
  },
  {
    t: "One line about what you do",
    d: "Say it out loud once before you arrive. It is the only introduction you will have to repeat.",
  },
  {
    t: "Something half-finished",
    d: "A portfolio, a pitch, a proposal, a problem. Bring the version that is not ready yet.",
  },
  {
    t: "Your phone, charged",
    d: "Not for the session — for the intro list that lands the next morning, and the map if you are late.",
  },
  {
    t: "No entry fee",
    d: "There is no door, no desk and no card reader. Turn up.",
  },
  {
    t: "A notebook on Wednesdays",
    d: "You will meet six people and remember two. Write down what each one needs before you leave.",
  },
];

const NIGHT = [
  {
    time: "T-20",
    t: "Doors and tea",
    d: "Someone is already at the YPC desk with the orange lamp. Take a badge, take a seat, take the tea.",
  },
  {
    time: "T-10",
    t: "Hosts open the room",
    d: "The host says the format out loud once and points at the tables. No long welcome speech.",
  },
  {
    time: "T-0",
    t: "First work block",
    d: "Fifty minutes, phones face-down. If you are stuck, put the red card up and a host comes over.",
  },
  {
    time: "T+50",
    t: "Stand-up",
    d: "One minute each: what you shipped, what is blocking you. The room answers, and someone always has the answer.",
  },
  {
    time: "T+120",
    t: "Introductions",
    d: "The last twenty minutes are for the people you have not met yet. That is the whole point.",
  },
];

const RULES = [
  "Nobody sits alone. If you are on your own, tell a host — they will move you to a table, not a corner.",
  "Say what you need plainly. “I need a designer for two weeks” gets an answer; “I'm looking for opportunities” does not.",
  "Ask before you pitch. The room is for trading help, not for selling a course.",
  "One conversation at a time. Headphones off, laptop half-closed when someone is talking to you.",
  "If you say you will send something, send it. The intro list is only worth what happens after it.",
];

export function Guide() {
  const [open, setOpen] = useState(0);
  const next = nextSession();

  return (
    <>
      <section className="event-hero">
        <div className="event-hero__media">
          <img src={IMG.guideHero} alt="A quiet workspace before the session starts" />
        </div>
        <div className="shell event-hero__inner" style={{ gridTemplateColumns: "minmax(0, 1fr)" }}>
          <Reveal className="event-hero__copy">
            <p className="crumb">
              <Link to="/">Home</Link> / Start here
            </p>
            <p className="eyebrow eyebrow--flare">
              <span className="eyebrow__tick" /> Everything nobody tells you before the first one
            </p>
            <h1 className="event-hero__title display">
              Your first
              <br />
              session.
            </h1>
            <p className="lead">
              Ten minutes of reading so the first twenty minutes in the room are not spent guessing. There
              is no application at the end, and no experience you have to prove to be allowed in.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
              <Link to="/events" className="btn btn--flare">
                Pick a session <ArrowRight size={14} />
              </Link>
              <span className="mono-sm" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Clock size={12} /> Next: {next.name} · {fTime(next.start)} BTT
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell guide-layout">
          <aside className="sticky-top">
            <div className="panel">
              <p className="eyebrow" style={{ marginBottom: 12 }}>
                <span className="eyebrow__tick" /> On this page
              </p>
              <nav style={{ display: "flex", flexDirection: "column", gap: 11, fontSize: 13.5 }}>
                {[
                  ["#before", "Before you come"],
                  ["#night", "How the night runs"],
                  ["#rules", "The unwritten rules"],
                  ["#faq", "Questions, answered"],
                ].map(([href, label]) => (
                  <a key={href} href={href} className="link-underline" style={{ color: "var(--bone-2)" }}>
                    {label}
                  </a>
                ))}
              </nav>
              <div className="dash-rule" style={{ marginBlock: 16 }} />
              <p className="mono-sm" style={{ marginBottom: 10 }}>
                Short version
              </p>
              <p className="body-sm" style={{ fontSize: 12.5 }}>
                Turn up ten minutes early, say what you do in one line, stay for the introductions. That is
                it.
              </p>
            </div>
          </aside>

          <div style={{ display: "flex", flexDirection: "column", gap: 52 }}>
            <Reveal id="before" className="prose-block" style={{ maxWidth: "100%" }}>
              <p className="h3-label">01 — Before you come</p>
              <h2 className="display d-3">Six things to bring, none to buy.</h2>
              <div className="check-grid">
                {CHECKLIST.map((c) => (
                  <div className="check-item" key={c.t}>
                    <Check size={14} />
                    <div>
                      <b>{c.t}</b>
                      <span>{c.d}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal id="night" className="prose-block" style={{ maxWidth: "100%" }}>
              <p className="h3-label">02 — How the night runs</p>
              <h2 className="display d-3">
                Two to three hours, <span className="flare">start to intros.</span>
              </h2>
              <div className="steps" style={{ marginTop: 6 }}>
                {NIGHT.map((n) => (
                  <div className="step" key={n.time}>
                    <span className="step__num" style={{ fontSize: "1rem", letterSpacing: "0.04em" }}>
                      {n.time}
                    </span>
                    <div>
                      <p className="step__title">{n.t}</p>
                      <p className="step__text">{n.d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal id="rules" className="prose-block" style={{ maxWidth: "100%" }}>
              <p className="h3-label">03 — The unwritten rules</p>
              <h2 className="display d-3">Five rules. No fines.</h2>
              <ul className="bullet-list">
                {RULES.map((r) => (
                  <li key={r}>
                    <Check size={14} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              <div
                style={{
                  borderLeft: "2px solid var(--flare)",
                  padding: "14px 18px",
                  background: "rgba(255,90,31,0.06)",
                  marginTop: 8,
                }}
              >
                <p className="mono-sm" style={{ color: "var(--flare)", marginBottom: 6 }}>
                  The one that matters
                </p>
                <p className="body-sm">
                  If it is your first time, say so to the host. They will sit you at the right table and
                  check in on you before the first block ends. That is not a favour — it is the job.
                </p>
              </div>
            </Reveal>

            <Reveal id="faq" className="prose-block" style={{ maxWidth: "100%" }}>
              <p className="h3-label">04 — Questions</p>
              <h2 className="display d-3">Asked every week.</h2>
              <div className="faq" style={{ marginTop: 6 }}>
                {FAQS.map((f, i) => (
                  <div className="faq__item" key={f.q} data-open={open === i}>
                    <button
                      className="faq__q"
                      onClick={() => setOpen(open === i ? -1 : i)}
                      aria-expanded={open === i}
                    >
                      {f.q}
                      <span className="faq__sign" aria-hidden="true">
                        +
                      </span>
                    </button>
                    <div className="faq__a">
                      <div>
                        <p>{f.a}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal
              className="panel"
              style={{ display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}
            >
              <div>
                <p className="eyebrow" style={{ marginBottom: 8 }}>
                  <span className="eyebrow__tick" /> Still unsure
                </p>
                <p className="h2-small">Message before you turn up.</p>
                <p className="body-sm" style={{ maxWidth: "46ch", marginTop: 8 }}>
                  Tell us what you do and which session you are eyeing. Someone answers within a day —
                  usually the host who will be at the door.
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, justifyContent: "center" }}>
                <Link to="/join" className="btn btn--flare">
                  Create your profile <ArrowRight size={14} />
                </Link>
                <span className="mono-sm">
                  <Pin size={11} style={{ display: "inline", verticalAlign: "-1px", marginRight: 5 }} />
                  {YPC.city} · all times BTT
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
