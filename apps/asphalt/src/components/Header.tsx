import { useEffect, useState } from "react";
import { Link, useRouter } from "../lib/router";
import { YPC } from "../lib/data";
import { useUser } from "../lib/store";
import { LogoMark } from "./Icons";

const NAV = [
  { to: "/events", label: "Sessions" },
  { to: "/routes", label: "Roadmaps" },
  { to: "/leaderboard", label: "Builders" },
  { to: "/photos", label: "Gallery" },
  { to: "/guide", label: "Start here" },
];

export function Header() {
  const { path } = useRouter();
  const { user, signOut } = useUser();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (to: string) => path === to || path.startsWith(`${to}/`);

  return (
    <>
      <header className="site-header">
        <div className="shell site-header__inner">
          <Link to="/" className="brand" aria-label={`${YPC.full} — home`}>
            <span className="brand__mark">
              <LogoMark size={17} />
            </span>
            <span className="brand__word">
              {YPC.name}
              <span className="brand__slice">{YPC.slice}</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="nav__link"
                aria-current={isActive(n.to) ? "page" : undefined}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            <button className="signin-btn" onClick={() => (user ? signOut() : undefined)}>
              {user ? `${user.name.split(" ")[0]} · out` : "Sign in"}
            </button>
            <Link to="/join" className="btn btn--flare btn--sm">
              Join — free
            </Link>
            <button
              className="burger"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="burger__lines">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="mobile-menu" id="mobile-menu">
          {NAV.map((n, i) => (
            <Link
              key={n.to}
              to={n.to}
              className="mobile-menu__link"
              aria-current={isActive(n.to) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="mobile-menu__idx">0{i + 1}</span>
              {n.label}
            </Link>
          ))}
          <div className="mobile-menu__foot">
            <Link to="/join" className="btn btn--flare btn--lg btn--block" onClick={() => setOpen(false)}>
              Create your profile — free
            </Link>
            <button className="btn btn--ghost btn--block" onClick={() => setOpen(false)}>
              {user ? `Signed in as ${user.name}` : "Sign in"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
