# YPC — Find Work. Build Teams. Create Startups.

A single-page site for **YPC**, a builder community in Thimphu, Bhutan. Members
post briefs, people and crews apply, and the poster reads every application
before picking who gets the work. Alongside the board are a people directory, a
crew and startup directory, and a personal board that tracks what you posted,
what you applied for and what you were awarded. No backend: state lives in
`localStorage`.

YPC connects freelancers, students, professionals, businesses and startup
founders to discover work, build teams and create opportunities across Bhutan.

The visual system is the "Dawn Runners" reference design (dark asphalt, bone
type, orange accent); the brand, copy, briefs and people are original.

## Stack

| | |
|---|---|
| Build | Vite 7 |
| UI | React 19 + TypeScript (strict) |
| Styling | Tailwind v4 via `@tailwindcss/vite`, plus hand-written CSS layers |
| Routing | Small hand-rolled router (`src/lib/router.tsx`) — no dependency |
| State | `localStorage` + tiny pub/sub stores (`src/lib/stores/`) |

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
    App.tsx              route table, member gate scope, document titles, 404
    main.tsx             entry point
    index.css            imports the style layers
    styles/
      base.css           design tokens, reset, typography, buttons, forms
      components.css     header, footer, hero, cards, panels, CTA
      pages.css          per-page layout classes
      board.css          work board, crews, my board
      detail.css         work/crew detail, post form, home card
      board-responsive.css  media queries for the board styles
      brief-talent.css   member wall, brief, apply, talent
      profile.css        profile, screening, chips, touch
    lib/
      router.tsx         RouterProvider, useRouter, Link, matchPath
      brand.ts           YPC brand copy
      images.ts          page-head and card photo URLs (IMG)
      domain/
        boardModel.ts    types, categories, districts, formatting, fit scoring
        profile.ts       Certificate/CvDoc types, photo and CV helpers
        time.ts          DAY_MS, isoAgo, isoAhead
        seeds/           SEED_WORKS, SEED_CREWS, SEED_TALENT, SEED_APPLICATIONS
      stores/
        localStore.ts    localStorage-backed store helper
        session.ts       signed-in user
        members.ts       member registry
        toast.ts         transient toasts
        board.ts         board store (applications, awards, crews, invites, saves)
        people.ts        directory selector joining board + members
      utils/
        pageHead.ts      page-head photo → `--head-img` custom property
        responsiveImage.ts  responsive srcset for CDN photos
        safeNext.ts      safe `?next=` parsing for the auth pages
      hooks/
        usePresence.ts   mount-through-exit helper for menus and toasts
    components/          Header, Footer, Layout, WorkCard, CrewCard,
                         MemberGate, Reveal, Toast, Icons
    pages/               Home, SignUp, Login, Works, WorkDetail, PostWork,
                         Talent, Crews, CreateCrew, CrewDetail, MyBoard
```

See `ARCHITECTURE.md` for the layer rules and where new files belong.

## Design tokens

Defined once in `apps/asphalt/src/styles/base.css`:

| Token | Value | Use |
|---|---|---|
| `--asphalt` | `#0d0d0f` | page background |
| `--ink` / `--ink-2` | `#151518` / `#1e1e23` | panels, cards |
| `--bone` | `#f3efe6` | cards, primary text |
| `--bone-2` / `--muted` | `#c2bcb0` / `#8b8780` | secondary text |
| `--flare` | `#ff5a1f` | accent, CTAs, marquee |
| `--volt` | `#e8ff3a` | secondary marker (crew tags, picks) |

Type: **Anton** for display, **Barlow** for body, **JetBrains Mono** for eyebrows,
metadata and numerals.

Every page head carries a photo from `IMG` in `lib/images.ts`, handed to the
section by `headImg()` in `lib/utils/pageHead.ts` as a `--head-img` custom property. One
rule in `pages.css` paints it under a two-axis scrim, heavier on phones, so the
headline keeps its contrast on any image. Each photo drifts with a slow
`head-drift` push-in, and a `.scroll-progress` bar in the sticky header tracks
how far down the page you are.

## How the data works

There is no backend. Everything a visitor does is layered over seed data in
`localStorage`.

### Briefs, people and crews

`apps/asphalt/src/lib/domain/boardModel.ts` holds the taxonomy — categories (website,
design, brand identity, mobile app, content & copy, photo & video, startup
build), durations, the twenty districts — and the scoring helpers. The three
sets of seeds live beside it in `lib/domain/seeds/`:

- **briefs** written as if posted by local businesses and members, some already
  awarded;
- **people** (the talent directory) with a discipline, district, skills list and
  availability;
- **crews and startups** with members, open seats and what they bring.

`fitOf(workSkills, personSkills)` scores an overlap and returns the matched
skills, which is what ranks the "best fit" list on a brief and drives the brief
links on `/talent`.

### Card covers

A brief and a crew each take one still at the top of their card, so the board
reads as a contact sheet of the work rather than a wall of type. A seed can name
its own `cover`; anything else — including a brief posted from this browser —
falls back to `CATEGORY_COVER[category]` or `KIND_COVER[kind]` through
`coverOf()` / `crewCoverOf()`. The photos are Pexels stills, served from their
CDN at 900px wide through the `pexels()` helper; the licence needs no
attribution, and nothing binary is added to the repo. People cards carry no
photo of their own — the directory stays uniform, and the avatar is the only
face on it.

### The board store

`apps/asphalt/src/lib/stores/board.ts` is a small store over `localStorage` key
`ypc.market.v2` (the key name is kept so saved boards survive). It layers what the visitor does on top of the seeds:

- posted briefs and started crews are prepended to the seeds;
- `applications` maps a brief id to the applications on it. Each application has
  a kind (`person` or `crew`), the applicant, an optional crew id, the note, the
  plan, a timestamp and a `status` of `pending`, `picked` or `passed`;
- `awards` maps a brief id to the chosen applicant. The award is the single
  source of truth for "this brief is taken", and `Work.awardedTo` is derived from
  it, so the board, cards and crew pages all agree;
- joined seed crews add the member and free up a seat, invites are a list per
  crew, and saved briefs are just ids.

The flow the site is built around:

1. a poster writes a brief (`/works/new`) — deliverable, deadline, range, skills;
2. people apply with a short note and a plan, on their own or as a crew
   (`/works/:id`);
3. the poster reads every application and picks one, or picks someone from the
   best-fit list who never applied;
4. the brief shows who holds it, and the poster can put it back on the board.
   Applications survive a reopen, so nothing is lost by changing your mind.

Applications and awards are written in a single store update, so a half-applied
pick can never be observed. Mutations read the live store rather than the
render-time snapshot, so two writes inside one action cannot undo each other.

### Accounts and the members-only gate

Four pages are public: the landing page (`/`), the two auth pages — sign-up
(`/signup`) and sign-in (`/login`) — and `/join`, an alias that redirects to
`/signup`. Every other route — the board, the people directory, crews and `/me` —
is for signed-up members. Sign up or sign in and the whole site opens.

Sign-up writes a profile to a small registry (`ypc.members.v1`) and signs you
in. Sign-in asks for the email you joined with, looks that profile up and signs
you in under its saved name — no password, because there is no server to check
one against. An unknown email says so and offers the sign-up page. Both pages
honour `?next=` (internal paths only, via `lib/utils/safeNext.ts`, so neither can bounce
anyone off-site) and return you to the page that sent you there, with a toast.

The gate check lives in one place, `App.tsx`: `renderRoute()` returns `null` for
an unknown path, and the gate only covers a path that actually resolves to a
page. So an unknown URL still gets the 404 instead of a sign-up wall, and a new
page is gated the moment it is added to `renderRoute()` — no per-page guard to
remember. Signed-out visitors get `components/MemberGate.tsx` in place of the
page: the same page-head treatment with copy per section, a giant ghost word,
and two routes forward — create a profile (`/signup?next=<path>`) or sign in
(`/login?next=<path>`). The header hides its nav links when signed out and
leaves just the brand, Sign in and Join. Page-level components that assume a
member (`PostWork`, `MyBoard`) guard with `if (!user) return null` as a
type-level backstop, never a second wall.

## Routes

| Path | Page | |
|---|---|---|
| `/` | Home — hero, how it works, numbers, latest briefs, crews | public |
| `/signup` | Create a free member profile (`?next=` returns you to a gated page) | public |
| `/login` | Sign in with the email you joined with (`?next=` likewise) | public |
| `/join` | Alias — redirects to `/signup`, keeping `?next=` | public |
| `/works` | Work board — search, category filter, open-only toggle | members |
| `/works/new` | Post a brief | members |
| `/works/:id` | Brief detail — apply solo or as a crew, poster picks, best-fit list | members |
| `/talent` | People directory — search by skill or district, fit links to open briefs | members |
| `/crews` | Crew and startup directory | members |
| `/crews/new` | Start a crew or a startup (`?kind=startup`) | members |
| `/crews/:id` | Crew detail — join/leave, members, recruiting, open briefs | members |
| `/me` | My board — posted with applicant counts, applications sent, awarded, crews, saved | members |

## Notes

- Demo only. No payment is collected, no email is sent, and nothing leaves the
  browser. The member registry, the signed-in user and the board persist in
  `localStorage` (`ypc.members.v1`, `ypc.user.v1`, `ypc.market.v2`).
- Sign-in is a lookup, not authentication: it finds the profile whose email you
  typed in this browser. There is no password, no email verification and no
  server, so signing in from another device starts from an empty registry.
- Briefs, people and crews are seeded to show the site with content. Anything
  you post, apply for or award is stored on top of them in the same browser, so
  a different device or a cleared cache starts from the seeds again.
- Applying is a record, not a contract: YPC does not take a commission, hold the
  money or arbitrate the work. The poster and the person or crew agree terms
  directly.
- The member gate is client-side, like everything else here: it hides pages
  from a signed-out visitor, it is not real access control. The form does not
  verify an email and the store is readable in devtools. Treat it as a friendly
  front door, not a security boundary.
- Photography is loaded from the Unsplash CDN.
- Scroll reveals are driven by `IntersectionObserver` and disabled under
  `prefers-reduced-motion`, along with the page-head drift.
