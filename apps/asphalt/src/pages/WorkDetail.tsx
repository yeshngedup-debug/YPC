import { useMemo, useRef, useState } from "react";
import { Link, useRouter } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { usePeople } from "../lib/stores/people";
import {
  budgetLabel,
  categoryOf,
  dueLabel,
  fitOf,
  MODE_LABEL,
  postedLabel,
  type Application,
} from "../lib/domain/boardModel";
import { showToast } from "../lib/stores/toast";
import { useUser } from "../lib/stores/session";
import { WorkCard } from "../components/WorkCard";
import { Avatar } from "../components/Avatar";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { Reveal } from "../components/Reveal";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  Clock,
  Pin,
  Users,
} from "../components/Icons";

export function WorkDetail({ id }: { id: string }) {
  const {
    workById,
    applicationsFor,
    isSaved,
    toggleSave,
    myCrews,
    myApplicationOn,
    apply,
    withdraw,
    pickApplication,
    pickDirect,
    reopen,
    works,
    crewById,
    crews,
  } = useBoard();
  const { people, profileOf } = usePeople();
  const { user } = useUser();
  const { navigate } = useRouter();

  const work = workById(id);

  const [mode, setMode] = useState<"person" | "crew">(work?.mode === "team" ? "crew" : "person");
  const [crewPick, setCrewPick] = useState("");
  const [note, setNote] = useState("");
  const [plan, setPlan] = useState("");
  const [errors, setErrors] = useState<{ note?: string; plan?: string; crew?: string }>({});
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const planRef = useRef<HTMLTextAreaElement>(null);

  const myCrewList = useMemo(() => (user ? myCrews(user.name) : []), [user, myCrews]);
  const activeCrew = myCrewList.find((c) => c.id === crewPick) ?? myCrewList[0];
  const applications = useMemo(() => (work ? applicationsFor(work.id) : []), [work, applicationsFor]);
  const related = useMemo(
    () =>
      work
        ? works.filter((w) => w.id !== work.id && w.category === work.category && !w.awardedTo).slice(0, 3)
        : [],
    [work, works],
  );

  if (!work) {
    return (
      <section className="page-head" style={headImg(IMG.works)}>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/works">Work board</Link> / Not found
          </p>
          <h1 className="page-head__title display">
            That brief
            <br />
            <span className="flare">is off the board.</span>
          </h1>
          <p className="page-head__lead">
            It may have been removed. The board has open work on it right now.
          </p>
          <Link to="/works" className="btn btn--flare" style={{ marginTop: 8 }}>
            Back to the board <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    );
  }

  const cat = categoryOf(work.category);
  const saved = isSaved(work.id);
  const award = work.awardedTo;
  const isPoster = !!user && work.postedBy === user.name;
  const mine = user ? myApplicationOn(work.id, user.name) : null;
  const iHoldIt = !!user && award?.by === user.name;
  const crew = award?.crewId ? crewById(award.crewId) : null;
  const canSolo = work.mode !== "team";
  const canCrew = work.mode !== "solo";

  /* ---------------------------------------------------------- best fits */
  // Rank people and crews whose skills cover the brief. Anyone already on the
  // brief is left out — the poster has read them already. Computed plainly (no
  // memo) because it sits after the not-found return and hooks cannot.
  const applied = new Set(applications.map((a) => a.by));
  const fits = [
    ...(canCrew
      ? crews
          .filter((c) => !applied.has(c.name))
          .map((c) => ({
            key: c.id,
            kind: "crew" as const,
            name: c.name,
            sub: c.tagline,
            id: c.id,
            skills: c.offer,
            photo: undefined as string | undefined,
            verified: false,
            ...fitOf(work.skills, c.offer),
          }))
      : []),
    ...(canSolo
      ? people
          .filter((t) => !applied.has(t.name))
          .map((t) => ({
            key: t.id,
            kind: "person" as const,
            name: t.name,
            sub: t.discipline,
            id: t.id,
            skills: t.skills,
            photo: t.photo,
            verified: t.verified,
            ...fitOf(work.skills, t.skills),
          }))
      : []),
  ]
    .filter((f) => f.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  /* -------------------------------------------------------------- actions */

  const submitApplication = () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/works/${work.id}`)}`);
      return;
    }
    if (note.trim().length < 8) {
      setErrors({ note: "A line about who you are and why this brief. Eight characters, at least." });
      noteRef.current?.focus();
      return;
    }
    if (plan.trim().length < 20) {
      setErrors({ plan: "Add a short plan. Even two sentences. Posters read this before the note." });
      planRef.current?.focus();
      return;
    }
    if (mode === "crew" && !activeCrew) {
      setErrors({ crew: "Pick a crew, or apply on your own." });
      return;
    }
    setErrors({});
    const ok = apply(work.id, {
      kind: mode,
      by: user.name,
      crewId: mode === "crew" ? activeCrew?.id : undefined,
      crewName: mode === "crew" ? activeCrew?.name : undefined,
      note,
      plan,
    });
    if (ok) {
      setNote("");
      setPlan("");
      showToast(
        mode === "crew"
          ? `${activeCrew?.name} applied. The poster reads every application.`
          : "Application sent. The poster reads every application.",
      );
    }
  };

  const chooseApplicant = (a: Application) => {
    if (pickApplication(work.id, a.id)) {
      showToast(`${a.name} has the brief. Terms are yours to agree.`);
    }
  };

  const chooseFit = (f: (typeof fits)[number]) => {
    if (pickDirect(work.id, { kind: f.kind, name: f.name, by: f.name, crewId: f.kind === "crew" ? f.id : undefined })) {
      showToast(`${f.name} has the brief. Reach out to agree scope.`);
    }
  };

  return (
    <>
      <section className="page-head" style={headImg(IMG.works)}>
        <span className="page-head__ghost" aria-hidden="true">
          {cat.short}
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/works">Work board</Link> / {cat.label}
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {cat.label} · {postedLabel(work)} · {work.district}
          </p>
          <h1 className="page-head__title display" style={{ fontSize: "clamp(2rem, 4.6vw, 3.6rem)" }}>
            {work.title}
          </h1>
          <p className="page-head__lead">{work.blurb}</p>

          <dl className="work-meta">
            <div>
              <dt>Budget</dt>
              <dd>{budgetLabel(work)}</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>{work.duration}</dd>
            </div>
            <div>
              <dt>Mode</dt>
              <dd>{MODE_LABEL[work.mode]}</dd>
            </div>
            <div>
              <dt>Closes</dt>
              <dd>{dueLabel(work)}</dd>
            </div>
          </dl>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            <button
              className={`btn btn--ghost btn--sm${saved ? " is-saved" : ""}`}
              aria-pressed={saved}
              onClick={() => toggleSave(work.id)}
            >
              <Bookmark size={14} /> {saved ? "Saved" : "Save brief"}
            </button>
            <Link to="/works" className="btn btn--ghost btn--sm">
              <ArrowLeft size={14} /> All briefs
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell with-rail">
          <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <Reveal className="prose-block">
              <p className="h3-label">The brief</p>
              <h2 className="h2-small">What needs doing</h2>
              {work.brief.map((p) => (
                <p className="body-sm" key={p.slice(0, 24)}>
                  {p}
                </p>
              ))}
            </Reveal>

            {work.deliverables.length > 0 && (
              <Reveal className="prose-block">
                <p className="h3-label">Deliverables</p>
                <h2 className="h2-small">What you hand over</h2>
                <ul className="bullet-list">
                  {work.deliverables.map((d) => (
                    <li key={d}>
                      <Check size={14} />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal className="prose-block">
              <p className="h3-label">Skills</p>
              <h2 className="h2-small">Who fits</h2>
              <div className="tag-row">
                {work.skills.map((s) => (
                  <span className="tag tag--ghost" key={s}>
                    {s}
                  </span>
                ))}
              </div>
              <p className="body-sm" style={{ marginTop: 6 }}>
                {work.mode === "team"
                  ? `This one is scoped for a crew of ${work.teamSize ?? "two or more"}. A crew can apply together and name a lead.`
                  : work.mode === "either"
                    ? "You can apply alone or bring a crew. If you bring a crew, name the lead in your application."
                    : "Scoped for one person. If you want to bring someone in, say so in your application."}
              </p>
            </Reveal>

            {/* ------------------------------------------- applications (poster) */}
            {isPoster && (
              <Reveal className="panel">
                <div className="panel__head">
                  <div>
                    <p className="eyebrow">
                      <span className="eyebrow__tick" /> Applications · {applications.length}
                    </p>
                    <h3 className="panel__title">Who wants this brief</h3>
                  </div>
                  <Users size={18} style={{ color: "var(--flare)" }} />
                </div>

                {applications.length === 0 ? (
                  <p className="body-sm">
                    No applications yet. People can apply from the board, or you can pick someone from the
                    best-fit list. The board is not the only way to find hands.
                  </p>
                ) : (
                  <div className="app-list">
                    {applications.map((a) => (
                      <div className={`app-row${a.status === "picked" ? " is-picked" : ""}`} key={a.id}>
                        <Avatar name={a.name} photo={profileOf(a.name)?.photo} />
                        <div className="app-row__body">
                          <div className="app-row__top">
                            <b>{a.name}</b>
                            {a.kind === "person" && (
                              <VerifiedBadge verified={profileOf(a.name)?.verified} compact />
                            )}
                            <span className={`tag ${a.kind === "crew" ? "tag--volt" : "tag--ghost"}`}>
                              {a.kind === "crew" ? "Crew" : "Solo"}
                            </span>
                            {a.status === "picked" && <span className="tag tag--flare">Picked</span>}
                            {a.status === "passed" && <span className="tag tag--ghost">Passed</span>}
                          </div>
                          <p className="app-row__note">{a.note}</p>
                          <p className="app-row__plan">
                            <b>Plan · </b>
                            {a.plan}
                          </p>
                        </div>
                        {!award && (
                          <button className="btn btn--ghost btn--sm" onClick={() => chooseApplicant(a)}>
                            Pick
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Reveal>
            )}

            {/* --------------------------------------------------- best fits */}
            {fits.length > 0 && (
              <Reveal className="panel">
                <div className="panel__head">
                  <div>
                    <p className="eyebrow">
                      <span className="eyebrow__tick" /> Best fit for this brief
                    </p>
                    <h3 className="panel__title">
                      {isPoster ? "Or pick someone who has not applied" : "People who cover these skills"}
                    </h3>
                  </div>
                  <Briefcase size={18} style={{ color: "var(--volt)" }} />
                </div>
                <div className="fit-list">
                  {fits.map((f) => (
                    <div className="fit-row" key={f.key}>
                      {f.kind === "person" ? (
                        <Avatar name={f.name} photo={f.photo} size="lg" />
                      ) : (
                        <span className="avatar avatar--lg" aria-hidden="true">
                          <Users size={14} />
                        </span>
                      )}
                      <div className="fit-row__body">
                        <div className="fit-row__top">
                          <b>{f.name}</b>
                          {f.kind === "person" && <VerifiedBadge verified={f.verified} compact />}
                          <span className={`tag ${f.kind === "crew" ? "tag--volt" : "tag--ghost"}`}>
                            {f.kind === "crew" ? "Crew" : "Person"}
                          </span>
                          <span className="tag tag--flare">
                            {f.score} of {work.skills.length} skills
                          </span>
                        </div>
                        <p className="fit-row__sub">{f.sub}</p>
                        <div className="tag-row" style={{ marginTop: 8 }}>
                          {f.matched.map((m) => (
                            <span className="tag tag--ghost" key={m}>
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                      {isPoster && !award && (
                        <button className="btn btn--flare btn--sm" onClick={() => chooseFit(f)}>
                          Pick
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <p className="mono-sm" style={{ marginTop: 14 }}>
                  Ranked on shared skills · <Link to="/talent" className="link-underline">see everyone</Link>
                </p>
              </Reveal>
            )}

            <Reveal className="panel">
              <div className="panel__head">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> The poster
                  </p>
                  <h3 className="panel__title">{work.org}</h3>
                </div>
                <Briefcase size={18} style={{ color: "var(--flare)" }} />
              </div>
              <div className="poster-row">
                <Avatar
                  name={work.postedBy}
                  photo={profileOf(work.postedBy)?.photo}
                  size="lg"
                  className="avatar--me"
                />
                <div>
                  <b>
                    {work.postedBy}
                    {profileOf(work.postedBy) && (
                      <VerifiedBadge verified={profileOf(work.postedBy)?.verified} compact />
                    )}
                  </b>
                  <p className="mono-sm">
                    {work.district} · {work.remote ? "Remote OK" : "On site"} · {postedLabel(work)}
                  </p>
                </div>
              </div>
              <p className="body-sm" style={{ marginTop: 14 }}>
                Briefs are posted by members and local businesses. Payment terms are agreed directly between
                you and the poster. YPC does not take a cut and does not hold the money.
              </p>
            </Reveal>
          </div>

          <aside className="rail">
            <Reveal className="rail-card">
              <div className="rail-card__price">
                <b>{budgetLabel(work)}</b>
                <span>budget range</span>
              </div>

              <dl className="rail-card__facts">
                <div>
                  <dt>Mode</dt>
                  <dd>{MODE_LABEL[work.mode]}</dd>
                </div>
                <div>
                  <dt>Timeline</dt>
                  <dd>{work.duration}</dd>
                </div>
                <div>
                  <dt>Closes</dt>
                  <dd>{dueLabel(work)}</dd>
                </div>
                <div>
                  <dt>Applications</dt>
                  <dd>{applications.length}</dd>
                </div>
              </dl>

              {award ? (
                <div className="take-state">
                  <span className="tag tag--taken">{iHoldIt ? "Yours" : "Awarded"}</span>
                  <p className="body-sm">
                    {iHoldIt ? (
                      <>
                        This brief is yours, awarded on{" "}
                        {new Date(award.at).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                        . Message the poster to confirm scope and the first milestone.
                      </>
                    ) : (
                      <>
                        Awarded to <b>{award.name}</b>
                        {award.kind === "crew" ? " as a crew." : " as a solo build."}
                      </>
                    )}
                  </p>
                  {!iHoldIt && mine?.status === "passed" && (
                    <p className="mono-sm" style={{ marginTop: -6, marginBottom: 10 }}>
                      Your application was not picked this time. Other briefs are still open.
                    </p>
                  )}
                  {crew && (
                    <Link to={`/crews/${crew.id}`} className="link-arrow">
                      Meet the crew <ArrowRight size={12} className="link-arrow__arw" />
                    </Link>
                  )}
                  {isPoster && (
                    <button
                      className="btn btn--ghost btn--block btn--sm"
                      onClick={() => {
                        reopen(work.id);
                        showToast("Back on the board. Applications stay where they are.");
                      }}
                    >
                      Put it back on the board
                    </button>
                  )}
                </div>
              ) : isPoster ? (
                <div className="take-state">
                  <span className="tag tag--volt">Your brief</span>
                  <p className="body-sm">
                    {applications.length === 0
                      ? "It is on the board. Applications land here, and the best-fit list below the brief."
                      : `${applications.length} ${applications.length === 1 ? "application" : "applications"} to read. Pick one, and the brief is theirs.`}
                  </p>
                  <Link to="/me" className="link-arrow">
                    Your board <ArrowRight size={12} className="link-arrow__arw" />
                  </Link>
                </div>
              ) : mine ? (
                <div className="take-state">
                  <span className="tag tag--flare">Applied</span>
                  <p className="body-sm">
                    You applied as <b>{mine.name}</b> on{" "}
                    {new Date(mine.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}. The
                    poster reads every application before choosing.
                  </p>
                  <button
                    className="btn btn--ghost btn--block btn--sm"
                    onClick={() => {
                      withdraw(work.id, mine.id);
                      showToast("Application withdrawn.");
                    }}
                  >
                    Withdraw application
                  </button>
                </div>
              ) : !user ? (
                <>
                  <Link
                    to={`/signup?next=${encodeURIComponent(`/works/${work.id}`)}`}
                    className="btn btn--flare btn--block"
                  >
                    Create a profile to apply <ArrowRight size={14} />
                  </Link>
                  <p className="mono-sm" style={{ textAlign: "center" }}>
                    Free · one minute · stored in your browser
                  </p>
                </>
              ) : (
                <div className="apply-form">
                  <p className="mono-sm" style={{ marginBottom: 10 }}>
                    Apply for this brief
                  </p>

                  {(canSolo || canCrew) && myCrewList.length > 0 && work.mode === "either" && (
                    <div className="apply-toggle" role="group" aria-label="Apply alone or as a crew">
                      <button
                        className="chip"
                        aria-pressed={mode === "person"}
                        onClick={() => setMode("person")}
                      >
                        On my own
                      </button>
                      <button className="chip" aria-pressed={mode === "crew"} onClick={() => setMode("crew")}>
                        As a crew
                      </button>
                    </div>
                  )}

                  {mode === "crew" && myCrewList.length > 0 ? (
                    <select
                      className="input"
                      aria-label="Choose a crew"
                      value={activeCrew?.id ?? ""}
                      onChange={(e) => setCrewPick(e.target.value)}
                    >
                      {myCrewList.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  ) : null}

                  <label className="field__label" htmlFor="app-note">
                    Who you are, and why this one
                  </label>
                  <textarea
                    id="app-note"
                    ref={noteRef}
                    className="input"
                    rows={3}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      if (errors.note) setErrors((x) => ({ ...x, note: undefined }));
                    }}
                    placeholder="Two years on booking sites. I am in Paro, so I can meet the operator."
                    required
                    aria-invalid={errors.note ? true : undefined}
                    aria-describedby={errors.note ? "app-note-error" : undefined}
                  />
                  {errors.note && (
                    <p className="field__error" id="app-note-error">
                      <span aria-hidden="true">!</span>
                      {errors.note}
                    </p>
                  )}

                  <label className="field__label" htmlFor="app-plan">
                    How you would approach it
                  </label>
                  <textarea
                    id="app-plan"
                    ref={planRef}
                    className="input"
                    rows={4}
                    value={plan}
                    onChange={(e) => {
                      setPlan(e.target.value);
                      if (errors.plan) setErrors((x) => ({ ...x, plan: undefined }));
                    }}
                    placeholder="Week one: research and sitemap. Week two: design. Weeks three to five: build and test on a phone."
                    required
                    aria-invalid={errors.plan ? true : undefined}
                    aria-describedby={errors.plan ? "app-plan-error" : undefined}
                  />
                  {errors.plan && (
                    <p className="field__error" id="app-plan-error">
                      <span aria-hidden="true">!</span>
                      {errors.plan}
                    </p>
                  )}

                  {mode === "crew" && myCrewList.length === 0 && (
                    <p className="body-sm">
                      You are not in a crew yet.{" "}
                      <Link to="/crews/new" className="link-underline">
                        Start one
                      </Link>{" "}
                      or{" "}
                      <Link to="/crews" className="link-underline">
                        join an existing crew
                      </Link>
                      .
                    </p>
                  )}

                  {errors.crew && (
                    <p role="alert" className="apply-error">
                      {errors.crew}
                    </p>
                  )}

                  <button className="btn btn--flare btn--block" onClick={submitApplication}>
                    {mode === "crew" && activeCrew ? `Apply as ${activeCrew.name}` : "Send application"}{" "}
                    <ArrowRight size={14} />
                  </button>
                  <p className="mono-sm" style={{ textAlign: "center" }}>
                    No commission · agree terms with the poster
                  </p>
                </div>
              )}
            </Reveal>

            <Reveal className="panel" delay={1}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Before you apply
              </p>
              <p className="body-sm">
                Read the deliverables and the deadline, then answer the two questions a poster actually has:
                can you do this, and how long will it take. A short plan wins more briefs than a long CV.
              </p>
            </Reveal>

            <Reveal className="take-facts" delay={2}>
              <div>
                <Clock size={14} /> {work.duration}
              </div>
              <div>
                <Pin size={14} /> {work.district}
              </div>
              <div>
                <Briefcase size={14} /> {work.org}
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--tight" style={{ paddingTop: 0 }}>
          <div className="shell">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> More {cat.label.toLowerCase()}
                </p>
                <h2 className="display d-3">Open on the same board.</h2>
              </div>
              <Link to="/works" className="link-arrow">
                All briefs <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>
            <div className="work-grid">
              {related.map((w, i) => (
                <WorkCard work={w} index={i} key={w.id} />
              ))}
              {/* A brief is the best prompt for the next one. When the category
                  runs out before the row does, the empty cell asks the reader
                  who just read a brief end to end to post their own. */}
              {related.length < 3 && (
                <Reveal delay={related.length}>
                  <Link to="/works/new" className="slot-cta">
                    <div>
                      <p className="slot-cta__kicker">Have similar work?</p>
                      <p className="slot-cta__title">
                        Post a brief
                        <br />
                        like this.
                      </p>
                      <p className="slot-cta__note">
                        Same shape, your brief. Posting is free and every application reaches you.
                      </p>
                    </div>
                    <span className="slot-cta__go">
                      Post a brief <ArrowRight size={13} />
                    </span>
                  </Link>
                </Reveal>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
