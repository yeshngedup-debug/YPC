/* ------------------------------------------------------------------
   One directory for everyone a poster can pick: the seeded people and
   the profiles created in this browser. A member whose name matches a
   seed person overrides that row, so a profile you complete shows up
   with your photo, CV and screening state.
   ------------------------------------------------------------------ */

import { useMemo } from "react";
import { useBoard } from "./board";
import { useMembers, type Member } from "./members";
import type { Talent } from "../domain/boardModel";

export interface Person extends Talent {
  member?: Member;
}

const key = (name: string) => name.trim().toLowerCase();

const ROLE_LABEL: Record<string, string> = {
  freelancer: "Freelancer",
  student: "Student",
  professional: "Professional",
  business: "Business",
  founder: "Founder",
};

export function splitSkills(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}

export function usePeople() {
  const { talent } = useBoard();
  const { members } = useMembers();

  const { people, directory } = useMemo(() => {
    const byName = new Map<string, Person>();
    for (const t of talent) byName.set(key(t.name), { ...t });

    for (const m of members) {
      const seeded = byName.get(key(m.name));
      const row: Person = {
        id: seeded?.id ?? `m-${m.email}`,
        name: m.name,
        discipline: m.headline || seeded?.discipline || ROLE_LABEL[m.role ?? ""] || "Member",
        district: m.district || seeded?.district || "Thimphu",
        skills: m.skills?.length ? m.skills : seeded?.skills ?? [],
        blurb: m.note || seeded?.blurb || "New on YPC. No profile line written yet.",
        rate: m.rate || seeded?.rate || "Rate on request",
        availability: m.availability || seeded?.availability || "Open now",
        verified: m.verified ?? seeded?.verified ?? false,
        photo: m.photo ?? seeded?.photo,
        cv: m.cv ?? seeded?.cv,
        certificates: m.certificates?.length ? m.certificates : seeded?.certificates ?? [],
        member: m,
      };
      byName.set(key(m.name), row);
    }

    return { people: [...byName.values()], directory: byName };
  }, [talent, members]);

  /** The profile behind a name — a crew member, an applicant or a poster. */
  const profileOf = (name: string | undefined | null): Person | null =>
    name ? directory.get(key(name)) ?? null : null;

  const byEmail = (email: string | undefined | null): Member | null => {
    if (!email) return null;
    const k = email.trim().toLowerCase();
    return members.find((m) => m.email.toLowerCase() === k) ?? null;
  };

  return { people, profileOf, byEmail, members };
}
