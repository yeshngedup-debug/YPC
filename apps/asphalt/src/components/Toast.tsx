import { useEffect } from "react";
import { clearToast, useToastState } from "../lib/store";

export function Toast() {
  const toast = useToastState();

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => clearToast(toast.id), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      {toast.msg}
    </div>
  );
}
