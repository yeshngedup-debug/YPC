import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import type { CrewKind } from "../lib/domain/boardModel";
import { CrewCard } from "../components/CrewCard";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Plus, Rocket, Search, Users } from "../components/Icons";

type Filter = "all" | CrewKind;

export function Crews() {
  const { crews } = useBoard();
  const [kind, setKind] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [openOnly, setOpenOnly] = useState(true);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return crews.filter((c) => {
      if (openOnly && c.seats < 1) return false;
      if (kind !== "all" && c.kind !== kind) return false;
      if (!needle) return true;
      return [c.name, c.tagline, c.idea, c.district, ...c.offer, ...c.needs]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [crews, kind, q, openOnly]);

  const seats = crews.reduce((n, c) => n + c.seats, 0);
  const startups = crews.filter((c) => c.kind === "startup").length;

  return (
    <>
      <section className="page-head page-head--compact" style={headImg(IMG.crews)}>
        <span className="page-head__ghost" aria-hidden="true">
          Crews
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Crews &amp; startups
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {crews.length} crews · {seats} open seats
          </p>
          <h1 className="page-head__title display">
            Nobody builds
            <br />
            <span className="flare">alone.</span>
          </h1>
          <p className="page-head__lead">
            A crew takes briefs together and splits the invoice. A startup is a crew with an idea and a
            deadline. Find one that needs your skill, or start your own and recruit the piece you are
            missing.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <Link to="/crews/new" className="btn btn--flare">
              Start a crew <Plus size={14} />
            </Link>
            <Link to="/works" className="btn btn--ghost">
              Browse briefs
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="board-toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Search crews, skills, districts…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search crews"
              />
            </div>
            <div className="board-stats">
              <span>
                <b>{crews.length}</b> crews
              </span>
              <span>
                <b>{startups}</b> startups
              </span>
              <span>
                <b>{seats}</b> seats open
              </span>
            </div>
          </div>

          <div className="filters" role="group" aria-label="Filter crews">
            <button className="chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
              Everything
            </button>
            <button className="chip" aria-pressed={kind === "crew"} onClick={() => setKind("crew")}>
              Crews
            </button>
            <button className="chip" aria-pressed={kind === "startup"} onClick={() => setKind("startup")}>
              Startups
            </button>
            <button
              className="chip chip--toggle"
              aria-pressed={openOnly}
              onClick={() => setOpenOnly((v) => !v)}
            >
              Open seats only
            </button>
          </div>

          {rows.length > 0 ? (
            <div className="crew-grid">
              {rows.map((c, i) => (
                <CrewCard key={c.id} crew={c} index={i % 3} />
              ))}
            </div>
          ) : (
            <Reveal className="board-empty">
              <span className="board-empty__icon">
                <Users size={22} />
              </span>
              <h2 className="display d-3">No crew matches that.</h2>
              <p className="body-sm" style={{ maxWidth: "44ch" }}>
                Every crew here started with one person and a missing skill. If the one you want does not
                exist yet, that is the signal to start it.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setQ("");
                    setKind("all");
                    setOpenOnly(false);
                  }}
                >
                  Clear filters
                </button>
                <Link to="/crews/new" className="btn btn--flare btn--sm">
                  Start a crew
                </Link>
              </div>
            </Reveal>
          )}

          <div className="two-col" style={{ marginTop: 40 }}>
            <Reveal className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Crew
                  </p>
                  <h3 className="panel__title">A standing team for briefs.</h3>
                </div>
                <Users size={18} style={{ color: "var(--flare)" }} />
              </div>
              <p className="body-sm" style={{ marginBottom: 16 }}>
                Crews work when the split is agreed before the work. One lead, scoped slices, one invoice.
                Take a brief as a crew and the board records it against the crew, not one name.
              </p>
              <Link to="/crews/new?kind=crew" className="link-arrow">
                Start a crew <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>

            <Reveal delay={1} className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Startup
                  </p>
                  <h3 className="panel__title">A crew with a bet attached.</h3>
                </div>
                <Rocket size={18} style={{ color: "var(--volt)" }} />
              </div>
              <p className="body-sm" style={{ marginBottom: 16 }}>
                A startup crew is recruiting for equity, not a fee. Say what you have, what you need and what
                a co-founder gets. Vague "idea guys" get ignored; a pilot and a customer do not.
              </p>
              <Link to="/crews/new?kind=startup" className="link-arrow">
                Post a startup <ArrowRight size={12} className="link-arrow__arw" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
