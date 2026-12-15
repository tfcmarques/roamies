# Roamies — app brief

Exported from the live brief on 2026-12-01: https://claude.ai/artifact/1KSryaaHAkEEiNKTceKhrs. Updated here on 2026-12-01 with the owner's later decisions; the live brief doesn't have them.

## Main goal

Roamies helps a group of friends plan a trip everyone can actually go on, balancing budgets, places and food spots so nobody is left out.

Today, group trips get planned in a chaotic group chat. The loudest person decides, and whoever has a tighter budget or quieter opinions either goes along or skips the trip. Roamies replaces that thread with a shared map, votes and a plan everyone can see.

## Principles

- **Everyone gets a say.** Each friend pins what they want before anything gets decided.
- **Budgets are revealed by choice.** The group sees whether the trip fits everyone; each person decides whether to show their own number.
- **Fairness you can see.** Votes and pin owners are visible, so everyone can tell their picks were heard.
- **Planning, not paying.** Roamies handles where and when. Money splitting stays out, so finances never mix with wayfinding.
- **Free to run.** No paid AI or paid map services. Suggestions come from simple rules.

## Trips and joining

There are no accounts. Each trip is a session at its own link, like `roamies.com/trip/XYZ123`, and every friend makes a profile for that trip only.

1. **Join:** open the invite link, pick a name, one of 20 avatars and a 4-digit PIN. Each avatar is taken once per trip, so a trip fits 20 friends. The browser keeps a hidden "remember me" key.
2. **Same device:** open the link and you're already in.
3. **New device or cleared browser:** open the link, tap your avatar ("That's me"), enter your PIN. Wrong guesses are rate-limited.
4. **Forgot PIN:** the organizer resets it from the member list. The reset gives a one-time code, signs that friend out everywhere and erases their budget, so nobody can use a reset to read it.
5. **First visit:** a short tour with Archie explains how it works. A "?" button reopens it.

To keep it safe and light on data:

- Trip codes are longer than 6 characters, so they can't be guessed.
- The organizer can lock the trip once everyone has joined.
- Trips are deleted automatically 2 weeks after their locked-in end date. Anyone who opens the link afterwards sees a friendly screen explaining the trip was cleared.

Every member has one of two roles. Whoever creates the trip is its first organizer, and can make others organizers too.

| Role | Can do |
| --- | --- |
| Roamer | Add, edit and remove their own pins; vote; set and reveal their own budget; propose changes to the group plan |
| Roaming organizer | Everything a Roamer can, plus edit the group plan (days), approve or decline proposed changes, choose the budget mode, lock the trip, reset PINs and make other organizers |

Dates are optional at the start: a group can pin and vote before picking dates. To close planning, an organizer locks in the trip dates once everyone has confirmed. The locked-in dates drive the Roadmap and the cleanup. Locking freezes pins, votes and proposals; organizers can still edit days, and can unlock until the trip is over.

## The map and pins

The map is the heart of Roamies. A trip starts from a country (say, Japan) and lets everyone zoom into its cities (Tokyo, Osaka, Kyoto) to drop pins on places to see and places to eat.

| Pin type | Meaning | In the group plan? |
| --- | --- | --- |
| Want | I really want to go here | Yes, ranked by votes |
| Wouldn't mind | Happy to go if it fits | Yes, ranked by votes |
| Personal | I'm going on my own, anyone can join | No, shown as an optional side trip |

- There's no "don't want" pin. If you don't want it, you don't pin it.
- Only the person who added a pin can edit or remove it. Everyone can vote on group pins. The most-voted pins get priority in the plan.
- Tapping a pin opens a card: name, category (see, eat or shop), who added it, its votes, its price if it has one, a short note, and the extras below.
- On laptops the map stays on the right, next to the plan, budget or friends. On phones each has its own tab.

Pins can carry an optional price: an entry fee for paid places like museums, or a rough price per person for food spots. A free sightseeing pin skips it.

Each pin's card also has:

- **Photos:** one found automatically on Wikimedia, with its photographer's credit, plus up to 3 uploaded by the pin's owner. Uploads are shrunk and deleted with the trip.
- **A short description** from Wikipedia, when there's a matching article. The owner can hide a wrong match.
- **Look up reviews:** a link that opens a Google search. There's no free reviews service, so Roamies doesn't show strangers' reviews itself.
- **Friends' comments**, visible only to the trip. They stay open after the dates are locked, and only their author can delete them.

## Budgets

Budgets are optional. The person creating the trip chooses, and organizers can switch them on or off later. Off hides everything in this section; prices on pins stay, and everyone's private answers are kept.

The organizer picks a budget mode per trip, because budgets can differ a lot (for example €1,000 vs €2,500) and different groups handle that differently.

| Mode | How it works |
| --- | --- |
| Private max, app finds overlap | Everyone enters a private maximum; the trip budget is the range that fits all of them. Nobody sees whose is lowest. |
| Organizer proposes, all agree | The organizer suggests a range; each friend taps "works for me" or privately flags "too high". |
| Shared core + optional extras | The group agrees on a base budget for shared plans; pricier pins are marked "optional splurge". |

In every mode, the group sees one status: **fits everyone** or **over someone's budget**. Each person chooses whether to reveal their own number.

Priced pins feed into this status, so a pricey museum or dinner gets flagged before it lands in the plan.

## Days and the Roadmap

Once the pins are settled, the organizers can accept a suggested set of days or build their own. Everything stays editable by organizers: they can drag suggested stops between days, reorder or remove them. Roamers shape the plan through their pins and votes, and can propose a change (like moving a stop to another day) for an organizer to approve.

Suggestions come from simple rules in the browser, with no paid AI:

1. Group pins by city, then by neighborhood (pins close together on the map).
2. Within each area, sort pins by votes, Want before Wouldn't mind.
3. Fill each day with about 4–5 stops, putting food pins in lunch and dinner slots. Shops are planned like sights.
4. Show personal pins next to the nearest day as optional side trips.

Once the dates are locked, the plan becomes the **Roadmap**: a winding road with a milestone per day, next to a map with each day's route in its own color. Archie stands on today, which opens by itself; tapping any day shows its stops in order and zooms the map to them. Between two stops it shows how the group travels, the distance and the time, with a link to directions. It covers wayfinding only, never costs. Organizers can still edit the days from there.

Stops are connected **by car** unless an organizer picks on foot, by bike or transit for that connection, while planning or on the Roadmap. Car, foot and bike follow real streets on the map. Transit is a dashed straight line, with its timetable behind the directions link, because no free service fits this project.

## Style and Archie

Roamies is sunny and playful, in the spirit of Headspace and Duolingo: bright flat colors, chunky rounded shapes, friendly type and small celebrations when the group finishes something.

| Role | Color | Hex |
| --- | --- | --- |
| Main / buttons | Coral | #E8553E |
| Highlights | Sunshine yellow | #FFC94A |
| "Fits everyone" and success | Teal | #2EC4B6 |
| Background | Warm cream | #FFF6E5 |

- **Type:** a rounded, friendly typeface (Fredoka was used in the first sketch).
- **Shapes:** pill-shaped buttons and chips, big rounded cards, overlapping friend avatars.

**Archie** is the mascot: a white miniature Schnauzer puppy, with black eyes, a black nose and a tiny red backpack. He shows up at key moments:

- Waving on the welcome screen when someone opens an invite link
- Sniffing around the map when a city has no pins yet
- Doing a happy wiggle when everyone has voted, or the trip fits everyone's budget
- Leading the way on the Roadmap, standing on today
- Showing new friends around in the first-visit tour

## Tech stack

Roamies is a web app (no app stores) that works equally well on phone and laptop, built entirely on free tiers.

| Part | Choice | Why |
| --- | --- | --- |
| Framework | Next.js | One dynamic route per trip (`/trip/[code]`); made by Vercel |
| Hosting | Vercel, Hobby plan | Free for personal, non-commercial use ([plan details](https://vercel.com/docs/plans/hobby)); deploys from GitHub on every push |
| Data and sign-in | Supabase | Database for trips, pins and votes; anonymous sign-in handles "remember this browser"; live updates when friends add pins |
| Map | MapLibre on OpenFreeMap tiles (OpenStreetMap data); place search by Photon; routes by FOSSGIS's OpenStreetMap router | No Google Maps bill; all free without a key, none promises uptime |
| Photos and descriptions | Wikimedia Commons and Wikipedia | Free without a key; photos need their credit shown |

If Roamies ever makes money, Vercel requires moving to a paid plan.

## First version and open questions

The first version covers planning and the Roadmap:

- [ ] Create a trip (dates optional), share its invite link, and lock in dates to close planning
- [ ] Join with name, avatar and PIN; rejoin on a new device; first-visit tour
- [ ] Map with cities, Want / Wouldn't mind / Personal pins, optional prices and cards
- [ ] Photos, descriptions, review links and comments on pins
- [ ] Voting on group pins
- [ ] Optional budgets: modes and the "fits everyone" status
- [ ] Suggested days plus manual, editable days, with Roamer proposals for organizers to approve
- [ ] Roadmap once the dates are locked
- [ ] Archie on the welcome, empty, celebration and "trip cleared" screens

Open questions:

- Archie's look is set (see Style and Archie). Is there a photo to base him on?
- Decided: a Roamer can propose a change to the group plan for an organizer to approve.
- Decided: pins can carry an optional price, so the budget status can flag a pricey pick.
- Decided: deleted 2 weeks after a trip ends (locked-in end date).
- Open: in "Private max" mode, should the group see the range that fits all? Its upper end is the lowest budget, and in a two-person trip that shows whose it is. For now the app shows only the status.
