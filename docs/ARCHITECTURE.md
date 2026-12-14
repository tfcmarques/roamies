# How Roamies is built

What the product does is in [BRIEF.md](BRIEF.md). This page explains how it works underneath, for whoever changes it next.

## The big idea: the database decides

There is no server code of our own. The browser talks straight to Supabase with a public key, and Postgres decides what each person may read or change:

- **Row level security (RLS)** on every table, with column grants so that ids, owners, roles and trip codes can't be edited.
- **Functions** for anything that must happen in one go or must not expose raw data: joining, PINs, budget status, replacing a plan, deciding proposals.
- **Triggers** for rules that hold whatever the client does: freezing on locked dates, photo counts, limits per trip.

So the UI hiding a button is a convenience, never the protection. Every rule has a pgTAP test in `supabase/tests/`, and each test was also checked to fail when its rule is broken on purpose.

## Identity without accounts

- Opening a trip signs the browser in as a Supabase **anonymous user**. That's the "remember this browser" key.
- `private.member_devices` links an anonymous user to a member, per trip. One person can be in many trips, and on many devices.
- **PINs** are hashed with bcrypt in `private.member_pins`, which no client can read. `rejoin_trip` counts wrong guesses: after 5, it waits 15 minutes, doubling up to 24 hours. It returns a status instead of raising an error, so a wrong guess can't roll the counter back.
- **Resetting a PIN** (organizers only) gives a one-time code, signs that member out everywhere, and erases their budget, so a reset can't be used to read someone's budget.
- **Trip codes** are 10 random characters (about 50 bits). A cleared trip and a mistyped link show the same screen, so nothing about a deleted trip is kept.

## Data model

All trip data hangs off `trips` and goes when a trip is deleted. Composite foreign keys (`trip_id`, `id`) stop rows from pointing into another trip.

| Table | Holds | Who can change it |
| --- | --- | --- |
| `trips` | name, country, currency, dates and lock, budget mode and switch, joining lock | organizers (code and currency never) |
| `members` | name and avatar (each unique in the trip), role | own name and avatar; roles only through `promote_member` |
| `cities` | the trip's cities | any member adds; the adder or an organizer removes an empty one |
| `pins` | places, with type, category, price, note and the Wikimedia result | the pin's owner only |
| `votes` | one per member per group pin | your own |
| `pin_comments` | friends' comments | your own; they stay open after the dates lock |
| `pin_photos` | up to 3 shrunk JPEGs per pin | the pin's owner |
| `budgets` | private max, answer to a proposal, reveal choice | your own row, and only you can read it |
| `days`, `day_stops` | the plan | organizers |
| `plan_proposals` | Roamers' suggested changes | the proposer makes or withdraws; organizers decide through `decide_proposal` |

Locking the dates freezes pins, votes, cities, photos and proposals. Organizers can still edit days, and can unlock until the trip has ended.

## Budgets stay private

Nobody can read another person's `budgets` row. The group gets one answer from `budget_status`:

| Status | Meaning |
| --- | --- |
| `waiting` | not everyone has answered yet, so early answers can't be singled out |
| `fits` / `over` | the plan's priced stops compared with the lowest private maximum, or the agreed proposal |
| `nothing_priced`, `no_proposal`, `off` | nothing to compare yet, or budgets are switched off |

It also lists pins that would go over. Revealed numbers come from `revealed_budgets`. Budgets aren't sent over Realtime, so nobody can tell when someone changes theirs.

A yes/no status still leaks a little: in a trip of two it can hint at the other person's answer, and the app says so.

## Live updates

The trip page subscribes to changes in its trip and refetches the whole trip, debounced, on any change. That's simple and fine at this size; patching single rows is the next step if trips grow into hundreds of pins. Delete events can't be filtered by trip, so the page ignores those whose ids it hasn't seen. Photos aren't broadcast (too big); a counter on the pin signals that they changed.

## Day suggestions

`lib/suggest.ts`, plain rules in the browser:

1. Cities get days in order of votes, then extra days go where most is left; the route visits the nearest city next.
2. Within a city, the most wanted pins are chosen: most votes first, then *Want* before *Wouldn't mind*, then oldest.
3. Pins are split into neighborhoods, starting from the top pin and adding the farthest one each time. A day holds at most 5 stops and 2 meals.
4. Each day takes the shortest walk through its stops, with lunch and dinner in their slots.
5. Personal pins appear next to the day whose stops are closest.

With trip dates set, the suggestion fills exactly those days, and the least wanted pins are left out if they don't fit.

## Outside services

| Service | Used for | What it sees |
| --- | --- | --- |
| OpenFreeMap | map tiles, names of tapped places | the viewer's IP address and map area |
| FOSSGIS (routing.openstreetmap.de) | routes, distances and times between planned stops, at most one request a second per browser | the stops' locations, the viewer's IP address; it keeps logs |
| Photon | place search, country outline | search text, country, map area |
| Wikipedia, Wikimedia Commons | one lookup per pin, by its owner's browser | the pin's name and location; viewers' IP addresses when they load a photo |
| Google | reviews and directions links, only when tapped | the place name and city, or two locations |

The app only stores names from Wikimedia, never URLs, and builds the links itself, so nobody can point friends' browsers at another site.

## Cleanup

`private.cleanup()` runs nightly at 03:17 UTC via `pg_cron`. It deletes trips more than 14 days past their locked end date, with everything in them, and anonymous users that have been in no trip for 30 days. Trips whose dates are never locked are never deleted.
