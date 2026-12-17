import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { usePeople } from "../lib/stores/people";
import { fitOf, initialsOf } from "../lib/domain/boardModel";
import { Avatar } from "../components/Avatar";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { srcSet } from "../lib/utils/responsiveImage";
import { Reveal } from "../components/Reveal";
import { Briefcase, FileText, Flip, Plus, Search, ShieldCheck, Users } from "../components/Icons";

/** ids can carry an email address, so keep the panel id to plain characters */
const panelId = (id: string) => `talent-${id.replace(/[^a-z0-9_-]/gi, "-")}`;

/** "Nu 4,500 / day" → amount for the stat, unit for its label. */
function rateParts(rate: string) {
  const [amount, unit] = rate.split("/").map((s) => s.trim());
  if (!unit) return { value: amount.replace(/^rate\s+/i, ""), label: "rate" };
  return { value: amount, label: `rate / ${unit}` };
}

/** The stat strip has three narrow columns, so keep each value to its head. */
const firstPart = (value: string) => value.split("·")[0].trim();

/** "From next month" only has room for "Next month" between two dividers. */
const shortStatus = (value: string) => firstPart(value).replace(/^From next /i, "Next ");

/** "Wangdue Phodrang" would ellipsis, so the strip carries the first word. */
const shortPlace = (value: string) => firstPart(value).split(/\s+/)[0];

export function Talent() {
  const { crews, openWorks } = useBoard();
  const { people } = usePeople();
  const [q, setQ] = useState("");
  const [district, setDistrict] = useState("all");
  const [onlyVerified, setOnlyVerified] = useState(false);

  // One card turns at a time: two open cards would fight for the eye, and the
  // back of a card is a read, not a parallel workspace.
  const [flipped, setFlipped] = useState<string | null>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const flipBtn = useRef<HTMLButtonElement | null>(null);
  /** The back holds two reads: the pitch and the paperwork. */
  const [backTab, setBackTab] = useState<"about" | "proof">("about");
  /** A flare that follows the cursor across the front plate. One rAF at a time,
   *  so a fast sweep costs one style write a frame, not one per event. */
  const spot = useRef<number | null>(null);

  useEffect(() => {
    if (!flipped) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const btn = flipBtn.current;
      setFlipped(null);
      btn?.focus();
    };
    // A tap anywhere outside the open card closes it, including on another
    // card, so the grid always has at most one reverse side showing.
    const onDown = (e: PointerEvent) => {
      const card = cards.current.get(flipped);
      if (card && e.target instanceof Node && card.contains(e.target)) return;
      setFlipped(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [flipped]);

  // Narrowing the list can unmount the open card. Leaving the id behind would
  // make that card reappear already turned over when the filter is cleared.
  useEffect(() => {
    setFlipped(null);
  }, [q, district, onlyVerified]);

  // Every tell of the back opens on the pitch, never on the last card's tab.
  useEffect(() => {
    setBackTab("about");
  }, [flipped]);

  const districts = useMemo(
    () => Array.from(new Set(people.map((t) => t.district.split(" · ")[0]))).sort(),
    [people],
  );

  const verifiedCount = useMemo(() => people.filter((t) => t.verified).length, [people]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return people.filter((t) => {
      if (onlyVerified && !t.verified) return false;
      if (district !== "all" && !t.district.startsWith(district)) return false;
      if (!needle) return true;
      const certs = (t.certificates ?? []).map((c) => `${c.title} ${c.issuer ?? ""}`).join(" ");
      return [t.name, t.discipline, t.district, t.blurb, certs, ...t.skills]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [people, q, district, onlyVerified]);

  // The orbit ring is the only infinite animation on this page, and a card
  // keeps painting it while scrolled away. `is-near` is the only thing that
  // starts it, so a card that never enters the viewport never animates at all.
  // One observer for the whole grid, not one per card. It runs after `rows`
  // because the card map is filled by the ref callbacks of that commit.
  useEffect(() => {
    const els = Array.from(cards.current.values());
    if (els.length === 0) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-near"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("is-near", entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rows]);

  // The open brief each person covers best. Shown so the directory answers the
  // question "who has work for this skill" as well as "who is this".
  const bestBriefFor = (skills: string[]) =>
    openWorks
      .map((w) => ({ work: w, ...fitOf(w.skills, skills) }))
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)[0] ?? null;

  const trackSpot = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || spot.current !== null) return;
    const el = e.currentTarget;
    const { clientX, clientY } = e;
    spot.current = requestAnimationFrame(() => {
      spot.current = null;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${clientX - r.left}px`);
      el.style.setProperty("--my", `${clientY - r.top}px`);
    });
  };

  return (
    <>
      <section className="page-head page-head--compact" style={headImg(IMG.people)}>
        <span className="page-head__ghost" aria-hidden="true">
          People
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / People
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {people.length} people · {crews.length} crews
          </p>
          <h1 className="page-head__title display">
            Who can do
            <br />
            <span className="flare">the work.</span>
          </h1>
          <p className="page-head__lead">
            Every member who has put their skills on their profile. Posters browse this list to find someone
            before a brief is even posted, and every open brief shows the people whose skills already fit. The
            shield is a screening badge, not a door. Unverified members apply and get picked exactly the same.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <Link to="/works" className="btn btn--flare">
              Open briefs <Briefcase size={14} />
            </Link>
            <Link to="/crews" className="btn btn--ghost">
              <Users size={14} /> Browse crews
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
                placeholder="Search people, skills, districts, certificates…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search people by skill"
              />
            </div>
            <div className="board-stats">
              <span>
                <b>{rows.length}</b> people
              </span>
              <span>
                <b>{verifiedCount}</b> verified
              </span>
              <span>
                <b>{openWorks.length}</b> open briefs
              </span>
            </div>
          </div>

          <div className="filters" role="group" aria-label="Filter by district">            <button className="chip" aria-pressed={district === "all"} onClick={() => setDistrict("all")}>
              All districts
            </button>
            {districts.map((d) => (
              <button
                key={d}
                className="chip"
                aria-pressed={district === d}
                onClick={() => setDistrict(d)}
              >
                {d}
              </button>
            ))}
            <button
              className="chip chip--check"
              aria-pressed={onlyVerified}
              onClick={() => setOnlyVerified((v) => !v)}
            >
              <ShieldCheck size={12} /> Verified only
            </button>
          </div>

          <p className="board-note">
            <Flip size={12} />
            Turn a card over for the rate, the certificates and the brief they fit
          </p>

          {rows.length > 0 ? (
            <div className="talent-grid">
              {rows.map((t, i) => {
                const brief = bestBriefFor(t.skills);
                const on = flipped === t.id;
                const certs = t.certificates ?? [];
                const rate = rateParts(t.rate);
                return (
                  <Reveal key={t.id} delay={i % 4}>
                    <article
                      className="talent-card"
                      data-flipped={on ? "true" : undefined}
                      onPointerMove={trackSpot}
                      ref={(el) => {
                        if (el) cards.current.set(t.id, el);
                        else cards.current.delete(t.id);
                      }}
                      // The whole plate is the target for a mouse; the corner
                      // button stays the accessible control and is the only way
                      // in from a keyboard. Links and buttons keep their own click,
                      // and dragging across copy to select it is not a turn.
                      onClick={(e) => {
                        if ((e.target as HTMLElement).closest("a, button")) return;
                        if (window.getSelection()?.toString()) return;
                        setFlipped(on ? null : t.id);
                      }}
                    >
                      {/* First in the DOM so the turn control comes before the
                          reverse side's links in tab order: flip, then read. It
                          sits outside both faces, so it keeps focus across the
                          turn and never mirrors with the plate. */}
                      <button
                        type="button"
                        className="talent-card__flip"
                        aria-expanded={on}
                        aria-controls={panelId(t.id)}
                        aria-label={
                          on
                            ? `Turn ${t.name} back to the summary`
                            : `Turn ${t.name} over for rate, proof and the brief they fit`
                        }
                        title={on ? "Turn back" : "Turn over"}
                        ref={on ? (el) => { flipBtn.current = el; } : undefined}
                        onClick={() => setFlipped(on ? null : t.id)}
                      >
                        <Flip size={13} />
                      </button>

                      <div className="talent-card__inner" id={panelId(t.id)}>
                        {/* Front: the scan. A poster plate — name, the three numbers a
                            poster compares, then the face and a way in. */}
                        <div className="talent-card__face talent-card__face--front" inert={on}>
                          <div className="talent-card__bar">
                            <span className="talent-card__kicker">YPC · People</span>
                          </div>
                          <div className="talent-card__head">
                            <h2 className="talent-card__name">
                              {t.name}
                              <VerifiedBadge verified={t.verified} compact />
                            </h2>
                            <p className="talent-card__role">{t.discipline}</p>
                            {t.skills.length > 0 && (
                              <p className="talent-card__skills">{t.skills.slice(0, 3).join(" · ")}</p>
                            )}
                          </div>

                          <dl className="talent-card__stats">
                            <div>
                              <dt>{rate.label}</dt>
                              <dd>{rate.value}</dd>
                            </div>
                            <div>
                              <dt>status</dt>
                              <dd
                                className={
                                  /^open/i.test(shortStatus(t.availability))
                                    ? "talent-card__status is-open"
                                    : "talent-card__status"
                                }
                              >
                                {shortStatus(t.availability)}
                              </dd>
                            </div>
                            <div>
                              <dt>based</dt>
                              <dd>{shortPlace(t.district)}</dd>
                            </div>
                          </dl>

                          <div className="talent-card__media">
                            {t.photo ? (
                              <img
                                className="talent-card__photo"
                                src={t.photo}
                                srcSet={srcSet(t.photo, [320, 480, 720])}
                                sizes="(max-width: 620px) 92vw, 320px"
                                alt={`Portrait of ${t.name}`}
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <span className="talent-card__monogram" aria-hidden="true">
                                {initialsOf(t.name)}
                              </span>
                            )}
                            <button
                              type="button"
                              className="talent-card__more"
                              onClick={() => setFlipped(t.id)}
                              aria-label={`Turn ${t.name} over for the full line, proof and the brief they fit`}
                            >
                              Turn over <Flip size={12} />
                            </button>
                          </div>
                        </div>

                        {/* Back: the evidence. Identity over a bone panel, the pitch
                            and the paperwork on two reads. */}
                        <div className="talent-card__face talent-card__face--back" inert={!on}>
                          <div className="talent-card__backhead">
                            <span className="talent-card__ghost" aria-hidden="true">
                              {initialsOf(t.name)}
                            </span>
                            <p className="talent-card__eyebrow">Rate · proof · fit</p>
                            <Avatar
                              name={t.name}
                              photo={t.photo}
                              size="xl"
                              className="talent-card__portrait"
                            />
                            <h3 className="talent-card__backname">
                              {t.name}
                              <VerifiedBadge verified={t.verified} compact />
                            </h3>
                            <p className="talent-card__backrole">{t.discipline}</p>
                            <span className="talent-card__ratepill">{t.rate}</span>
                            <p className="talent-card__backmeta">
                              {firstPart(t.availability)} · {t.district}
                            </p>
                          </div>

                          <div className="talent-card__panel">
                            <div className="talent-card__tabs" role="group" aria-label="About or proof">
                              <button
                                type="button"
                                aria-pressed={backTab === "about"}
                                onClick={() => setBackTab("about")}
                              >
                                About
                              </button>
                              <button
                                type="button"
                                aria-pressed={backTab === "proof"}
                                onClick={() => setBackTab("proof")}
                              >
                                Proof
                                {certs.length > 0 && <span aria-hidden="true"> {certs.length}</span>}
                              </button>
                            </div>

                            {backTab === "about" ? (
                              <div className="talent-card__read">
                                <p className="talent-card__about">{t.blurb}</p>
                                <dl className="talent-card__facts">
                                  <div>
                                    <dt>Rate</dt>
                                    <dd>{t.rate}</dd>
                                  </div>
                                  <div>
                                    <dt>Open</dt>
                                    <dd>{t.availability}</dd>
                                  </div>
                                  <div>
                                    <dt>Based</dt>
                                    <dd>{t.district}</dd>
                                  </div>
                                </dl>
                              </div>
                            ) : (
                              <div className="talent-card__read">
                                {t.cv && (
                                  <p className="talent-card__cv">
                                    <FileText size={12} /> {t.cv.name}
                                  </p>
                                )}
                                {certs.length > 0 ? (
                                  <div className="talent-card__certs">
                                    {certs.slice(0, 3).map((c) => (
                                      <p key={c.id}>
                                        <b>{c.title}</b>
                                        <span>
                                          {c.issuer}
                                          {c.year ? ` · ${c.year}` : ""}
                                        </span>
                                      </p>
                                    ))}
                                    {certs.length > 3 && (
                                      <p className="talent-card__more-certs">
                                        +{certs.length - 3} more on the CV
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  !t.cv && (
                                    <p className="talent-card__empty">
                                      Nothing on file yet. Ask for the work instead.
                                    </p>
                                  )
                                )}
                                {t.skills.length > 0 && (
                                  <div className="talent-card__proofskills">
                                    <p className="talent-card__prooflabel">Skills</p>
                                    <p className="talent-card__tags">
                                      {t.skills.slice(0, 4).map((s) => (
                                        <span key={s}>{s}</span>
                                      ))}
                                      {t.skills.length > 4 && (
                                        <span className="talent-card__tags-more">
                                          +{t.skills.length - 4}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="talent-card__backfoot">
                              {brief ? (
                                <Link to={`/works/${brief.work.id}`} className="link-arrow">
                                  Fits: {brief.work.title}{" "}
                                  <span className="link-arrow__arw">→</span>
                                </Link>
                              ) : (
                                <span className="talent-card__nofit">
                                  No open brief matches these skills yet
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <Reveal className="board-empty">
              <span className="board-empty__icon">
                <Search size={20} />
              </span>
              <h2 className="display d-3">Nobody matches that.</h2>
              <p className="body-sm" style={{ maxWidth: "44ch" }}>
                Try a broader skill, or clear the district and the verified filter. If the skill is not here
                yet, it is because nobody has put it on their profile.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
                <button
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setQ("");
                    setDistrict("all");
                    setOnlyVerified(false);
                  }}
                >
                  Clear filters
                </button>
                <Link to="/works/new" className="btn btn--flare btn--sm">
                  Post a brief <Plus size={14} />
                </Link>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
