import { Link } from "../lib/router";
import { fShortDate, fTime, type Session } from "../lib/data";
import { useSignups } from "../lib/store";
import { ArrowRight, Pin } from "./Icons";

interface EventCardProps {
  run: Session;
  index: number;
  onSignup: (run: Session) => void;
}

export function EventCard({ run, index, onSignup }: EventCardProps) {
  const { ids, has, count } = useSignups();
  const registered = count(run.id, run.registered);
  const mine = has(run.id);
  const pct = Math.min(100, Math.round((registered / run.capacity) * 100));
  const full = registered >= run.capacity && !mine;
  const spots = Math.max(0, run.capacity - registered);

  return (
    <article className={`event-card ${full ? "event-card--sold" : ""}`}>
      <Link to={`/events/${run.id}`} className="event-card__media" aria-label={`${run.name} details`}>
        <img src={run.image} alt="" loading="lazy" />
        <span className="event-card__tag">{run.tag}</span>
        <span className="event-card__idx">{String(index + 1).padStart(2, "0")}</span>
      </Link>

      <div className="event-card__body">
        <div className="event-card__head">
          <div>
            <p className="event-card__meta">{fShortDate(run.start)}</p>
            <h3 className="event-card__title">
              <Link to={`/events/${run.id}`}>{run.name}</Link>
            </h3>
          </div>
          <div className="event-card__time">
            <b>{fTime(run.start)}</b>
            <span className="event-card__dist">{run.length}</span>
          </div>
        </div>

        <p className="event-card__loc">
          <Pin size={13} />
          {run.location}
        </p>

        <div className="event-card__progress">
          <div className="progress__top">
            <span>
              <b>{registered}</b> / {run.capacity} in
            </span>
            <span>{full ? "Waitlist" : `${spots} seats`}</span>
          </div>
          <div className="progress__track">
            <span className="progress__fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="event-card__actions">
          <button
            className={mine ? "btn btn--ghost-ink btn--sm" : "btn btn--flare btn--sm"}
            onClick={() => onSignup(run)}
            aria-pressed={mine}
            data-testid={`signup-${run.id}`}
            data-ids={ids.length ? "signed" : "fresh"}
          >
            {mine ? "You're in ✓" : full ? "Join waitlist" : "Save a seat"}
          </button>
          <Link to={`/events/${run.id}`} className="btn btn--ghost-ink btn--sm" aria-label={`Details for ${run.name}`}>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
