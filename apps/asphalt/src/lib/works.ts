/* ------------------------------------------------------------------
   Works board + crews. Bhutan-first: districts, Ngultrum budgets and
   briefs that actually exist in a small network. Seed rows are static;
   anything a visitor posts lives in localStorage (see lib/market.ts).
   ------------------------------------------------------------------ */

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
const pexels = (id: number, w = 900) =>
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

const day = 86_400_000;
const isoAgo = (n: number) => new Date(Date.now() - n * day).toISOString();
const isoAhead = (n: number) => new Date(Date.now() + n * day).toISOString();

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
  const days = Math.round((startOfDay(due) - startOfDay(new Date())) / day);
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
  const days = Math.floor((Date.now() - new Date(w.postedAt).getTime()) / day);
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

/* ------------------------------------------------------------ seed works */

export const SEED_WORKS: Work[] = [
  {
    id: "w-cafe-site",
    cover: pexels(31071253),
    title: "Website for a farm-to-table café",
    category: "website",
    org: "Taktsang Coffee",
    postedBy: "Pema Choden",
    blurb:
      "Five-page site for a café in Thimphu: menu, story, and a form for table bookings. Warm, not corporate.",
    brief: [
      "Taktsang Coffee has been open for two years and still runs on a Facebook page. We need a proper site before the spring season: the menu changes weekly, so it has to be simple for us to update without calling a developer.",
      "The look should feel like the room: wood, warm light, a little rough around the edges. No stock-photo mountains. We will give you photos of the café and the farm, and the story copy is already half-written.",
    ],
    deliverables: [
      "Five pages: home, menu, our farm, visit, contact",
      "Mobile-first build, loads fast on 3G",
      "Menu editable by a non-technical owner",
      "Booking form that emails the café",
    ],
    skills: ["React or Webflow", "Responsive design", "Copy polish"],
    budgetMin: 45000,
    budgetMax: 60000,
    duration: "2–3 weeks",
    district: "Thimphu",
    remote: false,
    mode: "either",
    teamSize: "2 people",
    postedAt: isoAgo(2),
    dueAt: isoAhead(12),
  },
  {
    id: "w-textile-brand",
    cover: pexels(6634458),
    title: "Brand identity for a handwoven textile label",
    category: "brand",
    org: "Chimi Textiles",
    postedBy: "Chimi Yangzom",
    blurb:
      "A mark, a palette and packaging for handwoven kira fabric sold to visitors and boutiques abroad.",
    brief: [
      "We weave on two looms in Changzamtog and sell at the weekend market. Buyers keep asking for a card, a tag and something that explains where the cloth comes from. Right now every order leaves in a plastic bag.",
      "We want an identity that survives being copied badly: a simple mark, one strong colour, a typeface we can install for free, and a hangtag that folds around a folded kira.",
    ],
    deliverables: [
      "Primary mark plus one stacked variant",
      "Colour palette and type system",
      "Hangtag and wrapping-paper design",
      "A two-page usage sheet",
    ],
    skills: ["Logo design", "Packaging", "Print-ready files"],
    budgetMin: 30000,
    budgetMax: 40000,
    duration: "2–3 weeks",
    district: "Thimphu",
    remote: true,
    mode: "solo",
    postedAt: isoAgo(4),
    dueAt: isoAhead(18),
  },
  {
    id: "w-paro-booking",
    cover: pexels(26926327),
    title: "Booking site for a Paro trek operator",
    category: "website",
    org: "Phuensum Tours",
    postedBy: "Sonam Tobgay",
    blurb:
      "Three treks, live availability, deposits by bank transfer. Currently handled over WhatsApp and a notebook.",
    brief: [
      "Every booking is a conversation on WhatsApp, and every season we double-book the Jomolhari slot. We need a small booking site with a calendar, a deposit record and an automatic confirmation email.",
      "No payment gateway needed on day one. Most guests pay by bank transfer. We need the admin side to be honest about availability, and the public side to read well on a phone in a hotel lobby abroad.",
    ],
    deliverables: [
      "Public trek pages with dates and inclusions",
      "Availability calendar with admin view",
      "Booking form plus deposit tracking",
      "Confirmation email template",
    ],
    skills: ["Full-stack", "Booking logic", "Email"],
    budgetMin: 60000,
    budgetMax: 90000,
    duration: "4–6 weeks",
    district: "Paro",
    remote: true,
    mode: "team",
    teamSize: "2–3 people",
    postedAt: isoAgo(6),
    dueAt: isoAhead(9),
    awardedTo: {
      kind: "crew",
      name: "Druk Web Collective",
      by: "Karma Dorji",
      crewId: "c-druk-web",
      at: isoAgo(1),
    },
  },
  {
    id: "w-kitchen-illustration",
    cover: pexels(18252653),
    title: "Menu and packaging illustrations",
    category: "design",
    org: "Gangtey Kitchen",
    postedBy: "Kinley Wangmo",
    blurb:
      "Twelve hand-drawn illustrations for a Phobjikha guesthouse kitchen. Ingredients, not clip art.",
    brief: [
      "We print a seasonal menu four times a year and want a set of drawings we can reuse: buckwheat, chilli, yak cheese, a teapot, a wood stove. One line style, two colours, works at 20mm on a tag and at A3 on a wall.",
      "We will credit you on every print and send you a box of the first batch of biscuits. That is the whole of the budget we have left after the printer.",
    ],
    deliverables: [
      "Twelve illustrations, editable vectors",
      "Two-colour and single-colour variants",
      "Menu layout template",
      "Print-ready export pack",
    ],
    skills: ["Illustration", "Vector", "Print"],
    budgetMin: 18000,
    budgetMax: 25000,
    duration: "1 week",
    district: "Wangdue Phodrang",
    remote: true,
    mode: "solo",
    postedAt: isoAgo(1),
    dueAt: isoAhead(7),
  },
  {
    id: "w-archery-app",
    cover: pexels(18278541),
    title: "Mobile app to log archery scores",
    category: "mobile",
    org: "Kaja Throm Collective",
    postedBy: "Ugyen Penjor",
    blurb:
      "A small offline-first app for village archery teams: scorecards, averages and a season table.",
    brief: [
      "Every team keeps scores in a paper book and loses it. We want an Android-first app that works with no signal at the range, then syncs when there is wifi. Two screens matter: scoring a round, and the season table.",
      "This one has a bit of money behind it from a small grant, and a real chance of being used by eight teams this season. We would rather ship something narrow and correct than something wide and broken.",
    ],
    deliverables: [
      "Offline score entry for two teams",
      "Automatic averages and a season table",
      "Sync when back online",
      "Installable Android build",
    ],
    skills: ["React Native", "Offline storage", "UX"],
    budgetMin: 80000,
    budgetMax: 120000,
    duration: "2 months +",
    district: "Thimphu",
    remote: true,
    mode: "team",
    teamSize: "3–4 people",
    postedAt: isoAgo(3),
    dueAt: isoAhead(21),
  },
  {
    id: "w-shop-photos",
    cover: pexels(40897051),
    title: "Product photos for an online store",
    category: "photo",
    org: "Norzin Retail",
    postedBy: "Tashi Norbu",
    blurb:
      "Forty products, one afternoon, a clean white setup and a second lifestyle angle for each.",
    brief: [
      "We are moving forty small products online (felt slippers, incense, tea) and the phone photos are not cutting it. We need a consistent white-background set plus one styled shot per category.",
      "The studio is the back room at Norzin, with a north window and a table. We have the lights; we do not have the eye. Bring your own camera and we will keep the kitchen open.",
    ],
    deliverables: [
      "40 white-background images, web-ready",
      "6 styled category shots",
      "Cropped square and portrait versions",
      "Files named to our product list",
    ],
    skills: ["Product photography", "Lighting", "Retouching"],
    budgetMin: 15000,
    budgetMax: 20000,
    duration: "1 week",
    district: "Thimphu",
    remote: false,
    mode: "solo",
    postedAt: isoAgo(5),
    dueAt: isoAhead(10),
  },
  {
    id: "w-savings-landing",
    cover: pexels(6969809),
    title: "Landing page for a savings app",
    category: "website",
    org: "Zhelngo",
    postedBy: "Deki Wangmo",
    blurb:
      "One page that explains a savings app for young workers, with a waitlist that actually captures emails.",
    brief: [
      "Zhelngo is a savings app for people on their first salary. We have a prototype and forty people on a paper list. We need a single landing page that explains the promise in one screen and captures a real email.",
      "We are three people, all part-time. We will supply the copy and the screenshots; you make it load in under two seconds on a phone and look like something people trust with money.",
    ],
    deliverables: [
      "Single responsive landing page",
      "Email waitlist wired to a spreadsheet",
      "Basic analytics events",
      "Deploy to our domain",
    ],
    skills: ["Front-end", "Landing pages", "Analytics"],
    budgetMin: 35000,
    budgetMax: 50000,
    duration: "2–3 weeks",
    district: "Thimphu",
    remote: true,
    mode: "either",
    teamSize: "2 people",
    postedAt: isoAgo(2),
    dueAt: isoAhead(14),
  },
  {
    id: "w-solar-deck",
    cover: pexels(8853509),
    title: "Pitch deck design for a solar startup",
    category: "design",
    org: "Druk Solar",
    postedBy: "Jigme Namgyel",
    blurb:
      "Fourteen slides, one story. The numbers are ready; the deck still reads like a university report.",
    brief: [
      "We are raising a small first round to put solar water heaters on twenty roofs in Thimphu. The numbers are solid. The deck is forty pages of text and nobody has read past slide six.",
      "We need it cut to fourteen slides, designed properly, with one chart per claim and a printable leave-behind. We will sit with you for two hours to hand over the data.",
    ],
    deliverables: [
      "14-slide deck, editable source",
      "Three custom charts",
      "Printable A4 leave-behind",
      "Speaker notes pass",
    ],
    skills: ["Presentation design", "Data viz", "Storytelling"],
    budgetMin: 12000,
    budgetMax: 18000,
    duration: "1 week",
    district: "Thimphu",
    remote: true,
    mode: "solo",
    postedAt: isoAgo(8),
    dueAt: isoAhead(6),
    awardedTo: {
      kind: "person",
      name: "Deki Wangmo",
      by: "Deki Wangmo",
      at: isoAgo(2),
    },
  },
  {
    id: "w-tourism-copy",
    cover: pexels(27769601),
    title: "Dzongkha + English content for a trail site",
    category: "content",
    org: "Bhutan Trails",
    postedBy: "Sangay Khandu",
    blurb:
      "Eight trail descriptions, written for visitors and locals, in both languages, with the practical details right.",
    brief: [
      "We are publishing eight day-hike routes around Paro and Haa. The maps are done. What is missing is the writing: how long it takes, where the water is, what the trail is like in July, and the local name for each ridge.",
      "We need a writer who will walk at least four of them, or sit with someone who has. Dzongkha and English both, plain language, no brochure adjectives.",
    ],
    deliverables: [
      "Eight trail descriptions, 300–500 words each",
      "Dzongkha versions, checked by a speaker",
      "Practical details: time, water, difficulty",
      "Photo captions for the map pages",
    ],
    skills: ["Writing", "Dzongkha", "Research"],
    budgetMin: 20000,
    budgetMax: 28000,
    duration: "4–6 weeks",
    district: "Paro",
    remote: false,
    mode: "solo",
    postedAt: isoAgo(7),
    dueAt: isoAhead(24),
  },
  {
    id: "w-pottery-shop",
    cover: pexels(37222842),
    title: "Online shop for a pottery studio",
    category: "website",
    org: "Zhiwa Pottery",
    postedBy: "Rekha Gurung",
    blurb:
      "A small store for thirty pieces, with shipping inside Bhutan and a story page for each firing.",
    brief: [
      "We sell from the studio and by Instagram DM. It works until it does not: we lose orders, and visitors cannot see what is actually in stock. We want a small shop with real stock counts and a checkout that handles Cash on Delivery inside Bhutan.",
      "The studio photographs everything already. We need someone who can build the shop, set up the shipping rules and teach one of us to add a piece in under five minutes.",
    ],
    deliverables: [
      "Storefront with 30 products",
      "Stock counts and low-stock warning",
      "Shipping rules by district",
      "One-hour handover session",
    ],
    skills: ["E-commerce", "Payments", "Ops"],
    budgetMin: 40000,
    budgetMax: 55000,
    duration: "4–6 weeks",
    district: "Thimphu",
    remote: true,
    mode: "team",
    teamSize: "2 people",
    postedAt: isoAgo(9),
    dueAt: isoAhead(15),
  },
  {
    id: "w-cafe-loyalty",
    cover: pexels(6747870),
    title: "Café loyalty mini app",
    category: "mobile",
    org: "Kuzu Café",
    postedBy: "Nima Tshering",
    blurb:
      "A stamp card in the browser: no app store, no account, just a QR code on the counter.",
    brief: [
      "Our paper stamp cards get lost and we have no idea who our regulars are. We want a tiny web app: scan a QR, get a stamp, see nine stamps, get a free coffee. The barista needs it to work in two taps during a rush.",
      "Keep it deliberately small. If it survives three months we will talk about push notifications and a second branch.",
    ],
    deliverables: [
      "Mobile web stamp card",
      "Counter-side QR flow",
      "Simple owner dashboard",
      "Works offline at the counter",
    ],
    skills: ["PWA", "QR", "Small UX"],
    budgetMin: 30000,
    budgetMax: 45000,
    duration: "2–3 weeks",
    district: "Thimphu",
    remote: false,
    mode: "either",
    teamSize: "2 people",
    postedAt: isoAgo(11),
    dueAt: isoAhead(20),
  },
  {
    id: "w-agri-mvp",
    cover: pexels(868110),
    title: "Agri-marketplace MVP with a farmer co-op",
    category: "startup",
    org: "Kewa",
    postedBy: "Leki Dorji",
    blurb:
      "A seeded startup looking for two builders to ship a produce-listing MVP before the Gelephu harvest.",
    brief: [
      "Kewa is a startup connecting small farms in Sarpang to restaurants in Thimphu. We have a co-op of eleven farmers, two restaurants willing to trial, and a working spreadsheet. What we do not have is product.",
      "This is a build-with-us brief, not a contract: a small stipend, a real share of the pilot revenue, and founders who will do the sales calls. We need a mobile developer and someone who can run operations.",
    ],
    deliverables: [
      "Farmer listing flow (SMS or app)",
      "Restaurant order sheet",
      "Delivery run sheet",
      "Pilot with two restaurants",
    ],
    skills: ["Mobile dev", "Ops", "Logistics"],
    budgetMin: 100000,
    budgetMax: 150000,
    duration: "2 months +",
    district: "Sarpang · Gelephu",
    remote: true,
    mode: "team",
    teamSize: "3–4 people",
    postedAt: isoAgo(10),
    dueAt: isoAhead(30),
  },
  {
    id: "w-festival-posters",
    cover: pexels(40623998),
    title: "Poster series for a winter festival",
    category: "design",
    org: "Thimphu Arts Council",
    postedBy: "Phub Dema",
    blurb:
      "Six posters, one visual system, printed at A2 and shared as square posts. Traditional form, modern grid.",
    brief: [
      "The winter festival runs for six nights in December. We need a poster per night plus one master poster, all from the same system, legible from across the street and readable on a phone.",
      "The council has a small archive of woodblock prints we can use as reference. We want the reference, not a copy of it: the grid should be modern, the texture should be local.",
    ],
    deliverables: [
      "One master poster plus six night posters",
      "A2 print files, CMYK",
      "Square social versions",
      "Two-page visual guide",
    ],
    skills: ["Graphic design", "Typography", "Print"],
    budgetMin: 10000,
    budgetMax: 15000,
    duration: "2–3 weeks",
    district: "Thimphu",
    remote: true,
    mode: "solo",
    postedAt: isoAgo(13),
    dueAt: isoAhead(17),
  },
  {
    id: "w-homestay-video",
    cover: pexels(3796991),
    title: "Short film for a Punakha homestay",
    category: "photo",
    org: "Punakha Homestays",
    postedBy: "Dorji Phuntsho",
    blurb:
      "Ninety seconds of the house, the food and the walk to the river. Shot over one weekend.",
    brief: [
      "Four families open their homes to guests along the Punakha valley. We want one short film we can put on the booking page and on a phone at the tourism desk.",
      "No voiceover needed: ambient sound, a little music, real people. We can host you for the weekend and feed you; the budget is for your time and the edit.",
    ],
    deliverables: [
      "90-second master film",
      "Three vertical cutdowns",
      "Subtitle file",
      "Raw footage archive",
    ],
    skills: ["Videography", "Editing", "Sound"],
    budgetMin: 25000,
    budgetMax: 35000,
    duration: "1 week",
    district: "Punakha",
    remote: false,
    mode: "solo",
    postedAt: isoAgo(12),
    dueAt: isoAhead(25),
  },
];

/* ----------------------------------------------------------- seed crews */

export const SEED_CREWS: Crew[] = [
  {
    id: "c-druk-web",
    cover: pexels(6326260),
    name: "Druk Web Collective",
    kind: "crew",
    tagline: "Four builders who take web briefs together and split the invoice before the work starts.",
    idea: "A standing team rather than a company. When a brief lands, one person leads it, the others take scoped slices, and the split is agreed in writing before a line of code. Currently holding the Phuensum Tours booking build.",
    district: "Thimphu",
    founded: "2024",
    offer: ["Full-stack", "Product design", "Copy", "QA"],
    needs: ["Copywriter", "Accessibility reviewer"],
    seats: 1,
    members: [
      { name: "Karma Dorji", role: "Lead · full-stack", lead: true },
      { name: "Pema Choden", role: "Product design" },
      { name: "Tashi Norbu", role: "Back-end" },
      { name: "Sonam Tobgay", role: "QA & delivery" },
    ],
  },
  {
    id: "c-kewa",
    cover: pexels(41369948),
    name: "Kewa",
    kind: "startup",
    tagline: "Farm produce from Sarpang to Thimphu kitchens, with eleven farmers already on board.",
    idea: "Restaurants in Thimphu buy vegetables through three middlemen and still cannot plan a week ahead. Kewa lists what the co-op actually harvested, takes orders before 6pm, and runs one shared delivery run each morning. The pilot covers two restaurants and one truck. Looking for a mobile developer and an operations lead who wants equity, not a contract.",
    district: "Sarpang · Gelephu",
    founded: "2026",
    offer: ["Farmer network", "Logistics", "Sales"],
    needs: ["Mobile developer", "Operations"],
    seats: 2,
    members: [
      { name: "Leki Dorji", role: "Founder · ops", lead: true },
      { name: "Nima Tshering", role: "Farmer relations" },
      { name: "Rekha Gurung", role: "Sales" },
    ],
  },
  {
    id: "c-zhelngo",
    cover: pexels(8117476),
    name: "Zhelngo",
    kind: "startup",
    tagline: "A savings app for people on their first salary: forty waitlist names and a working prototype.",
    idea: "Most savings apps assume a bank account and a credit history. Zhelngo starts lower: a target, a weekly amount, and a nudge that respects a small income. The prototype works; the landing page and the first hundred users are the next milestone. Two technical founders, one designer, looking for a second designer who cares about money UX.",
    district: "Thimphu",
    founded: "2025",
    offer: ["Mobile", "Back-end", "Behavioural research"],
    needs: ["Product designer"],
    seats: 1,
    members: [
      { name: "Deki Wangmo", role: "Founder · product", lead: true },
      { name: "Jigme Namgyel", role: "Mobile" },
      { name: "Chimi Yangzom", role: "Research" },
    ],
  },
  {
    id: "c-paro-makers",
    cover: pexels(7109995),
    name: "Paro Makers",
    kind: "crew",
    tagline: "A workshop crew for small hardware: repairs, prototypes and the odd museum installation.",
    idea: "A shared bench, a 3D printer and a rule: nothing leaves without a parts list. The crew takes repair and prototype work that is too small for a company and too fiddly for one person. Currently building a sensor rig for a heritage-site exhibition.",
    district: "Paro",
    founded: "2023",
    offer: ["CAD", "3D printing", "Electronics"],
    needs: ["CAD designer", "Grant writer"],
    seats: 2,
    members: [
      { name: "Ugyen Penjor", role: "Lead · mechanical", lead: true },
      { name: "Tshering Dorji", role: "Electronics" },
    ],
  },
  {
    id: "c-bhutan-grows",
    name: "Bhutan Grows",
    kind: "startup",
    tagline: "Greenhouse kits and a growing guide for households that want to sell the surplus.",
    idea: "A kit, a WhatsApp group and a buying day. Bhutan Grows sells a small greenhouse, teaches one season of growing, and buys back what households do not eat. Two pilots in Punakha. The missing piece is a lightweight app that tracks what is ready to buy back.",
    district: "Punakha",
    founded: "2025",
    offer: ["Agronomy", "Community ops"],
    needs: ["Mobile developer", "Content"],
    seats: 2,
    members: [
      { name: "Kinley Wangmo", role: "Founder · agronomy", lead: true },
      { name: "Sangay Khandu", role: "Community" },
    ],
  },
  {
    id: "c-norzin-studio",
    cover: pexels(22678638),
    name: "Norzin Studio",
    kind: "crew",
    tagline: "Brand, photo and print for small Bhutanese businesses that cannot afford an agency.",
    idea: "Three people, one shared studio rate, and a fixed menu: identity, product photos, one print piece. No retainer, no account manager. They take briefs as a crew and rotate the lead depending on the work.",
    district: "Thimphu",
    founded: "2024",
    offer: ["Brand", "Photography", "Print"],
    needs: ["Motion designer"],
    seats: 1,
    members: [
      { name: "Chimi Yangzom", role: "Lead · brand", lead: true },
      { name: "Phub Dema", role: "Print" },
      { name: "Dorji Phuntsho", role: "Photo" },
    ],
  },
];

/* ---------------------------------------------------------- talent directory
   People a poster can read and pick directly. Not every brief gets a good
   applicant, so the poster can also go looking. Skills are matched loosely
   against a brief in `fitOf`.
   ------------------------------------------------------------------------ */

const cvOnFile = (name: string): CvDoc => ({ name, at: "2025-08-01T09:00:00.000Z" });

const cert = (title: string, issuer: string, year: string): Certificate => ({
  id: `cert-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
  title,
  issuer,
  year,
});

export const SEED_TALENT: Talent[] = [
  {
    id: "t-karma",
    name: "Karma Dorji",
    discipline: "Full-stack developer",
    district: "Thimphu",
    skills: ["React", "Node", "Postgres", "Booking logic", "Full-stack"],
    blurb:
      "Six years building booking and payment flows for tour operators. Ships small, tests the awkward path first, writes the handover doc nobody asks for but everyone needs.",
    rate: "Nu 4,500 / day",
    availability: "Open now · 2 days a week",
    verified: true,
    cv: cvOnFile("Karma-Dorji-CV.pdf"),
    certificates: [
      cert("AWS Certified Developer, Associate", "Amazon Web Services", "2024"),
      cert("Meta Front-End Developer", "Meta / Coursera", "2023"),
    ],
  },
  {
    id: "t-pema",
    name: "Pema Choden",
    discipline: "Product designer",
    district: "Thimphu",
    skills: ["Product design", "Responsive design", "Design systems", "Figma"],
    blurb:
      "Turns a notebook and a WhatsApp thread into a set of screens people can actually use. Prefers a week of research to a month of guessing.",
    rate: "Nu 4,000 / day",
    availability: "Open now · full-time",
    verified: true,
    cv: cvOnFile("Pema-Choden-portfolio-CV.pdf"),
    certificates: [cert("Google UX Design", "Google / Coursera", "2024")],
  },
  {
    id: "t-chimi",
    name: "Chimi Yangzom",
    discipline: "Brand & identity",
    district: "Thimphu",
    skills: ["Brand identity", "Typography", "Packaging", "Print"],
    blurb:
      "Marks that survive being copied badly. Weaves, food labels and small studios. Will hand over the working files and a typeface you can install for free.",
    rate: "Nu 3,800 / day",
    availability: "From next month",
    verified: true,
    cv: cvOnFile("Chimi-Yangzom-brand-CV.pdf"),
    certificates: [cert("Adobe Certified Professional, InDesign", "Adobe", "2023")],
  },
  {
    id: "t-tashi",
    name: "Tashi Norbu",
    discipline: "Back-end developer",
    district: "Thimphu",
    skills: ["Node", "Postgres", "Payments", "Email", "APIs"],
    blurb:
      "Keeps the parts nobody sees honest: migrations, retries, the confirmation email that must not be sent twice. Quiet on calls, loud in a code review.",
    rate: "Nu 4,200 / day",
    availability: "Open now · 3 days a week",
    verified: true,
    cv: cvOnFile("Tashi-Norbu-backend-CV.pdf"),
  },
  {
    id: "t-sonam",
    name: "Sonam Tobgay",
    discipline: "Delivery & QA",
    district: "Paro",
    skills: ["QA", "Project management", "Copy", "Accessibility"],
    blurb:
      "Writes the scope in one page and holds everyone to it. Finds the bug on the device you forgot to test, then writes the steps to reproduce it.",
    rate: "Nu 3,000 / day",
    availability: "Open now · part-time",
    verified: false,
    cv: cvOnFile("Sonam-Tobgay-QA-CV.pdf"),
    certificates: [cert("ISTQB Certified Tester, Foundation", "ISTQB", "2022")],
  },
  {
    id: "t-kinley",
    name: "Kinley Wangmo",
    discipline: "Illustrator",
    district: "Wangdue Phodrang",
    skills: ["Illustration", "Packaging", "Menu design", "Print"],
    blurb:
      "Draws food, plants and the occasional yak. Works in ink first, then colour, so the label still reads when it is printed small and badly.",
    rate: "Nu 2,800 / day",
    availability: "Open now",
    verified: true,
    cv: cvOnFile("Kinley-Wangmo-illustration-CV.pdf"),
  },
  {
    id: "t-ugyen",
    name: "Ugyen Penjor",
    discipline: "Mobile developer",
    district: "Paro",
    skills: ["React Native", "Expo", "Mobile app", "Offline-first"],
    blurb:
      "Builds apps that work on a bad connection and a cheap phone. Shipped a score logger used every weekend at the archery ground.",
    rate: "Nu 4,000 / day",
    availability: "Open now · 2 days a week",
    verified: false,
    // No CV on file yet — that is why this profile has not been screened.
  },
  {
    id: "t-deki",
    name: "Deki Wangmo",
    discipline: "Product & research",
    district: "Thimphu",
    skills: ["Product design", "User research", "Prototyping", "Mobile app"],
    blurb:
      "Talks to twenty users before drawing a screen. Specialises in money and first-time-app users. Will prototype in a day to kill the wrong idea early.",
    rate: "Nu 4,500 / day",
    availability: "Open now · full-time",
    verified: true,
    cv: cvOnFile("Deki-Wangmo-research-CV.pdf"),
    certificates: [cert("NN/g UX Certification", "Nielsen Norman Group", "2024")],
  },
  {
    id: "t-phub",
    name: "Phub Dema",
    discipline: "Graphic designer",
    district: "Thimphu",
    skills: ["Poster design", "Print", "Typography", "Illustration"],
    blurb:
      "Posters for festivals, gigs and the arts council. Thinks in one strong image and three lines of type, not a wall of text.",
    rate: "Nu 3,200 / day",
    availability: "Open now · weekends",
    verified: false,
    cv: cvOnFile("Phub-Dema-poster-CV.pdf"),
  },
  {
    id: "t-dorji",
    name: "Dorji Phuntsho",
    discipline: "Photo & film",
    district: "Punakha",
    skills: ["Photo & video", "Short film", "Product photos", "Editing"],
    blurb:
      "Shoots homestays, food and small studios. One camera, one lens, natural light, and a cut that runs under ninety seconds because nobody watches longer.",
    rate: "Nu 3,500 / day",
    availability: "From next week",
    verified: true,
    cv: cvOnFile("Dorji-Phuntsho-reel-CV.pdf"),
  },
  {
    id: "t-sangay",
    name: "Sangay Khandu",
    discipline: "Writer & editor",
    district: "Trashigang",
    skills: ["Content & copy", "Dzongkha", "Editing", "Trail writing"],
    blurb:
      "Writes in Dzongkha and English without translating one into the other. Trail notes, museum labels and the rare press release that reads like a person wrote it.",
    rate: "Nu 2,500 / day",
    availability: "Open now",
    verified: true,
    cv: cvOnFile("Sangay-Khandu-writing-CV.pdf"),
    certificates: [cert("CIEP Proofreading", "Chartered Institute of Editing and Proofreading", "2021")],
  },
  {
    id: "t-rekha",
    name: "Rekha Gurung",
    discipline: "Front-end developer",
    district: "Sarpang · Gelephu",
    skills: ["React", "Responsive design", "Accessibility", "Online shop"],
    blurb:
      "Turns a design file into a page that loads on 3G and works with a keyboard. Cares about the empty state as much as the hero.",
    rate: "Nu 3,600 / day",
    availability: "Open now · remote",
    verified: false,
    cv: cvOnFile("Rekha-Gurung-frontend-CV.pdf"),
    certificates: [cert("Responsive Web Design", "freeCodeCamp", "2022")],
  },
];

/* ------------------------------------------------------ seed applications
   A few briefs already have applications so the poster side has something to
   read on a fresh browser. Names line up with the talent and crew seeds.
   ------------------------------------------------------------------------ */

export const SEED_APPLICATIONS: Record<string, Application[]> = {
  "w-cafe-site": [
    {
      id: "a-cafe-1",
      workId: "w-cafe-site",
      kind: "crew",
      name: "Druk Web Collective",
      by: "Karma Dorji",
      crewId: "c-druk-web",
      note: "We built the Phuensum booking site and we know the menu problem: a non-technical owner updating a page on a phone.",
      plan: "Two weeks: Pema does the design in week one while Tashi wires the menu editor. We hand over a short video guide, not a PDF.",
      at: isoAgo(1),
      status: "pending",
    },
    {
      id: "a-cafe-2",
      workId: "w-cafe-site",
      kind: "person",
      name: "Rekha Gurung",
      by: "Rekha Gurung",
      note: "I did the Zhiwa Pottery shop and I am in Gelephu, so I can visit the farm for the photos.",
      plan: "A five-page build with a simple CMS for the weekly menu. I would do the copy edit with you over two calls rather than guess.",
      at: isoAgo(2),
      status: "pending",
    },
    {
      id: "a-cafe-3",
      workId: "w-cafe-site",
      kind: "crew",
      name: "Norzin Studio",
      by: "Chimi Yangzom",
      crewId: "c-norzin-studio",
      note: "We would take the photography and the visual side and bring a developer we work with for the build.",
      plan: "Week one: shoot the café and the farm. Week two: design. Week three: build with our developer, then hand over.",
      at: isoAgo(3),
      status: "pending",
    },
  ],
  "w-festival-posters": [
    {
      id: "a-fest-1",
      workId: "w-festival-posters",
      kind: "person",
      name: "Phub Dema",
      by: "Phub Dema",
      note: "I did the last two years of the arts council posters. I can start from the existing visual language instead of starting over.",
      plan: "Six posters, one hero image, three lines of type each. Two rounds of changes, print-ready files by the end of the month.",
      at: isoAgo(2),
      status: "pending",
    },
    {
      id: "a-fest-2",
      workId: "w-festival-posters",
      kind: "person",
      name: "Kinley Wangmo",
      by: "Kinley Wangmo",
      note: "Ink illustration would suit a winter festival better than a photo. I can draw one motif and build the series around it.",
      plan: "One motif, six layouts, colours that survive a cheap print run. I would send the first sketch in three days.",
      at: isoAgo(4),
      status: "pending",
    },
  ],
};
