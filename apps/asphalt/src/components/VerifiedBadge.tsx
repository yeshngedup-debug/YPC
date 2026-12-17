import { Shield, ShieldCheck } from "./Icons";

/**
 * Screening badge. Purely informational: a verified member and an unverified
 * one get exactly the same board, crews, applications and chat.
 */
export function VerifiedBadge({
  verified,
  compact = false,
  className = "",
}: {
  verified?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const label = verified ? "Verified" : "Unverified";
  return (
    <span
      className={`vbadge ${verified ? "is-yes" : "is-no"}${compact ? " vbadge--icon" : ""}${
        className ? ` ${className}` : ""
      }`}
      role="img"
      aria-label={verified ? "Verified by YPC screening" : "Not yet verified by YPC screening"}
      title={
        verified
          ? "Screened by YPC. CV and identity checked. A badge only; nothing is gated."
          : "Not screened yet. Full access either way. Verification is a badge, not a door."
      }
    >
      {verified ? <ShieldCheck size={compact ? 12 : 13} /> : <Shield size={compact ? 12 : 13} />}
      {!compact && <span aria-hidden="true">{label}</span>}
    </span>
  );
}
