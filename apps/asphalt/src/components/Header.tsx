import { useEffect, useRef, useState } from "react";
import { Link, useRouter } from "../lib/router";
import { YPC } from "../lib/brand";
import { useUser } from "../lib/stores/session";
import { usePresence } from "../lib/hooks/usePresence";
import { AccountMenu } from "./AccountMenu";
import { LogoMark } from "./Icons";

const NAV = [
  { to: "/works", label: "Briefs" },
  { to: "/talent", label: "People" },
  { to: "/crews", label: "Crews" },
  { to: "/works/new", label: "Post a brief" },
];

export function Header() {
  const { path } = useRouter();
  const { user, signOut } = useUser();
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);
  const menu = usePresence(open, 200);

  useEffect(() => setOpen(false), [path]);

  // A 2px reading-progress edge under the sticky header. Transform only, so it
  // never triggers layout while scrolling.
  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty("--p", value.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [path]);

  // The drawer is a modal surface: Escape closes it, Tab is trapped inside,
  // focus returns to the button that opened it, and the page behind cannot
  // scroll. Scroll position is restored by hand because locking overflow on
  // iOS Safari can reset it.
  useEffect(() => {
    if (!open) return;
    const restoreTo = document.activeElement as HTMLElement | null;
    const scrollY = window.scrollY;
    document.body.style.overflow = "hidden";

    const focusables = () => {
      const panel = panelRef.current;
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const list = focusables();
      if (list.length === 0) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.scrollTo(0, scrollY);
      (restoreTo ?? burgerRef.current)?.focus?.({ preventScroll: true });
    };
  }, [open]);

  // `usePresence` mounts the drawer one render after `open` flips, so a focus
  // call in the effect above runs while the panel is still absent from the DOM
  // and lands nowhere. Waiting on `menu.mounted` is the first moment there is
  // something to focus.
  useEffect(() => {
    if (!open || !menu.mounted) return;
    const panel = panelRef.current;
    if (!panel) return;
    const first = panel.querySelector<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    first?.focus({ preventScroll: true });
  }, [open, menu.mounted]);

  // The deepest matching nav entry wins, so `/works/new` lights "Post a brief"
  // only, not "Briefs" as well.
  const activeTo = NAV.map((n) => n.to)
    .filter((to) => path === to || path.startsWith(`${to}/`))
    .sort((a, b) => b.length - a.length)[0];
  const isActive = (to: string) => activeTo === to;

  return (
    <>
      <header className="site-header">
        <div className="shell site-header__inner">
          <Link to="/" className="brand" aria-label={`${YPC.full} · home`}>
            <span className="brand__mark">
              <LogoMark size={17} />
            </span>
            <span className="brand__word">
              {YPC.name}
              <span className="brand__slice">{YPC.slice}</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="nav__link"
                aria-current={isActive(n.to) ? "page" : undefined}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="header-actions">
            {user && (
              <Link to="/me" className="signin-btn" aria-current={path === "/me" ? "page" : undefined}>
                My board
              </Link>
            )}
            {user ? (
              <AccountMenu />
            ) : (
              <Link to="/login" className="signin-btn" aria-current={path === "/login" ? "page" : undefined}>
                Sign in
              </Link>
            )}
            {/* The header persists across every scroll, so its Join control stays
                neutral: the page's own CTA holds the viewport's one flare (§1). */}
            {!user && (
              <Link to="/signup" className="btn btn--ghost btn--sm">
                Join · free
              </Link>
            )}
            <button
              ref={burgerRef}
              className="burger"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="burger__lines">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
        <span ref={progressRef} className="scroll-progress" aria-hidden="true" />
      </header>

      {menu.mounted && (
        <div
          className={`mobile-menu${menu.closing ? " is-closing" : ""}`}
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          {NAV.map((n, i) => (
            <Link
              key={n.to}
              to={n.to}
              className="mobile-menu__link"
              aria-current={isActive(n.to) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="mobile-menu__idx">0{i + 1}</span>
              {n.label}
            </Link>
          ))}
          {user && (
            <Link
              to="/me"
              className="mobile-menu__link"
              aria-current={path === "/me" ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="mobile-menu__idx">0{NAV.length + 1}</span>
              My board
            </Link>
          )}
          <div className="mobile-menu__foot">
            {user ? (
              <>
                <Link
                  to="/me/profile"
                  className="btn btn--ghost btn--block"
                  onClick={() => setOpen(false)}
                >
                  Your profile
                </Link>
                <button
                  type="button"
                  className="btn btn--ghost btn--block"
                  onClick={() => {
                    setOpen(false);
                    signOut();
                  }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn--flare btn--lg btn--block" onClick={() => setOpen(false)}>
                  Create your profile · free
                </Link>
                <Link to="/login" className="btn btn--ghost btn--block" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
