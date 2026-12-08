const ITEMS = [
  "MON 18:30 · BUILD NIGHT · THE HIVE",
  "WED 18:30 · TEAM MATCH · DRUK HOTEL",
  "SAT 10:00 · FOUNDER CLINIC · ZHILUKHA",
  "1,800+ BUILDERS",
  "FREELANCE · TEAMS · STARTUPS",
  "FREE TO JOIN",
  "Nu 0 / YEAR",
  "EST. 2025",
];

function Group() {
  return (
    <div className="ticker__group" aria-hidden="true">
      {ITEMS.map((t) => (
        <span className="ticker__item" key={t}>
          {t}
          <span className="ticker__star">✦</span>
        </span>
      ))}
    </div>
  );
}

export function Ticker() {
  return (
    <div className="ticker" aria-label="Weekly schedule">
      <div className="ticker__track">
        <Group />
        <Group />
      </div>
    </div>
  );
}
