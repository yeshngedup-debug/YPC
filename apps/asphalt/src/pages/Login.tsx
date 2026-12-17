import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useRouter } from "../lib/router";
import { YPC } from "../lib/brand";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useMembers } from "../lib/stores/members";
import { useUser } from "../lib/stores/session";
import { showToast } from "../lib/stores/toast";
import { safeNext } from "../lib/utils/safeNext";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Check } from "../components/Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Login() {
  const { user, signIn, signOut } = useUser();
  const { members, find } = useMembers();
  const { query, navigate } = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [missed, setMissed] = useState(false);

  const next = safeNext(query.get("next"));
  const signupHref = next ? `/signup?next=${encodeURIComponent(next)}` : "/signup";
  const backHref = next ?? "/me";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setMissed(false);
      setError("That email does not look right. Check it and try again.");
      return;
    }
    const member = find(email);
    if (!member) {
      setError("No profile with that email in this browser yet.");
      setMissed(true);
      return;
    }
    setError("");
    setMissed(false);
    signIn(member.name, member.email);
    const first = member.name.split(" ")[0];
    showToast(`Welcome back, ${first}.`);
    navigate(backHref, { replace: true });
  };

  return (
    <>
      <section className="auth-page" style={headImg(IMG.login)}>
        <span className="page-head__ghost" aria-hidden="true">
          In
        </span>
        <div className="shell auth-shell">
          <p className="crumb">
            <Link to="/">Home</Link> / Sign in
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Members
          </p>
          <h1 className="page-head__title display">
            Welcome
            <br />
            <span className="flare">back.</span>
          </h1>
          <p className="page-head__lead">
            Sign in with the email you joined with and the network opens again: the board, the crews and
            your own board, all exactly as you left them.
          </p>

          <Reveal className="form-card" style={{ marginTop: 10 }}>
            {user ? (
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
                <h2 className="display d-3">You're already in.</h2>
                <p className="body-sm">
                  Signed in as {user.name} ({user.email}). Everything behind the gate is open.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link to={backHref} className="btn btn--flare">
                    {next && next !== "/me" ? "Back to the page" : "My board"} <ArrowRight size={14} />
                  </Link>
                  <button className="btn btn--ghost" onClick={signOut}>
                    Sign out
                  </button>
                </div>
                <p className="form-note">
                  Signing out ends the session in this browser. Your profile stays saved, so the same email
                  signs you back in.
                </p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div style={{ marginBottom: 20 }}>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Sign in
                  </p>
                  <h2 className="display d-3" style={{ marginTop: 8 }}>
                    One field.
                  </h2>
                  <p className="body-sm" style={{ marginTop: 10 }}>
                    Enter the email you signed up with. No password to forget. This build keeps your profile
                    in this browser and finds it again by email.
                  </p>
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="l-email">
                    Email
                  </label>
                  <input
                    id="l-email"
                    className="input"
                    type="email"
                    value={email}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="karma@example.bt"
                    autoComplete="email"
                    autoFocus
                  />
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
                  Sign in <span className="btn__arw">→</span>
                </button>

                {missed ? (
                  <p className="form-note">
                    Nothing saved under that email.{" "}
                    <Link to={signupHref} style={{ color: "var(--bone)", textDecoration: "underline" }}>
                      Create a profile
                    </Link>{" "}
                    and you land right back here.
                  </p>
                ) : (
                  <p className="form-note">
                    First time here?{" "}
                    <Link to={signupHref} style={{ color: "var(--bone)", textDecoration: "underline" }}>
                      Sign up free
                    </Link>{" "}
                    in a minute, no card.{" "}
                    {members.length === 0 && "This browser has no profiles saved yet."}
                  </p>
                )}
              </form>
            )}
          </Reveal>

          {!user && (
            <div className="panel" style={{ marginTop: 18 }}>
              <p className="mono-sm" style={{ marginBottom: 10 }}>
                {YPC.city} · {members.length} profile{members.length === 1 ? "" : "s"} in this browser
              </p>
              <p className="body-sm">
                The board is free and it stays free. A profile only exists so a brief knows whose it is and a
                poster knows who applied.
              </p>
              <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                <Link to="/" className="btn btn--ghost btn--sm">
                  Back to the start
                </Link>
                <Link to="/works" className="btn btn--ghost btn--sm">
                  The work board
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
