/** Only internal paths are honoured, so `?next=` cannot bounce anyone off-site. */
export function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}
