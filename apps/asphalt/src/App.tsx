import { useEffect } from "react";
import { Link, matchPath, useRouter } from "./lib/router";
import { YPC } from "./lib/data";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Events } from "./pages/Events";
import { EventDetail } from "./pages/EventDetail";
import { Routes } from "./pages/Routes";
import { Leaderboard } from "./pages/Leaderboard";
import { Photos } from "./pages/Photos";
import { Guide } from "./pages/Guide";
import { Join } from "./pages/Join";
import { ArrowRight } from "./components/Icons";

const TITLES: Record<string, string> = {
  "/": "YPC — Find Work. Build Teams. Create Startups.",
  "/events": "Sessions — YPC",
  "/routes": "Roadmaps — YPC",
  "/leaderboard": "Build board — YPC",
  "/photos": "Gallery — YPC",
  "/guide": "Start here — YPC",
  "/join": "Join — YPC",
};

function NotFound() {
  return (
    <section className="page-head" style={{ minHeight: "60vh", display: "grid", alignItems: "center" }}>
      <span className="page-head__ghost" aria-hidden="true">
        404
      </span>
      <div className="shell page-head__inner">
        <p className="eyebrow eyebrow--flare">
          <span className="eyebrow__tick" /> Off the map
        </p>
        <h1 className="page-head__title display">
          Page
          <br />
          <span className="flare">not found.</span>
        </h1>
        <p className="page-head__lead">
          This page is not part of the YPC loop. Head back to the start and pick a session.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          <Link to="/" className="btn btn--flare">
            Back to the start <ArrowRight size={14} />
          </Link>
          <Link to="/events" className="btn btn--ghost">
            Session calendar
          </Link>
        </div>
      </div>
    </section>
  );
}

export function App() {
  const { path } = useRouter();

  const eventMatch = matchPath("/events/:id", path);

  let page = <NotFound />;
  if (path === "/") page = <Home />;
  else if (path === "/events") page = <Events />;
  else if (eventMatch) page = <EventDetail id={eventMatch.id} />;
  else if (path === "/routes") page = <Routes />;
  else if (path === "/leaderboard") page = <Leaderboard />;
  else if (path === "/photos") page = <Photos />;
  else if (path === "/guide") page = <Guide />;
  else if (path === "/join") page = <Join />;

  useEffect(() => {
    const next = TITLES[path] ?? (eventMatch ? `Session — ${YPC.full}` : `Not found — ${YPC.full}`);
    document.title = next;
  }, [path, eventMatch]);

  return <Layout>{page}</Layout>;
}
