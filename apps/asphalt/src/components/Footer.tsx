import { Link } from "../lib/router";
import { YPC } from "../lib/content";
import { LogoMark } from "./Icons";

const LINKS = [
  { to: "/works", label: "Work board" },
  { to: "/talent", label: "People" },
  { to: "/works/new", label: "Post a brief" },
  { to: "/crews", label: "Crews & startups" },
  { to: "/crews/new", label: "Start a crew" },
  { to: "/signup", label: "Sign up free" },
  { to: "/login", label: "Sign in" },
];

const STEPS = [
  { d: "01", n: "A brief goes up" },
  { d: "02", n: "People and crews apply" },
  { d: "03", n: "The poster picks" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__grid">
          <div className="footer-brand">
            <Link to="/" className="brand" aria-label={`${YPC.full} · home`}>
              <span className="brand__mark">
                <LogoMark size={17} />
              </span>
              <span className="brand__word">
                {YPC.name}
                <span className="brand__slice">{YPC.slice}</span>
              </span>
            </Link>
            <p>
              A work board for {YPC.city}. Businesses post a brief, builders and crews apply, and the
              poster picks the fit. Crews form here too, for paid work and for their own ideas.
            </p>
            <div className="footer-days">
              <span>POST</span>
              <span>APPLY</span>
              <span>BUILD</span>
            </div>
          </div>

          <div>
            <p className="footer-col__title">How it works</p>
            <ul className="footer-list footer-list--runs">
              {STEPS.map((s) => (
                <li key={s.d}>
                  <b>{s.d}</b>
                  <span>{s.n}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="footer-col__title">YPC</p>
            <ul className="footer-list">
              {LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer__bar">
          <span>
            © {new Date().getFullYear()} {YPC.full} · {YPC.city}
          </span>
          <span>No commission · terms agreed with the poster</span>
          <span>Photos: Pexels and Unsplash</span>
        </div>
      </div>
    </footer>
  );
}
