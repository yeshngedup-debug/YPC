import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { ArrowRight } from "./Icons";

interface Gate {
  ghost: string;
  crumb: string;
  head: string;
  flare: string;
  lead: string;
  img: string;
}

const FACTS = ["Free forever", "No card", "Stored in your browser"];

function gateFor(path: string): Gate {
  if (path === "/me")
    return {
      ghost: "You",
      crumb: "My board",
      head: "Your board",
      flare: "needs a name.",
      lead: "Sign in to see the briefs you posted and who applied, the work you are applying for, the crews you are in and the briefs you saved. Everything is stored in this browser.",
      img: IMG.me,
    };

  if (path === "/works/new")
    return {
      ghost: "Post",
      crumb: "Post a brief",
      head: "A name",
      flare: "first.",
      lead: "Posting is free, but the board needs to know who is behind the brief. Create a profile (a minute, no card) and the form is yours.",
      img: IMG.postWork,
    };

  if (path === "/works")
    return {
      ghost: "Briefs",
      crumb: "Briefs",
      head: "The board is",
      flare: "members only.",
      lead: "Every brief posted to the network lives here: the budget in Ngultrum, the district, the deadline and who is applying. Put a name down and the board opens.",
      img: IMG.works,
    };

  if (path.startsWith("/works/"))
    return {
      ghost: "Brief",
      crumb: "Briefs",
      head: "This brief is",
      flare: "for members.",
      lead: "The full brief, the budget and the applications on it open with a profile. Free, one minute, and you land back on this brief.",
      img: IMG.works,
    };

  if (path === "/crews/new")
    return {
      ghost: "Crew",
      crumb: "Crews",
      head: "Start it",
      flare: "with a name.",
      lead: "A crew needs a lead, a district and a name before anyone can join it. Put yours down and you are on the crew page a minute later.",
      img: IMG.createCrew,
    };

  if (path === "/talent")
    return {
      ghost: "People",
      crumb: "People",
      head: "The people",
      flare: "are behind a name.",
      lead: "Every member who put their skills on a profile: what they do, what they charge and what is open that fits them. A profile opens the list and adds yours to it.",
      img: IMG.crews,
    };

  if (path === "/crews")
    return {
      ghost: "Crews",
      crumb: "Crews",
      head: "Crews sit",
      flare: "behind a name.",
      lead: "Crews, startups and the people looking for a co-founder. Members see the open seats, the recruiting notes and who to ask before they join.",
      img: IMG.crews,
    };

  if (path.startsWith("/crews/"))
    return {
      ghost: "Crew",
      crumb: "Crews",
      head: "This crew is",
      flare: "for members.",
      lead: "Members, open seats, invites and the briefs the crew is chasing. A profile opens all of it, and puts you on the page if you join.",
      img: IMG.crews,
    };

  return {
    ghost: "YPC",
    crumb: "Members",
    head: "This page is",
    flare: "for members.",
    lead: "The network opens with a profile. Free, one minute, and everything you came for is one click away.",
    img: IMG.hero,
  };
}

export function MemberGate({ path }: { path: string }) {
  const gate = gateFor(path);
  const next = `/signup?next=${encodeURIComponent(path)}`;
  const signIn = `/login?next=${encodeURIComponent(path)}`;

  return (
    <section className="page-head gate" style={headImg(gate.img)}>
      <span className="page-head__ghost" aria-hidden="true">
        {gate.ghost}
      </span>
      <div className="shell page-head__inner">
        <p className="crumb">
          <Link to="/">Home</Link> / {gate.crumb}
        </p>
        <p className="eyebrow eyebrow--flare">
          <span className="eyebrow__tick" /> Members only
        </p>
        <h1 className="page-head__title display">
          {gate.head}
          <br />
          <span className="flare">{gate.flare}</span>
        </h1>
        <p className="page-head__lead">{gate.lead}</p>
        <div className="gate-actions">
          <Link to={next} className="btn btn--flare">
            Create a profile · free <ArrowRight size={14} />
          </Link>
          <Link to={signIn} className="btn btn--ghost">
            I have a profile · sign in
          </Link>
          <Link to="/" className="btn btn--ghost">
            Back to the start
          </Link>
        </div>
        <p className="gate-facts">
          {FACTS.map((f) => (
            <span key={f}>{f}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
