---
name: YPC design system
app: apps/asphalt
version: 2.0.0
updated: 2026-12-16
colors:
  ink-0: "#000000"
  scrim: "#08080a"
  asphalt: "#0d0d0f"
  ink: "#151518"
  ink-2: "#1e1e23"
  ink-3: "#26262c"
  ink-4: "#2c2c33"
  ink-5: "#34343b"
  bone-0: "#ffffff"
  bone: "#f3efe6"
  bone-2: "#c2bcb0"
  muted: "#9a958b"
  muted-2: "#8d8880"
  flare: "#ff5a1f"
  flare-2: "#ff9f6b"
  flare-hi: "#ff7038"
  flare-lo: "#a83608"
  flare-ink: "#0d0d0f"
  volt: "#ffb27a"
  line: "rgba(243,239,230,0.10)"
  line-2: "rgba(243,239,230,0.18)"
  line-3: "rgba(243,239,230,0.28)"
rounded:
  radius: 2px
  radius-sm: 4px
  radius-card: 12px
  pill: 99px
  radius-tile: 1px
  radius-panel: 3px
  radius-round: 50%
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

### The surface ladder

Every background is a rung. There are eight, darkest first, and a new surface
picks a rung instead of a value:

| Token | Value | Role |
|---|---|---|
| `--ink-0` | `#000` | the floor — cast shadow, mask luminance, the press of a bone control |
| `--scrim` | `#08080a` | a veil between the page and the floor: scrollbar track |
| `--asphalt` | `#0d0d0f` | the page |
| `--ink` | `#151518` | a panel sitting on the page |
| `--ink-2` | `#1e1e23` | a card sitting on a panel |
| `--ink-3` | `#26262c` | a control inside a card |
| `--ink-4` | `#2c2c33` | the one step above that: scrollbar thumb |
| `--ink-5` | `#34343b` | the lightest step, a highlight inside a gradient |

`--ink-0` and `--bone-0` (`#fff`) are not banned any more, and they are not the
palette. They are the two rails the ramps end on: pure black is where a shadow
goes when it must be absolute, pure white is where a bone hover goes when bone is
already the surface. Anything between them is the ladder.

**A background between two rungs is a blend, and it is allowed** — but only
inside a gradient or a translucent veil, never as a flat fill. `#19191e`,
`#111114` and the `rgba(13, 13, 15, a)` family are the blends in the tree today.
They are correct. Do not "fix" a translucent black into a ladder token; the
alpha is the point.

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

### Nothing rewards speed

The one thing a first-time visitor should keep is **"nothing is won by clicking
first."** The board is voted on in public, so being fast is not the same as being
right, and the interface must not imply otherwise. Motion is where that promise
is easiest to break, so:

- **Motion is a consequence of a decision, never a reward for arriving.** A card
  may lift because the pointer is on it. Nothing may pop, bounce, pulse or count
  up because a page loaded.
- **No urgency loops.** No pulsing dot, no shake, no countdown, no breathing
  glow pulling the eye to a control. The only repeating motion on the site is
  scenery (§3, *Ambient loops*), and scenery never asks for a click.
- **The slow settle is the house voice.** `--t-5` exists so the hero can arrive
  over 1200ms. Nothing else is allowed to feel that unhurried, and nothing is
  allowed to be faster than `--t-1`.
- **Turning animation off must not lose information.** If every transition were
  removed, each surface still has to say what happened and what to do next. A
  state that is only legible because of motion is a bug, not a flourish.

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
| **empty** | `.board-empty` — icon, `d--3` headline, one recovery action | that something failed |
| **error** | `Toast` for the action, inline text for the field | that it succeeded |
| **partial** | render what resolved; never blank a section for one missing row | that all data arrived |
| **success** | the thing the user asked for is visibly there | — |
| **permission** | `MemberGate` — explain the gate, keep the page's shape | that the route does not exist |

**`board-empty` means "there are no briefs", never "we do not know yet".** This
is correct today only because `useBoard` hydrates synchronously from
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

---

## 9. Type: one floor, one body, one ramp

Three tiers and a headline ramp, not a scale with fifteen rungs:

| Tier | Sizes in the tree | Face | Where it is |
|---|---|---|---|
| **Floor** | 12px (101 declarations) | mono, 700, 0.08em caps | labels, tags, buttons, table keys, captions |
| **Body** | 13 / 14 / 15px, default 16px | sans, 400, line-height 1.5 | paragraph and card copy |
| **Figure** | 18–20px, 26px | display, uppercase | in-card titles, prices, avatar initials |
| **Ramp** | `.d-4` … `.d-1` | display, Anton | headlines |

The ramp is fixed geometry, not taste:

| Class | Size | Line-height |
|---|---|---|
| `.d-4` | `clamp(1.5rem, 2.6vw, 2.1rem)` | 0.94 |
| `.d-3` | `clamp(1.9rem, 4.2vw, 3.2rem)` | 0.9 |
| `.d-2` | `clamp(2.4rem, 6.6vw, 5.4rem)` | 0.9 |
| `.d-1` | `clamp(3rem, 10.4vw, 9rem)` | 0.82 |

- **Above 26px nothing is body type.** A size larger than 26px is a display
  headline and takes a `.d-*` step, or one of the page-specific hero clamps
  already in `pages.css` / `board.css`.
- **A new size must be a whole pixel already on the ladder.** A section that
  wants emphasis steps up a tier; it does not invent 17px or 11px.
- **Legacy half-pixels.** 13 declarations ship at a half-step: `12.5px` (6),
  `13.5px` (5), `14.5px` (1), `15.5px` (1). They are rounding from an earlier
  pass. They do not grow, and the next edit to any block carrying one snaps it
  to the whole rung beside it.
- **Tracking:** 0.08em for caps mono. A few older labels at 0.1em are
  grandfathered; nothing goes above 0.1em. Display tracking is optical,
  ±0.005em; body carries none.
- The 12px floor is §6's rule; it is repeated here because this is where it
  gets broken.

---

## 10. Space: even numbers, odd only as a nudge

The ladder in use, and the set a new value is chosen from:

`4 · 6 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 22 · 26 · 28 · 32`

- **All structural spacing is even.** Padding, gap, margin and offsets between
  blocks are even values. There is no 4px grid and claiming one would be false
  (the ladder runs in 2px steps through the middle); the rule is parity.
- **An odd value has one job: an optical nudge to a line-box** — the 3px
  between a status dot and its word, the `vertical-align: 1px` that seats a
  glyph on a baseline. Every odd value carries a comment naming what it
  corrects.
- **Debt, not licence.** 29 odd `gap` declarations, and the odd paddings beside
  them, currently carry no such comment. At least one is structural, not
  optical: `.work-card`'s 13px gap. When you touch one, fix it — snap it to the
  even neighbour, or write the comment.
- Layout constants are tokens: `--shell-w` 1320px, `--gutter` 28px (20px under
  900px), `--header-h` 68px (62px under 900px).
- Section rhythm has two steps and no more: `.section`
  `clamp(64px, 8vw, 118px)` and `.section--tight` `clamp(44px, 5vw, 72px)`.

### Radius

The scale has four tokens and three literal shapes with a fixed job:

| Shape | Value | Where it is allowed |
|---|---|---|
| tile | `1px` | retired with the unused mosaic block — no current user, do not add a new one |
| `--radius` | `2px` | controls, buttons, panels, inputs |
| panel | `3px` | the account dropdown `.account__menu` and the thin `.talent-card__read` scrollbar thumb |
| `--radius-sm` | `4px` | a row or inline alert nested inside a card |
| `--radius-card` | `12px` | cards and card-shaped doors (`.work-card`, `.talent-card`, `.slot-cta`) |
| pill | `99px` | `.tag`, chips |
| round | `50%` | avatars, lamps, dots |

A new surface uses one of the four tokens. The three literals are named here so
they are not extended to a fourth use.

---

## 11. Component invariants

What a restyle of each component must preserve. This is not a full spec.

| Component | Invariants |
|---|---|
| `.btn` | 46px tall (`--lg` 54, `--sm` 38), radius `--radius` (2px), mono 12px/700/0.08em uppercase, 10px gap. Fill changes on hover: `--flare`→`--flare-hi`, `--bone`→`--bone-0`, `--asphalt`→`--ink-0`; ghost keeps its fill and lifts its border to `--bone`. Press is `translateY(1px) scale(0.988)` for 90ms — shorter than the hover before it, so the button answers the finger. One solid fill per viewport (§1). |
| `.tag` | Pill (99px radius), 12px mono 600 at 0.08em, 4px × 9px pad. Neutral unless it states a status (§2). Never an action. |
| `.work-card` | `--radius-card` (12px), 18px pad, border `--line`. Hover lifts at most 2px and only inside `(hover: hover) and (pointer: fine)`. The inset top light is the card's only light source. |
| `.talent-card` | Name is `--bone` at rest, `--flare` on hover/focus only. The status lamp is a fill, never a halo — "Open" beside it is the signal. Panel links use `--flare-lo`; the base accent is under 4.5:1 on bone. |
| `.seat-dot.is-open` | The one zero-offset halo in the system, because the dot is the only tell there — no word sits beside it. |
| `.app-row` | `--radius-sm` (4px), 14px pad, 12px gap. `is-picked` is a flare border at 0.45 and a flare wash at 0.06: state, not decoration. |
| `.slot-cta` | The open slot in a grid: dashed `--line-2` border, `--radius-card`, 22px pad. A card-shaped door, never a solid button, so the view's one flare action stays the only one. Hover turns the title flare and lifts 2px (pointer fine). |
| `Toast` | `--bone` plate, `--flare-ink` text, mono 12px/700, 12px × 18px pad, 2px radius, 26px off the bottom, z 95, one 7px flare dot. It confirms an action; it never carries an error that belongs to a field. |
| `MemberGate` | Explains the gate in the page's own shape and keeps the route visible. It never claims the route does not exist (§5). |
| `.avatar` | 26px plate, mono 12px/700 at 0.01em, `--ink-3` fill, `--bone` text; `--sm` is the same 26px. `--xl` is 84px / 20px. Two initials at the 12px floor measure 14.4px, so 26px holds them. |

---

## 12. Do and do not

**Do**

- Pick a rung of the surface ladder for a background (§1) and a step of the
  display ramp for a headline (§9).
- Put the proof beside the claim it proves (§8).
- Fix a disagreement between code and this document in the same commit,
  whichever one is wrong.
- Comment any odd spacing value with the line-box it nudges (§10).
- Give a state a word as well as a colour.

**Do not**

- add a second solid-orange control to a viewport, or tint a taxonomy tag;
- animate anything that is not a consequence of a decision — no pulse, bounce,
  count-up or urgency loop;
- add a size below 12px, or a type size not on the ladder;
- darken `--muted` / `--muted-2`, remove `:focus-visible`, or leave a touch
  target under 44px;
- put a background literal between ladder rungs except inside a gradient or a
  translucent veil;
- invent a number, a term, or a route.

---

## 13. Decisions log

Each entry records a choice made against this contract and why, so a later pass
does not re-litigate it.

**2026-12-16 — this file is a contract; section numbering is append-only.**
§9–§13 are new. §1–§8 keep their numbers because code comments and `TODOS.md`
cite them.

**2026-12-16 — the surface ladder is named.** `--ink-0`, `--scrim`, `--ink-4`,
`--ink-5` and `--bone-0` were added to `base.css`; the ladder's ends had only
ever been typed as literals. The sweep that followed was exact-value swaps
only, so no pixel moved: `#0d0d0f`→`--asphalt`, `#000`→`--ink-0`, `#fff`→`--bone-0`,
`#2c2c33`→`--ink-4`, `#34343b`→`--ink-5`, `#08080a`→`--scrim`,
`#ff7038`→`--flare-hi`, `#a83608`→`--flare-lo`. The remaining literals are the
blend stops `#1b1b20`, `#19191e` and `#111114`, permitted between rungs (§1)
and left as written.

**2026-12-16 — `--radius-sm: 4px` defined.** `.app-row` and `.apply-error`
already asked for it while the token did not exist. An unresolved custom
property drops the declaration, so both rendered square while every sibling
had 2px.

**2026-12-16 — one halo cut, one kept.** `.talent-card__status.is-open` loses
its zero-offset glow because "Open" sits beside the dot in words.
`.seat-dot.is-open` keeps its glow because the dot is the only tell.

**2026-12-16 — the last sub-12px type removed.** `.lb-km small` 11px → 12px,
`.avatar` 10.5px → 12px. No `font-size` below 12px remains.

**2026-12-16 — over-standard tracking retired.** `.work-card__org` 0.09em →
0.08em; it was the only value between the 0.08em house tracking and the 0.1em
grandfathered group.

**2026-12-16 — one flare per viewport enforced against the scroll audit.**
The audit found two solid-orange controls on screen at once in five places,
and a scroll-aware pass added the sticky-rail case. The split is: persistent
chrome and secondary doors stay neutral; the page's own primary CTA owns the
flare.

- `Header`: the signed-out desktop `Join · free` is `.btn--ghost` on every
  route. It is sticky, so it shares the viewport with whatever the page's
  primary CTA is; the page keeps the flare. The mobile drawer keeps its flare
  because the open drawer is an opaque modal surface over the whole viewport,
  not a second viewport (§1).
- `MyBoard`: the hero `Post a brief` is the only flare. The profile nudge and
  all four `.board-empty` recovery actions are ghost buttons. `.board-empty__body`
  groups the icon-and-copy block and `.board-empty--wide > .btn` carries the
  14px cue; the crew empty state now offers one recovery action (§5).
- `CrewDetail`: the hero `Join the crew` keeps the flare; the sidebar join door
  is ghost. The rail's facts list and the trailing `.take-facts` were removed
  because the hero `crew-facts` already states members, seats, district and
  founding year. The member `Add invite` panel keeps its flare because the hero
  join is hidden for members.
- `Profile`: `Choose file` and `Submit for screening` are ghost; `Save profile`
  keeps the single flare. Screening sits in the sticky rail, so it would
  otherwise share the viewport with `Save profile` at any scroll depth.

Re-verified at 1440×900 and 390×844 with the initial-viewport and scroll-step
audits: every route shows at most one flare control at any scroll position.

**Deferred, not forgotten.** Gradient blend literals stay. Odd spacing without
nudge comments is debt (§10). Footer link targets stay 33×28 as the stated
exception in §6 (`TODOS.md` T-A). 65 `IntersectionObserver`s remain T-F.
