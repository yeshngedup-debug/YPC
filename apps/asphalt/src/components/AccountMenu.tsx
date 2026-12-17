import { useEffect, useRef, useState } from "react";
import { Link, useRouter } from "../lib/router";
import { useUser } from "../lib/stores/session";
import { usePresence } from "../lib/hooks/usePresence";
import { ArrowUpRight } from "./Icons";

/**
 * The signed-in account as one pill that opens a small menu.
 *
 * Before this the header read "Karma · out" — the member's first name glued to
 * the word "out", which nobody parses as a sign-out control. The name is now a
 * label, the actions sit behind it, and the menu carries the profile link the
 * header never had.
 */
export function AccountMenu() {
  const { user, signOut, initials } = useUser();
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const menu = usePresence(open, 160);
  const wrap = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panel = useRef<HTMLDivElement | null>(null);

  useEffect(() => setOpen(false), [path]);

  // Focus can only move once the panel is actually in the DOM, and that happens
  // a render after `open` because usePresence mounts it. Keying on `mounted`
  // (not `open`) is what makes the first item receive focus.
  useEffect(() => {
    if (!menu.mounted) return;
    panel.current?.querySelector<HTMLElement>("[data-menu-item]")?.focus();
  }, [menu.mounted]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div
      className="account"
      ref={wrap}
      onBlur={(e) => {
        // Tabbing out of the menu closes it. Leaving it open with focus nowhere
        // near it would be a menu the keyboard cannot get out of.
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="account__btn"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="account-menu"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="account__avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="account__name">{user.name.split(" ")[0]}</span>
        <span className={`account__caret${open ? " is-open" : ""}`} aria-hidden="true" />
        <span className="sr-only">Account menu</span>
      </button>

      {menu.mounted && (
        <div
          id="account-menu"
          ref={panel}
          role="menu"
          aria-label="Your account"
          className={`account__menu${menu.closing ? " is-closing" : ""}`}
        >
          <div className="account__head">
            <b>{user.name}</b>
            <span>{user.email}</span>
          </div>
          <Link to="/me/profile" role="menuitem" data-menu-item className="account__row">
            Your profile
            <ArrowUpRight size={13} />
          </Link>
          <Link to="/me" role="menuitem" data-menu-item className="account__row">
            My board
          </Link>
          <Link to="/works/new" role="menuitem" data-menu-item className="account__row">
            Post a brief
          </Link>
          <button
            type="button"
            role="menuitem"
            data-menu-item
            className="account__row account__row--out"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
