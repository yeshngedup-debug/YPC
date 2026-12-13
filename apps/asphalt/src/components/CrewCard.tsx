import { useState } from "react";
import { Link } from "../lib/router";
import { crewCoverOf, initialsOf, type Crew } from "../lib/works";
import { srcSet } from "../lib/img";
import { Reveal } from "./Reveal";

export function CrewCard({ crew, index = 0 }: { crew: Crew; index?: number }) {
  const open = crew.seats;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Reveal delay={index}>
      <article className="crew-card">
        <Link to={`/crews/${crew.id}`} className="crew-card__media" tabIndex={-1}>
          {imgFailed ? (
            <span className="media-fallback">
              <span>{initialsOf(crew.name)}</span>
              <small>Image unavailable</small>
            </span>
          ) : (
            <img
              src={crewCoverOf(crew)}
              srcSet={srcSet(crewCoverOf(crew), [420, 640, 900])}
              sizes="(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 420px"
              alt={`${crew.name} — ${crew.tagline}`}
              loading="lazy"
              decoding="async"
              width={900}
              height={506}
              onError={() => setImgFailed(true)}
            />
          )}
        </Link>

        <div className="crew-card__top">
          <span className={`tag ${crew.kind === "startup" ? "tag--volt" : "tag--flare"}`}>
            {crew.kind === "startup" ? "Startup" : "Crew"}
          </span>
          <span className="mono-sm">{crew.district}</span>
        </div>

        <Link to={`/crews/${crew.id}`} className="crew-card__body">
          <h2 className="crew-card__name">{crew.name}</h2>
          <p className="crew-card__tag">{crew.tagline}</p>
        </Link>

        <div className="crew-card__needs">
          <span className="mono-sm">Looking for</span>
          <div className="tag-row">
            {crew.needs.map((n) => (
              <span className="tag tag--ghost" key={n}>
                {n}
              </span>
            ))}
          </div>
        </div>

        <div className="crew-card__foot">
          <div className="avatar-stack" aria-label={`${crew.members.length} members`}>
            {crew.members.slice(0, 4).map((m) => (
              <span className="avatar avatar--sm" key={m.name} title={`${m.name} · ${m.role}`}>
                {initialsOf(m.name)}
              </span>
            ))}
            {crew.members.length > 4 && (
              <span className="avatar avatar--sm">+{crew.members.length - 4}</span>
            )}
          </div>
          <span className={`seat-dot${open > 0 ? " is-open" : ""}`}>
            {open > 0 ? `${open} seat${open > 1 ? "s" : ""} open` : "Full"}
          </span>
        </div>
      </article>
    </Reveal>
  );
}
