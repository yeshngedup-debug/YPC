import { useCallback, useState } from "react";
import { fDateLine, fTime, type Session } from "../lib/data";
import { showToast, useSignups } from "../lib/store";
import { SignupModal } from "./SignupModal";

/**
 * Shared sign-up interaction: one modal, one persisted list.
 * Returns the modal node to render and a function to request a seat.
 */
export function useSignupFlow() {
  const [run, setRun] = useState<Session | null>(null);
  const { has, toggle } = useSignups();

  const requestSignup = useCallback((next: Session) => setRun(next), []);
  const close = useCallback(() => setRun(null), []);

  const signedUp = run ? has(run.id) : false;

  const confirm = () => {
    if (!run) return;
    toggle(run.id);
    showToast(`Seat confirmed — ${run.name}. See you there.`);
    setRun(null);
  };

  const cancel = () => {
    if (!run) return;
    toggle(run.id);
    showToast("Seat released. You can re-book any time.");
    setRun(null);
  };

  const modal = (
    <SignupModal
      open={Boolean(run)}
      onClose={close}
      runName={run?.name ?? ""}
      dateLine={run ? fDateLine(run.start) : ""}
      time={run ? fTime(run.start) : ""}
      location={run?.location ?? ""}
      tables={run?.tables.length ?? 0}
      signedUp={signedUp}
      onConfirm={confirm}
      onCancel={cancel}
    />
  );

  return { modal, requestSignup };
}
