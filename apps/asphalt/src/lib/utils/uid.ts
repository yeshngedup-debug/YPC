let seq = 0;

/** A prefixed id (`w-…`, `cert-…`) that stays distinct within a session. */
export const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${seq++}-${Math.random().toString(36).slice(2, 6)}`;
