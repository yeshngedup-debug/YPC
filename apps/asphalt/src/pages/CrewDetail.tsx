import { useMemo, useState, type FormEvent } from "react";
import { Link, useRouter } from "../lib/router";
import { IMG } from "../lib/data";
import { headImg } from "../lib/head";
import { useMarket } from "../lib/market";
import { usePeople } from "../lib/people";
import { showToast, useUser } from "../lib/store";
import { initialsOf } from "../lib/works";
import { Avatar } from "../components/Avatar";
import { VerifiedBadge } from "../components/VerifiedBadge";
import { WorkCard } from "../components/WorkCard";
import { Reveal } from "../components/Reveal";
import { ArrowLeft, ArrowRight, Check, Pin, Send, UserPlus, Users } from "../components/Icons";

export function CrewDetail({ id }: { id: string }) {
  const { crewById, works, joinCrew, leaveCrew, inviteToCrew, removeInvite, invitesFor } = useMarket();
  const { profileOf } = usePeople();
  const { user } = useUser();
  const { navigate } = useRouter();
  const [inviteName, setInviteName] = useState("");
  const [inviteSkill, setInviteSkill] = useState("");

  const crew = crewById(id);
  const invites = invitesFor(id);

  const openBriefs = useMemo(
    () => (crew ? works.filter((w) => !w.awardedTo && w.mode !== "solo").slice(0, 3) : []),
    [crew, works],
  );

  if (!crew) {
    return (
      <section
        className="page-head"
        style={{ ...headImg(IMG.crews), minHeight: "60vh", display: "grid", alignItems: "center" }}
      >
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/crews">Crews</Link> / Not found
          </p>
          <h1 className="page-head__title display">
            That crew
            <br />
            <span className="flare">has disbanded.</span>
          </h1>
          <p className="page-head__lead">
            The link is dead or the crew was removed. There are others recruiting right now.
          </p>
          <Link to="/crews" className="btn btn--flare" style={{ marginTop: 8 }}>
            Browse crews <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    );
  }

  const isMember = !!user && crew.members.some((m) => m.name === user.name);
  const isLead = !!user && crew.members.some((m) => m.name === user.name && m.lead);
  const isStartup = crew.kind === "startup";

  const join = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    joinCrew(crew.id, user.name);
    showToast(`You joined ${crew.name}. Say hello before you take a brief.`);
  };

  const leave = () => {
    leaveCrew(crew.id);
    showToast(`You left ${crew.name}. The seat is open again.`);
  };

  const invite = (e: FormEvent) => {
    e.preventDefault();
    if (inviteName.trim().length < 2) {
      showToast("A name, at least. Who are you inviting?");
      return;
    }
    inviteToCrew(crew.id, inviteName, inviteSkill);
    setInviteName("");
    setInviteSkill("");
    showToast("Invite noted. Send them the crew link as well.");
  };

  return (
    <>
      <section className="page-head" style={headImg(IMG.crews)}>
        <span className="page-head__ghost" aria-hidden="true">
          {isStartup ? "Startup" : "Crew"}
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / <Link to="/crews">Crews</Link> / {isStartup ? "Startup" : "Crew"}
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" />
            {isStartup ? "Startup crew" : "Working crew"} · Est. {crew.founded} · {crew.district}
          </p>
          <h1 className="page-head__title display">{crew.name}</h1>
          <p className="page-head__lead">{crew.tagline}</p>

          <dl className="crew-facts">
            <div>
              <dt>Members</dt>
              <dd>{crew.members.length}</dd>
            </div>
            <div>
              <dt>Open seats</dt>
              <dd>{crew.seats}</dd>
            </div>
            <div>
              <dt>District</dt>
              <dd>{crew.district}</dd>
            </div>
            <div>
              <dt>Since</dt>
              <dd>{crew.founded}</dd>
            </div>
          </dl>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            {isMember ? (
              <button className="btn btn--ghost btn--sm" onClick={leave}>
                Leave crew
              </button>
            ) : (
              <button className="btn btn--flare btn--sm" onClick={join}>
                Join the crew <Users size={14} />
              </button>
            )}
            <Link to="/crews" className="btn btn--ghost btn--sm">
              <ArrowLeft size={14} /> All crews
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell with-rail">
          <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
            <Reveal className="prose-block">
              <p className="h3-label">{isStartup ? "The idea" : "How this crew works"}</p>
              <h2 className="h2-small">{isStartup ? "The bet, in plain words" : "The arrangement"}</h2>
              <p className="body-sm">{crew.idea}</p>
            </Reveal>

            <Reveal className="prose-block">
              <p className="h3-label">What they bring</p>
              <h2 className="h2-small">Already on the bench</h2>
              <div className="tag-row">
                {crew.offer.map((o) => (
                  <span className="tag tag--ghost" key={o}>
                    {o}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal className="prose-block">
              <p className="h3-label">What is missing</p>
              <h2 className="h2-small">The open seat{crew.seats === 1 ? "" : "s"}</h2>
              <div className="tag-row">
                {crew.needs.map((n) => (
                  <span className="tag tag--flare" key={n}>
                    {n}
                  </span>
                ))}
              </div>
              <p className="body-sm" style={{ marginTop: 6 }}>
                {crew.seats > 0
                  ? `${crew.seats} seat${crew.seats > 1 ? "s" : ""} open. Joining is a record on this page. The real conversation happens at the Wednesday table.`
                  : "This crew is full. Watch it anyway; crews lose a member and reopen a seat more often than they post."}
              </p>
            </Reveal>

            <Reveal>
              <p className="h3-label">Members</p>
              <h2 className="h2-small" style={{ marginBlock: "0 16px" }}>
                Who is in the room
              </h2>
              <div className="member-list">
                {crew.members.map((m) => {
                  const person = profileOf(m.name);
                  return (
                    <div className="member-row" key={m.name + m.role}>
                      <Avatar name={m.name} photo={person?.photo} size="lg" />
                      <div>
                        <b>
                          {m.name}
                          <VerifiedBadge verified={person?.verified} compact />
                          {m.lead && <span className="lead-badge">Lead</span>}
                          {user && m.name === user.name && <span className="tag tag--volt">You</span>}
                        </b>
                        <p className="mono-sm">{m.role}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            {(isMember || isLead) && (
              <Reveal className="panel">
                <div className="panel__head">
                  <div>
                    <p className="eyebrow">
                      <span className="eyebrow__tick" /> Recruit
                    </p>
                    <h3 className="panel__title">Invite the missing skill</h3>
                  </div>
                  <UserPlus size={18} style={{ color: "var(--flare)" }} />
                </div>

                <form className="invite-form" onSubmit={invite}>
                  <div className="field">
                    <label className="field__label" htmlFor="i-name">
                      Name
                    </label>
                    <input
                      id="i-name"
                      className="input"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Who should join"
                    />
                  </div>
                  <div className="field">
                    <label className="field__label" htmlFor="i-skill">
                      Skill
                    </label>
                    <input
                      id="i-skill"
                      className="input"
                      value={inviteSkill}
                      onChange={(e) => setInviteSkill(e.target.value)}
                      placeholder="Mobile developer"
                    />
                  </div>
                  <button type="submit" className="btn btn--flare">
                    <Send size={14} /> Add invite
                  </button>
                </form>

                {invites.length > 0 && (
                  <ul className="invite-list">
                    {invites.map((i) => (
                      <li key={i.id}>
                        <span className="avatar">{initialsOf(i.name)}</span>
                        <span>
                          <b>{i.name}</b>
                          <small>{i.skill}</small>
                        </span>
                        <button
                          className="link-quiet"
                          onClick={() => removeInvite(crew.id, i.id)}
                          aria-label={`Remove invite for ${i.name}`}
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <p className="mono-sm" style={{ marginTop: 12 }}>
                  Invites are a record in this demo. In the live network the invitee gets an email and a
                  one-click join.
                </p>
              </Reveal>
            )}
          </div>

          <aside className="rail">
            <Reveal className="rail-card">
              <div className="rail-card__price">
                <b>{isStartup ? "Equity" : "Split"}</b>
                <span>{isStartup ? "not a contract" : "agreed before work"}</span>
              </div>

              <dl className="rail-card__facts">
                <div>
                  <dt>Members</dt>
                  <dd>{crew.members.length}</dd>
                </div>
                <div>
                  <dt>Seats</dt>
                  <dd>{crew.seats > 0 ? `${crew.seats} open` : "Full"}</dd>
                </div>
                <div>
                  <dt>District</dt>
                  <dd>{crew.district}</dd>
                </div>
                <div>
                  <dt>Since</dt>
                  <dd>{crew.founded}</dd>
                </div>
              </dl>

              {isMember ? (
                <p className="body-sm" style={{ marginTop: 4 }}>
                  You are in. Open briefs this crew could take are below. A brief is awarded to the crew,
                  not to one name.
                </p>
              ) : (
                <>
                  <button className="btn btn--flare btn--block" onClick={join}>
                    {user ? "Join the crew" : "Create a profile to join"} <ArrowRight size={14} />
                  </button>
                  <p className="mono-sm" style={{ textAlign: "center" }}>
                    Free · stored in your browser
                  </p>
                </>
              )}
            </Reveal>

            <Reveal className="panel" delay={1}>
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Before you join
              </p>
              <p className="body-sm">
                Ask three things: who leads the client conversation, how the invoice splits, and what happens
                if one person does most of the work. If the answers are vague, the crew is vague.
              </p>
            </Reveal>

            <Reveal className="take-facts" delay={2}>
              <div>
                <Pin size={14} /> {crew.district}
              </div>
              <div>
                <Users size={14} /> {crew.members.length} member{crew.members.length === 1 ? "" : "s"}
              </div>
              <div>
                <Check size={14} /> {isStartup ? "Recruiting co-founders" : "Taking briefs"}
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {openBriefs.length > 0 && (
        <section className="section section--tight" style={{ paddingTop: 0 }}>
          <div className="shell">
            <Reveal className="section-head">
              <div className="section-head__title">
                <p className="eyebrow">
                  <span className="eyebrow__tick" /> Briefs this crew could take
                </p>
                <h2 className="display d-3">Open, and scoped for a team.</h2>
              </div>
              <Link to="/works" className="link-arrow">
                All briefs <span className="link-arrow__arw">→</span>
              </Link>
            </Reveal>
            <div className="work-grid">
              {openBriefs.map((w, i) => (
                <WorkCard work={w} index={i} key={w.id} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
