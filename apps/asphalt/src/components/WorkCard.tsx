import { useState } from "react";
import { Link } from "../lib/router";
import { budgetLabel, categoryOf, coverOf, dueLabel, MODE_LABEL, type Work } from "../lib/works";
import { useMarket } from "../lib/market";
import { srcSet } from "../lib/img";
import { ArrowRight, Bookmark, Users } from "./Icons";
import { Reveal } from "./Reveal";

interface WorkCardProps {
  work: Work;
  index?: number;
  compact?: boolean;
}

export function WorkCard({ work, index = 0, compact = false }: WorkCardProps) {
  const { isSaved, toggleSave, applicantCount } = useMarket();
  const cat = categoryOf(work.category);
  const saved = isSaved(work.id);
  const applicants = applicantCount(work.id);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <Reveal delay={index}>
      <article className={`work-card${compact ? " work-card--compact" : ""}`}>
        {/* Out of the tab order (the title link below is the one keyboard users
            need), but still named: a picture link with no name is announced as
            "link" and nothing else. */}
        <Link to={`/works/${work.id}`} className="work-card__media" tabIndex={-1}>
          {imgFailed ? (
            <span className="media-fallback">
              <span>{cat.label}</span>
              <small>Image unavailable</small>
            </span>
          ) : (
            <img
              src={coverOf(work)}
              srcSet={srcSet(coverOf(work), [420, 640, 900])}
              sizes="(max-width: 760px) 92vw, (max-width: 1100px) 46vw, 420px"
              alt={`${work.title} — ${cat.label} brief for ${work.org}`}
              loading="lazy"
              decoding="async"
              width={900}
              height={506}
              onError={() => setImgFailed(true)}
            />
          )}
        </Link>

        <div className="work-card__top">
          <span className="tag tag--flare">{cat.label}</span>
          <span className="tag tag--ghost">{MODE_LABEL[work.mode]}</span>
          <button
            type="button"
            className={`save-btn${saved ? " is-on" : ""}`}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${work.title} from saved` : `Save ${work.title}`}
            onClick={() => toggleSave(work.id)}
          >
            <Bookmark size={14} />
          </button>
        </div>

        <Link to={`/works/${work.id}`} className="work-card__body">
          <h2 className="work-card__title">{work.title}</h2>
          <p className="work-card__org">
            {work.org} · {work.district}
            {work.remote ? " · Remote" : ""}
          </p>
          {!compact && <p className="work-card__blurb">{work.blurb}</p>}
        </Link>

        <div className="work-card__meta">
          <span>
            <b>{budgetLabel(work)}</b>
            <small>Budget</small>
          </span>
          <span>
            <b>{work.duration}</b>
            <small>Timeline</small>
          </span>
          <span>
            <b>{dueLabel(work)}</b>
            <small>Deadline</small>
          </span>
        </div>

        <div className="work-card__foot">
          <div className="tag-row">
            {work.skills.slice(0, 2).map((s) => (
              <span className="tag tag--ghost" key={s}>
                {s}
              </span>
            ))}
          </div>
          {work.awardedTo ? (
            <span className="tag tag--taken">Awarded</span>
          ) : (
            <Link to={`/works/${work.id}`} className="link-arrow">
              {applicants > 0 ? (
                <>
                  <Users size={12} /> {applicants} applied
                </>
              ) : (
                <>
                  Apply <ArrowRight size={12} className="link-arrow__arw" />
                </>
              )}
            </Link>
          )}
        </div>
      </article>
    </Reveal>
  );
}
