---
name: YPC design system
app: apps/asphalt
version: 1.0.0
updated: 2026-12-13
colors:
  asphalt: "#0d0d0f"
  ink: "#151518"
  ink-2: "#1e1e23"
  ink-3: "#26262c"
  bone: "#f3efe6"
  bone-2: "#c2bcb0"
  muted: "#9a958b"
  muted-2: "#8d8880"
  flare: "#ff5a1f"
  flare-2: "#ff9f6b"
  flare-ink: "#0d0d0f"
  volt: "#ffb27a"
  line: "rgba(243,239,230,0.10)"
  line-2: "rgba(243,239,230,0.18)"
  line-3: "rgba(243,239,230,0.28)"
rounded:
  radius: 2px
  radius-card: 12px
  pill: 99px
spacing:
  shell-w: 1320px
  gutter: 28px
  gutter-mobile: 20px
  header-h: 68px
  header-h-mobile: 62px
type:
  display: '"Anton", "Arial Narrow", Impact, sans-serif'
  sans: '"Barlow", "Helvetica Neue", Arial, sans-serif'
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
motion:
  ease: "cubic-bezier(0.16, 1, 0.3, 1)"
  ease-2: "cubic-bezier(0.4, 0, 0.2, 1)"
  ease-in-out: "cubic-bezier(0.77, 0, 0.175, 1)"
  t-1: 140ms
  t-2: 220ms
  t-3: 340ms
  t-4: 520ms
  t-5: 1200ms
  stagger-step: 70ms
---

# YPC design system

The tokens live in `apps/asphalt/src/styles/base.css`. This file is the contract
that the CSS cannot express on its own: which token answers which question, and
which rules a new surface must follow before it ships.

If code and this document disagree, the code is the bug — fix whichever one is
wrong, in the same commit.

---

## 1. Colour has one accent

`--flare` (#ff5a1f) is the only action colour on the site. Everything else is
asphalt-to-bone and three steps of line.

`--volt` is **not** a second accent. It is a warm tint inside the orange family,
reserved for "open / positive / available". It used to be lime; lime made the
palette three accents deep and the site read as a different brand on the tags.

`--muted` and `--muted-2` were lifted so every 9.5px mono micro-label clears
4.5:1 on asphalt, on a card surface **and** on `--ink-2`. Do not darken them for
taste; the smallest type in the system is the reason they sit where they do.

**One flare action per surface.** A surface is a viewport, not a page. If two
solid-orange controls are on screen at once, one of them is wrong.

---

## 2. Tags answer one of three questions

| Class | Answers | Treatment |
|---|---|---|
| `.tag--kind` | "what is this?" — category, crew kind, skill | neutral, `--line-2` border, `--bone-2` text |
| `.tag--flare` / `.tag--volt` | "what state is this in?" — Picked, Applied, Your brief, Open | tinted fill |
| `.tag--taken` | "is this gone?" | dashed, `--muted-2`, strikethrough |
| `.tag--ghost` | de-emphasised metadata | `--muted` text, no fill |

A category tag is never tinted. Nine tinted pills in one grid read as nine
primary actions, which is what made the board look busy. Tint is a **status**,
not a taxonomy.

---

## 3. Motion: five clocks and one curve

Nothing in between.

| Token | Length | Use |
|---|---|---|
| `--t-1` | 140ms | micro — a caret answering a keystroke |
| `--t-2` | 220ms | state — a hover filling in, a colour change |
| `--t-3` | 340ms | movement — a card lifting, an arrow travelling |
| `--t-4` | 520ms | arrival — a section coming in |
| `--t-5` | 1200ms | the hero's own settle, and nothing else |

`--ease` (`cubic-bezier(0.16, 1, 0.3, 1)`) is the house curve. Anything that
enters or leaves uses it.

`--ease-2` is for colour and border fades **only** — it is too weak to carry
movement. `--ease-in-out` is for alternating or continuously on-screen
movement, where a hard start would read as a snap.

### Compositor-only

Animate `transform` and `opacity`. Those two are the budget. `filter`, `box-shadow`,
`width`, `height`, `top` and `left` are paint or layout properties: they cost the
main thread every frame and are allowed only with a written reason.

This is why the live-ring indicator is a scaled, faded ring rather than a growing
box-shadow, and why the scroll-reveal no longer defocuses.

### Ambient loops are scenery

`head-drift` (40s/46s, `alternate`), `marquee` (60s) and the talent ring arc
(48s) keep their literal seconds — they are not interaction, and the clock scale
does not apply to them. The rule for adding one: if the effect repeats once per
item in a list, it must pause when that item is offscreen. Atmosphere is allowed;
N-forever-layers is not.

### Reduced motion

`prefers-reduced-motion: reduce` is honoured twice, deliberately:

1. An inline script in `index.html` refuses to add `.js-reveal` at all.
2. A media query in `base.css` forces every animation and transition to ~0ms and
   one iteration.

Both exist because either one alone has a hole. Ambient loops under reduce run
once at 0.001ms, which is effectively: they never start.

---

## 4. Scroll reveal contract

`.reveal` is plain content by default. `.js-reveal` is added only when
`IntersectionObserver` exists **and** motion is not reduced. A failed bundle
therefore cannot blank the page.

Each `Reveal` publishes `window.__ypcReveal` on mount so the inline script knows
the layer is alive.

**Stagger is clamped inside `Reveal`, not by the caller.** The delay is
`min(index, 3)` steps of 70ms. A caller passing `delay={index}` to a 20-item grid
must not be able to make the last card wait 1.4s; motion must never hide content
behind a timer.

**Arrival is `opacity` + a 22px lift, on `--t-4` and `--ease`, one-shot.** There
is no blur. A 4px filter repaints a full-width panel every frame and is the one
non-compositor property the reveal layer used to carry.

**Capture parity.** The site must be able to render its fully-revealed state on
demand — `?static` on any URL forces every `.reveal` to `is-in`, and any `.reveal`
still at `opacity: 0` past its own expected arrival is revealed by a per-element
failsafe. A screenshot that disagrees with production is a false verdict, and
every review run on it is invalid.

---

## 5. State matrix

Every data surface owes the user six states. "Not built yet" is an acceptable
answer for one; silence is not.

| State | Treatment | Must not claim |
|---|---|---|
| **loading** | not built — the store is synchronous | that the board is empty |
| **empty** | `.market-empty` — icon, `d--3` headline, one recovery action | that something failed |
| **error** | `Toast` for the action, inline text for the field | that it succeeded |
| **partial** | render what resolved; never blank a section for one missing row | that all data arrived |
| **success** | the thing the user asked for is visibly there | — |
| **permission** | `MemberGate` — explain the gate, keep the page's shape | that the route does not exist |

**`market-empty` means "there are no briefs", never "we do not know yet".** This
is correct today only because `useMarket` hydrates synchronously from
`localStorage` and no frame ever renders without data. The moment that store
grows an `await`, a skeleton that reuses the work-card box metrics becomes
mandatory — otherwise every grid announces an empty board while it is thinking.

---

## 6. Access and targets

- `:focus-visible` is 2px `--flare` with a 3px offset, globally. Do not remove it;
  restyle it per surface if a control's shape demands it.
- Every interactive target clears 44×44px on touch. The remaining known
  exceptions are the footer links (33×28) — see `TODOS.md`.
- `::selection` uses flare on `--flare-ink`. Scrollbars are themed. Both are
  part of the surface, not the browser's business.
- Type floor is 12px. Nothing smaller ships.

---

## 7. Writing

Micro-labels are mono, uppercase, 0.08em tracking. Everything else is sentence
case. A label states what the control does; it does not sell. Empty states name
the next action in one sentence and stop.

---

## 8. Claims carry their proof

A number on a landing surface is a claim. Three rules:

1. **A figure the app computes sits beside the thing it proves.** `openWorks.length`
   goes next to the board, `crews.length` next to the crews grid. A count in a
   detached metric band is decoration, not evidence.
2. **A figure the app cannot compute is a term of the deal, not a statistic.**
   "No commission — you agree the price with them directly" belongs in the CTA as
   a risk reversal, not as a cell in a numbers row.
3. **An objection is answered where it arises.** A visitor's doubt and its answer
   share a section. The indexed landing surface carries a three-question
   objections block with `FAQPage` JSON-LD; it never invents a term to fill one.

Never ship an unsourced number. If a claim has no proof yet, cut it or mark it
`[Needs proof: …]` — an empty cell is honest, a confident guess is not.
