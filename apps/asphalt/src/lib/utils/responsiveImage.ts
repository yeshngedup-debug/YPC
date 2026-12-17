/**
 * Responsive source sets for the two image CDNs the site uses.
 *
 * Every photo here is served from Pexels or Unsplash, and both take a `w`
 * query parameter that resizes on their edge. A card that is 420px wide was
 * being handed a 900px file; a phone on a slow link was handed the same one.
 * These helpers rebuild the same URL at the widths a layout actually needs so
 * the browser can pick.
 *
 * Anything that is not one of those two hosts (an uploaded photo, a data URL)
 * returns undefined, and the <img> falls back to its plain `src`.
 */

const CDN = /^https:\/\/images\.(?:pexels|unsplash)\.com\//;

const sizeTo = (url: string, w: number) => {
  if (/([?&])w=\d+/.test(url)) return url.replace(/([?&])w=\d+/, `$1w=${w}`);
  return `${url}${url.includes("?") ? "&" : "?"}w=${w}`;
};

export function srcSet(url: string, widths: number[]): string | undefined {
  if (!CDN.test(url)) return undefined;
  return widths.map((w) => `${sizeTo(url, w)} ${w}w`).join(", ");
}
