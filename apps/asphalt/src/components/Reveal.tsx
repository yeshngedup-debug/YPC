import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** stagger index — each step adds 70ms of transition delay */
  delay?: number;
  as?: ElementType;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
}

/**
 * Fades/lifts its children into view once. Honours prefers-reduced-motion by
 * simply rendering them visible (the CSS media query does the same for the
 * class, this just avoids leaving opacity:0 on any path the observer misses).
 */
export function Reveal({ children, delay = 0, as, className = "", id, style }: RevealProps) {
  const Tag: any = as ?? "div";
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Tells the inline opt-in script in index.html that the reveal layer is
    // alive, so its 4s failsafe does not switch the animation back off.
    (window as Window & { __ypcReveal?: boolean }).__ypcReveal = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      id={id}
      className={`reveal ${shown ? "is-in" : ""} ${className}`.trim()}
      style={{ ["--d" as string]: delay, ...style }}
    >
      {children}
    </Tag>
  );
}
