/* ------------------------------------------------------------------
   YPC data. Everything is derived from one fixed weekly schedule so
   the calendar, countdowns and seat counts can never drift apart.
   ------------------------------------------------------------------ */

export const BTT_OFFSET = 6 * 3600 * 1000;
const TZ = "Asia/Thimphu";

export type SessionKind = "build" | "match" | "clinic";

export interface TableGroup {
  name: string;
  target: string;
  note: string;
}

export interface SessionTemplate {
  kind: SessionKind;
  name: string;
  tag: string;
  weekday: number;
  time: string;
  length: string;
  capacity: number;
  price: number;
  location: string;
  locationShort: string;
  meeting: string;
  image: string;
  blurb: string;
  expect: string[];
  tables: TableGroup[];
}

export interface Session extends SessionTemplate {
  id: string;
  start: Date;
  registered: number;
}

/* ---------------------------------------------------------------- images */

export const IMG = {
  hero: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2000&q=80",
  build: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=80",
  match: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1100&q=80",
  clinic: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1100&q=80",
  firstTimer: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80",
  guideHero: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80",
  joinHero: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=80",
  routes: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80",
};

/* ------------------------------------------------------------- schedule */

export const TEMPLATES: SessionTemplate[] = [
  {
    kind: "build",
    name: "Monday Build Night",
    tag: "MON · BUILD NIGHT",
    weekday: 1,
    time: "18:30",
    length: "3 HRS",
    capacity: 60,
    price: 0,
    location: "The Hive, Norzin Lam, Thimphu",
    locationShort: "The Hive",
    meeting: "Ground floor, past the coffee counter — look for the YPC desk and the orange lamp.",
    image: IMG.build,
    blurb:
      "Three quiet hours to work on the thing you keep postponing. Bring a laptop, a half-finished project or nothing but a to-do list. Someone at the table has shipped the thing you are stuck on.",
    expect: [
      "Three 50-minute work blocks, phones face-down",
      "A 15-minute stand-up: what you are shipping tonight",
      "Two mentors on the floor for portfolio, pricing and proposals",
      "Wifi, power strips and bottomless tea included",
    ],
    tables: [
      { name: "Freelance", target: "Client work", note: "Portfolio, proposals and what to charge." },
      { name: "Side project", target: "Shipping", note: "Leave with something small finished." },
      { name: "Applications", target: "Study & visas", note: "CV passes, statements, deadlines." },
      { name: "Orientation", target: "First night", note: "A host walks you through the room." },
    ],
  },
  {
    kind: "match",
    name: "Wednesday Team Match",
    tag: "WED · TEAM MATCH",
    weekday: 3,
    time: "18:30",
    length: "2 HRS",
    capacity: 45,
    price: 0,
    location: "Druk Hotel mezzanine, Chang Lam, Thimphu",
    locationShort: "Druk Hotel",
    meeting: "Mezzanine floor, past the coffee counter. Give your name at the desk and take a badge.",
    image: IMG.match,
    blurb:
      "Sixty seconds to say what you are building and what you are missing. Then two hours of structured introductions to the people who can actually fill the gap.",
    expect: [
      "A one-minute pitch, timed, no slides",
      "A skill board: what you offer, what you need",
      "Three rounds of twelve-minute introductions",
      "Matches written down and emailed the next morning",
    ],
    tables: [
      { name: "Co-founder", target: "Building", note: "You have an idea and no second person." },
      { name: "Clients", target: "Freelance", note: "You have a skill and want paid briefs." },
      { name: "Talent", target: "Hiring", note: "You have a budget and a scoped project." },
      { name: "First project", target: "Student", note: "You have time and want real experience." },
    ],
  },
  {
    kind: "clinic",
    name: "Saturday Founder Clinic",
    tag: "SAT · FOUNDER CLINIC",
    weekday: 6,
    time: "10:00",
    length: "3 HRS",
    capacity: 30,
    price: 0,
    location: "Zhilukha Hall, Thimphu",
    locationShort: "Zhilukha Hall",
    meeting: "Main hall, second door on the left. Coffee is on from 09:40 — come early and sit anywhere.",
    image: IMG.clinic,
    blurb:
      "Bring one problem you cannot solve alone. You get three hours, a table of five other founders and two mentors who have already made the mistake you are about to make.",
    expect: [
      "Your problem framed in five minutes, no preamble",
      "A table of six, one mentor, one honest hour",
      "The hard numbers next: pricing, runway, hiring",
      "Written next steps before you leave the room",
    ],
    tables: [
      { name: "Idea", target: "Pre-launch", note: "Nothing shipped yet. Bring the doubt." },
      { name: "Early users", target: "0–100", note: "Some traction. Bring the numbers." },
      { name: "Revenue", target: "Making money", note: "Bring the margin question." },
      { name: "Scaling", target: "Hiring", note: "Bring the org problem." },
    ],
  },
];

export const SESSION_BY_KIND: Record<SessionKind, SessionTemplate> = {
  build: TEMPLATES[0],
  match: TEMPLATES[1],
  clinic: TEMPLATES[2],
};

/* --------------------------------------------------------------- timing */

export function bttWall(date: Date) {
  const w = new Date(date.getTime() + BTT_OFFSET);
  return {
    y: w.getUTCFullYear(),
    m: w.getUTCMonth(),
    d: w.getUTCDate(),
    dow: w.getUTCDay(),
    hh: w.getUTCHours(),
    mm: w.getUTCMinutes(),
  };
}

export function nextOccurrence(tpl: SessionTemplate, from: Date = new Date()): Date {
  const [hh, mm] = tpl.time.split(":").map(Number);
  const wallNow = from.getTime() + BTT_OFFSET;
  const w = new Date(wallNow);
  let cand = Date.UTC(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), hh, mm, 0);
  const delta = (tpl.weekday - w.getUTCDay() + 7) % 7;
  cand += delta * 86_400_000;
  if (cand <= wallNow) cand += 7 * 86_400_000;
  return new Date(cand - BTT_OFFSET);
}

/** deterministic pseudo-random so counts stay stable between renders */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function sessionId(kind: SessionKind, date: Date): string {
  const w = bttWall(date);
  return `${kind}-${w.y}-${String(w.m + 1).padStart(2, "0")}-${String(w.d).padStart(2, "0")}`;
}

export function seededRegistered(id: string, capacity: number): number {
  const h = hash(id);
  const ratio = 0.42 + ((h % 1000) / 1000) * 0.52; // 42% – 94% full
  return Math.min(capacity, Math.round(capacity * ratio));
}

export function makeSession(tpl: SessionTemplate, start: Date): Session {
  const id = sessionId(tpl.kind, start);
  return { ...tpl, id, start, registered: seededRegistered(id, tpl.capacity) };
}

/** the next `count` sessions across all three weekly slots, soonest first */
export function upcomingSessions(count = 9, from: Date = new Date()): Session[] {
  const all: Session[] = [];
  for (const tpl of TEMPLATES) {
    let start = nextOccurrence(tpl, from);
    for (let i = 0; i < 8; i++) {
      all.push(makeSession(tpl, start));
      start = new Date(start.getTime() + 7 * 86_400_000);
    }
  }
  return all.sort((a, b) => a.start.getTime() - b.start.getTime()).slice(0, count);
}

export function nextSession(from: Date = new Date()): Session {
  return upcomingSessions(1, from)[0];
}

/** rebuild a session from its URL id ("build-2026-12-08") */
export function sessionById(id: string): Session | null {
  const m = /^(build|match|clinic)-(\d{4})-(\d{2})-(\d{2})$/.exec(id);
  if (!m) return null;
  const kind = m[1] as SessionKind;
  const tpl = SESSION_BY_KIND[kind];
  const [hh, mm] = tpl.time.split(":").map(Number);
  const start = bttInstant(Number(m[2]), Number(m[3]) - 1, Number(m[4]), hh, mm);
  return makeSession(tpl, start);
}

/** a specific calendar day in Bhutan wall time, as an absolute instant */
export function bttInstant(y: number, m: number, d: number, hh: number, mm: number): Date {
  return new Date(Date.UTC(y, m, d, hh, mm, 0) - BTT_OFFSET);
}

export function sessionsForMonth(year: number, month: number): Session[] {
  const out: Session[] = [];
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstDow = new Date(Date.UTC(year, month, 1)).getUTCDay();

  for (const tpl of TEMPLATES) {
    const [hh, mm] = tpl.time.split(":").map(Number);
    const offset = (tpl.weekday - firstDow + 7) % 7;
    for (let day = 1 + offset; day <= daysInMonth; day += 7) {
      out.push(makeSession(tpl, bttInstant(year, month, day, hh, mm)));
    }
  }
  return out.sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** the 1st of a given month as a UTC date, used for calendar maths */
export function monthCursor(year: number, month: number): Date {
  return new Date(Date.UTC(year, month, 1, 12));
}

/* ------------------------------------------------------------ formatting */

export function fmt(date: Date, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...opts }).format(date);
}

export const fDow = (d: Date) => fmt(d, { weekday: "short" }).toUpperCase();
export const fDowLong = (d: Date) => fmt(d, { weekday: "long" });
export const fDay = (d: Date) => fmt(d, { day: "numeric" });
export const fMonthLong = (d: Date) => fmt(d, { month: "long" });
export const fMonthShort = (d: Date) => fmt(d, { month: "short" });
export const fMonthNum = (d: Date) => fmt(d, { month: "2-digit" });
export const fYear = (d: Date) => fmt(d, { year: "numeric" });
export const fTime = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
export const fDateLine = (d: Date) => `${fDowLong(d)} ${fDay(d)} ${fMonthLong(d)}`;
export const fShortDate = (d: Date) => `${fDow(d)} ${fDay(d)} ${fMonthShort(d)}`;
export const fMonthLabel = (d: Date) => `${fYear(d)}.${fMonthNum(d)}`;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* -------------------------------------------------------------- roadmaps */

export interface Roadmap {
  id: string;
  kind: SessionKind;
  name: string;
  span: string;
  effort: string;
  format: string;
  startsAt: string;
  note: string;
  path: string;
  markers: { x: number; y: number; label: string }[];
  profile: string;
  milestones: { step: string; when: string; note: string }[];
}

export const ROADMAPS: Roadmap[] = [
  {
    id: "first-client",
    kind: "build",
    name: "Skill → First Client",
    span: "4–8 weeks",
    effort: "Low",
    format: "Self-paced · Monday check-ins",
    startsAt: "Any Monday",
    note: "The shortest honest path from a skill you already have to money in your account. Pick one thing you can do well, price it plainly and send five proposals a week. The Monday table exists so you do not do it alone.",
    path: "M 148 372 C 122 316 150 252 216 232 C 284 211 326 172 396 167 C 466 162 518 194 558 230 C 608 274 640 330 620 386 C 600 442 542 470 472 470 C 402 470 352 440 300 435 C 240 430 176 424 148 372 Z",
    markers: [
      { x: 396, y: 167, label: "START / WEEK 0" },
      { x: 612, y: 300, label: "WEEK 4" },
      { x: 470, y: 468, label: "FIRST INVOICE" },
    ],
    profile: "M 10 88 L 60 86 L 110 82 L 160 80 L 210 74 L 260 72 L 310 66 L 360 64 L 410 58 L 460 56 L 510 50 L 560 48 L 610 42 L 660 40 L 710 36 L 760 34 L 790 32",
    milestones: [
      { step: "Week 1", when: "Pick one skill", note: "The thing people already ask you for free." },
      { step: "Week 2", when: "One-page portfolio", note: "Three examples, a rate, a way to contact you." },
      { step: "Week 4", when: "Five proposals sent", note: "Short, specific, priced. No 'let me know'." },
      { step: "Week 6", when: "First paid brief", note: "Scope it in writing before you start." },
      { step: "Week 8", when: "Invoice paid", note: "Ask for a testimonial in the same email." },
    ],
  },
  {
    id: "cofounder",
    kind: "match",
    name: "Idea → Co-founder",
    span: "2–6 weeks",
    effort: "Medium",
    format: "Wednesday matching · intros",
    startsAt: "Any Wednesday",
    note: "You are not looking for a friend who likes the idea. You are looking for someone who will argue about the pricing at 11pm and still turn up on Monday. The matching rounds are short on purpose: work on something small together before you split anything.",
    path: "M 196 300 C 196 228 262 190 400 190 C 538 190 604 228 604 300 C 604 372 538 410 400 410 C 262 410 196 372 196 300 Z",
    markers: [
      { x: 400, y: 190, label: "SKILL BOARD" },
      { x: 604, y: 300, label: "ROUND 2" },
      { x: 400, y: 410, label: "TRIAL PROJECT" },
    ],
    profile: "M 10 74 L 80 74 L 150 74 L 200 60 L 250 74 L 320 74 L 390 56 L 440 74 L 510 74 L 580 60 L 630 74 L 700 74 L 790 74",
    milestones: [
      { step: "Round 1", when: "Say the gap", note: "One minute: what you have, what is missing." },
      { step: "Round 2", when: "Twelve-minute intros", note: "Three people. Ask what they shipped last." },
      { step: "Week 2", when: "One small project", note: "Two weeks, unpaid, scoped and finished." },
      { step: "Week 4", when: "Roles written down", note: "Who decides what, before the argument." },
      { step: "Week 6", when: "Split agreed", note: "Vesting, in writing, while it is friendly." },
    ],
  },
  {
    id: "first-revenue",
    kind: "clinic",
    name: "Startup → First Revenue",
    span: "8–12 weeks",
    effort: "High",
    format: "Saturday clinics · async",
    startsAt: "Any Saturday",
    note: "The clinic does not celebrate a deck. It asks who paid you, how much and why they came back. Bring the real numbers, including the ones you would rather not say out loud. Two mentors have already made the mistake you are about to make.",
    path: "M 104 436 C 158 410 200 350 262 328 C 324 306 366 264 436 252 C 506 240 552 278 612 300 C 664 319 694 356 682 404 C 670 452 620 474 558 464 C 496 454 468 412 408 402 C 348 392 296 404 236 422 C 196 434 144 452 104 436 Z",
    markers: [
      { x: 436, y: 252, label: "START / PROBLEM" },
      { x: 688, y: 340, label: "WEEK 6" },
      { x: 300, y: 402, label: "FIRST REVENUE" },
    ],
    profile: "M 10 90 L 70 86 L 130 78 L 190 72 L 250 60 L 310 52 L 370 58 L 430 46 L 490 54 L 550 42 L 610 48 L 670 60 L 730 56 L 790 44",
    milestones: [
      { step: "Week 1", when: "Problem framed", note: "One sentence a stranger understands." },
      { step: "Week 3", when: "Ten user calls", note: "Listen, do not pitch. Write down the words." },
      { step: "Week 6", when: "Price tested", note: "Ask for the money before it is finished." },
      { step: "Week 9", when: "First customer", note: "A real invoice, not a promise." },
      { step: "Week 12", when: "Second payment", note: "Retention is the only proof that counts." },
    ],
  },
];

/* --------------------------------------------------------------- builders */

export interface BuilderRow {
  rank: number;
  name: string;
  points: number;
  sessions: number;
  weeks: number;
  me?: boolean;
}

export const BUILDERS: BuilderRow[] = [
  { rank: 1, name: "Karma Dorji", points: 984, sessions: 31, weeks: 12 },
  { rank: 2, name: "Deki Wangmo", points: 921, sessions: 29, weeks: 9 },
  { rank: 3, name: "Tashi Norbu", points: 878, sessions: 27, weeks: 7 },
  { rank: 4, name: "Pema Choden", points: 812, sessions: 25, weeks: 8 },
  { rank: 5, name: "Sonam Tobgay", points: 764, sessions: 24, weeks: 5 },
  { rank: 6, name: "Kinley Wangmo", points: 731, sessions: 23, weeks: 7 },
  { rank: 7, name: "Ugyen Penjor", points: 688, sessions: 21, weeks: 4 },
  { rank: 8, name: "Chimi Yangzom", points: 641, sessions: 20, weeks: 6 },
  { rank: 9, name: "Jigme Namgyel", points: 602, sessions: 19, weeks: 3 },
  { rank: 10, name: "Tshering Dorji", points: 558, sessions: 18, weeks: 5 },
  { rank: 11, name: "Sangay Khandu", points: 512, sessions: 16, weeks: 4 },
  { rank: 12, name: "Rekha Gurung", points: 474, sessions: 15, weeks: 3 },
  { rank: 13, name: "Dorji Phuntsho", points: 431, sessions: 14, weeks: 2 },
  { rank: 14, name: "Nima Tshering", points: 388, sessions: 12, weeks: 5 },
  { rank: 15, name: "Phub Dema", points: 342, sessions: 11, weeks: 2 },
  { rank: 16, name: "Leki Dorji", points: 306, sessions: 10, weeks: 3 },
  { rank: 17, name: "You", points: 248, sessions: 8, weeks: 4, me: true },
];

/* ---------------------------------------------------------------- photos */

export interface Photo {
  id: number;
  src: string;
  caption: string;
  credit: string;
  w: number;
  h: number;
}

const px = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS: Photo[] = [
  { id: 1, src: px("1522071820081-009f0129c71c", 1100), caption: "Six at the Monday table", credit: "Build night", w: 1100, h: 735 },
  { id: 2, src: px("1521737711867-e3b97375f902", 800), caption: "Two laptops, one brief", credit: "Freelance desk", w: 800, h: 1067 },
  { id: 3, src: px("1552664730-d307ca884978", 800), caption: "The sixty-second pitch", credit: "Team match", w: 800, h: 533 },
  { id: 4, src: px("1519389950473-47ba0277781c", 800), caption: "Wednesday, round two", credit: "Team match", w: 800, h: 533 },
  { id: 5, src: px("1522202176988-66273c2fd55f", 800), caption: "First-timers at the end of the table", credit: "Build night", w: 800, h: 531 },
  { id: 6, src: px("1543269865-cbf427effbad", 800), caption: "Students, mid-project", credit: "Campus session", w: 800, h: 597 },
  { id: 7, src: px("1556761175-b413da4baf72", 800), caption: "Notes before the clinic", credit: "Founder clinic", w: 800, h: 534 },
  { id: 8, src: px("1497366754035-f200968a6e72", 800), caption: "The room before doors", credit: "Build night", w: 800, h: 632 },
  { id: 9, src: px("1497366811353-6870744d04b2", 800), caption: "Corner table, full", credit: "Build night", w: 800, h: 1200 },
  { id: 10, src: px("1600880292203-757bb62b4baf", 800), caption: "Mentor hour", credit: "Founder clinic", w: 800, h: 450 },
  { id: 11, src: px("1553877522-43269d4ea984", 800), caption: "Two founders, one problem", credit: "Founder clinic", w: 800, h: 1200 },
  { id: 12, src: px("1517245386807-bb43f82c33c4", 800), caption: "Table host briefing", credit: "Team match", w: 800, h: 534 },
];

export const MOSAIC_PHOTOS = PHOTOS.slice(0, 5);

/* ------------------------------------------------------------------ copy */

export const YPC = {
  name: "YPC",
  full: "YPC",
  slice: "BHUTAN",
  tagline: "Find Work. Build Teams. Create Startups.",
  founded: "2025",
  members: "1,800+",
  sessionsPerWeek: 3,
  teamsFormed: "148",
  city: "Thimphu",
  country: "Bhutan",
};

export const FAQS: { q: string; a: string }[] = [
  {
    q: "Do I have to be a freelancer to join?",
    a: "No. Roughly a third of the room is employed, a third is freelancing and a third is studying or between things. If you have a skill, a question or a project, you are the right kind of person to be there.",
  },
  {
    q: "Is it really free?",
    a: "Every session is free, every week, and so is the profile. There is no membership fee, no paid tier and no card reader at the door. Running costs are covered by partners who get first look at the teams that come out of the room.",
  },
  {
    q: "What should I bring?",
    a: "A laptop and a charger if you have one, a one-line description of what you do, and something half-finished you want to move forward. On Wednesdays, bring the list of what you are missing. On Saturdays, bring the number you are avoiding.",
  },
  {
    q: "Where exactly do you meet?",
    a: "Each session has a fixed room listed on its page. Look for the YPC desk and the orange lamp. If you cannot find us, message the number in your confirmation and someone will come out to the street.",
  },
  {
    q: "I'm a student with no portfolio. Is that too early?",
    a: "That is the best time. The orientation table exists for exactly this, and the first Monday you turn up counts towards your build board like any other. Nobody asks for a CV at the door.",
  },
  {
    q: "Can I bring a friend?",
    a: "Yes, and you should. Save them a seat in one tap on the calendar, or just bring them along — we keep a few spare badges for exactly this.",
  },
];
