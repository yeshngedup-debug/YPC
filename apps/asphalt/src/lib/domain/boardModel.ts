/* ------------------------------------------------------------------
   Works board + crews. Bhutan-first: districts, Ngultrum budgets and
   briefs that actually exist in a small network. Seed rows are static;
   anything a visitor posts lives in localStorage (see lib/stores/board.ts).
   ------------------------------------------------------------------ */

import { DAY_MS } from "./time";
import type { Certificate, CvDoc } from "./profile";

export type WorkCategory = "website" | "design" | "brand" | "mobile" | "content" | "photo" | "startup";

export type WorkMode = "solo" | "team" | "either";

export interface Award {
  /** the application this came from, when picked from the applicant list */
  applicationId?: string;
  /** whether a person or a whole crew holds the brief */
  kind: "person" | "crew";
  /** display name shown on the board — a person or a crew */
  name: string;
  /** the member name behind it */
  by: string;
  crewId?: string;
  at: string;
}

/** One application on a brief. A person applies alone or a crew applies together. */
export interface Application {
  id: string;
  workId: string;
  kind: "person" | "crew";
  /** a person's name, or the crew's name when a crew applies */
  name: string;
  /** the member who wrote it */
  by: string;
  crewId?: string;
  /** a short pitch — who you are and why this brief */
  note: string;
  /** how you would approach the work */
  plan: string;
  at: string;
  status: "pending" | "picked" | "passed";
}

/** A person a poster can look at and pick directly, before anyone applies. */
export interface Talent {
  id: string;
  name: string;
  discipline: string;
  district: string;
  skills: string[];
  blurb: string;
  rate: string;
  availability: string;
  /** screened by YPC — a badge only, never a gate */
  verified: boolean;
  photo?: string;
  cv?: CvDoc;
  certificates?: Certificate[];
}

export interface Work {
  id: string;
  title: string;
  category: WorkCategory;
  /** cover photo for the card; falls back to the category photo */
  cover?: string;
  org: string;
  postedBy: string;
  blurb: string;
  brief: string[];
  deliverables: string[];
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  duration: string;
  district: string;
  remote: boolean;
  mode: WorkMode;
  teamSize?: string;
  postedAt: string;
  dueAt: string;
  /** set when the poster has chosen who does the work */
  awardedTo?: Award;
}

export type CrewKind = "crew" | "startup";

export interface CrewMember {
  name: string;
  role: string;
  lead?: boolean;
}

export interface Crew {
  id: string;
  name: string;
  kind: CrewKind;
  /** cover photo for the card; falls back to the kind photo */
  cover?: string;
  tagline: string;
  idea: string;
  district: string;
  founded: string;
  offer: string[];
  needs: string[];
  seats: number;
  members: CrewMember[];
}

export interface Invite {
  id: string;
  name: string;
  skill: string;
}

/* -------------------------------------------------------------- taxonomy */

export const CATEGORIES: { id: WorkCategory; label: string; short: string }[] = [
  { id: "website", label: "Website", short: "Web" },
  { id: "design", label: "Design", short: "Design" },
  { id: "brand", label: "Brand identity", short: "Brand" },
  { id: "mobile", label: "Mobile app", short: "App" },
  { id: "content", label: "Content & copy", short: "Content" },
  { id: "photo", label: "Photo & video", short: "Media" },
  { id: "startup", label: "Startup build", short: "Startup" },
];

export const categoryOf = (id: WorkCategory) =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

/* ------------------------------------------------------------- cover photos */
/* Pexels photos are free to use without attribution and resolve from one CDN
   pattern, so a card can take a still without shipping binary assets. Width is
   capped at 900px: the widest card is under 460px, and 900 covers 2x. */
export const pexels = (id: number, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/** Card photo per brief category, used when a poster did not choose one. */
export const CATEGORY_COVER: Record<WorkCategory, string> = {
  website: pexels(31071253),
  design: pexels(7315755),
  brand: pexels(6634458),
  mobile: pexels(6969809),
  content: pexels(18252653),
  photo: pexels(40897051),
  startup: pexels(868110),
};

/** Card photo per crew kind, used when a crew was started without one. */
export const KIND_COVER: Record<CrewKind, string> = {
  crew: pexels(6326260),
  startup: pexels(41369948),
};

export const coverOf = (work: Work) => work.cover ?? CATEGORY_COVER[work.category];
export const crewCoverOf = (crew: Crew) => crew.cover ?? KIND_COVER[crew.kind];

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

export const DISTRICTS = [
  "Thimphu",
  "Paro",
  "Punakha",
  "Wangdue Phodrang",
  "Chukha · Phuentsholing",
  "Sarpang · Gelephu",
  "Bumthang",
  "Trashigang",
  "Mongar",
  "Samdrup Jongkhar",
  "Haa",
  "Gasa",
  "Tsirang",
  "Dagana",
  "Samtse",
  "Trongsa",
  "Zhemgang",
  "Lhuentse",
  "Pemagatshel",
  "Tashiyangtse",
];

export const DURATIONS = ["1 week", "2–3 weeks", "4–6 weeks", "2 months +"];

export const MODE_LABEL: Record<WorkMode, string> = {
  solo: "Solo brief",
  team: "Needs a team",
  either: "Solo or team",
};

/* ------------------------------------------------------------- formatting */

const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`);

export function budgetLabel(w: Pick<Work, "budgetMin" | "budgetMax">) {
  if (w.budgetMin === w.budgetMax) return `Nu ${w.budgetMin.toLocaleString("en-GB")}`;
  return `Nu ${k(w.budgetMin)}–${k(w.budgetMax)}`;
}

/** Local midnight, so the answer is "which day" rather than "which 24h span". */
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/* One calculation, two renderings. `dueLabel` and `dueShort` each used to run
   their own `Math.ceil` over raw milliseconds, and both inherited the same two
   defects: a brief due in two hours rounded up to "Tomorrow", and a brief that
   closed two hours ago rounded to -0, which is not < 0, so "Today" could only
   ever describe a deadline that had already passed. */
export function dueIn(w: Pick<Work, "dueAt">) {
  const due = new Date(w.dueAt);
  // Rounding the gap between two local midnights absorbs the 23- and 25-hour
  // days a DST change creates, where the raw difference is not a whole number.
  const days = Math.round((startOfDay(due) - startOfDay(new Date())) / DAY_MS);
  // A deadline that shut earlier today is closed, not "today". The day count
  // alone cannot tell those apart, so the instant decides the last case.
  if (days === 0 && due.getTime() < Date.now()) return -1;
  return days;
}

export function dueLabel(w: Pick<Work, "dueAt">) {
  const days = dueIn(w);
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  if (days < 30) return `Closes in ${days} days`;
  return `Closes ${new Date(w.dueAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}

/* The card cell already sits under a `DEADLINE` label, so it must not repeat the
   verb: "Closes in 14 days" is three times the width of the space a third of a
   card gives it, and truncated to "Closes in 14 da…" it stops being a date and
   starts being a bug. Same numbers, minus the sentence. */
export function dueShort(w: Pick<Work, "dueAt">) {
  const days = dueIn(w);
  if (days < 0) return "Closed";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 30) return `${days} days`;
  return new Date(w.dueAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function postedLabel(w: Pick<Work, "postedAt">) {
  const days = Math.floor((Date.now() - new Date(w.postedAt).getTime()) / DAY_MS);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days} days ago`;
  return `Posted ${new Date(w.postedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}

/* ------------------------------------------------------------ fit scoring */

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * How well a set of skills covers what a brief asks for. Counts a match when
 * either side's words contain the other's, so "React or Webflow" still credits
 * a "React" tag. Returns the matched skills so the UI can show why.
 */
export function fitOf(workSkills: string[], talentSkills: string[]) {
  const have = talentSkills.map(norm).filter(Boolean);
  const matched = workSkills.filter((w) => {
    const a = norm(w);
    if (!a) return false;
    return have.some((h) => h.includes(a) || a.includes(h) || a.split(" ").some((t) => t.length > 3 && h.includes(t)));
  });
  return { score: matched.length, matched };
}

