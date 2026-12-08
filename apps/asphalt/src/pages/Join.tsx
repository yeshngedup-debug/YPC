import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "../lib/router";
import { YPC } from "../lib/data";
import { showToast, useUser } from "../lib/store";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Bolt, CalendarIcon, Camera, Check, Mail, Trophy, Users } from "../components/Icons";

const BENEFITS = [
  {
    icon: <Bolt size={17} />,
    t: "The work board",
    d: "Briefs from partners and members, posted a week before they go anywhere public. Small jobs, real budgets.",
  },
  {
    icon: <Users size={17} />,
    t: "Team matching",
    d: "Wednesday's table exists to pair a missing skill with a spare one. The host writes the intro, you take it from there.",
  },
  {
    icon: <Trophy size={17} />,
    t: "Founder clinic hours",
    d: "Four Saturdays a year you get a booked slot with someone who has already made the mistake you are about to make.",
  },
  {
    icon: <Mail size={17} />,
    t: "The intro list",
    d: "Everyone you met, what they need, in your inbox the next morning. It is the most useful email of the week.",
  },
  {
    icon: <CalendarIcon size={17} />,
    t: "Held table seat",
    d: "Busy nights, first refusal on a seat at the table you actually want, released 24 hours before the session.",
  },
  {
    icon: <Camera size={17} />,
    t: "The archive",
    d: "Full-resolution frames from every session, credited to whoever shot them, plus the deck from each clinic.",
  },
];

const INCLUDED = [
  "Every session, every week",
  "Held table seat on busy nights",
  "The intro list, next morning",
  "Mentor and clinic hours",
  "Partner briefs before they go public",
  "No fee, no card, no renewal",
];

export function Join() {
  const { user, signIn } = useUser();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: "freelancer",
    note: "",
  });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setError("We need a name to put on the badge.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("That email does not look right — check it and try again.");
      return;
    }
    setError("");
    signIn(form.name, form.email);
    setDone(true);
    showToast("Welcome to YPC — your intro list starts at the next session.");
  };

  return (
    <>
      <section className="join-hero">
        <span className="join-hero__wm" aria-hidden="true">
          FREE
        </span>
        <div className="shell join-hero__inner">
          <Reveal>
            <p className="eyebrow" style={{ color: "rgba(13,13,15,0.7)", marginBottom: 16 }}>
              <span className="eyebrow__tick" /> Membership · {YPC.city} · Est. {YPC.founded}
            </p>
            <h1 className="join-hero__title display">
              Join the
              <br />
              network.
            </h1>
            <p className="join-hero__lead">
              A profile costs nothing and unlocks nothing you could not get by turning up. What it does buy
              you is a held seat, the intro list and a name the hosts recognise. No tiers, no card, no
              renewal you did not ask for.
            </p>
          </Reveal>

          <Reveal delay={1}>
            <div className="price-card">
              <p className="price-card__label">Member profile</p>
              <div className="price-card__amount">
                <sup>Nu</sup>0
              </div>
              <p className="price-card__per">Forever · no card · no auto-renew</p>
              <ul className="price-card__list">
                {INCLUDED.map((i) => (
                  <li key={i}>
                    <Check size={13} />
                    {i}
                  </li>
                ))}
              </ul>
              <a href="#join-form" className="btn btn--ink btn--block">
                Start the form <span className="btn__arw">→</span>
              </a>
              <p className="mono-sm" style={{ color: "rgba(13,13,15,0.6)", textAlign: "center" }}>
                Demo site — stored in your browser only
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <p className="eyebrow">
                <span className="eyebrow__tick" /> What the profile unlocks
              </p>
              <h2 className="display d-2">
                Six things.
                <br />
                <span className="stroke stroke--thin">No filler.</span>
              </h2>
            </div>
            <p className="lead" style={{ maxWidth: "38ch" }}>
              The sessions are free and they stay free. A profile exists so the room knows who you are before
              you walk in, and so the useful introductions can find you afterwards.
            </p>
          </Reveal>

          <div className="benefit-grid">
            {BENEFITS.map((b, i) => (
              <Reveal className="benefit" key={b.t} delay={i % 3}>
                <span className="benefit__icon">{b.icon}</span>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="join-form" style={{ paddingTop: 0 }}>
        <div className="shell join-form-layout">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__tick" /> Two minutes
            </p>
            <h2 className="display d-2" style={{ marginBlock: "14px 16px" }}>
              Put your
              <br />
              name <span className="flare">down.</span>
            </h2>
            <p className="lead">
              This is a demo, so nothing is charged and nothing is emailed. In the live network the form goes
              to the host team, who add you to the list before the next session and send the intro template.
            </p>

            <div className="panel" style={{ marginTop: 24 }}>
              <p className="mono-sm" style={{ marginBottom: 10 }}>
                Been before?
              </p>
              <p className="body-sm">
                Sign in with the same email and your held seat, build-board row and intro history are already
                waiting.
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                <Link to="/events" className="btn btn--ghost btn--sm">
                  Go to the calendar
                </Link>
                <Link to="/leaderboard" className="btn btn--ghost btn--sm">
                  My season
                </Link>
              </div>
            </div>
          </div>

          <Reveal className="form-card">
            {done ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <span
                  style={{
                    width: 44,
                    height: 44,
                    display: "grid",
                    placeItems: "center",
                    background: "var(--flare)",
                    color: "var(--flare-ink)",
                  }}
                >
                  <Check size={20} />
                </span>
                <h3 className="display d-3">You're on the list.</h3>
                <p className="body-sm">
                  Thanks, {form.name.split(" ")[0]}. In the live network this is where the confirmation lands
                  in your inbox. Here, everything is already unlocked — pick a session and turn up.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link to="/events" className="btn btn--flare">
                    Pick my first session <ArrowRight size={14} />
                  </Link>
                  <button className="btn btn--ghost" onClick={() => setDone(false)}>
                    Edit details
                  </button>
                </div>
                <p className="form-note">
                  Signed in as {form.email}. The header will show your name from now on.
                </p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div style={{ marginBottom: 20 }}>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Member profile
                  </p>
                  <h3 className="display d-3" style={{ marginTop: 8 }}>
                    Join {YPC.full}
                  </h3>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field__label" htmlFor="j-name">
                      Full name
                    </label>
                    <input
                      id="j-name"
                      className="input"
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Karma Dorji"
                      autoComplete="name"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="j-email">
                      Email
                    </label>
                    <input
                      id="j-email"
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={set("email")}
                      placeholder="karma@example.bt"
                      autoComplete="email"
                    />
                  </div>

                  <div className="field span-2">
                    <label className="field__label" htmlFor="j-role">
                      What brings you in
                    </label>
                    <select id="j-role" className="input" value={form.role} onChange={set("role")}>
                      <option value="freelancer">Freelancer · looking for the next brief</option>
                      <option value="student">Student · building a first portfolio</option>
                      <option value="professional">Professional · employed, curious</option>
                      <option value="business">Business · hiring or briefing work</option>
                      <option value="founder">Founder · building a team</option>
                    </select>
                  </div>

                  <div className="field span-2">
                    <label className="field__label" htmlFor="j-note">
                      One line about what you do (optional)
                    </label>
                    <textarea
                      id="j-note"
                      className="input"
                      value={form.note}
                      onChange={set("note")}
                      placeholder="Front-end developer, two years, looking for a designer to partner with…"
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    style={{
                      color: "var(--flare)",
                      fontSize: 13,
                      marginTop: 14,
                      fontFamily: "var(--font-mono)",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {error}
                  </p>
                )}

                <button type="submit" className="btn btn--flare btn--lg btn--block" style={{ marginTop: 20 }}>
                  Create my profile — free <span className="btn__arw">→</span>
                </button>
                <p className="form-note">
                  Demo only: no payment details are collected, and nothing is sent anywhere. Your profile in
                  this build is stored in your browser.
                </p>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}
