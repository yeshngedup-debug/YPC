import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import { ROADMAPS, SESSION_BY_KIND, fTime, nextOccurrence } from "../lib/data";
import { Reveal } from "../components/Reveal";
import { ArrowRight, MapIcon, Pin, RouteIcon, Waves } from "../components/Icons";

export function Routes() {
  const [active, setActive] = useState(0);
  const route = ROADMAPS[active];
  const tpl = SESSION_BY_KIND[route.kind];
  const next = useMemo(() => nextOccurrence(tpl), [tpl]);

  const momentumArea = `${route.profile} L 790 112 L 10 112 Z`;

  return (
    <>
      <section className="page-head">
        <span className="page-head__ghost" aria-hidden="true">
          Roadmaps
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Roadmaps
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Three ways in
          </p>
          <h1 className="page-head__title display">
            Road
            <br />
            maps.
          </h1>
          <p className="page-head__lead">
            Each roadmap is the shortest honest path we know between where you are and where you say you
            want to be. Milestones, not vibes — screenshot the one you need before you leave the room.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="route-tabs" role="tablist" aria-label="Roadmap">
            {ROADMAPS.map((r, i) => (
              <button
                key={r.id}
                className="route-tab"
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
              >
                <b>{r.name}</b>
                <span>
                  {r.span} · {r.effort} effort
                </span>
              </button>
            ))}
          </div>

          <div className="route-layout">
            <Reveal>
              <div className="map-card">
                <svg viewBox="0 0 800 560" role="img" aria-label={`${route.name} roadmap diagram`}>
                  <defs>
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(243,239,230,0.06)" strokeWidth="1" />
                    </pattern>
                    <linearGradient id="water" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="rgba(232,255,58,0.05)" />
                      <stop offset="1" stopColor="rgba(255,90,31,0.03)" />
                    </linearGradient>
                  </defs>

                  <rect width="800" height="560" fill="#0c0c0e" />
                  <rect width="800" height="560" fill="url(#grid)" />

                  {/* pseudo terrain / horizon */}
                  <path
                    d="M -40 470 C 96 430 152 492 268 468 C 384 444 440 386 560 400 C 680 414 740 470 860 440 L 860 600 L -40 600 Z"
                    fill="url(#water)"
                    stroke="rgba(243,239,230,0.12)"
                    strokeWidth="1"
                  />
                  <path
                    d="M -40 120 C 60 96 130 140 214 118 C 298 96 342 46 430 60 C 518 74 560 132 660 116 C 726 105 786 74 860 88"
                    fill="none"
                    stroke="rgba(243,239,230,0.07)"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                  />

                  {/* path, drawn twice for the glow */}
                  <path
                    d={route.path}
                    fill="none"
                    stroke="rgba(255,90,31,0.18)"
                    strokeWidth="14"
                    strokeLinejoin="round"
                  />
                  <path
                    d={route.path}
                    fill="none"
                    stroke="#ff5a1f"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />

                  {route.markers.map((m) => (
                    <g key={m.label}>
                      <circle cx={m.x} cy={m.y} r="11" fill="rgba(13,13,15,0.9)" stroke="#ff5a1f" strokeWidth="1.5" />
                      <circle cx={m.x} cy={m.y} r="4" fill="#ff5a1f" />
                      <text
                        x={m.x + 16}
                        y={m.y + 3.5}
                        fill="#f3efe6"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="9"
                        letterSpacing="1.2"
                      >
                        {m.label}
                      </text>
                    </g>
                  ))}

                  <text
                    x="24"
                    y="534"
                    fill="rgba(243,239,230,0.3)"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="9"
                    letterSpacing="2"
                  >
                    SCHEMATIC · NOT A TIMELINE
                  </text>
                </svg>

                <span className="map-badge">{route.span} · {route.effort} effort</span>
                <div className="map-legend">
                  <span>
                    <i
                      style={{
                        width: 14,
                        height: 3,
                        background: "var(--flare)",
                        display: "inline-block",
                      }}
                    />
                    Path
                  </span>
                  <span>
                    <i
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "var(--flare)",
                        display: "inline-block",
                      }}
                    />
                    Start / milestones
                  </span>
                </div>
              </div>
            </Reveal>

            <Reveal delay={1} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="panel">
                <p className="eyebrow" style={{ marginBottom: 12 }}>
                  <span className="eyebrow__tick" /> Roadmap facts
                </p>
                <dl className="route-facts">
                  <div>
                    <dt>Span</dt>
                    <dd>{route.span}</dd>
                  </div>
                  <div>
                    <dt>Effort</dt>
                    <dd>{route.effort}</dd>
                  </div>
                  <div>
                    <dt>Format</dt>
                    <dd>{route.format}</dd>
                  </div>
                  <div>
                    <dt>Starts</dt>
                    <dd>{route.startsAt}</dd>
                  </div>
                  <div>
                    <dt>Session</dt>
                    <dd>{tpl.name}</dd>
                  </div>
                  <div>
                    <dt>Next</dt>
                    <dd>
                      {fTime(next)} · BTT
                    </dd>
                  </div>
                </dl>
                <p className="route-note">{route.note}</p>
              </div>

              <div className="elevation">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <p className="mono-sm">Momentum profile</p>
                  <p className="mono-sm" style={{ color: "var(--flare)" }}>
                    {route.effort} effort
                  </p>
                </div>
                <svg viewBox="0 0 800 112" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="rgba(255,90,31,0.4)" />
                      <stop offset="1" stopColor="rgba(255,90,31,0.02)" />
                    </linearGradient>
                  </defs>
                  <path d={momentumArea} fill="url(#elevFill)" />
                  <path d={route.profile} fill="none" stroke="#ff5a1f" strokeWidth="1.6" />
                </svg>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <Reveal className="section-head">
            <div className="section-head__title">
              <p className="eyebrow">
                <span className="eyebrow__tick" /> Milestones
              </p>
              <h2 className="display d-3">
                Where the <span className="flare">work</span> is.
              </h2>
            </div>
            <p className="lead" style={{ maxWidth: "38ch" }}>
              Milestones for someone moving at a normal pace with a job. Faster is fine, slower is fine,
              skipping is not.
            </p>
          </Reveal>

          <div className="two-col">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Milestone</th>
                    <th>When</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {route.milestones.map((s) => (
                    <tr key={s.step}>
                      <td>
                        <b style={{ color: "var(--bone)" }}>{s.step}</b>
                      </td>
                      <td className="num">{s.when}</td>
                      <td>{s.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel">
              <p className="eyebrow" style={{ marginBottom: 12 }}>
                <span className="eyebrow__tick" /> Other roadmaps
              </p>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {ROADMAPS.filter((_, i) => i !== active).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setActive(ROADMAPS.findIndex((x) => x.id === r.id))}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "13px 0",
                      borderTop: "1px solid var(--line)",
                      textAlign: "left",
                    }}
                  >
                    <span style={{ color: "var(--flare)" }}>
                      <RouteIcon size={15} />
                    </span>
                    <span style={{ flex: 1 }}>
                      <span style={{ display: "block", fontSize: 14, color: "var(--bone)" }}>{r.name}</span>
                      <span className="mono-sm">{r.span} · {r.effort} effort</span>
                    </span>
                    <ArrowRight size={14} />
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
                <Link to="/events" className="btn btn--flare btn--sm">
                  <MapIcon size={13} /> Book a session
                </Link>
                <Link to="/guide" className="btn btn--ghost btn--sm">
                  <Waves size={13} /> Start-here guide
                </Link>
              </div>
            </div>
          </div>

          <p className="mono-sm" style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 7 }}>
            <Pin size={12} /> Diagrams are schematic. The real next step is a room with a table and someone
            who has done it before.
          </p>
        </div>
      </section>
    </>
  );
}
