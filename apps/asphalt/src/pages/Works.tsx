import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { CATEGORIES, type WorkCategory } from "../lib/domain/boardModel";
import { WorkCard } from "../components/WorkCard";
import { Reveal } from "../components/Reveal";
import { Briefcase, Plus, Search, Users } from "../components/Icons";

type Filter = "all" | WorkCategory;
type Sort = "newest" | "budget" | "closing";

const SORTS: { id: Sort; label: string }[] = [
  { id: "newest", label: "Newest" },
  { id: "budget", label: "Top budget" },
  { id: "closing", label: "Closing soon" },
];

export function Works() {
  const { works, openWorks } = useBoard();
  const [cat, setCat] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [openOnly, setOpenOnly] = useState(true);
  const [sort, setSort] = useState<Sort>("newest");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const matched = works.filter((w) => {
      if (openOnly && w.awardedTo) return false;
      if (cat !== "all" && w.category !== cat) return false;
      if (!needle) return true;
      return [w.title, w.org, w.blurb, w.district, ...w.skills]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });

    const by: Record<Sort, (a: (typeof matched)[number], b: (typeof matched)[number]) => number> = {
      newest: (a, b) => +new Date(b.postedAt) - +new Date(a.postedAt),
      budget: (a, b) => b.budgetMax - a.budgetMax,
      closing: (a, b) => +new Date(a.dueAt) - +new Date(b.dueAt),
    };
    return [...matched].sort(by[sort]);
  }, [works, cat, q, openOnly, sort]);

  const teamMode = openWorks.filter((w) => w.mode !== "solo").length;

  return (
    <>
      <section className="page-head page-head--compact" style={headImg(IMG.works)}>
        <span className="page-head__ghost" aria-hidden="true">
          Briefs
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Work board
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {openWorks.length} open briefs · posted across Bhutan
          </p>
          <h1 className="page-head__title display">
            Open briefs.
            <br />
            <span className="flare">Apply for the ones that fit.</span>
          </h1>
          <p className="page-head__lead">
            Design, websites, apps, film and startup builds posted by businesses and members. Apply on your
            own, or bring a crew and apply together. The poster reads every application and picks who does the
            work. Posting is free and always will be.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <Link to="/works/new" className="btn btn--flare">
              Post a brief <Plus size={14} />
            </Link>
            <Link to="/crews" className="btn btn--ghost">
              Find a crew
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
                placeholder="Search briefs, skills, districts…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search the work board"
              />
            </div>
            <div className="board-stats">
              <span>
                <b>{openWorks.length}</b> open
              </span>
              <span>
                <b>{teamMode}</b> team-friendly
              </span>
              <span>
                <b>Nu 0</b> to post
              </span>
            </div>
          </div>

          <div className="filters" role="group" aria-label="Filter briefs">
            <button
              className="chip"
              aria-pressed={cat === "all"}
              onClick={() => setCat("all")}
            >
              All work
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className="chip"
                aria-pressed={cat === c.id}
                onClick={() => setCat(c.id)}
              >
                {c.label}
              </button>
            ))}
            <button
              className="chip chip--toggle"
              aria-pressed={openOnly}
              onClick={() => setOpenOnly((v) => !v)}
            >
              Open only
            </button>
            <div className="seg filters__sort" role="group" aria-label="Sort briefs">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  className="chip"
                  aria-pressed={sort === s.id}
                  onClick={() => setSort(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {rows.length > 0 ? (
            <div className="work-grid">
              {rows.map((w, i) => (
                <WorkCard key={w.id} work={w} index={i % 3} />
              ))}
            </div>
          ) : (
            <Reveal className="board-empty">
              <span className="board-empty__icon">
                <Briefcase size={22} />
              </span>
              <h2 className="display d-3">Nothing matches that.</h2>
              <p className="body-sm" style={{ maxWidth: "44ch" }}>
                Try a broader search, clear the category, or post the brief you were looking for. The board
                is only as good as what people put on it.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setQ("");
                    setCat("all");
                    setOpenOnly(false);
                  }}
                >
                  Clear filters
                </button>
                <Link to="/works/new" className="btn btn--flare btn--sm">
                  Post a brief
                </Link>
              </div>
            </Reveal>
          )}

          <div className="two-col" style={{ marginTop: 40 }}>
            <Reveal className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> For businesses
                  </p>
                  <h3 className="panel__title">Have work? Put it on the board.</h3>
                </div>
                <Briefcase size={18} style={{ color: "var(--flare)" }} />
              </div>
              <p className="body-sm" style={{ marginBottom: 16 }}>
                A scoped brief with a real budget gets good applications faster than a vague one. Name the
                deliverable, the deadline and the range you can actually pay. Then pick from everyone who
                applies, or approach someone from the talent list. No commission, no listing fee.
              </p>
              <Link to="/works/new" className="link-arrow">
                Post a brief <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>

            <Reveal delay={1} className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> For builders
                  </p>
                  <h3 className="panel__title">No crew yet? Borrow one.</h3>
                </div>
                <Users size={18} style={{ color: "var(--volt)" }} />
              </div>
              <p className="body-sm" style={{ marginBottom: 16 }}>
                A brief that needs a team is not a closed door. Find a crew that is already recruiting, or
                start one with the skill you have and the skill you are missing.
              </p>
              <Link to="/crews" className="link-arrow">
                Browse crews <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
