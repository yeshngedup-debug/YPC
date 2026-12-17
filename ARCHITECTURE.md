# Architecture

How the YPC codebase is laid out and which way dependencies point. Read this
before adding a file or moving one; `DESIGN.md` owns the visual contract and
`README.md` owns the product behaviour.

## Shape

- **One app:** `apps/asphalt` (`@ypc/site`). The root `package.json` is an npm
  workspace whose scripts proxy to it.
- **Stack:** React 19 + Vite 7 + TypeScript strict. No backend.
- **Routing:** hand-rolled in `src/lib/router.tsx` (no dependency).
- **State:** `localStorage` behind tiny `useSyncExternalStore` stores.

## Folder map

```
YPC/
├─ apps/asphalt/
│  ├─ src/
│  │  ├─ main.tsx            mounts RouterProvider + <App />
│  │  ├─ App.tsx             route table, member-gate scope, titles, 404
│  │  ├─ index.css           entry stylesheet: imports every style layer
│  │  ├─ pages/              one component per route (Home, Works, …)
│  │  ├─ components/         shared UI (Header, cards, gate, icons, …)
│  │  ├─ styles/
│  │  │  ├─ fonts.css        @font-face declarations
│  │  │  ├─ base.css         design tokens, reset, type, buttons, forms
│  │  │  ├─ components.css   shell, header, footer, cards, panels
│  │  │  ├─ pages.css        per-page layout classes
│  │  │  ├─ board.css        tags, toolbar, grids, work/crew cards, empties
│  │  │  ├─ detail.css       work/crew detail, post form, my board, home card
│  │  │  ├─ board-responsive.css  media queries for the board slices
│  │  │  ├─ brief-talent.css member wall, brief, apply, talent
│  │  │  └─ profile.css      profile, screening, chips, touch
│  │  └─ lib/
│  │     ├─ router.tsx       RouterProvider, useRouter, Link, matchPath
│  │     ├─ brand.ts         brand copy (YPC)
│  │     ├─ images.ts        page-head photos (IMG)
│  │     ├─ steps.ts         three-step loop copy (STEPS)
│  │     ├─ domain/          pure model + rules, no React
│  │     │  ├─ boardModel.ts types, taxonomy, covers, formatters, fitOf
│  │     │  ├─ profile.ts    Certificate/CvDoc types, image/CV helpers
│  │     │  ├─ time.ts       DAY_MS, isoAgo, isoAhead
│  │     │  ├─ boardModel.test.ts  unit tests for the date/budget formatters
│  │     │  └─ seeds/        static demo fixtures (works, crews, talent, applications)
│  │     ├─ stores/          reactive state over localStorage
│  │     │  ├─ localStore.ts tiny localStorage store helper
│  │     │  ├─ session.ts    signed-in user session
│  │     │  ├─ members.ts    profiles created in this browser
│  │     │  ├─ toast.ts      transient toast message
│  │     │  ├─ board.ts      board: posts, applications, awards, crews, saves
│  │     │  └─ people.ts     directory selector joining board + members
│  │     ├─ utils/           small stateless helpers
│  │     │  ├─ email.ts      shared email-address pattern (EMAIL_RE)
│  │     │  ├─ pageHead.ts   page-head photo → --head-img custom property
│  │     │  ├─ responsiveImage.ts  responsive srcset for CDN photos
│  │     │  ├─ safeNext.ts   safe internal ?next= parsing
│  │     │  ├─ splitList.ts  comma/line/skill list parsers
│  │     │  └─ uid.ts        session-unique prefixed ids
│  │     └─ hooks/
│  │        └─ usePresence.ts mount-through-exit helper
│  ├─ public/                favicon + self-hosted woff2 fonts
│  └─ tests/                 Playwright e2e specs
├─ docs/                     memos and background notes
├─ DESIGN.md                 design contract (read before UI work)
├─ TODOS.md                  tracked debt
└─ CLAUDE.md                 short agent guide
```

## Layers and dependency direction

```
pages ──▶ components ──▶ stores ──▶ domain
  │            │            │
  └────────────┴──▶ utils / hooks / router
```

| Layer | May import | Must not import |
|---|---|---|
| `lib/domain/` | domain siblings (`./boardModel`, `./profile`, `./time`) | React, stores, components, pages |
| `lib/stores/` | React, `lib/domain/*`, sibling stores | components, pages |
| `lib/utils/` | React types only where needed | domain, stores, components, pages |
| `lib/hooks/` | React | domain, stores, components, pages |
| `components/` | `lib/*`, other components | pages |
| `pages/` | `lib/*`, components | other pages |
| `App.tsx` | pages, components, `lib/*` | — |

Rules of thumb:

- **Domain is pure.** No hooks, no `localStorage`, no JSX. If it needs React
  state it belongs in `stores/`.
- **Seeds are read-only fixtures.** `domain/seeds/*` never reads or writes
  visitor state; `stores/board.ts` layers what the browser did on top of them.
- **One route, one page file.** Cross-page pieces live in `components/`.
- **No page imports another page.** Shared UI moves down into `components/`.

## Data flow

1. `main.tsx` renders `<RouterProvider><App /></RouterProvider>`.
2. `App.tsx` calls `renderRoute(path)` to pick a page, applies the member gate
   to non-public routes, and sets `document.title`.
3. Pages read state from `lib/stores/*` hooks and render `components/*`.
4. `stores/board.ts` merges `domain/seeds/*` with the browser's `localStorage`
   state and writes mutations back atomically.

Persistence keys:

| Key | Owner | Contents |
|---|---|---|
| `ypc.market.v2` | `stores/board.ts` | posted briefs, crews, applications, awards, saves, invites, joins (key name kept for saved-board compatibility) |
| `ypc.members.v1` | `stores/members.ts` | profiles created in this browser |
| `ypc.user.v1` | `stores/session.ts` | currently signed-in user |
| `ypc.toast` | `stores/toast.ts` | in-memory only (not persisted) |

## Styles

- Import order is cascade order, set once in `src/index.css`:
  `tailwindcss` → `fonts` → `base` → `components` → `pages` → `board` →
  `detail` → `board-responsive` → `brief-talent` → `profile`.
- The five board stylesheets are contiguous slices of what used to be one
  stylesheet and must be imported in that order.
- Tokens live only in `base.css`. Components consume tokens; they do not
  redefine them. See `DESIGN.md` for the rules behind each token.

## Where to put new things

| You are adding… | Put it in… | Also update |
|---|---|---|
| a route / page | `pages/<Name>.tsx` | `App.tsx` (`renderRoute`, `TITLES`), route table in `README.md` |
| a shared widget | `components/<Name>.tsx` | — |
| a field on a brief, crew or person | `lib/domain/boardModel.ts` (type) | seeds, `stores/board.ts` input type, forms |
| a demo row | `lib/domain/seeds/<kind>.ts` | — |
| reactive state | `lib/stores/<name>.ts` | localStorage key, document it above |
| a stateless helper | `lib/utils/<name>.ts` | — |
| a React hook | `lib/hooks/use<Name>.ts` | — |
| board/detail/talent CSS | `styles/board.css`, `detail.css`, `brief-talent.css` | — |
| other page CSS | `styles/pages.css` | — |

## Checks

Run from `apps/asphalt` (or root where noted):

| Check | Command |
|---|---|
| typecheck | `npx tsc -b` |
| unit tests | `npm run test:unit` |
| e2e tests | `npm run test:e2e` |
| production build | `npm run build` (root works too) |
