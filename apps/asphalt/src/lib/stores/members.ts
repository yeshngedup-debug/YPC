import { useSyncExternalStore } from "react";
import type { Certificate, CvDoc } from "../domain/profile";
import { makeStore } from "./localStore";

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
