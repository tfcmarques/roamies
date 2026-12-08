# Roamies

Plan a trip everyone can actually go on. Friends share one link, pin places and food spots on a shared map, vote, and end up with a day-by-day plan, with an optional check that it fits everyone's budget. Archie, a schnauzer puppy with a red backpack, shows the way.

A personal, non-commercial project, free to run: no accounts, no paid services, no money handling.

- **Product brief:** [docs/BRIEF.md](docs/BRIEF.md), the source of truth for what Roamies does and why.
- **How it's built:** [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), covering the data model, permissions, privacy and the rules behind suggestions.
- **Rules for contributors and coding agents:** [CLAUDE.md](CLAUDE.md).

## What it does

| | |
| --- | --- |
| **Trips without accounts** | Create a trip and share its link. Each friend picks a name, an avatar and a 4-digit PIN for that trip only. The browser remembers them, and the PIN gets them back in on another device. |
| **A shared map** | Add cities, then pin places to see and eat: *Want*, *Wouldn't mind* or *Personal* (a side trip anyone can join). Pins update live for everyone. |
| **Photos, descriptions, comments** | Photos and short descriptions come from Wikimedia when available, and pin owners can upload their own. There's a link to look up reviews, and friends can comment. |
| **Voting** | Vote on group pins; the most voted come first. Archie celebrates when everyone has voted. |
| **Optional budgets** | Three modes. The group only ever sees "fits everyone" or "over someone's budget", never anyone's number unless they choose to show it. Budgets cover spending during the trip, not flights or hotels. |
| **Suggested days** | Plain rules group pins by city and neighborhood, then order each day by the shortest walk, with lunch and dinner in their slots. Organizers edit by dragging; friends propose changes. |
| **Roadmap** | Once the dates are locked, the plan becomes a winding road with Archie on today, beside a map with each day's route in its own color, distances and directions links. |
| **Cleanup** | Trips are deleted two weeks after their locked end date. |

It works on phones and laptops, in the browser.

## Tech stack

| Part | Choice |
| --- | --- |
| App | [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Data, sign-in, live updates | [Supabase](https://supabase.com): Postgres with row level security, anonymous sign-in, Realtime and `pg_cron` |
| Map | [MapLibre GL](https://maplibre.org) on [OpenFreeMap](https://openfreemap.org) tiles (OpenStreetMap data) |
| Place search | [Photon](https://photon.komoot.io) |
| Photos and descriptions | Wikipedia and Wikimedia Commons |
| Drag and drop | [dnd-kit](https://dndkit.com) |
| Hosting | Vercel (Hobby plan) |

None of the outside services needs a key or costs money. None promises uptime either; the app keeps working without search, photos or descriptions.

## Run it locally

You need **Node 24** and **Docker** (for example [Colima](https://github.com/abiosoft/colima) on a Mac).

```bash
npm install
npx supabase start
cp .env.example .env.local
npx supabase status -o env
npm run dev
```

Before `npm run dev`, fill `.env.local` from the `supabase status` output: `API_URL` goes in `NEXT_PUBLIC_SUPABASE_URL`, and `PUBLISHABLE_KEY` in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never put a secret or service-role key in this app: it has no server code of its own, and everything is decided by the database.

Then open http://localhost:3000. Local Supabase uses ports 55320 to 55329, so it can run next to another Supabase project.

`npx supabase stop` stops the database; your local data is kept.

## Check it

```bash
npm run lint
npm test
npx supabase test db
npm run build
```

| Command | Covers |
| --- | --- |
| `npm test` | The rules in `lib/`: day suggestions, walking order, distances, dates, Wikimedia matching, session recovery |
| `npx supabase test db` | Every permission and privacy rule, PIN rate limits, budget status, plans and proposals, limits and the cleanup job. Each test file rolls back, so your local data is untouched. |

After changing a migration, refresh the TypeScript types:

```bash
npx supabase gen types --lang typescript --local > lib/database.types.ts
```

## Project layout

```text
app/
  page.tsx               landing page
  new/                   create a trip
  trip/[code]/           everything inside a trip: join, map, plan, roadmap, budget, friends
components/              shared pieces: Archie, the map, place search, the road
lib/                     plain logic, each with a *.test.mjs next to it
supabase/
  migrations/            the whole database: tables, row level security, functions, cleanup job
  tests/                 pgTAP tests for the database
theme/                   colors, font and Archie's animations
docs/                    product brief and architecture
```

## Deploy

1. **Supabase:** create a free project. In Authentication, turn **anonymous sign-ins on** and **email sign-ups off**. Then load the database:

   ```bash
   npx supabase login
   npx supabase link
   npx supabase db push
   ```

2. **Vercel:** import this repository and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the project's URL and publishable key. Both are safe to be public; row level security protects the data.

Free Supabase projects pause after about a quiet week. The cleanup job pauses with them and catches up once the project is resumed.

## Good to know

- **Privacy:** budgets, PINs and photos stay inside the trip. Outside services see only what they need: the map area for tiles, search text for Photon, a pin's name and location for Wikimedia, and a place name or two locations when someone taps a reviews or directions link.
- **Limits:** a browser can create up to 20 trips. A trip holds up to 50 members, 50 cities, 500 pins, 100 days and 100 uploaded photos.
- **Archie** is drawn in code: [components/Archie.tsx](components/Archie.tsx), with four moods (wave, sniff, wiggle, lead). His loops stop for people who ask their device for reduced motion.
