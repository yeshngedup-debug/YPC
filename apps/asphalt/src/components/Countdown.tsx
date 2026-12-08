import { useEffect, useState } from "react";

interface CountdownProps {
  target: Date;
  compact?: boolean;
}

interface Parts {
  d: string;
  h: string;
  m: string;
  s: string;
  done: boolean;
}

function diff(target: Date): Parts {
  const ms = target.getTime() - Date.now();
  if (ms <= 0) return { d: "00", h: "00", m: "00", s: "00", done: true };
  const total = Math.floor(ms / 1000);
  const d = Math.floor(total / 86400);
  const h = Math.floor((total % 86400) / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return {
    d: String(d).padStart(2, "0"),
    h: String(h).padStart(2, "0"),
    m: String(m).padStart(2, "0"),
    s: String(s).padStart(2, "0"),
    done: false,
  };
}

const CELLS: { key: keyof Omit<Parts, "done">; label: string }[] = [
  { key: "d", label: "days" },
  { key: "h", label: "hrs" },
  { key: "m", label: "min" },
  { key: "s", label: "sec" },
];

export function Countdown({ target, compact = false }: CountdownProps) {
  const [parts, setParts] = useState<Parts>(() => diff(target));

  useEffect(() => {
    setParts(diff(target));
    const id = window.setInterval(() => setParts(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return (
    <div
      className="countdown"
      role="timer"
      aria-live="off"
      aria-label={`Starts in ${parts.d} days, ${parts.h} hours, ${parts.m} minutes`}
    >
      {CELLS.map((c) => (
        <div className="countdown__cell" key={c.key}>
          <span className="countdown__num">{parts[c.key]}</span>
          {!compact && <span className="countdown__lab">{c.label}</span>}
        </div>
      ))}
    </div>
  );
}
