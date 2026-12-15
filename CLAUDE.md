# Roamies

A web app for a group of friends to plan a trip together: everyone pins places and food spots on a shared map, votes, and the group ends up with a day-by-day plan that fits everyone's budget. Personal, non-commercial project for the owner and their friends.

**Source of truth:** `docs/BRIEF.md` (product brief). Read it before starting any feature. If something here conflicts with the brief, the brief wins; ask the owner when unsure.

## Stack

- **Next.js** (App Router, TypeScript), deployed on **Vercel** (Hobby plan, deploys from GitHub on push)
- **Supabase** for Postgres, Realtime (live pins and votes) and **anonymous sign-in**
- **Map:** an open-source map library (MapLibre GL or Leaflet) on OpenStreetMap data. No Google Maps.
- Mobile-first, responsive: it must work equally well on phone and laptop. No native app.

## Hard rules

- **Free to run.** No paid APIs, no paid AI. Day suggestions are plain rule-based code (see brief, "Days and the Roadmap"). Before adding any third-party service, confirm it has a free tier and check with the owner.
- **No accounts.** A person exists only inside a trip. Supabase anonymous auth = "remember this browser"; a 4-digit PIN lets them reclaim their member profile on a new device.
- **No money handling.** No cost splitting, payments or "who owes who". Prices on pins are informational only.
- **Budgets are private.** A member's raw budget is readable only by that member (enforce with Row Level Security). The group only sees an aggregate status ("fits everyone" / "over someone's budget"), computed server-side, plus any budgets members chose to reveal.
- **Permissions by role,** enforced in RLS, not just the UI:
  - Roamer: create/edit/delete only their own pins, vote, manage own budget, propose plan changes.
  - Roaming organizer: plus edit days, approve/decline proposals, set budget mode, lock trip, lock dates, reset PINs, promote organizers.
  - The trip creator is the first organizer.
- **Security for PINs and trip codes:** store PINs hashed, rate-limit PIN attempts server-side, generate trip codes with at least 8 random characters.
- **Data cleanup:** trips are deleted 2 weeks after their locked-in end date (scheduled job, e.g. Supabase `pg_cron`). Visiting a cleared trip's link shows a friendly "trip cleared" screen with Archie.

## Design

Sunny and playful, Headspace/Duolingo spirit: bright flat colors, chunky rounded shapes, pill buttons, big rounded cards, small celebration moments.

| Token | Hex |
| --- | --- |
| coral (primary, buttons) | #E8553E |
| sunshine (highlights) | #FFC94A |
| teal (success, "fits everyone") | #2EC4B6 |
| cream (background) | #FFF6E5 |

Font: Fredoka (Google Fonts) or a similar rounded typeface. Put colors and font in one theme file so they're easy to change.

**Design system:** build UI from `@/components/ui` (Button, Card, Field, Heading, Stop…), icons from `@/components/ui/icons/icons`, Archie and avatars from `@/components/brand`. Each component's sizes, variants and do's and don'ts are documented in Storybook (`npm run storybook`). Don't restyle components with `className` beyond layout; add a variant instead and document it.

Mascot **Archie**: white miniature Schnauzer puppy, black eyes, black nose, tiny red backpack. Until final art exists, use a clearly marked placeholder component (`<Archie mood="wave" | "sniff" | "wiggle" | "lead" />`) so art can be swapped in later.

## Suggested build order

1. Scaffold Next.js + Supabase, theme tokens, Archie placeholder.
2. Data model + RLS: trips, members (role, PIN hash), pins (type: want / wouldnt_mind / personal, category: see / eat / shop, optional price, owner), votes, budgets, days, day stops, plan proposals.
3. Create trip, invite link, join flow (name, avatar, PIN), rejoin on a new device.
4. Map: country, then city focus, drop pins, popovers, realtime updates.
5. Voting.
6. Budget modes + aggregate status.
7. Day suggestions (rule-based) + organizer editing + Roamer proposals.
8. Lock dates, Roadmap, cleanup job and "trip cleared" screen.

Work in small, reviewable steps and check in with the owner after each milestone. Keep secrets in `.env.local`, which must never be committed.
