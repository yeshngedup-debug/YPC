/* ------------------------------------------------------------------
   Time helpers shared by the domain model and the seed fixtures. Seed
   rows are dated relative to "now" so a fresh browser never opens on a
   board where every brief closed months ago.
   ------------------------------------------------------------------ */

export const DAY_MS = 86_400_000;

export const isoAgo = (n: number) => new Date(Date.now() - n * DAY_MS).toISOString();
export const isoAhead = (n: number) => new Date(Date.now() + n * DAY_MS).toISOString();
