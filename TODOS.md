# TODOS

Deferred design debt for YPC, opened by the design review on 2026-12-13 and
carried forward from the F-01…F-18 audit closed in `72cfbfe`, then reconciled by
the engineering review on the same day. Items here are known, agreed to be out
of the current change, and cheap enough to keep. Anything that blocks ship
belongs in the commit, not this file.

**Reconciled 2026-12-13 (engineering review).** T-C was promoted into the change
because its blocking dependency — capture mode — lands with it. T-D's text was
corrected: it claimed `talent-orbit` was fixed and counted the `marquee` band as
running, and neither was true. T-E, T-F and T-G were opened by that review.

---

## Closed

### T-C · `.shots/` and `.gstack/` are untracked noise — DONE

Capture mode (`?static`) lands in this change, so `.shots/` is regenerable on
demand. Both paths are added to `.gitignore` in the same commit as the capture
switch. No follow-up.

---

## T-A · Footer links sit at 33×28, under the 44px target

**What.** Footer link hit areas measure 33×28px on `/works` and `/talent`.

**Why.** F-14 swept 44px targets across the board and deliberately left these:
they clear the 24px WCAG 2.2 AA floor but not the 44px comfortable-target
recommendation. On a phone they are the smallest tappable thing on the page.

**Pros.** Fix is padding only — no layout change, no new token.
**Cons.** Four items grow the footer band by roughly 16px.

**Context.** The remaining eight under-size targets counted in F-14 are all in
`Footer.tsx`. Increase vertical padding on `.footer__link` until the box clears
44px, then re-run the tap-target measurement that produced the F-14 numbers.

**Depends on.** Nothing.

---

## T-B · No loading state exists anywhere, by construction

**What.** Neither market grid has a skeleton or spinner.

**Why.** This is currently correct, not a bug: `useMarket` (`src/lib/market.ts`)
hydrates synchronously from `localStorage`, so no frame ever renders without
data. The debt is latent — if the store becomes async (an API, IndexedDB,
Supabase), every grid silently ships an empty state where a loading state
belongs.

**Decision (2026-12-13 review).** State the invariant, build nothing. No skeleton
component until a frame can actually render without data — an unused component is
a guess about an API that does not exist yet.

**Pros.** Documenting it now costs one row in `DESIGN.md`; discovering it under a
real network is a bug report.
**Cons.** Nothing to build yet.

**Context.** The invariant is now written down in `DESIGN.md` §5 State matrix:
`market-empty` means "there are no briefs", never "we do not know yet". When
`market.ts` gains an `await`, that section becomes the build instruction — add a
`market-skeleton` that reuses the work-card box metrics so the grid does not jump,
carrying `aria-busy` and honouring `--t-4` plus reduce-motion.

**Depends on.** Any decision to move `market.ts` off synchronous storage.

---

## T-D · Ambient loops are still unbounded in time

**What.** `head-drift` (40s/46s, `alternate`, `pages.css:46,250`) runs for the
life of the page. `marquee` (`pages.css:488`) does not run at all and never has —
see P1 in the 2026-12-13 engineering review: it names `@keyframes marquee`, which
is declared nowhere. This change declares those keyframes and pauses
`talent-orbit` offscreen.

**Why.** `head-drift` is compositor-only and the house rule protects it
deliberately ("ambient loops keep their literal seconds because they are
scenery"). `talent-orbit` was the one that multiplied by card count (13 cards,
`works.ts:815-982`), so it got the pause; the two drift loops stayed.

**Pros.** Preserves the atmosphere the page is built on.
**Cons.** Nothing measurable today.

**Context.** Revisit only if a real-device profile shows the page-head drift
holding a frame budget. Do not convert these to hover-only — the hero-settle is
the page's one authored entrance, and these are the floor it sits on.

**Depends on.** A device profile that shows a cost.

---

## T-E · The objections block waits on three real answers

**What.** Home has no objection-handling block and no `FAQPage` JSON-LD.
Finding 11 from the design review proposed one: three questions a poster actually
asks, answered on the page.

**Why.** The structure is cheap; the copy is not. Three invented answers on a
page whose whole claim is "we do the work for you" would be the most expensive
sentence on the site. The office-hours memo also says nothing gets built before
one real match — a match is what produces the real objections.

**Pros.** Question-and-answer is the single highest-converting block Home is
missing, and `FAQPage` markup is what makes an AI answer engine quote it.
**Cons.** Blocked on content, not on code.

**Context.** Do this after the first match, with the objections that match
actually raised. Write them as someone would ask them, answer in one sentence,
then add `FAQPage` JSON-LD mirroring the same three pairs — the markup must be a
copy of the visible copy, never a superset of it. Anchor both to one array so a
later edit cannot desynchronise them.

**Depends on.** One real match. Three verbatim objections and three answers from
the owner.

---

## T-F · One `IntersectionObserver` per `<Reveal>` mount — 65 per page

**What.** `Reveal.tsx:41` constructs an observer for every mounted instance.
`Works.tsx` alone mounts dozens; the app has 65 `<Reveal>` call sites.

**Why.** Per-observer cost is small, but 65 of them is cache-unfriendly and every
one is rebuilt on route change. It became visible while adding the in-viewport
failsafe, which needs the same observer the component already has.

**Pros.** A module-level singleton with a subscribe/unsubscribe registry is a
small, contained change.
**Cons.** Adds a registry and a cleanup contract, and the new Vitest spec would
have to cover unmount ordering. No user-visible benefit today.

**Context.** Do it when a profile shows it, or when `Reveal` next needs a real
behavioural change. Measure before and after with the same page (Works is the
worst case) so the change has a number attached. Do not do it as a pure refactor
during a motion fix — that is how a working animation gets broken for no gain.

**Depends on.** A profile, or a second reason to touch `Reveal.tsx`.

---

## T-G · Nothing in the repo produces a URL

**What.** `vite build` writes `apps/asphalt/dist` and stops there. No
`.github/workflows`, no host config, no SPA history fallback.

**Why.** Two consequences, both real now that a match is scheduled: a pilot needs
a link a student can open, and a client-rendered route loaded directly
(`/works`, `/talent`) returns a 404 on any static host that does not rewrite
unknown paths to `index.html`.

**Pros.** One host config plus one rewrite rule. The app is already a static
bundle with no server dependency.
**Cons.** A host choice, a deploy credential, and a decision about preview URLs
per branch.

**Context.** Pick the boring option — any static host with an SPA rewrite — and
add the rewrite rule as a checked-in config file so `dist` is never host-specific
by memory. Verify by loading `/works` directly, not by clicking through from
`/`: clicking never reveals a missing fallback.

**Depends on.** The pilot date. Nothing in the code.
