import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useRouter } from "../lib/router";
import { YPC } from "../lib/brand";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useMembers } from "../lib/stores/members";
import { useUser } from "../lib/stores/session";
import { showToast } from "../lib/stores/toast";
import { safeNext } from "../lib/utils/safeNext";
import { EMAIL_RE } from "../lib/utils/email";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Bolt, Check, Layers, Mail, PenTool, Users } from "../components/Icons";

const BENEFITS = [
  {
    icon: <Bolt size={17} />,
    t: "The work board",
    d: "Briefs from businesses and members: design, websites, apps, posters and startup builds. Small jobs, real budgets, agreed directly.",
  },
  {
    icon: <PenTool size={17} />,
    t: "Apply, don't race",
    d: "Send a short note and a plan. Every brief stays open while the poster reads the applications. Nothing is won by clicking first.",
  },
  {
    icon: <Users size={17} />,
    t: "Crews and startups",
    d: "Form a crew to take paid briefs together, as many as you can handle. Or start a startup around your own idea.",
  },
  {
    icon: <Layers size={17} />,
    t: "Pick the fits",
    d: "Posters see who applied, what each person or crew does, and choose the best fit for the job.",
  },
  {
    icon: <Mail size={17} />,
    t: "Talk before you commit",
    d: "Applicants and the poster discuss scope, price and dates in one thread before anyone shakes on it.",
  },
  {
    icon: <Check size={17} />,
    t: "One board for all of it",
    d: "Briefs you posted, work you applied for, crews you are in. All in one place on your own board.",
  },
];

const INCLUDED = [
  "Post briefs, free",
  "Apply solo or as a crew",
  "Read every applicant before picking",
  "Agree terms directly with the poster",
  "Start a crew or a startup",
  "No fee, no card, no commission",
];

export function SignUp() {
  const { user, signIn } = useUser();
  const { find, upsert } = useMembers();
  const { query, navigate } = useRouter();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: "freelancer",
    note: "",
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [done, setDone] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const next = safeNext(query.get("next"));
  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login";

  const set =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [k]: e.target.value }));
      if (k === "name" || k === "email") setErrors((errs) => ({ ...errs, [k]: undefined }));
    };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Validate on submit, mark the field that failed, and send focus there so
    // a screen reader and a keyboard user both land on the problem.
    const found: { name?: string; email?: string } = {};
    if (form.name.trim().length < 2) {
      found.name = "We need a name to put on your profile.";
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      found.email = "That email does not look right. Check it and try again.";
    }
    setErrors(found);
    if (found.name) {
      nameRef.current?.focus();
      return;
    }
    if (found.email) {
      emailRef.current?.focus();
      return;
    }

    // Re-signing up with a known email updates that profile rather than making
    // a second one, so the registry and the signed-in member never disagree.
    const existing = find(form.email);
    upsert({ name: form.name, email: form.email, role: form.role, note: form.note });
    signIn(form.name, form.email);

    const first = form.name.trim().split(" ")[0];
    // Arriving from a gate? Go straight back to the page they asked for.
    if (next) {
      showToast(
        existing
          ? `Welcome back, ${first}. That page is open now.`
          : `Welcome, ${first}. That page is open now.`,
      );
      navigate(next, { replace: true });
      return;
    }

    setDone(true);
    showToast(
      existing
        ? `Welcome back, ${first}. Your profile is updated.`
        : "Welcome to YPC. Your board is ready.",
    );
  };

  return (
    <>
      <section className="join-hero" style={headImg(IMG.hero)}>
        <span className="join-hero__wm" aria-hidden="true">
          FREE
        </span>
        <div className="shell join-hero__inner">
          <Reveal>
            <p className="eyebrow" style={{ color: "rgba(13,13,15,0.7)", marginBottom: 16 }}>
              <span className="eyebrow__tick" /> Sign up · {YPC.city} · Est. {YPC.founded}
            </p>
            <h1 className="join-hero__title display">
              Join the
              <br />
              network.
            </h1>
            <p className="join-hero__lead">
              A profile is what puts your name on a brief or an application. Post work you need done, apply
              for work you want, alone or as a crew, or start a crew and go after bigger briefs together.
              No tiers, no card, no commission.
            </p>
            {!user && (
              <p className="join-hero__lead" style={{ marginTop: 12 }}>
                Already have a profile?{" "}
                <Link to={loginHref} style={{ textDecoration: "underline", fontWeight: 600 }}>
                  Sign in instead
                </Link>
                .
              </p>
            )}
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
              <a href="#signup-form" className="btn btn--ink btn--block">
                Start the form <span className="btn__arw">→</span>
              </a>
              <p className="mono-sm" style={{ color: "rgba(13,13,15,0.6)", textAlign: "center" }}>
                Demo site · stored in your browser only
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
              The board is free and it stays free. A profile exists so a brief knows whose it is, and so a
              poster knows who applied.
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

      <section className="section" id="signup-form" style={{ paddingTop: 0 }}>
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
              This is a demo, so nothing is charged and nothing is emailed. In the live network the form
              creates your profile, and the board, the crews and your own page open with it.
            </p>

            <div className="panel" style={{ marginTop: 24 }}>
              <p className="mono-sm" style={{ marginBottom: 10 }}>
                Been before?
              </p>
              <p className="body-sm">
                Sign in with the same email and the briefs you posted, the work you applied for and the crews
                you are in are already waiting.
              </p>
              <div style={{ marginTop: 14 }}>
                <Link to={loginHref} className="btn btn--ghost btn--sm">
                  Sign in to my profile <ArrowRight size={13} />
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
                <h3 className="display d-3">You're in.</h3>
                <p className="body-sm">
                  Thanks, {form.name.split(" ")[0]}. In the live network this is where the confirmation lands
                  in your inbox. Here, everything is already unlocked. Find a brief or start a crew.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link to="/works" className="btn btn--flare">
                    Find my first brief <ArrowRight size={14} />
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
                    Sign up to {YPC.full}
                  </h3>
                </div>

                <div className="form-grid">
                  <div className="field">
                    <label className="field__label" htmlFor="s-name">
                      Full name
                    </label>
                    <input
                      id="s-name"
                      ref={nameRef}
                      className="input"
                      value={form.name}
                      onChange={set("name")}
                      placeholder="Karma Dorji"
                      autoComplete="name"
                      required
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "s-name-error" : undefined}
                    />
                    {errors.name && (
                      <p className="field__error" id="s-name-error">
                        <span aria-hidden="true">!</span>
                        {errors.name}
                      </p>
                    )}
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="s-email">
                      Email
                    </label>
                    <input
                      id="s-email"
                      ref={emailRef}
                      className="input"
                      type="email"
                      value={form.email}
                      onChange={set("email")}
                      placeholder="karma@example.bt"
                      autoComplete="email"
                      required
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "s-email-error" : undefined}
                    />
                    {errors.email && (
                      <p className="field__error" id="s-email-error">
                        <span aria-hidden="true">!</span>
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div className="field span-2">
                    <label className="field__label" htmlFor="s-role">
                      What brings you in
                    </label>
                    <select id="s-role" className="input" value={form.role} onChange={set("role")}>
                      <option value="freelancer">Freelancer · looking for the next brief</option>
                      <option value="student">Student · building a first portfolio</option>
                      <option value="professional">Professional · employed, curious</option>
                      <option value="business">Business · hiring or briefing work</option>
                      <option value="founder">Founder · building a team</option>
                    </select>
                  </div>

                  <div className="field span-2">
                    <label className="field__label" htmlFor="s-note">
                      One line about what you do (optional)
                    </label>
                    <textarea
                      id="s-note"
                      className="input"
                      value={form.note}
                      onChange={set("note")}
                      placeholder="Front-end developer, two years, looking for a designer to partner with…"
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn--flare btn--lg btn--block" style={{ marginTop: 20 }}>
                  Create my profile · free <span className="btn__arw">→</span>
                </button>
                <p className="form-note">
                  {user ? (
                    <>You are signed in as {user.name}. Submitting updates that profile.</>
                  ) : (
                    <>
                      Already have a profile?{" "}
                      <Link to={loginHref} style={{ color: "var(--bone)", textDecoration: "underline" }}>
                        Sign in
                      </Link>{" "}
                      instead of making a second one.
                    </>
                  )}
                </p>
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
