import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** stagger index — each step adds 70ms of transition delay, capped at six */
  delay?: number;
  as?: ElementType;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
}

/** Past six steps the last card in a grid would arrive half a second after the
 *  first, which the eye reads as a queue rather than as one group landing. */
const MAX_STAGGER = 6;
/** How long a block may stay unsettled while it is already on screen. */
const FAILSAFE_MS = 2500;

/**
 * Fades/lifts its children into view once.
 *
 * Every way this can settle runs through `reveal()`, so no branch can leave a
 * stale opacity:0 behind: reduced motion, no IntersectionObserver, observed in
 * view, and the on-screen failsafe all end in the same place. The failsafe only
 * rescues a block that is already inside the viewport — a block below the fold
 * keeps its animation for the moment it is actually looked at.
 */
export function Reveal({ children, delay = 0, as, className = "", id, style }: RevealProps) {
  const Tag: ElementType = as ?? "div";
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  const step = Math.min(Math.max(delay, 0), MAX_STAGGER);

  useEffect(() => {
    let done = false;
    let timer: number | undefined;
    let io: IntersectionObserver | undefined;
    const reveal = () => {
      if (done) return;
      done = true;
      if (timer !== undefined) window.clearTimeout(timer);
      io?.disconnect();
      setShown(true);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal();
      return;
    }
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      reveal();
      return;
    }

    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) reveal();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    io.observe(el);

    // An observer can stay silent on a page that never scrolls, in a throttled
    // tab, or after a layout shift it never re-checked. Settle only what is on
    // screen right now; everything else is still the observer's job.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      timer = window.setTimeout(reveal, FAILSAFE_MS);
    }

    return () => {
      io?.disconnect();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${shown ? "is-in" : ""} ${className}`.trim()}
      style={{ ["--d" as string]: step, ...style }}
    >
      {children}
    </Tag>
  );
}
