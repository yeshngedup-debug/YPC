import { useEffect, useRef, useState } from "react";

/**
 * Keeps a node mounted for `exitMs` after `open` flips to false, so it gets a
 * real exit transition instead of vanishing. Returns `mounted` (render or not)
 * and `closing` (apply the exit class). Reopening mid-exit cancels the timer and
 * retargets from wherever the node currently is — transitions, not keyframes, so
 * a fast open/close/open never restarts from zero.
 */
export function usePresence(open: boolean, exitMs = 220) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const mountedRef = useRef(open);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current);

    if (open) {
      mountedRef.current = true;
      setMounted(true);
      setClosing(false);
      return;
    }

    if (!mountedRef.current) return;

    // Under reduced motion, remove the node immediately. Leaving an invisible
    // fixed overlay mounted would still eat clicks for the exit window.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 0 : exitMs;

    setClosing(true);
    timer.current = window.setTimeout(() => {
      mountedRef.current = false;
      setMounted(false);
      setClosing(false);
    }, wait);

    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [open, exitMs]);

  return { mounted, closing };
}
