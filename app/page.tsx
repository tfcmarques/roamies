import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Archie, ArchieIcon } from "@/components/Archie";
import { Avatar } from "@/components/Avatar";
import { RoadPiece } from "@/components/RoadPiece";
import { buttonClass } from "@/components/ui";
import { YourTrips } from "@/components/YourTrips";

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
        <div className="mx-auto flex h-18 max-w-6xl items-center gap-8 px-4">
          <Link href="/" className="flex items-center gap-3">
            <ArchieIcon className="size-11" />
            <span className="text-2xl font-semibold text-ink">Roamies</span>
          </Link>
          <nav aria-label="On this page" className="ml-auto hidden gap-8 md:flex">
            {sections.map(([href, label]) => (
              <a key={href} href={href} className={navLinkClass}>
                {label}
              </a>
            ))}
          </nav>
          <Link href="/new" className="rounded-full bg-coral px-5 py-2 text-xl font-bold text-white transition-colors hover:bg-coral-dark max-md:ml-auto">
            Start a trip
          </Link>
        </div>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 md:min-h-[calc(100dvh-4.5rem)] md:grid-cols-2 md:gap-16">
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-5xl leading-[1.05] font-semibold text-balance lg:text-7xl">
              Plan a trip everyone can actually go on
            </h1>
            <p className="max-w-[34rem] text-xl">
              Group chats pick the loudest plan. Roamies gives everyone a say: share one link, pin
              places on a map, vote, and get a day-by-day plan that works for the whole group.
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
              <Link href="/new" className={buttonClass}>
                Start a trip
              </Link>
              <a href="#how" className={`${navLinkClass} text-xl font-semibold`}>
                See how it works
              </a>
            </div>
          </div>
          <GroupChat />
        </section>

        <section aria-labelledby="already" className="mx-auto max-w-6xl px-4">
          <div className="flex flex-col gap-6 border-y-2 border-ink/10 py-8 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 id="already" className="text-2xl font-semibold">
                Already in a trip?
              </h2>
              <p className="text-lg">Open the link your friend sent and pick a name.</p>
            </div>
            <YourTrips />
          </div>
        </section>

        <section aria-labelledby="how" className="mx-auto max-w-6xl px-4 pt-24">
          <h2 id="how" className="text-4xl font-semibold text-balance md:text-center lg:text-5xl">
            From &ldquo;we should go&rdquo; to day one
          </h2>
          <ol className="pt-12">
            {steps.map((step, i) => (
              <Milestone key={step.title} {...step} index={i} last={i === steps.length - 1} />
            ))}
          </ol>
        </section>

        <section aria-labelledby="facts" className="bg-sunshine">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1fr_2fr]">
            <h2 id="facts" className="text-4xl font-semibold text-balance">
              Good to know before you invite anyone
            </h2>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {facts.map(([term, text]) => (
                <div key={term}>
                  <dt className="text-xl font-semibold">{term}</dt>
                  <dd className="max-w-[28rem] text-lg">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="questions" className="mx-auto max-w-3xl px-4 py-16">
          <h2 id="questions" className="pb-6 text-4xl font-semibold">
            Questions friends ask
          </h2>
          {questions.map(([question, answer]) => (
            <details key={question} className="border-b-2 border-ink/20 py-2">
              <summary className="min-h-11 cursor-pointer content-center text-xl font-semibold">
                {question}
              </summary>
              <p className="max-w-[40rem] pb-4 text-lg">{answer}</p>
            </details>
          ))}
        </section>

        <section className="bg-teal">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center md:flex-row md:justify-center md:gap-12 md:text-left">
            <Archie mood="lead" className="w-44 shrink-0" />
            <div className="flex flex-col items-center gap-5 md:items-start">
              <h2 className="text-4xl font-semibold text-balance lg:text-5xl">Where to first?</h2>
              <p className="max-w-[30rem] text-xl">
                Name the trip, pick a country and send the link. Dates can wait.
              </p>
              <Link href="/new" className={buttonClass}>
                Start a trip
              </Link>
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
        <div className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="flex flex-col items-start gap-4">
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
              ["https://commons.wikimedia.org", "Wikimedia Commons"],
            ]}
          />
          <p className="border-t-2 border-cream/15 pt-6 text-cream/75 md:col-span-3">
            Made by friends, for friends. No ads, no accounts, nothing to buy. Maps use
            OpenStreetMap data; photos and descriptions come from Wikimedia and from you.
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
      <div className="flex flex-col gap-4 rounded-card bg-white p-6">
        <p className="truncate rounded-2xl border-2 border-ink/50 px-4 py-3 text-lg">…/trip/k7m2xq9w4d</p>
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
      <div className="flex flex-col gap-3 rounded-card bg-white p-6 text-lg">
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
      <ul className="flex flex-col gap-3 rounded-card bg-white p-6 text-lg">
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
      className="flex size-16 items-center justify-center rounded-full border-4 border-ink text-2xl font-semibold"
      style={{ background: `var(${color})` }}
    >
      {index + 1}
    </span>
  );
  return (
    <li className="relative pb-20">
      {!last && (
        <>
          <RoadPiece from={phoneX(index)} to={phoneX(index + 1)} className="top-8 md:hidden" />
          <RoadPiece from={wideX(index)} to={wideX(index + 1)} className="top-8 hidden md:block" />
        </>
      )}
      <span className="absolute top-0 -translate-x-1/2 md:hidden" style={{ left: `${phoneX(index)}%` }}>
        {marker}
      </span>
      <span className="absolute top-0 hidden -translate-x-1/2 md:block" style={{ left: `${wideX(index)}%` }}>
        {marker}
      </span>
      <div className="grid items-start gap-6 pl-[28%] md:grid-cols-2 md:gap-0 md:pl-0">
        <div className={`min-w-0 ${flipped ? "md:order-2 md:pl-[26%]" : "md:pr-[26%]"}`}>
          <h3 className="pb-2 text-2xl font-semibold text-balance lg:text-3xl">{title}</h3>
          <p className="max-w-[30rem] text-lg">{text}</p>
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

/** The hero: the group chat that goes wrong, on a sunny map with the road running behind it. */
function GroupChat() {
  return (
    <div className="relative overflow-hidden rounded-card bg-sunshine px-6 pt-10 pb-16 sm:px-12">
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
      <div className="relative mx-auto w-full max-w-md">
      {/* an illustration of the problem, described in the paragraph next to it */}
      <div aria-hidden className="flex flex-col gap-3 rounded-card bg-white p-6 pb-32 text-lg lg:pb-20">
        <Bubble from="Tom">Lisbon? Kyoto? Someone decide</Bubble>
        <Bubble from="Bea">found a place, only €240 a night</Bubble>
        <Bubble from="Tom">booking it??</Bubble>
        <p className="max-w-[80%] self-end rounded-3xl border-2 border-dashed border-ink px-4 py-2">
          that&rsquo;s too much for me&hellip;
          <span className="block text-base">Not sent</span>
        </p>
      </div>
      <Archie mood="wave" className="absolute -bottom-6 -left-2 w-32 lg:w-44" />
      </div>
    </div>
  );
}

function Bubble({ from, children }: { from: string; children: ReactNode }) {
  return (
    <p className="max-w-[80%] self-start rounded-3xl bg-cream px-4 py-2">
      <span className="block text-base font-semibold">{from}</span>
      {children}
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
