import { useSyncExternalStore } from "react";
import { SEED_APPLICATIONS, SEED_CREWS, SEED_TALENT, SEED_WORKS } from "../domain/seeds";
import type {
  Application,
  Award,
  Crew,
  CrewKind,
  Invite,
  Talent,
  Work,
  WorkCategory,
  WorkMode,
} from "../domain/boardModel";

interface BoardState {
  /** works posted from this browser */
  works: Work[];
  /**
   * Applications per work id. `undefined` means "the seed list, untouched" —
   * a work only gets an entry here once this browser applies, withdraws or
   * picks on it. That keeps the seeds read-only until they need to change.
   */
  applications: Record<string, Application[]>;
  /**
   * Awards on seed works. A work posted from this browser carries its award
   * on the object itself; a seed work is static, so its award lives here.
   */
  awards: Record<string, Award>;
  saved: string[];
  /** crews started from this browser */
  crews: Crew[];
  /** seed crew id -> member name */
  joined: Record<string, string>;
  invites: Record<string, Invite[]>;
}

/** Kept under its original name so boards saved before the rename still load. */
const KEY = "ypc.market.v2";
const EMPTY: BoardState = {
  works: [],
  applications: {},
  awards: {},
  saved: [],
  crews: [],
  joined: {},
  invites: {},
};

const read = (): BoardState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<BoardState>) };
  } catch {
    return EMPTY;
  }
};

let state: BoardState = read();
const subs = new Set<() => void>();

function set(next: BoardState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: the session still works, it just will not persist */
  }
  subs.forEach((f) => f());
}

const subscribe = (cb: () => void) => {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
};

const get = () => state;

const makeId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

/** Applications for one work: what this browser wrote, else the seed list. */
const appsIn = (s: BoardState, workId: string): Application[] =>
  s.applications[workId] ?? SEED_APPLICATIONS[workId] ?? [];

/* --------------------------------------------------------------- resolves */

function withAwards(works: Work[], awards: Record<string, Award>): Work[] {
  return works
    .map((w) => {
      const award = awards[w.id];
      if (!award) return w;
      return { ...w, awardedTo: award };
    })
    .sort((a, b) => {
      // Open work first, then most recently posted.
      if (!!a.awardedTo !== !!b.awardedTo) return a.awardedTo ? 1 : -1;
      return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
    });
}

function withMembers(crews: Crew[], joined: Record<string, string>): Crew[] {
  return crews.map((c) => {
    const joiner = joined[c.id];
    if (!joiner) return c;
    return {
      ...c,
      seats: Math.max(0, c.seats - 1),
      members: [...c.members, { name: joiner, role: "Builder" }],
    };
  });
}

/* ------------------------------------------------------------------ input */

export interface WorkInput {
  title: string;
  category: WorkCategory;
  org: string;
  blurb: string;
  brief: string;
  deliverables?: string[];
  skills: string[];
  budgetMin: number;
  budgetMax: number;
  duration: string;
  district: string;
  remote: boolean;
  mode: WorkMode;
  teamSize?: string;
  dueAt: string;
}

export interface CrewInput {
  name: string;
  kind: CrewKind;
  tagline: string;
  idea: string;
  district: string;
  offer: string[];
  needs: string[];
  seats: number;
}

export interface ApplyInput {
  kind: "person" | "crew";
  /** signed-in member writing the application */
  by: string;
  /** crew applying together, when kind is "crew" */
  crewId?: string;
  crewName?: string;
  note: string;
  plan: string;
}

/* ------------------------------------------------------------------- hook */

export function useBoard() {
  const snap = useSyncExternalStore(subscribe, get, get);

  /**
   * Mutations read the live store rather than the render-time snapshot. Two
   * writes inside one action would otherwise each start from the same stale
   * copy, and the second would silently undo the first.
   */
  const patch = (fn: (cur: BoardState) => BoardState) => set(fn(get()));

  const allWorks = withAwards([...snap.works, ...SEED_WORKS], snap.awards);
  const allCrews = withMembers([...snap.crews, ...SEED_CREWS], snap.joined);

  const workById = (id: string | undefined) => allWorks.find((w) => w.id === id) ?? null;
  const crewById = (id: string | undefined) => allCrews.find((c) => c.id === id) ?? null;

  const saved = snap.saved;
  const savedWorks = allWorks.filter((w) => saved.includes(w.id));

  /** Every application on a work — seed list until this browser touches it. */
  const applicationsFor = (workId: string): Application[] => appsIn(snap, workId);

  return {
    works: allWorks,
    openWorks: allWorks.filter((w) => !w.awardedTo),
    awardedWorks: allWorks.filter((w) => !!w.awardedTo),
    crews: allCrews,
    talent: SEED_TALENT as Talent[],
    saved,
    savedWorks,
    workById,
    crewById,
    applicationsFor,
    applicantCount: (workId: string) => applicationsFor(workId).length,
    myApplicationOn: (workId: string, name: string) =>
      applicationsFor(workId).find((a) => a.by === name) ?? null,
    isSaved: (id: string) => saved.includes(id),

    myPosted: (name: string) => allWorks.filter((w) => w.postedBy === name),
    myAwarded: (name: string) => allWorks.filter((w) => w.awardedTo?.by === name),
    myApplications: (name: string) =>
      allWorks
        .map((w) => ({ work: w, application: applicationsFor(w.id).find((a) => a.by === name) }))
        .filter((r): r is { work: Work; application: Application } => !!r.application),
    myCrews: (name: string) => allCrews.filter((c) => c.members.some((m) => m.name === name)),
    invitesFor: (crewId: string) => snap.invites[crewId] ?? [],

    toggleSave(id: string) {
      patch((cur) => ({
        ...cur,
        saved: cur.saved.includes(id) ? cur.saved.filter((x) => x !== id) : [...cur.saved, id],
      }));
    },

    postWork(input: WorkInput, by: string): Work {
      const work: Work = {
        id: makeId("w"),
        title: input.title.trim(),
        category: input.category,
        org: input.org.trim(),
        postedBy: by,
        blurb: input.blurb.trim(),
        brief: input.brief
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        deliverables: input.deliverables ?? [],
        skills: input.skills,
        budgetMin: input.budgetMin,
        budgetMax: input.budgetMax,
        duration: input.duration,
        district: input.district,
        remote: input.remote,
        mode: input.mode,
        teamSize: input.teamSize,
        postedAt: new Date().toISOString(),
        dueAt: input.dueAt,
      };
      patch((cur) => ({ ...cur, works: [work, ...cur.works] }));
      return work;
    },

    /* ----------------------------------------------------- applications */

    apply(workId: string, input: ApplyInput): boolean {
      const work = workById(workId);
      if (!work || work.awardedTo) return false;
      const rows = applicationsFor(workId);
      if (rows.some((a) => a.by === input.by)) return false;
      const application: Application = {
        id: makeId("a"),
        workId,
        kind: input.kind,
        name: input.kind === "crew" ? (input.crewName ?? input.by) : input.by,
        by: input.by,
        crewId: input.crewId,
        note: input.note.trim(),
        plan: input.plan.trim(),
        at: new Date().toISOString(),
        status: "pending",
      };
      patch((cur) => ({
        ...cur,
        applications: { ...cur.applications, [workId]: [...appsIn(cur, workId), application] },
      }));
      return true;
    },

    withdraw(workId: string, applicationId: string) {
      patch((cur) => ({
        ...cur,
        applications: {
          ...cur.applications,
          [workId]: appsIn(cur, workId).filter((a) => a.id !== applicationId),
        },
      }));
    },

    /** The poster chooses an applicant. Everyone else on the brief is passed. */
    pickApplication(workId: string, applicationId: string): boolean {
      const work = workById(workId);
      if (!work || work.awardedTo) return false;
      const rows = applicationsFor(workId);
      const chosen = rows.find((a) => a.id === applicationId);
      if (!chosen) return false;

      const award: Award = {
        applicationId: chosen.id,
        kind: chosen.kind,
        name: chosen.name,
        by: chosen.by,
        crewId: chosen.crewId,
        at: new Date().toISOString(),
      };

      // One write: the award and the application statuses belong together, so
      // a partially applied pick can never be observed.
      patch((cur) => ({
        ...cur,
        awards: { ...cur.awards, [workId]: award },
        applications: {
          ...cur.applications,
          [workId]: appsIn(cur, workId).map((a) => ({
            ...a,
            status: a.id === chosen.id ? ("picked" as const) : ("passed" as const),
          })),
        },
      }));
      return true;
    },

    /** The poster goes to the directory and picks someone who never applied. */
    pickDirect(
      workId: string,
      pick: { kind: "person" | "crew"; name: string; by: string; crewId?: string },
    ): boolean {
      const work = workById(workId);
      if (!work || work.awardedTo) return false;
      patch((cur) => ({
        ...cur,
        awards: {
          ...cur.awards,
          [workId]: {
            kind: pick.kind,
            name: pick.name,
            by: pick.by,
            crewId: pick.crewId,
            at: new Date().toISOString(),
          },
        },
      }));
      return true;
    },

    /** Puts an awarded brief back on the board. Applications stay. */
    reopen(workId: string) {
      patch((cur) => {
        const awards = { ...cur.awards };
        delete awards[workId];
        return {
          ...cur,
          awards,
          applications: {
            ...cur.applications,
            [workId]: appsIn(cur, workId).map((a) => ({ ...a, status: "pending" as const })),
          },
        };
      });
    },

    /* ------------------------------------------------------------ crews */

    createCrew(input: CrewInput, by: string): Crew {
      const crew: Crew = {
        id: makeId("c"),
        name: input.name.trim(),
        kind: input.kind,
        tagline: input.tagline.trim(),
        idea: input.idea.trim(),
        district: input.district,
        founded: String(new Date().getFullYear()),
        offer: input.offer,
        needs: input.needs,
        seats: input.seats,
        members: [{ name: by, role: input.kind === "startup" ? "Founder" : "Lead", lead: true }],
      };
      patch((cur) => ({ ...cur, crews: [crew, ...cur.crews] }));
      return crew;
    },

    joinCrew(crewId: string, by: string) {
      patch((cur) => ({ ...cur, joined: { ...cur.joined, [crewId]: by } }));
    },

    leaveCrew(crewId: string) {
      patch((cur) => {
        const joined = { ...cur.joined };
        delete joined[crewId];
        return { ...cur, joined };
      });
    },

    inviteToCrew(crewId: string, name: string, skill: string) {
      const invite: Invite = {
        id: makeId("i"),
        name: name.trim(),
        skill: skill.trim() || "Generalist",
      };
      patch((cur) => ({
        ...cur,
        invites: { ...cur.invites, [crewId]: [...(cur.invites[crewId] ?? []), invite] },
      }));
      return invite;
    },

    removeInvite(crewId: string, inviteId: string) {
      patch((cur) => ({
        ...cur,
        invites: {
          ...cur.invites,
          [crewId]: (cur.invites[crewId] ?? []).filter((i) => i.id !== inviteId),
        },
      }));
    },
  };
}

export type BoardStore = ReturnType<typeof useBoard>;
