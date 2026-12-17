import { useEffect } from "react";
import { Link, matchPath, useRouter } from "./lib/router";
import { YPC } from "./lib/brand";
import { useUser } from "./lib/stores/session";
import { Layout } from "./components/Layout";
import { MemberGate } from "./components/MemberGate";
import { Home } from "./pages/Home";
import { SignUp } from "./pages/SignUp";
import { Login } from "./pages/Login";
import { Works } from "./pages/Works";
import { WorkDetail } from "./pages/WorkDetail";
import { PostWork } from "./pages/PostWork";
import { Crews } from "./pages/Crews";
import { CrewDetail } from "./pages/CrewDetail";
import { CreateCrew } from "./pages/CreateCrew";
import { MyBoard } from "./pages/MyBoard";
import { Profile } from "./pages/Profile";
import { Talent } from "./pages/Talent";
import { ArrowRight } from "./components/Icons";

const TITLES: Record<string, string> = {
  "/": "YPC · Find Work. Build Teams. Create Startups.",
  "/works": "Work board · YPC",
  "/works/new": "Post a brief · YPC",
  "/crews": "Crews & startups · YPC",
  "/crews/new": "Start a crew · YPC",
  "/talent": "People · YPC",
  "/me": "My board · YPC",
  "/me/profile": "Your profile · YPC",
  "/signup": "Sign up · YPC",
  "/login": "Sign in · YPC",
};

function NotFound() {
  return (
    <section className="page-head" style={{ minHeight: "60vh", display: "grid", alignItems: "center" }}>
      <span className="page-head__ghost" aria-hidden="true">
        404
      </span>
      <div className="shell page-head__inner">
        <p className="eyebrow eyebrow--flare">
          <span className="eyebrow__tick" /> Off the board
        </p>
        <h1 className="page-head__title display">
          Page
          <br />
          <span className="flare">not found.</span>
        </h1>
        <p className="page-head__lead">
          This address is not on the board. Head back and pick a brief, a crew or your own board.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          <Link to="/" className="btn btn--flare">
            Back to the start <ArrowRight size={14} />
          </Link>
          <Link to="/works" className="btn btn--ghost">
            The work board
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Sends `/join` — the old single-page address — to the sign-up page. */
function Redirect({ to }: { to: string }) {
  const { query, navigate } = useRouter();
  useEffect(() => {
    const qs = query.toString();
    navigate(qs ? `${to}?${qs}` : to, { replace: true });
  }, [navigate, query, to]);
  return null;
}

/** Returns the page for a path, or null when nothing matches (404). */
function renderRoute(
  path: string,
  workMatch: Record<string, string> | null,
  crewMatch: Record<string, string> | null,
) {
  if (path === "/") return <Home />;
  if (path === "/works") return <Works />;
  if (path === "/works/new") return <PostWork />;
  if (workMatch) return <WorkDetail id={workMatch.id} />;
  if (path === "/crews") return <Crews />;
  if (path === "/crews/new") return <CreateCrew />;
  if (crewMatch) return <CrewDetail id={crewMatch.id} />;
  if (path === "/talent") return <Talent />;
  if (path === "/me/profile") return <Profile />;
  if (path === "/me") return <MyBoard />;
  if (path === "/signup") return <SignUp />;
  if (path === "/login") return <Login />;
  if (path === "/join") return <Redirect to="/signup" />;
  return null;
}

export function App() {
  const { path } = useRouter();
  const { user } = useUser();

  const workMatch = matchPath("/works/:id", path);
  const crewMatch = matchPath("/crews/:id", path);

  // Three routes are public: the landing page and the two auth pages. Every
  // other route — the work board, crews and my board — needs a member profile,
  // because posting, applying and joining are all tied to a name. An unknown
  // path still gets the 404, so the gate never hides a real dead link. The old
  // `/join` address is public too, purely so its redirect can run.
  const matched = renderRoute(path, workMatch, crewMatch);
  const isPublic =
    path === "/" || path === "/signup" || path === "/login" || path === "/join";

  const page =
    matched === null ? <NotFound /> : !isPublic && !user ? <MemberGate path={path} /> : matched;

  useEffect(() => {
    const next =
      TITLES[path] ??
      (workMatch
        ? `Brief · ${YPC.full}`
        : crewMatch
          ? `Crew · ${YPC.full}`
          : `Not found · ${YPC.full}`);
    document.title = next;
  }, [path, workMatch, crewMatch]);

  return <Layout>{page}</Layout>;
}
