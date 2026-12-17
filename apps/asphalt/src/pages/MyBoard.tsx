import { Link } from "../lib/router";
import { IMG } from "../lib/images";
import { headImg } from "../lib/utils/pageHead";
import { useBoard } from "../lib/stores/board";
import { hasCv } from "../lib/domain/profile";
import { useMembers } from "../lib/stores/members";
import { useUser } from "../lib/stores/session";
import { budgetLabel, categoryOf, dueLabel, postedLabel } from "../lib/domain/boardModel";
import { WorkCard } from "../components/WorkCard";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { Reveal } from "../components/Reveal";
import { ArrowRight, Bookmark, Briefcase, Check, Plus, Send, Users } from "../components/Icons";

const STATUS_TAG: Record<string, { label: string; cls: string }> = {
  pending: { label: "In review", cls: "tag--ghost" },
  picked: { label: "Picked", cls: "tag--flare" },
  passed: { label: "Not this time", cls: "tag--taken" },
};

export function MyBoard() {
  const { user } = useUser();
  const { find } = useMembers();
  const {
    myPosted,
    myAwarded,
    myApplications,
    myCrews,
    savedWorks,
    works,
    applicantCount,
  } = useBoard();

  // App renders MemberGate for signed-out visitors on /me; this is only a type
  // guard so the rest of the page can rely on `user`.
  if (!user) return null;

  const posted = myPosted(user.name);
  const awarded = myAwarded(user.name);
  const applications = myApplications(user.name);
  const crews = myCrews(user.name);
  const openPosted = posted.filter((w) => !w.awardedTo).length;
  const waiting = applications.filter((r) => r.application.status === "pending").length;

  const me = find(user.email);
  const hasPhoto = Boolean(me?.photo);
  const hasPapers = hasCv(me?.cv);
  const profileReady = hasPhoto && hasPapers;

  return (
    <>
      <section className="page-head page-head--compact" style={headImg(IMG.me)}>
        <span className="page-head__ghost" aria-hidden="true">
          Board
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / My board
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> {user.name} · <span className="no-caps">{user.email}</span>
          </p>
          <h1 className="page-head__title display">
            Everything you
            <br />
            <span className="flare">put in motion.</span>
          </h1>
          <p className="page-head__lead">
            Briefs you posted and who applied, the work you applied for, what you were awarded, and the crews
            you belong to.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <Link to="/works/new" className="btn btn--flare">
              Post a brief <Plus size={14} />
            </Link>
            <Link to="/crews/new" className="btn btn--ghost">
              Start a crew
            </Link>
            <Link to="/me/profile" className="btn btn--ghost">
              Your profile <VerifiedBadge verified={me?.verified} compact />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          {!profileReady && (
            <Reveal className="profile-nudge">
              <div>
                <p className="h3-label">Your profile</p>
                <p className="body-sm">
                  Add a profile image and a CV so a poster knows whose application they are reading.
                  Certificates are optional. Screening adds a badge only, and every brief, crew and application
                  on this board works the same without it.
                </p>
              </div>
              <Link to="/me/profile" className="btn btn--ghost btn--sm">
                {hasPhoto || hasPapers ? "Finish your profile" : "Add photo and CV"} <ArrowRight size={13} />
              </Link>
            </Reveal>
          )}
          <div className="board-metrics">
            <div className="board-metric">
              <b>{posted.length}</b>
              <span>Briefs posted</span>
              <small>{openPosted} still open</small>
            </div>
            <div className="board-metric">
              <b>{applications.length}</b>
              <span>Applications sent</span>
              <small>{waiting} awaiting a decision</small>
            </div>
            <div className="board-metric">
              <b>{awarded.length}</b>
              <span>Awarded to you</span>
              <small>{awarded.length ? "Agree scope in writing" : "Nothing yet"}</small>
            </div>
            <div className="board-metric">
              <b>{crews.length}</b>
              <span>Crews joined</span>
              <small>{crews.filter((c) => c.kind === "startup").length} startup</small>
            </div>
            <div className="board-metric">
              <b>{savedWorks.length}</b>
              <span>Saved briefs</span>
              <small>{savedWorks.length ? "On your shortlist" : "Nothing saved"}</small>
            </div>
          </div>

          {/* ------------------------------------------------------ posted */}
          <div className="board-section">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> Posted by you
                </p>
                <h2 className="display d-3">Briefs with your name on them.</h2>
              </div>
              <Link to="/works/new" className="link-arrow">
                Post another <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>

            {posted.length > 0 ? (
              <div className="board-list">
                {posted.map((w) => {
                  const cat = categoryOf(w.category);
                  const count = applicantCount(w.id);
                  return (
                    <Link to={`/works/${w.id}`} className="board-row" key={w.id}>
                      <span className="tag tag--flare">{cat.short}</span>
                      <span className="board-row__main">
                        <b>{w.title}</b>
                        <small>
                          {w.org} · {postedLabel(w)} · {budgetLabel(w)}
                        </small>
                      </span>
                      <span className={`tag ${w.awardedTo ? "tag--taken" : "tag--volt"}`}>
                        {w.awardedTo
                          ? `Awarded · ${w.awardedTo.name}`
                          : count > 0
                            ? `${count} applied`
                            : "No applications"}
                      </span>
                      <ArrowRight size={14} className="board-row__arw" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Reveal className="board-empty board-empty--wide">
                <span className="board-empty__icon">
                  <Briefcase size={20} />
                </span>
                <div className="board-empty__body">
                  <h3 className="display d-3">No briefs posted yet.</h3>
                  <p className="body-sm">
                    If you have work that needs doing, put it on the board. A scoped brief with a budget gets
                    good applications faster than a round of DMs.
                  </p>
                </div>
                <Link to="/works/new" className="btn btn--ghost btn--sm">
                  Post the first one
                </Link>
              </Reveal>
            )}
          </div>

          {/* -------------------------------------------------- applications */}
          <div className="board-section">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> Applied by you
                </p>
                <h2 className="display d-3">Briefs you put your hand up for.</h2>
              </div>
              <Link to="/works" className="link-arrow">
                Find more <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>

            {applications.length > 0 ? (
              <div className="board-list">
                {applications.map(({ work, application }) => {
                  const s = STATUS_TAG[application.status] ?? STATUS_TAG.pending;
                  return (
                    <Link to={`/works/${work.id}`} className="board-row" key={application.id}>
                      <span className={`tag ${application.kind === "crew" ? "tag--volt" : "tag--ghost"}`}>
                        {application.kind === "crew" ? "Crew" : "Solo"}
                      </span>
                      <span className="board-row__main">
                        <b>{work.title}</b>
                        <small>
                          {work.org} · applied as {application.name} · {dueLabel(work)}
                        </small>
                      </span>
                      <span className={`tag ${s.cls}`}>{s.label}</span>
                      <ArrowRight size={14} className="board-row__arw" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <Reveal className="board-empty board-empty--wide">
                <span className="board-empty__icon">
                  <Send size={20} />
                </span>
                <div className="board-empty__body">
                  <h3 className="display d-3">Nothing applied for yet.</h3>
                  <p className="body-sm">
                    Open briefs are on the board right now, some scoped for one person, some for a crew. Apply
                    with a short note and a plan, and it shows up here.
                  </p>
                </div>
                <Link to="/works" className="btn btn--ghost btn--sm">
                  See open briefs
                </Link>
              </Reveal>
            )}
          </div>

          {/* ------------------------------------------------------ awarded */}
          <div className="board-section">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> Awarded to you
                </p>
                <h2 className="display d-3">Work in your hands.</h2>
              </div>
            </Reveal>

            {awarded.length > 0 ? (
              <div className="board-list">
                {awarded.map((w) => (
                  <Link to={`/works/${w.id}`} className="board-row" key={w.id}>
                    <span className="tag tag--volt">{w.awardedTo?.kind === "crew" ? "Crew" : "Solo"}</span>
                    <span className="board-row__main">
                      <b>{w.title}</b>
                      <small>
                        {w.org} · {w.awardedTo?.name ?? "Solo"} · {dueLabel(w)}
                      </small>
                    </span>
                    <span className="tag tag--ghost">{budgetLabel(w)}</span>
                    <ArrowRight size={14} className="board-row__arw" />
                  </Link>
                ))}
              </div>
            ) : (
              <Reveal className="board-empty board-empty--wide">
                <span className="board-empty__icon">
                  <Check size={20} />
                </span>
                <div className="board-empty__body">
                  <h3 className="display d-3">Nothing awarded yet.</h3>
                  <p className="body-sm">
                    A poster reads every application before choosing. Keep your note short and your plan
                    specific, and the next one is likelier to land.
                  </p>
                </div>
                <Link to="/works" className="btn btn--ghost btn--sm">
                  See open briefs
                </Link>
              </Reveal>
            )}
          </div>

          {/* -------------------------------------------------------- crews */}
          <div className="board-section">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> Your crews
                </p>
                <h2 className="display d-3">The people you build with.</h2>
              </div>
              <Link to="/crews" className="link-arrow">
                Find a crew <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>

            {crews.length > 0 ? (
              <div className="board-list">
                {crews.map((c) => (
                  <Link to={`/crews/${c.id}`} className="board-row" key={c.id}>
                    <span className={`tag ${c.kind === "startup" ? "tag--volt" : "tag--flare"}`}>
                      {c.kind === "startup" ? "Startup" : "Crew"}
                    </span>
                    <span className="board-row__main">
                      <b>{c.name}</b>
                      <small>
                        {c.members.length} member{c.members.length === 1 ? "" : "s"} · {c.seats} open seat
                        {c.seats === 1 ? "" : "s"} · {c.district}
                      </small>
                    </span>
                    <span className="tag tag--ghost">{c.founded}</span>
                    <ArrowRight size={14} className="board-row__arw" />
                  </Link>
                ))}
              </div>
            ) : (
              <Reveal className="board-empty board-empty--wide">
                <span className="board-empty__icon">
                  <Users size={20} />
                </span>
                <div className="board-empty__body">
                  <h3 className="display d-3">Not in a crew yet.</h3>
                  <p className="body-sm">
                    Crews take the bigger briefs: the ones scoped for two or three people, and as many as the
                    crew can handle at once. Join one that needs your skill, or start one from your board.
                  </p>
                </div>
                <Link to="/crews" className="btn btn--ghost btn--sm">
                  Browse crews
                </Link>
              </Reveal>
            )}
          </div>

          {savedWorks.length > 0 && (
            <div className="board-section">
              <Reveal className="section-head">
                <div className="section-head__title">
                  <p className="eyebrow">
                    <span className="eyebrow__tick" /> Saved
                  </p>
                  <h2 className="display d-3">
                    <Bookmark size={22} style={{ verticalAlign: "-2px" }} /> Your shortlist.
                  </h2>
                </div>
                <Link to={`/works/${savedWorks[0].id}`} className="link-arrow">
                  First saved <span className="link-arrow__arw">→</span>
                </Link>
              </Reveal>
              <div className="work-grid">
                {savedWorks.slice(0, 3).map((w, i) => (
                  <WorkCard work={w} index={i} key={w.id} />
                ))}
              </div>
              {savedWorks.length > 3 && (
                <p className="mono-sm" style={{ marginTop: 14 }}>
                  {savedWorks.length - 3} more saved briefs on a board of {works.length}.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
