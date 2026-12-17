import { useEffect, useState } from "react";
import { clearToast, useToastState } from "../lib/stores/store";
import { usePresence } from "../lib/hooks/usePresence";

const EXIT_MS = 400;
const HOLD_MS = 3200;

export function Toast() {
  const toast = useToastState();
  const { mounted, closing } = usePresence(Boolean(toast), EXIT_MS);
  // Keep the last message while the toast animates out — `toast` is already
  // null by then, but the node is still on screen for another 400ms.
  const [last, setLast] = useState(toast);

  useEffect(() => {
    if (toast) setLast(toast);
  }, [toast]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => clearToast(toast.id), HOLD_MS);
    return () => window.clearTimeout(id);
  }, [toast]);

  const shown = toast ?? last;
  if (!mounted || !shown) return null;

  return (
    <div className={`toast${closing ? " is-closing" : ""}`} role="status" aria-live="polite">
      {shown.msg}
    </div>
  );
}
