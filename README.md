<p align="center">
  <img src="app/icon.svg" alt="Archie, the Roamies mascot" width="96" />
</p>

<h1 align="center">Roamies</h1>

<p align="center"><strong>Plan a trip everyone can actually go on.</strong><br />
Share one link, pin places on a map with your friends, vote, and get a day-by-day plan that works for the whole group.</p>

<p align="center">
  <a href="https://github.com/tfcmarques/roamies/actions/workflows/ci.yml"><img src="https://github.com/tfcmarques/roamies/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ecf8e?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/MapLibre-OpenStreetMap-396cb2?logo=maplibre&logoColor=white" alt="MapLibre on OpenStreetMap" />
  <img src="https://img.shields.io/badge/running%20cost-%E2%82%AC0-2ec4b6" alt="Running cost: free" />
  <img src="https://img.shields.io/badge/accounts-none-e8553e" alt="No accounts" />
</p>

<p align="center">
  <img src="docs/images/landing.jpg" alt="The Roamies landing page: a group chat where one budget worry was never sent, and Archie waving" width="800" />
</p>

---

## Contents

- [Why Roamies](#why-roamies)
- [What it does](#what-it-does)
- [A trip, step by step](#a-trip-step-by-step)
- [Product decisions](#product-decisions)
- [Tech stack](#tech-stack)
- [Run it locally](#run-it-locally)
- [Check it](#check-it)
- [Project layout](#project-layout)
- [Deploy](#deploy)
- [Privacy, limits and costs](#privacy-limits-and-costs)
- [What's next](#whats-next)

## Why Roamies

Group trips get planned in a chaotic group chat. The loudest person decides, and whoever has a tighter budget or quieter opinions either goes along or skips the trip. The worry that the hotel is too expensive often never gets sent.

Roamies replaces that thread with a shared map, votes and a plan everyone can see. Four principles shape every feature:

| Principle | What it means in the app |
| --- | --- |
| **Everyone gets a say** | Each friend pins what they want before anything is decided, and the plan starts from everyone's votes. |
| **Budgets are revealed by choice** | The group sees one line, "fits everyone" or "over someone's budget", never a number unless its owner shows it. |
| **Fairness you can see** | Every pin, vote and comment carries a name, so quiet picks get noticed too. |
| **Planning, not paying** | No cost splitting and no "who owes who". Prices on pins are just information. |

It's a personal, non-commercial project for a group of friends, and it's free to run: no accounts, no paid services, no ads.

## What it does

<table>
  <tr>
    <td width="50%"><img src="docs/images/map-and-pin.jpg" alt="The trip map with pins in Lisbon and a pin card showing a photo, price and votes" /></td>
    <td width="50%"><img src="docs/images/plan.jpg" alt="Suggested days on the left with walking distances, the map on the right, and Archie celebrating that everyone voted" /></td>
  </tr>
  <tr>
    <td><strong>A shared map.</strong> Pin places to see and eat as <em>Want</em>, <em>Wouldn't mind</em> or <em>Personal</em>. Photos and descriptions come from Wikimedia, and friends vote and comment.</td>
    <td><strong>A plan from everyone's votes.</strong> Suggested days group pins by neighborhood and follow the shortest walk. Organizers drag things around; friends propose changes.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/images/roadmap.jpg" alt="The roadmap: a winding road with Archie on today's day, and the map with that day's numbered route" /></td>
    <td width="50%">
      <p align="center">
        <img src="docs/images/roadmap-phone.jpg" alt="The roadmap on a phone" width="45%" />
        <img src="docs/images/budget-phone.jpg" alt="The budget tab on a phone, showing Fits everyone" width="45%" />
      </p>
    </td>
  </tr>
  <tr>
    <td><strong>A roadmap once the dates are locked.</strong> Archie stands on today. Each day's route is drawn in its own color, with distances and directions between stops.</td>
    <td><strong>Built for phones too,</strong> including private budgets: everyone answers alone, and the group sees one status.</td>
  </tr>
</table>

| Feature | Details |
| --- | --- |
| **Trips without accounts** | One link per trip. Friends pick a name, an avatar and a 4-digit PIN for that trip only. The browser remembers them, the PIN works on another device, and the home page lists your trips. |
| **Map and pins** | Cities, then pins with category, price and note. Place search, live updates for everyone, and Archie sniffing around empty cities. |
| **Photos, descriptions, reviews, comments** | A photo and short description from Wikipedia when there's a match, up to 3 uploads by the pin's owner, a Google link to look up reviews, and friends' comments. |
| **Voting** | One vote per person per pin. Archie wiggles when everyone has voted. |
| **Optional budgets** | Three modes: private maximum, organizer proposes, or shared core plus optional splurges. Budgets cover spending during the trip, not flights or hotels. |
| **Days** | Rule-based suggestions, drag and drop for organizers, proposals for everyone else, and side trips shown next to the nearest day. |
| **Roadmap** | A winding road with Archie on today, a colored route per day, distances, walking times and directions links. |
| **Roles** | *Roamers* pin, vote, comment and propose. *Roaming organizers* also edit days, decide proposals, lock dates, reset PINs and choose budget settings. |
| **Cleanup** | Trips are deleted two weeks after their locked end date. Later visitors see a friendly "trip cleared" screen. |
| **First-visit tour** | Six short steps with Archie, adapted to your role. A "?" button reopens it. |

## A trip, step by step

1. **Start a trip.** Name it, pick a country, and decide whether to track budgets. Dates can wait.
2. **Send the link.** Friends open it, pick a name and avatar, and choose a PIN.
3. **Pin and vote.** Everyone adds what they'd love to do, votes on the rest and leaves comments.
4. **Check the budget,** if it's on. Each person answers in private; the group sees whether the plan fits.
5. **Plan the days.** An organizer takes a suggestion and adjusts it. Friends propose changes for organizers to approve.
6. **Lock the dates.** Once everyone has confirmed, the plan becomes a roadmap and pins freeze.
7. **Go.** The roadmap opens on today, with the day's route and directions.
8. **Two weeks later,** the trip and everything in it is deleted.

## Product decisions

The full brief is in [docs/BRIEF.md](docs/BRIEF.md). These are the choices that shape the experience, and what each one costs:

| Decision | Why | Trade-off |
| --- | --- | --- |
| **No accounts, just a link and a PIN** | Nobody signs up to join a friend's trip. | Lose the link and you need a friend to resend it. Clearing the browser means entering your PIN again. |
| **No "don't want" votes** | Rejecting a friend's pick in public creates friction; low votes do the same job quietly. | Unpopular pins stay visible until their owner removes them. |
| **Budgets show one status, not a range** | A range's upper end is the lowest budget, which points at someone. | Less detail for planning. In a trip of two, the status can still hint at the other person's answer, and the app says so. |
| **Rules, not AI, for suggestions** | Free, predictable and easy to explain. | Distances are straight lines, and stops are grouped by distance, not opening hours. |
| **Dates lock the plan** | A clear moment when planning ends and the trip begins. | Organizers must unlock to accept new pins; after the trip ends, it can't be unlocked. |
| **Deletion two weeks after the trip** | Keeps budgets, photos and names from piling up. | Nothing is kept: save any photos you want before then. |
| **The database decides, not the screens** | Every rule holds even against a modified browser. | More logic lives in SQL, so it's covered by database tests. |

How these are enforced is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Tech stack

| Part | Choice |
| --- | --- |
| App | [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript, Tailwind CSS 4, the Fredoka typeface |
| Data, sign-in, live updates | [Supabase](https://supabase.com): Postgres with row level security, anonymous sign-in, Realtime and `pg_cron` |
| Map | [MapLibre GL](https://maplibre.org) on [OpenFreeMap](https://openfreemap.org) tiles (OpenStreetMap data) |
| Place search | [Photon](https://photon.komoot.io) |
| Photos and descriptions | Wikipedia and Wikimedia Commons |
| Drag and drop | [dnd-kit](https://dndkit.com) |
| Mascot | Archie, drawn in code with CSS animations ([components/Archie.tsx](components/Archie.tsx)) |
| Hosting | Vercel (Hobby plan) |

There is no server code of our own: the browser talks to Supabase, and row level security plus database functions decide what each person may do.

## Run it locally

You need **Node 24** and **Docker** (for example [Colima](https://github.com/abiosoft/colima) on a Mac).

```bash
npm install
npx supabase start
cp .env.example .env.local
npx supabase status -o env
npm run dev
```

Before `npm run dev`, fill `.env.local` from the `supabase status` output: `API_URL` goes in `NEXT_PUBLIC_SUPABASE_URL`, and `PUBLISHABLE_KEY` in `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Never put a secret or service-role key in this app.

Then open http://localhost:3000. Local Supabase uses ports 55320 to 55329, so it can run next to another Supabase project. `npx supabase stop` stops it and keeps your data.

## Check it

```bash
npm run lint
npx tsc --noEmit
npm test
npx supabase test db
npm run build
```

| Suite | Covers |
| --- | --- |
| `npm test` | The plain logic in `lib/`: day suggestions, walking order, distances, dates, Wikimedia matching, session recovery |
| `npx supabase test db` | Every permission and privacy rule, PIN rate limits, budget status, plans and proposals, limits and the cleanup job. Each file rolls back, so local data is untouched. |

GitHub Actions runs all of these on every push and pull request ([.github/workflows/ci.yml](.github/workflows/ci.yml)).

After changing a migration, refresh the TypeScript types:

```bash
npx supabase gen types --lang typescript --local > lib/database.types.ts
```

## Project layout

```text
app/
  page.tsx               landing page and "Your trips"
  new/                   create a trip
  trip/[code]/           everything inside a trip: join, map, plan, roadmap, budget, friends, tour
components/              shared pieces: Archie, the map, place search, the road, distances
lib/                     plain logic, each with a *.test.mjs next to it
supabase/
  migrations/            the whole database: tables, row level security, functions, cleanup job
  tests/                 pgTAP tests for the database
theme/                   colors, font and Archie's animations
docs/                    product brief, architecture and screenshots
```

## Deploy

1. **Supabase:** create a free project. In Authentication, turn **anonymous sign-ins on** and **email sign-ups off**. Then load the database:

   ```bash
   npx supabase login
   npx supabase link
   npx supabase db push
   ```

2. **Vercel:** import this repository and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the project's URL and publishable key. Both are safe to be public, because row level security protects the data.

Free Supabase projects pause after about a quiet week. The cleanup job pauses with them and catches up once the project is resumed.

## Privacy, limits and costs

- **What stays in the trip:** names, PINs (hashed), budgets, comments and uploaded photos. Uploads are shrunk in the browser, which also strips their location data.
- **What outside services see:** the map area (OpenFreeMap), search text (Photon), a pin's name and location (Wikimedia), and a place name or two locations when someone taps a reviews or directions link (Google).
- **Limits:** a browser can create up to 20 trips. A trip holds up to 50 members, 50 cities, 500 pins, 100 days and 100 uploaded photos.
- **Costs:** every service used has a free tier or needs no account. The free Supabase database is 500 MB; a trip full of uploaded photos takes about 40 MB.

## What's next

Ideas that fit the principles, not commitments:

- Travel notes between days ("10:00 train to Sintra").
- A home-screen icon and link previews for chats.
- Printing or sharing the roadmap as an image.

Not planned: payments or cost splitting, accounts, and paid AI.
