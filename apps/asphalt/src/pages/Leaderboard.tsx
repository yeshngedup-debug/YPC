import { useMemo, useState } from "react";
import { Link } from "../lib/router";
import { BUILDERS } from "../lib/data";
import { Reveal } from "../components/Reveal";
import { Search, Trophy } from "../components/Icons";

export function Leaderboard() {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return BUILDERS;
    return BUILDERS.filter((r) => r.name.toLowerCase().includes(needle));
  }, [q]);

  const top = BUILDERS.slice(0, 3);
  const maxPoints = BUILDERS[0].points;
  const total = BUILDERS.reduce((sum, r) => sum + r.points, 0);

  return (
    <>
      <section className="page-head">
        <span className="page-head__ghost" aria-hidden="true">
          Season 2026
        </span>
        <div className="shell page-head__inner">
          <p className="crumb">
            <Link to="/">Home</Link> / Build board
          </p>
          <p className="eyebrow eyebrow--flare">
            <span className="eyebrow__tick" /> Season 2026 · sessions logged since January
          </p>
          <h1 className="page-head__title display">
            Build
            <br />
            board.
          </h1>
          <p className="page-head__lead">
            Points come from the sessions you actually turned up to and the things you shipped — logged by
            the table host at the end of the night. It resets every January, so everyone starts level and
            nobody wins on seniority.
          </p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="shell">
          <div className="podium">
            {top.map((row) => (
              <div className="podium__card" key={row.name}>
                <span className="podium__rank" aria-hidden="true">
                  {String(row.rank).padStart(2, "0")}
                </span>
                <div>
                  <p className="mono-sm" style={{ marginBottom: 6 }}>
                    {row.rank === 1 ? "Leader" : row.rank === 2 ? "Second" : "Third"}
                  </p>
                  <p className="podium__name">{row.name}</p>
                </div>
                <p className="podium__km">
                  {row.points}
                  <small>PTS</small>
                </p>
                <p className="podium__meta">
                  <span>{row.sessions} sessions</span>
                  <span>{row.weeks} week streak</span>
                </p>
              </div>
            ))}
          </div>

          <div className="lb-toolbar">
            <div className="search-box">
              <Search size={15} />
              <input
                className="input"
                placeholder="Find a builder…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search builders"
              />
            </div>
            <p className="mono-sm">
              {rows.length} of {BUILDERS.length} builders · {total} points logged in total
            </p>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>Rank</th>
                  <th>Builder</th>
                  <th style={{ width: 90 }}>Sessions</th>
                  <th style={{ width: 110 }}>Streak</th>
                  <th style={{ width: 220 }}>Points</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name} className={row.me ? "me-row" : undefined}>
                    <td className="num">{String(row.rank).padStart(2, "0")}</td>
                    <td>
                      <div className="name-cell">
                        <span className={`avatar ${row.me ? "avatar--me" : ""}`}>
                          {row.name
                            .split(" ")
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join("")}
                        </span>
                        <b>{row.name}</b>
                        {row.rank <= 3 && <Trophy size={13} className="medal" />}
                        {row.me && (
                          <span className="mono-sm" style={{ color: "var(--flare)" }}>
                            you
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="num">{row.sessions}</td>
                    <td className="num">
                      {row.weeks} <span style={{ color: "var(--muted-2)", fontSize: 9 }}>WKS</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div className="lb-bar" style={{ flex: 1, marginTop: 0 }}>
                          <i style={{ width: `${(row.points / maxPoints) * 100}%` }} />
                        </div>
                        <span className="num" style={{ minWidth: 56, textAlign: "right" }}>
                          {row.points}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="empty-note" style={{ padding: 24 }}>
                      No builder matches “{q}”. Try a first name.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="two-col" style={{ marginTop: 18 }}>
            <Reveal className="panel">
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> How it counts
              </p>
              <p className="body-sm">
                One point per session you attend, plus two for a shipped milestone confirmed by a host.
                Founder Clinic counts double, because the room is smaller and the problems are harder.
              </p>
            </Reveal>
            <Reveal delay={1} className="panel">
              <p className="eyebrow" style={{ marginBottom: 10 }}>
                <span className="eyebrow__tick" /> Season close
              </p>
              <p className="body-sm">
                The board locks on 20 December. The top ten get first refusal on partner briefs in January,
                and the winner picks the theme for the season-closing dinner. No prize money — never has
                been.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
