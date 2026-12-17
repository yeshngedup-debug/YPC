import { useSyncExternalStore } from "react";
import type { Certificate, CvDoc } from "../domain/profile";

export interface User {
  name: string;
  email: string;
}

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    /* storage can be unavailable in private mode — the UI still works */
    return false;
  }
};

function makeStore<T>(key: string, initial: T, persist = true) {
  let state = persist ? read(key, initial) : initial;
  const subs = new Set<() => void>();
  return {
    subscribe(cb: () => void) {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    get(): T {
      return state;
    },
    set(next: T) {
      state = next;
      const saved = persist ? write(key, next) : true;
      subs.forEach((f) => f());
      return saved;
    },
  };
}

/* ------------------------------------------------------------------- user */

const userStore = makeStore<User | null>("ypc.user.v1", null);

export function useUser() {
  const user = useSyncExternalStore(userStore.subscribe, userStore.get, userStore.get);

  return {
    user,
    signIn: (name: string, email: string) =>
      userStore.set({ name: name.trim() || "Builder", email: email.trim() }),
    signOut: () => userStore.set(null),
    initials: (user?.name ?? "You")
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join(""),
  };
}

/* ---------------------------------------------------------------- members */

export interface Member {
  name: string;
  email: string;
  role?: string;
  note?: string;
  joinedAt: string;
  /* ---- profile. All optional so profiles saved before these fields existed
     still load; the profile editor fills them in. ---- */
  /** what they do, one line — shown under the name */
  headline?: string;
  district?: string;
  skills?: string[];
  rate?: string;
  availability?: string;
  /** resized data URL */
  photo?: string;
  cv?: CvDoc;
  certificates?: Certificate[];
  /** cleared screening. Badge only — never a gate. */
  verified?: boolean;
  verifiedAt?: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  role?: string;
  note?: string;
}

const memberStore = makeStore<Member[]>("ypc.members.v1", []);

/**
 * The profiles created in this browser. Sign-up writes to it, sign-in reads
 * from it, so signing in is "find the profile you already made" rather than a
 * password check — there is no server to check anything against.
 */
export function useMembers() {
  const members = useSyncExternalStore(memberStore.subscribe, memberStore.get, memberStore.get);

  const find = (email: string): Member | null => {
    const key = email.trim().toLowerCase();
    if (!key) return null;
    return members.find((m) => m.email.toLowerCase() === key) ?? null;
  };

  const upsert = (input: SignUpInput): Member => {
    const key = input.email.trim().toLowerCase();
    const prev = members.find((m) => m.email.toLowerCase() === key);
    const next: Member = {
      ...prev,
      name: input.name.trim(),
      email: input.email.trim(),
      role: input.role ?? prev?.role,
      note: input.note ?? prev?.note,
      joinedAt: prev?.joinedAt ?? new Date().toISOString(),
    };
    memberStore.set(
      prev ? members.map((m) => (m.email.toLowerCase() === key ? next : m)) : [...members, next],
    );
    return next;
  };

  /** Patch one profile. Returns false when the browser would not store it. */
  const update = (email: string, patch: Partial<Omit<Member, "email" | "joinedAt">>): boolean => {
    const key = email.trim().toLowerCase();
    const prev = members.find((m) => m.email.toLowerCase() === key);
    if (!prev) return false;
    return memberStore.set(members.map((m) => (m.email.toLowerCase() === key ? { ...m, ...patch } : m)));
  };

  return { members, find, upsert, update };
}

/* ------------------------------------------------------------------ toast */

export interface ToastMsg {
  id: number;
  msg: string;
}

const toastStore = makeStore<ToastMsg | null>("ypc.toast", null, false);
let nextToastId = 1;

export function showToast(msg: string) {
  toastStore.set({ id: nextToastId++, msg });
}

export function useToastState() {
  return useSyncExternalStore(toastStore.subscribe, toastStore.get, toastStore.get);
}

export function clearToast(id: number) {
  if (toastStore.get()?.id === id) toastStore.set(null);
}
