import type { CSSProperties } from "react";

/**
 * Hands a page-head (or the auth page) its background photo through a custom
 * property, so the scrim and sizing live in one place in `pages.css` instead of
 * being repeated per page.
 */
export function headImg(src: string): CSSProperties {
  return { "--head-img": `url("${src}")` } as CSSProperties;
}
