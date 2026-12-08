import { Link } from "../lib/router";
import { YPC } from "../lib/data";
import { LogoMark } from "./Icons";

const LINKS = [
  { to: "/events", label: "Session calendar" },
  { to: "/routes", label: "Roadmaps" },
  { to: "/leaderboard", label: "Build board" },
  { to: "/photos", label: "Gallery" },
  { to: "/guide", label: "Start-here guide" },
  { to: "/join", label: "Free profile" },
];

const RUNS = [
  { d: "MON", t: "18:30", n: "Build Night · The Hive" },
  { d: "WED", t: "18:30", n: "Team Match · Druk Hotel" },
  { d: "SAT", t: "10:00", n: "Founder Clinic · Zhilukha" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="site-footer__grid">
          <div className="footer-brand">
            <Link to="/" className="brand" aria-label={`${YPC.full} — home`}>
              <span className="brand__mark">
                <LogoMark size={17} />
              </span>
              <span className="brand__word">
                {YPC.name}
                <span className="brand__slice">{YPC.slice}</span>
              </span>
            </Link>
            <p>
              A builder community for people who like their work honest, their tables mixed and their
              introductions unhurried. Three sessions a week, every week, since {YPC.founded}.
            </p>
            <div className="footer-days">
              <span>MON</span>
              <span>WED</span>
              <span>SAT</span>
            </div>
          </div>

          <div>
            <p className="footer-col__title">This week</p>
            <ul className="footer-list footer-list--runs">
              {RUNS.map((r) => (
                <li key={r.d + r.n}>
                  <b>
                    {r.d} {r.t}
                  </b>
                  <span>{r.n}</span>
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
          <span>All times in Bhutan time (UTC+6)</span>
          <span>Photos via Unsplash · Built as a demo</span>
        </div>
      </div>
    </footer>
  );
}
