# YPC — Find Work. Build Teams. Create Startups.

A single-page site for **YPC**, a builder community in Thimphu, Bhutan. Three
fixed sessions a week, a live countdown to the next one, a calendar, roadmaps,
a season build board, a gallery and a free member profile — all client-side.

YPC connects freelancers, students, professionals, businesses and startup
founders to discover work, build teams and create opportunities across Bhutan.

The visual system is the "Dawn Runners" reference design (dark asphalt, bone
type, orange accent); the brand, copy, schedule, roadmap and people are original.

## Stack

| | |
|---|---|
| Build | Vite 7 |
| UI | React 19 + TypeScript (strict) |
| Styling | Tailwind v4 via `@tailwindcss/vite`, plus hand-written CSS layers |
| Routing | Small hand-rolled router (`src/lib/router.tsx`) — no dependency |
| State | `localStorage` + a tiny pub/sub store (`src/lib/store.ts`) |

This is an npm workspace. The site lives in `apps/asphalt/` and is published as
`@ypc/site`; the root scripts proxy to it.

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production bundle into apps/asphalt/dist
npm run preview    # serve the built bundle
npm run typecheck  # tsc --noEmit, no bundle
```

## Project structure

```
apps/asphalt/
  src/
    App.tsx              route table, document titles, 404
    main.tsx             entry point
    index.css            imports the style layers
    styles/
      base.css           design tokens, reset, typography, buttons, forms
      components.css     header, footer, hero, cards, panels, CTA, ticker
      pages.css          per-page layout classes
    lib/
      data.ts            schedule generation, roadmaps, builders, photos, YPC copy
      router.tsx         RouterProvider, useRouter, Link, matchPath
      store.ts           sign-ups + user persistence, toasts
    components/          Header, Footer, Layout, EventCard, Countdown, SignupModal, ...
    pages/               Home, Events, EventDetail, Routes, Leaderboard, Photos, Guide, Join
```

## Design tokens

Defined once in `apps/asphalt/src/styles/base.css`:

| Token | Value | Use |
|---|---|---|
| `--asphalt` | `#0d0d0f` | page background |
| `--ink` / `--ink-2` | `#151518` / `#1e1e23` | panels, cards |
| `--bone` | `#f3efe6` | cards, primary text |
| `--bone-2` / `--muted` | `#c2bcb0` / `#8b8780` | secondary text |
| `--flare` | `#ff5a1f` | accent, CTAs, marquee |
| `--volt` | `#e8ff3a` | Wednesday / secondary marker |

Type: **Anton** for display, **Barlow** for body, **JetBrains Mono** for eyebrows,
metadata and numerals.

## How the data works

There is no backend. `apps/asphalt/src/lib/data.ts` generates sessions from
three weekly templates — **Mon 18:30 Build Night**, **Wed 18:30 Team Match**,
**Sat 10:00 Founder Clinic**, Bhutan time (BTT, UTC+6) — for the current and
next month, so the calendar and countdown always point at real upcoming dates.
Registered counts are seeded deterministically per session, then adjusted by
whatever the visitor saves in `localStorage`.

The same file holds the roadmaps shown on `/routes`, the season rows on
`/leaderboard`, the gallery on `/photos` and the FAQ on `/guide`.

## Routes

| Path | Page |
|---|---|
| `/` | Home — hero, next session countdown, this week, numbers, build board, gallery |
| `/events` | Session calendar + agenda |
| `/events/:id` | Session detail + seat sign-up |
| `/routes` | Roadmaps with milestone timelines |
| `/leaderboard` | Season build board |
| `/photos` | Gallery with lightbox |
| `/guide` | Start-here guide + FAQ |
| `/join` | Free member profile form |

URLs are unchanged from the reference design: `/events` is the calendar,
`/routes` is the roadmaps, `/leaderboard` is the build board.

## Notes

- Demo only. No payment is collected, no email is sent, and nothing leaves the
  browser. Sign-ups and the "signed in" member persist in `localStorage`
  (`ypc.signups.v1`, `ypc.user.v1`).
- Every session is free, for members and first-timers alike.
- Photography is loaded from the Unsplash CDN.
- Scroll reveals are driven by `IntersectionObserver` and disabled under
  `prefers-reduced-motion`.
