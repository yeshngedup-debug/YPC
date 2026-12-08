import { useEffect } from "react";

interface SignupModalProps {
  open: boolean;
  onClose: () => void;
  runName: string;
  dateLine: string;
  time: string;
  location: string;
  tables: number;
  signedUp: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function SignupModal({
  open,
  onClose,
  runName,
  dateLine,
  time,
  location,
  tables,
  signedUp,
  onConfirm,
  onCancel,
}: SignupModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <button className="modal__close" onClick={onClose} aria-label="Close">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>

        <p className="eyebrow eyebrow--flare">
          <span className="eyebrow__tick" />
          {signedUp ? "You're in" : "Confirm your seat"}
        </p>

        <h2 className="modal__title" id="signup-title">
          {runName}
        </h2>
        <p className="modal__sub">
          {dateLine} · {time} BTT
          <br />
          {location}
        </p>

        <div className="modal__body">
          <div className="signup-card__facts">
            <div>
              <dt>Entry</dt>
              <dd>Free · every session</dd>
            </div>
            <div>
              <dt>Tables</dt>
              <dd>{tables} table groups, hosted</dd>
            </div>
            <div>
              <dt>Room</dt>
              <dd>Wifi, power &amp; tea</dd>
            </div>
          </div>
          <p className="modal__fine">
            No payment taken. You will get a confirmation with the room and the host's number.
          </p>
        </div>

        <div className="modal__foot">
          {signedUp ? (
            <>
              <button className="btn btn--ghost btn--block" onClick={onCancel}>
                Release my seat
              </button>
              <p className="modal__fine">Changed your mind? Release it any time before the start.</p>
            </>
          ) : (
            <>
              <button className="btn btn--flare btn--block" onClick={onConfirm}>
                Confirm — I'll be there <span className="btn__arw">→</span>
              </button>
              <p className="modal__fine">One tap. No account needed. Bring a friend if you like.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
