import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Archie, ArchieIcon } from "@/components/brand/Archie";
import { Avatar, avatars } from "@/components/brand/Avatar";
import { PlayOnView } from "@/components/PlayOnView";
import { RoadPiece } from "@/components/RoadPiece";
import { ButtonLink, Heading } from "@/components/ui";
import { YourTrips } from "@/components/YourTrips";
import { pinCategories, pinIcons, pinTypes } from "@/lib/pins";

export const metadata: Metadata = {
  title: "Roamies: plan a trip everyone can actually go on",
  description:
    "Share one link, pin places on a map with your friends, vote, and get a day-by-day plan that works for the whole group. Free, no accounts.",
};

const sections = [
  ["#how", "How it works"],
  ["#facts", "Good to know"],
  ["#questions", "Questions"],
];

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b-2 border-ink/10 bg-cream">
        <div className="mx-auto flex h-18 max-w-6xl items-center gap-4 px-4 md:gap-8">
          <Link href="/" className="flex items-center gap-3">
            <ArchieIcon className="size-9 sm:size-11" />
            <span className="text-2xl font-semibold text-ink">Roamies</span>
          </Link>
          <nav aria-label="On this page" className="ml-auto hidden gap-8 md:flex">
            {sections.map(([href, label]) => (
              <a key={href} href={href} className={navLinkClass}>
                {label}
              </a>
            ))}
          </nav>
          <ButtonLink href="/new" className="max-md:ml-auto">
            Start a trip
          </ButtonLink>
        </div>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:gap-12 sm:py-12 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <Heading as="h1" size="display">
              Plan a trip everyone can actually go on
            </Heading>
            <p className="max-w-[34rem] text-xl">
              Pin places together, vote, and get a day-by-day plan that fits everyone&rsquo;s
              budget.
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
              <ButtonLink href="/new" size="lg">
                Start a trip
              </ButtonLink>
              <a href="#how" className={`${navLinkClass} text-xl font-semibold`}>
                See how it works
              </a>
            </div>
            <p className="text-lg text-ink/75">Free, no accounts, on phone and laptop</p>
          </div>
          <HeroStory />
        </section>

        <section aria-labelledby="already" className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col gap-6 border-y-2 border-ink/10 py-6 sm:py-8 md:flex-row md:items-start md:justify-between">
            <div className="shrink-0">
              <Heading id="already">
                Already in a trip?
              </Heading>
              <p className="text-lg">Open the link your friend sent and pick a name.</p>
            </div>
            <YourTrips />
          </div>
        </section>

        <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 pt-14 sm:pt-24">
          <Heading id="how" size="title" className="md:text-center">
            From &ldquo;we should go&rdquo; to day one
          </Heading>
          <ol className="pt-8 sm:pt-12">
            {steps.map((step, i) => (
              <Milestone key={step.title} {...step} index={i} last={i === steps.length - 1} />
            ))}
          </ol>
        </section>

        <section aria-labelledby="facts" className="bg-sunshine">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:gap-10 sm:py-16 lg:grid-cols-[1fr_2fr]">
            <Heading id="facts" size="title">
              Good to know before you invite anyone
            </Heading>
            <dl className="grid gap-x-10 gap-y-5 sm:gap-y-8 sm:grid-cols-2">
              {facts.map(([term, text]) => (
                <div key={term}>
                  <dt className="text-xl font-semibold">{term}</dt>
                  <dd className="max-w-[28rem] text-lg">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="questions" className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
          <Heading id="questions" size="title" className="pb-6">
            Questions friends ask
          </Heading>
          {questions.map(([question, answer]) => (
            <details key={question} className="border-b-2 border-ink/20 py-2">
              <summary className="min-h-11 cursor-pointer content-center text-lg font-semibold sm:text-xl">
                {question}
              </summary>
              <p className="max-w-[40rem] pb-4 text-base sm:text-lg">{answer}</p>
            </details>
          ))}
        </section>

        <section className="bg-teal">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 text-center sm:py-16 md:flex-row md:justify-center md:gap-12 md:text-left">
            <Archie mood="lead" className="w-44 shrink-0" />
            <div className="flex flex-col items-center gap-5 md:items-start">
              <Heading size="title">Where to first?</Heading>
              <p className="max-w-[30rem] text-xl">
                Name the trip, pick a country and send the link. Dates can wait.
              </p>
              <ButtonLink href="/new" size="lg">
                Start a trip
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-ink text-cream">
        <svg aria-hidden className="block h-2 w-full" preserveAspectRatio="none" viewBox="0 0 100 2">
          <line
            x1="0"
            y1="1"
            x2="100"
            y2="1"
            stroke="var(--color-sunshine)"
            strokeWidth="4"
            strokeDasharray="10 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-4 pt-12 pb-8 md:grid-cols-[1fr_auto_auto] md:gap-x-16">
          <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-1">
            <Link href="/" className="flex items-center gap-3">
              <ArchieIcon className="size-11" />
              <span className="text-2xl font-semibold">Roamies</span>
            </Link>
            <p className="max-w-[22rem] text-lg">Plan a trip everyone can actually go on.</p>
          </div>
          <FooterLinks
            title="Plan"
            links={[["/new", "Start a trip"], ...sections]}
          />
          <FooterLinks
            title="Credits"
            links={[
              ["https://www.openstreetmap.org/copyright", "OpenStreetMap"],
              ["https://commons.wikimedia.org", "Wikimedia"],
            ]}
          />
          <p className="border-t-2 border-cream/15 pt-6 text-cream/75 col-span-2 md:col-span-3">
            Made by{" "}
            <a href="https://github.com/tfcmarques" className="underline underline-offset-4 hover:text-cream">
              @tfcmarques
            </a>{" "}
            with Archie on my lap, for friends. No ads, no accounts, nothing to buy.
          </p>
        </div>
      </footer>
    </>
  );
}

const facts: [string, string][] = [
  ["No accounts", "Each friend picks a name, an avatar and a 4-digit PIN for that trip only."],
  ["Private budgets", "Others see only whether the trip fits, unless you choose to show your number."],
  ["Planning, not paying", "No splitting, no payments, no who owes who. Prices on pins are just information."],
  ["Cleaned up after", "Once your locked dates have passed, the trip and its photos are deleted two weeks later."],
];

const questions: [string, string][] = [
  ["What does it cost?", "Nothing. Roamies is a personal project, with no ads and nothing to buy."],
  [
    "Do we need to know our dates?",
    "No. You can pin and vote first. When everyone has confirmed, an organizer locks the dates and the plan becomes a roadmap.",
  ],
  [
    "What if I change phones?",
    "Open the trip's link, tap your name and enter your PIN. If you forgot it, an organizer can reset it.",
  ],
  [
    "Can anyone work out my budget?",
    "The group sees one status once everyone has answered, never your number. In a trip of two, that status can hint at your answer. Budgets are optional: your organizer can leave them off.",
  ],
  [
    "Who decides the plan?",
    "Organizers arrange the days, starting from everyone's pins and votes. Anyone can propose a change for them to approve.",
  ],
  ["Does it work on my phone?", "Yes, phone and laptop, in the browser. There's no app to install."],
];

type Step = { title: string; text: string; color: string; scene: ReactNode };

const steps: Step[] = [
  {
    title: "Start a trip and send the link",
    text: "Pick a country, give it a name, and share one link. Friends open it, pick a name, and they're in.",
    color: "--route-1",
    scene: (
      <div className="flex flex-col gap-4 rounded-card bg-white p-4 sm:p-6">
        <p className="truncate rounded-2xl border-2 border-ink/50 px-4 py-2 text-base sm:py-3 sm:text-lg">…/trip/k7m2xq9w4d</p>
        <div className="flex -space-x-3">
          {["fox", "cat", "owl", "panda"].map((id) => (
            <span key={id} className="rounded-full border-4 border-white max-sm:last:hidden">
              <Avatar id={id} />
            </span>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Pin what you want to do",
    text: "Places to see, places to eat. Say whether you want it, wouldn't mind it, or are going on your own. Photos turn up by themselves when Wikimedia has one.",
    color: "--route-2",
    scene: <MiniMap />,
  },
  {
    title: "Vote, and see who wants what",
    text: "The most voted pins come first. Votes and comments carry names, so quiet picks get noticed too.",
    color: "--route-3",
    scene: (
      <div className="flex flex-col gap-3 rounded-card bg-white p-4 text-base sm:p-6 sm:text-lg">
        <p className="text-2xl font-semibold">The old bookshop</p>
        <p>3 votes: you, Bea, Tom</p>
        <p className="rounded-2xl bg-cream px-4 py-2">
          <span className="font-medium">Bea:</span> Go before ten, the queue is wild.
        </p>
      </div>
    ),
  },
  {
    title: "Check it fits everyone",
    text: "If you turn budgets on, each person answers in private. The group sees one line.",
    color: "--route-4",
    scene: (
      <div className="flex items-center gap-4 rounded-card bg-teal p-5 sm:p-6">
        <Archie mood="wiggle" className="w-20 shrink-0 sm:w-24" />
        <p className="text-xl font-semibold sm:text-2xl">Fits everyone</p>
      </div>
    ),
  },
  {
    title: "Lock the dates and go",
    text: "Roamies suggests days from your votes, grouped by neighborhood. Lock the dates and the plan becomes a roadmap, with each day drawn on the map.",
    color: "--route-5",
    scene: (
      <ul className="flex flex-col gap-3 rounded-card bg-white p-4 text-base sm:p-6 sm:text-lg">
        {[
          ["--route-1", "Old town", "4 stops, lunch by the river"],
          ["--route-2", "Today: the market quarter", "5 stops"],
          ["--route-3", "Free day", "Follow your nose"],
        ].map(([color, name, detail], i) => (
          <li key={name} className="flex items-center gap-3">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-ink text-xl font-semibold"
              style={{ background: `var(${color})` }}
            >
              {i + 1}
            </span>
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="block text-base">{detail}</span>
            </span>
          </li>
        ))}
      </ul>
    ),
  },
];

// Where the road runs, in percent: along the left edge on phones, down the middle on laptops.
const phoneX = (i: number) => [8, 13][i % 2];
const wideX = (i: number) => [45, 55][i % 2];

function Milestone({ title, text, color, scene, index, last }: Step & { index: number; last: boolean }) {
  const flipped = index % 2 === 1;
  const marker = (
    <span
      aria-hidden
      className="flex size-12 items-center justify-center rounded-full border-4 border-ink text-xl font-semibold md:size-16 md:text-2xl"
      style={{ background: `var(${color})` }}
    >
      {index + 1}
    </span>
  );
  return (
    <li className="relative pb-12 sm:pb-20">
      {!last && (
        <>
          <RoadPiece from={phoneX(index)} to={phoneX(index + 1)} className="top-6 md:hidden" />
          <RoadPiece from={wideX(index)} to={wideX(index + 1)} className="top-8 hidden md:block" />
        </>
      )}
      <span className="absolute top-0 -translate-x-1/2 md:hidden" style={{ left: `${phoneX(index)}%` }}>
        {marker}
      </span>
      <span className="absolute top-0 hidden -translate-x-1/2 md:block" style={{ left: `${wideX(index)}%` }}>
        {marker}
      </span>
      <div className="grid items-start gap-4 pl-[26%] sm:gap-6 md:grid-cols-2 md:gap-0 md:pl-0">
        <div className={`min-w-0 ${flipped ? "md:order-2 md:pl-[26%]" : "md:pr-[26%]"}`}>
          <h3 className="pb-2 text-xl font-semibold text-balance sm:text-2xl lg:text-3xl">{title}</h3>
          <p className="max-w-[30rem] text-base sm:text-lg">{text}</p>
        </div>
        {/* the pictures repeat what the text says */}
        <div aria-hidden className={`min-w-0 ${flipped ? "md:pr-[16%]" : "md:pl-[16%]"}`}>
          {scene}
        </div>
      </div>
    </li>
  );
}

const navLinkClass =
  "min-h-11 content-center text-lg font-medium decoration-coral decoration-dashed decoration-2 underline-offset-8 hover:underline";

function FooterLinks({ title, links }: { title: string; links: string[][] }) {
  return (
    <nav aria-label={title}>
      <h2 className="pb-2 text-lg font-semibold text-sunshine">{title}</h2>
      <ul>
        {links.map(([href, label]) => (
          <li key={href}>
            <a href={href} className={navLinkClass}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const road = "M105 6 C70 14 92 48 60 54 S8 70 -5 104";

/** The hero: a plan goes wrong in an ordinary group chat, then the same trip comes together in Roamies. */
function HeroStory() {
  return (
    <PlayOnView className="relative overflow-hidden rounded-card bg-sunshine px-6 py-10 sm:px-12">
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          d="M-5 22 L105 30 M-5 72 C40 60 60 86 105 76 M28 -5 L22 105 M82 -5 L88 105"
          stroke="#fff"
          strokeOpacity="0.5"
          strokeWidth="10"
          vectorEffect="non-scaling-stroke"
        />
        <path d={road} stroke="var(--color-ink)" strokeWidth="22" vectorEffect="non-scaling-stroke" />
        <path
          d={road}
          stroke="var(--color-cream)"
          strokeWidth="3"
          strokeDasharray="10 10"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {[
        ["bg-coral", pinIcons.see, "top-[14%] right-1"],
        ["bg-white", pinIcons.eat, "top-[44%] left-1"],
        ["bg-coral", pinIcons.eat, "bottom-[22%] right-1"],
      ].map(([look, icon, at]) => (
        <span
          key={at}
          aria-hidden
          className={`pin absolute flex cursor-default items-center justify-center max-sm:hidden ${look} ${at}`}
        >
          {icon}
        </span>
      ))}
      {/* both scenes share one grid cell, so the stage keeps its size while they swap (theme/story.css) */}
      <div aria-hidden className="relative mx-auto grid w-full max-w-md">
        <ChatScene />
        <RoamiesScene />
      </div>
      {/* Archie panics at the unsent message, then runs off ahead of the Roamies scene */}
      <div aria-hidden>
        <Archie mood="scared" className="story-scared absolute bottom-2 left-2 w-24 sm:w-32" />
        <Archie mood="lead" className="story-run absolute bottom-2 left-2 w-24 sm:w-32" />
      </div>
    </PlayOnView>
  );
}

/** Any messaging app: grey and blue bubbles, the system font, and one message nobody sends. */
function ChatScene() {
  return (
    <div className="story-chat col-start-1 row-start-1 flex flex-col gap-2 self-center rounded-3xl bg-white p-5 font-[system-ui] text-base text-black">
      <p className="border-b border-black/10 pb-3 text-center text-sm">
        <span className="block font-semibold">Trip chat</span>
        <span className="text-black/50">4 people</span>
      </p>
      <ChatBubble from="Tom" at={0.4}>
        Lisbon? Kyoto? Someone decide
      </ChatBubble>
      <ChatBubble from="Bea" at={1.1}>
        found a tasting menu, only €240 each
      </ChatBubble>
      <ChatBubble from="Tom" at={1.8}>
        booking it??
      </ChatBubble>
      <p
        className="story-in story-shake mt-2 max-w-[80%] self-end rounded-2xl border-2 border-dashed border-[#0a7cff] px-3 py-2 text-[#0a7cff]"
        style={{ animationDelay: "2.6s, 3.1s" }}
      >
        that&rsquo;s too much for me&hellip;
        <span className="block text-sm text-[#d92d20]">Not sent</span>
      </p>
    </div>
  );
}

function ChatBubble({ from, at, children }: { from: string; at: number; children: ReactNode }) {
  return (
    <p className="story-in max-w-[80%] self-start" style={{ animationDelay: `${at}s` }}>
      <span className="block px-3 text-xs text-black/50">{from}</span>
      <span className="block rounded-2xl bg-[#e9e9eb] px-3 py-2">{children}</span>
    </p>
  );
}

/** The same trip in Roamies, drawn like the app: pins with chips and votes, and the budget check. */
function RoamiesScene() {
  return (
    <div className="story-roamies col-start-1 row-start-1 flex flex-col gap-3 self-start rounded-card bg-cream p-5">
      <div className="flex items-center gap-3">
        <ArchieIcon className="size-10" />
        <p className="grow text-xl font-semibold">Lisbon long weekend</p>
        <span className="flex -space-x-2 text-xl">
          {["fox", "cat", "owl", "panda"].map((id) => (
            <span key={id} className="flex size-8 items-center justify-center rounded-full border-2 border-cream bg-sunshine">
              {avatars[id]}
            </span>
          ))}
        </span>
      </div>
      <div className="story-in flex flex-col gap-2 rounded-2xl bg-white p-4" style={{ animationDelay: "5.7s" }}>
        <p className="text-lg font-semibold">The tasting menu</p>
        <Chips items={[pinTypes.wouldnt_mind, pinCategories.eat, "€240"]} />
        <p
          className="story-pop rounded-xl bg-sunshine px-3 py-2 font-medium"
          style={{ animationDelay: "6.3s" }}
        >
          Adding this would go over someone&rsquo;s budget.
        </p>
      </div>
      <div className="story-in flex flex-col gap-2 rounded-2xl bg-white p-4" style={{ animationDelay: "7.2s" }}>
        <p className="text-lg font-semibold">Grilled sardines by the river</p>
        <Chips items={[pinTypes.want, pinCategories.eat, "€25"]} />
        <p>4 votes: you, Bea, Tom, Ana</p>
      </div>
      <div
        className="story-pop flex items-center gap-3 rounded-2xl bg-teal px-4 py-2"
        style={{ animationDelay: "8s" }}
      >
        <Archie mood="wiggle" className="w-14 shrink-0" />
        <p className="text-xl font-semibold">Fits everyone</p>
      </div>
    </div>
  );
}

function Chips({ items: [type, ...rest] }: { items: string[] }) {
  return (
    <p className="flex flex-wrap gap-2 font-medium">
      <span className="rounded-full bg-sunshine px-3 py-1">{type}</span>
      {rest.map((item) => (
        <span key={item} className="rounded-full bg-cream px-3 py-1">
          {item}
        </span>
      ))}
    </p>
  );
}

function MiniMap() {
  const pins = [
    { look: "bg-coral", icon: "📷", name: "Want", at: "top-6 left-[12%]" },
    { look: "bg-sunshine", icon: "🍜", name: "Wouldn't mind", at: "top-24 left-[6%] sm:left-[42%]" },
    { look: "bg-white border-dashed", icon: "📷", name: "Personal", at: "top-44 left-[10%]" },
  ];
  return (
    <div className="relative h-64 overflow-hidden rounded-card bg-[#e8efdf]">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute h-full w-full" fill="none">
        <path d="M-5 30 C30 10 50 60 105 35" stroke="#b5d3e2" strokeWidth="26" vectorEffect="non-scaling-stroke" />
        <path
          d="M20 -5 L35 105 M-5 80 L105 70 M70 -5 C60 40 80 60 75 105"
          stroke="#fff"
          strokeWidth="7"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {pins.map(({ look, icon, name, at }) => (
        <span key={name} className={`absolute flex items-center gap-2 ${at}`}>
          <span className={`pin flex shrink-0 items-center justify-center ${look}`}>{icon}</span>
          <span className="rounded-full bg-white px-3 py-1 font-medium whitespace-nowrap">{name}</span>
        </span>
      ))}
    </div>
  );
}
