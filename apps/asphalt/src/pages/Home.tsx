import { useMemo } from "react";
import { Link } from "../lib/router";
import { YPC } from "../lib/brand";
import { IMG } from "../lib/images";
import { useBoard } from "../lib/stores/board";
import { budgetLabel, categoryOf } from "../lib/domain/boardModel";
import { WorkCard } from "../components/WorkCard";
import { CrewCard } from "../components/CrewCard";
import { srcSet } from "../lib/utils/responsiveImage";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Briefcase, Plus, Send, UserPlus, Users } from "../components/Icons";

const STEPS = [
  {
    n: "01",
    t: "A brief goes up",
    d: "A business or a member writes down the work: what it is, what it pays, when it is due. Free to post, no commission.",
  },
  {
    n: "02",
    t: "People and crews apply",
    d: "A builder applies alone. A crew applies together and names its lead. Every application is a short note and a plan, not a race to click first.",
  },
  {
    n: "03",
    t: "The poster picks the fit",
    d: "The poster reads every application, compares the people and the crews, and chooses who takes the work. Nothing is awarded by speed.",
  },
];

export function Home() {
  const { openWorks, crews } = useBoard();
  const featured = useMemo(() => openWorks.slice(0, 3), [openWorks]);
  const openCrews = useMemo(() => crews.filter((c) => c.seats > 0).slice(0, 2), [crews]);

  return (
    <>
      {/* ------------------------------------------------------------ hero */}
      <section className="hero">
        <div className="hero__media">
          <img
            src={IMG.hero}
            srcSet={srcSet(IMG.hero, [900, 1400, 2000])}
            sizes="100vw"
            alt="A room full of people working together at a long table"
            fetchPriority="high"
            decoding="async"
            width={2000}
            height={1333}
          />
        </div>
        <div className="hero__glow" aria-hidden="true" />

        <div className="shell hero__inner">
          <Reveal className="hero__copy">
            <Link to="/works" className="hero__news">
              <span className="hero__news-tag">How it works</span>
              <span className="hero__news-text">
                Briefs are awarded by fit, not by speed. Posters read every application.
              </span>
              <ArrowRight size={13} />
            </Link>

            <p className="eyebrow eyebrow--flare" style={{ marginTop: 6 }}>
              <span className="eyebrow__tick" /> Work board · {YPC.city} · {YPC.country}
            </p>

            <h1 className="hero__title display d-1">
              <span>Post the work.</span>
              <span>Pick the</span>
              <span className="flare">right hands.</span>
            </h1>

            <p className="hero__sub">
              Businesses and members post briefs: <strong>design, websites, apps, brand, film</strong> and
              startup builds. Builders apply alone or as a crew. The poster reads every application and
              chooses who fits.
            </p>

            <div className="hero__cta">
              <Link to="/works" className="btn btn--flare btn--lg">
                See open briefs <span className="btn__arw">→</span>
              </Link>
              <Link to="/works/new" className="btn btn--ghost btn--lg">
                Post a brief · free
              </Link>
              <span className="hero__cta-note">Free to post · no commission</span>
            </div>
          </Reveal>

          {/* what is on the board right now */}
          <Reveal delay={1}>
            <div className="next-card board-live">
              <div className="next-card__top">
                <span className="next-card__flag">On the board</span>
                <span className="next-card__badge">{openWorks.length} open</span>
              </div>

              <h2 className="next-card__title">
                {openWorks.length > 0 ? "Open briefs" : "The board is clear"}
              </h2>

              <div className="board-live__list">
                {featured.map((w) => (
                  <Link to={`/works/${w.id}`} className="board-live__row" key={w.id}>
                    <span className="board-live__title">{w.title}</span>
                    <span className="board-live__meta">
                      {categoryOf(w.category).label} · {budgetLabel(w)}
                    </span>
                  </Link>
                ))}
                {featured.length === 0 && (
                  <p className="body-sm" style={{ color: "var(--muted)" }}>
                    Every brief has been awarded. Post the next one.
                  </p>
                )}
              </div>

              {/* Two solid-flare controls shared the first fold — this one and
                  the hero's "See open briefs" — and both pointed at the same
                  board. DESIGN.md §1 allows one per viewport: the hero keeps
                  the flare because it is the page's action, and the card's door
                  is drawn as the outline it is, so the card no longer competes
                  with the button it duplicates. */}
              <Link to="/works" className="btn btn--ghost btn--block">
                Browse the board <span className="btn__arw">→</span>
              </Link>

              <p className="mono-sm" style={{ textAlign: "center" }}>
                {crews.length} crews · applying takes a minute
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------- how it works */}
      <section className="section">
        <div className="shell split-diag">
          <Reveal className="frameshot">
            <div className="frameshot__plate" aria-hidden="true" />
            <div className="frameshot__img">
              <img
            src={IMG.firstTimer}
            srcSet={srcSet(IMG.firstTimer, [600, 1000, 1400])}
            sizes="(max-width: 900px) 92vw, 560px"
            alt="Builders working through a brief together"
            loading="lazy"
            decoding="async"
            width={1400}
            height={933}
          />
            </div>
            <span className="frameshot__badge">Applications · not a race</span>
          </Reveal>

          <Reveal delay={1}>
            <p className="eyebrow">
              <span className="eyebrow__tick" /> How the board works
            </p>
            {/* The break after "by" used to be left to the wrap, and "clicking
                first." at 86px needs 856px in a 674px column: it split after
                "clicking" and left "FIRST." alone on the third line. Three
                explicit lines keep the sentence intact and hand the final
                clause — the one that carries the flare — a line of its own. */}
            <h2 className="display d-2" style={{ marginBlock: "14px 16px" }}>
              Nobody wins
              <br />
              a brief by
              <br />
              <span className="flare">clicking first.</span>
            </h2>
            <p className="lead" style={{ marginBottom: 24 }}>
              A brief is not a ticket that disappears the moment someone touches it. It stays open while
              people apply and the poster decides.
            </p>

            <div className="steps">
              {STEPS.map((s) => (
                <div className="step" key={s.n}>
                  <span className="step__num">{s.n}</span>
                  <div>
                    <p className="step__title">{s.t}</p>
                    <p className="step__text">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
              <Link to="/works" className="btn btn--bone">
                Find a brief <span className="btn__arw">→</span>
              </Link>
              <Link to="/crews" className="btn btn--ghost">
                <Users size={14} /> Bring a crew instead
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------ marquee band */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-band__track">
          {[0, 1].map((dup) => (
            <div style={{ display: "flex" }} key={dup}>
              {["Post a brief", "Apply solo", "Apply as a crew", "Poster picks", "Split it properly", "No commission", "Free to post"].map(
                (w) => (
                  <span className="marquee-band__item" key={w + dup}>
                    <b>{w}</b> <span style={{ color: "var(--flare)" }}>✦</span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------ work board */}
      <section className="section" id="work-board">
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              {/* The eyebrow used to read "Open now · the work board" above a
                  headline that already says "Real briefs." — a second, quieter
                  label for the same fact, and the fifth such label on the page.
                  The section opens on the headline now; the count on the board
                  itself carries "open", and the filter row carries "only". */}
              <h2 className="display d-2">
                Real briefs.
                <br />
                <span className="stroke stroke--thin">Real budgets.</span>
              </h2>
            </div>
            <p className="lead" style={{ maxWidth: "40ch" }}>
              Small businesses and members post work here: websites, identity, film, apps and startup
              builds. Apply on your own, or apply as a crew and split it properly.
            </p>
          </Reveal>

          {featured.length > 0 ? (
            <div className="work-grid">
              {featured.map((w, i) => (
                <WorkCard work={w} index={i} key={w.id} />
              ))}
            </div>
          ) : (
            <Reveal className="board-empty">
              <span className="board-empty__icon">
                <Briefcase size={22} />
              </span>
              <h3 className="display d-3">The board is clear.</h3>
              <p className="body-sm">Every open brief has been awarded. Post the next one.</p>
            </Reveal>
          )}

          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              alignItems: "center",
              marginTop: 26,
            }}
          >
            <Link to="/works" className="btn btn--flare">
              See every brief <ArrowRight size={14} />
            </Link>
            <Link to="/works/new" className="btn btn--ghost">
              <Plus size={14} /> Post a brief · free
            </Link>
            <Link to="/crews" className="mono-sm link-underline">
              Or find a crew →
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- crews */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <h2 className="display d-2">
                Build a crew.
                <br />
                <span className="stroke stroke--thin">Or build your own thing.</span>
              </h2>
            </div>
            <p className="lead" style={{ maxWidth: "40ch" }}>
              A crew forms to apply for paid briefs together, and can hold as many briefs as it can deliver
              at once. A startup forms around its own idea. Both start the same way: a name, a district, a
              list of who you need.
            </p>
          </Reveal>

          {openCrews.length > 0 && (
            <div className="crew-grid">
              {openCrews.map((c, i) => (
                <CrewCard crew={c} index={i} key={c.id} />
              ))}
              {/* The heading promises "or build your own thing" and the row had
                  no door for it — two cards left a third of the grid empty. */}
              {openCrews.length % 3 !== 0 && (
                <Reveal delay={openCrews.length}>
                  <Link to="/crews/new" className="slot-cta">
                    <div>
                      <p className="slot-cta__kicker">Your own</p>
                      <p className="slot-cta__title">
                        Start a crew
                        <br />
                        or a startup.
                      </p>
                      <p className="slot-cta__note">
                        A name, a district, a list of who you need. The briefs are already open.
                      </p>
                    </div>
                    <span className="slot-cta__go">
                      Start one <ArrowRight size={13} />
                    </span>
                  </Link>
                </Reveal>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 26 }}>
            <Link to="/crews" className="btn btn--flare">
              See every crew <ArrowRight size={14} />
            </Link>
            <Link to="/crews/new" className="btn btn--ghost">
              <UserPlus size={14} /> Start one
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- join CTA */}
      <section className="member-cta">
        <span className="member-cta__watermark" aria-hidden="true">
          YPC
        </span>
        <div className="shell member-cta__inner">
          <p className="member-cta__eyebrow">
            <span className="eyebrow__tick" /> A profile · free · one minute
          </p>
          <h2 className="member-cta__title">
            Post it, apply,
            <br />
            or bring a crew.
          </h2>
          <p className="member-cta__lead">
            A profile is what puts your name on a brief or an application. Post work you need done, apply
            for work you want, or start a crew and go after bigger briefs together.{" "}
            <b>No tiers, no card, no commission.</b>
          </p>
          <div className="member-cta__perks">
            <span className="perk">Post briefs</span>
            <span className="perk">Apply solo or as a crew</span>
            <span className="perk">Read every applicant</span>
            <span className="perk">Agree terms directly</span>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 6 }}>
            <Link to="/signup" className="btn btn--ink btn--lg">
              Create your profile <span className="btn__arw">→</span>
            </Link>
            <Link to="/works" className="btn btn--ghost-ink btn--lg" style={{ borderColor: "rgba(13,13,15,0.35)" }}>
              <Send size={14} /> Browse open briefs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
