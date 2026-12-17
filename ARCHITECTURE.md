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
│  │  │  ├─ market.css       barrel: imports the five slices in order
│  │  │  └─ market/
│  │  │     ├─ board.css     tags, toolbar, grids, work/crew cards, empties
│  │  │     ├─ detail.css    work/crew detail, post form, my board, home card
│  │  │     ├─ responsive.css
│  │  │     ├─ brief.css     member wall, brief, apply, talent
│  │  │     └─ profile.css   profile, screening, chips, touch
│  │  └─ lib/
│  │     ├─ router.tsx       RouterProvider, useRouter, Link, matchPath
│  │     ├─ content.ts       brand copy (YPC) and page-head photos (IMG)
│  │     ├─ domain/          pure model + rules, no React
│  │     │  ├─ works.ts      types, taxonomy, covers, formatters, fitOf
│  │     │  ├─ profile.ts    Certificate/CvDoc types, image/CV helpers
│  │     │  ├─ time.ts       DAY_MS, isoAgo, isoAhead
│  │     │  ├─ works.test.ts unit tests for the date/budget formatters
│  │     │  └─ seeds/        static demo fixtures (works, crews, talent, applications)
│  │     ├─ stores/          reactive state over localStorage
│  │     │  ├─ store.ts      user session, member registry, toast
│  │     │  ├─ market.ts     board: posts, applications, awards, crews, saves
│  │     │  └─ people.ts     directory selector joining market + members
│  │     ├─ utils/           small stateless helpers
│  │     │  ├─ head.ts       page-head photo → --head-img custom property
│  │     │  ├─ img.ts        image URL helpers
│  │     │  └─ next.ts       safe internal ?next= parsing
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
| `lib/domain/` | domain siblings (`./works`, `./profile`, `./time`) | React, stores, components, pages |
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
  visitor state; `stores/market.ts` layers what the browser did on top of them.
- **One route, one page file.** Cross-page pieces live in `components/`.
- **No page imports another page.** Shared UI moves down into `components/`.

## Data flow

1. `main.tsx` renders `<RouterProvider><App /></RouterProvider>`.
2. `App.tsx` calls `renderRoute(path)` to pick a page, applies the member gate
   to non-public routes, and sets `document.title`.
3. Pages read state from `lib/stores/*` hooks and render `components/*`.
4. `stores/market.ts` merges `domain/seeds/*` with the browser's `localStorage`
   state and writes mutations back atomically.

Persistence keys:

| Key | Owner | Contents |
|---|---|---|
| `ypc.market.v2` | `stores/market.ts` | posted briefs, crews, applications, awards, saves, invites, joins |
| `ypc.members.v1` | `stores/store.ts` | profiles created in this browser |
| `ypc.user.v1` | `stores/store.ts` | currently signed-in user |
| `ypc.toast` | `stores/store.ts` | in-memory only (not persisted) |

## Styles

- Import order is cascade order, set once in `src/index.css`:
  `tailwindcss` → `fonts` → `base` → `components` → `pages` → `market`.
- `styles/market.css` is a barrel over `styles/market/{board,detail,responsive,brief,profile}.css`.
  The five slices are contiguous ranges of the old single file and must be
  imported in that order.
- Tokens live only in `base.css`. Components consume tokens; they do not
  redefine them. See `DESIGN.md` for the rules behind each token.

## Where to put new things

| You are adding… | Put it in… | Also update |
|---|---|---|
| a route / page | `pages/<Name>.tsx` | `App.tsx` (`renderRoute`, `TITLES`), route table in `README.md` |
| a shared widget | `components/<Name>.tsx` | — |
| a field on a brief, crew or person | `lib/domain/works.ts` (type) | seeds, `stores/market.ts` input type, forms |
| a demo row | `lib/domain/seeds/<kind>.ts` | — |
| reactive state | `lib/stores/<name>.ts` | localStorage key, document it above |
| a stateless helper | `lib/utils/<name>.ts` | — |
| a React hook | `lib/hooks/use<Name>.ts` | — |
| board/detail/talent CSS | the matching `styles/market/*.css` slice | — |
| other page CSS | `styles/pages.css` | — |

## Checks

Run from `apps/asphalt` (or root where noted):

| Check | Command |
|---|---|
| typecheck | `npx tsc -b` |
| unit tests | `npm run test:unit` |
| e2e tests | `npm run test:e2e` |
| production build | `npm run build` (root works too) |
