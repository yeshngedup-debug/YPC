/** Comma-separated input → trimmed, non-empty items, optionally capped. */
export function splitList(raw: string, limit?: number): string[] {
  const items = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return limit === undefined ? items : items.slice(0, limit);
}

/** Line-separated input → trimmed, non-empty items; a leading dash or bullet is dropped. */
export function splitLines(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

/** Profile skills: a comma list capped at eight. */
export const splitSkills = (raw: string) => splitList(raw, 8);
