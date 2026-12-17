# YPC — repo guide

YPC is a builder-community site for Thimphu, Bhutan: find work, build teams,
create startups. The web app is `apps/asphalt` (React 19 + Vite 7, TypeScript).

## Commands

Run from the repo root or `apps/asphalt`:

| Task | Command |
|---|---|
| dev server | `npm run dev` (root) |
| typecheck | `npx tsc -b` (in `apps/asphalt`) |
| production build | `npm run build` (root) |
| unit tests | `npm run test:unit` (in `apps/asphalt`, vitest) |
| e2e tests | `npm run test:e2e` (in `apps/asphalt`, Playwright) |

## Layout

- `apps/asphalt/src/styles/` — `base.css` holds the tokens; `components.css`,
  `pages.css`, `board.css`, `detail.css`, `board-responsive.css`,
  `brief-talent.css`, `profile.css` consume them and never redefine them.
- `apps/asphalt/src/components/`, `src/pages/` — UI and routes.
- `DESIGN.md` — the design contract (§1–§13).
- `TODOS.md` — known, tracked debt.

## Design System

**Read `DESIGN.md` before any visual or UI work** — before choosing a colour,
size, spacing value, radius, shadow, or animation.

- The tokens live in `apps/asphalt/src/styles/base.css`. Use the token, not a
  literal. Backgrounds come from the surface ladder (§1).
- If code and `DESIGN.md` disagree, the code is the bug — fix whichever one is
  wrong, in the same commit.
- One `--flare` (#ff5a1f) action per viewport. Tags are neutral unless they
  state a status (§2).
- Five clocks (`--t-1`…`--t-5`) and three curves, nothing in between; animate
  `transform` and `opacity` only; `prefers-reduced-motion` is honoured (§3).
- Type floor is 12px; sizes are the ladder in §9. Spacing is even, odd only as
  a commented optical nudge (§10).
- Every interactive target clears 44×44px on touch (§6).
- A number on a landing surface is a claim and needs proof (§8). Never invent
  one.

When a change touches a component listed in §11, keep its invariants.

## Notes

- The app runs with seeded data in `localStorage`; most routes sit behind a
  client-side member gate.
- `DESIGN.md` numbering is append-only: new rules go at the end, existing
  section numbers are cited by code and `TODOS.md`.
