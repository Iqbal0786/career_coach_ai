import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

const coachingPaths = [
  {
    title: "Resume feedback",
    description: "Share a resume PDF and make your experience clearer for the role you want.",
    prompt: "Help me improve my resume for the role I want.",
  },
  {
    title: "Interview practice",
    description: "Prepare to shape answers from your own experience.",
    prompt: "Help me prepare for an upcoming interview.",
  },
  {
    title: "Career decisions",
    description: "Think through options, trade-offs, and what matters next.",
    prompt: "Help me decide which career path is right for me.",
  },
];

const samplePrompt =
  "I’ve worked in customer support for years, but I want to move into UX research. Does my experience count?";

export default function Home() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:not-sr-only focus:bg-[#f3ca35] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[#0b1930]"
      >
        Skip to content
      </a>

      <header className="border-b border-white/15 bg-[#0b1930] text-[#f7f8f6]">
        <div className="mx-auto flex min-h-16 w-full max-w-[1370px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            aria-label="Career Coach home"
            className="inline-flex min-h-11 items-center gap-3 font-sans text-sm font-bold tracking-[-0.03em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ca35]"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-[#f3ca35] font-mono text-[10px] font-bold text-[#f3ca35]">
              CC
            </span>
            <span>Career Coach</span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex items-center gap-3 text-xs sm:gap-6 sm:text-sm"
          >
            <Link
              href="#coaching-paths"
              className="hidden min-h-11 items-center text-[#c1ccdc] underline-offset-4 hover:text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3ca35] sm:inline-flex"
            >
              What you can work on
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center px-1 font-semibold text-[#f7f8f6] underline-offset-4 hover:text-[#f3ca35] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3ca35]"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main
        id="main-content"
        className="flex-1 bg-[#0b1930] text-[#f7f8f6] selection:bg-[#f3ca35] selection:text-[#0b1930]"
      >
        <section className="mx-auto w-full max-w-[1370px] px-5 pb-8 pt-11 sm:px-8 sm:pb-10 sm:pt-14 lg:px-12 lg:pt-16">
          <h1
            id="landing-title"
            className="max-w-[14ch] text-balance text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-7xl"
          >
            You may not be starting from{" "}
            <span className="text-[#f3ca35]">zero.</span>
          </h1>
          <p className="mt-5 max-w-[62ch] text-sm leading-6 text-[#c1ccdc] sm:text-base sm:leading-7">
            Talk through what you have done and explore how it could connect to
            the work you want to do next.
          </p>
        </section>

        <div className="mx-auto w-full max-w-[1370px] px-5 sm:px-8 lg:px-12">
          <figure aria-labelledby="route-caption">
            <figcaption
              id="route-caption"
              className="flex flex-col justify-between gap-2 border-y border-white/20 py-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[#b7c3d3] sm:flex-row sm:items-center"
            >
              <span>Illustrative route · not a prediction</span>
              <span className="font-bold text-[#f3ca35]">
                Customer support <span aria-hidden="true">→</span> UX research?
              </span>
            </figcaption>

            <svg
              className="hidden h-auto w-full xl:block"
              viewBox="0 0 1200 260"
              role="img"
              aria-labelledby="route-title route-description"
            >
              <title id="route-title">
                An illustrative route from customer support toward UX research
              </title>
              <desc id="route-description">
                A possible path highlights feedback patterns, follow-up
                questions, and product handoffs as experiences to discuss with
                a coach. It does not predict a career outcome.
              </desc>
              <path
                d="M75 132 H315 Q355 132 355 92 V72 Q355 44 390 44 H665 Q705 44 705 84 V164 Q705 203 746 203 H1113"
                fill="none"
                stroke="#48c4a0"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M355 92 V203 H524 Q565 203 565 164 V122"
                fill="none"
                stroke="#ed6956"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="78"
                cy="132"
                r="13"
                fill="#0b1930"
                stroke="#f3ca35"
                strokeWidth="6"
              />
              <circle
                cx="355"
                cy="92"
                r="9"
                fill="#0b1930"
                stroke="#48c4a0"
                strokeWidth="5"
              />
              <circle
                cx="705"
                cy="84"
                r="9"
                fill="#0b1930"
                stroke="#48c4a0"
                strokeWidth="5"
              />
              <circle
                cx="915"
                cy="203"
                r="9"
                fill="#0b1930"
                stroke="#48c4a0"
                strokeWidth="5"
              />
              <circle cx="1114" cy="203" r="13" fill="#f3ca35" />
              <g
                fill="#f7f8f6"
                fontFamily="var(--font-plus-jakarta), sans-serif"
                fontSize="15"
                fontWeight="700"
              >
                <text x="75" y="169">
                  CUSTOMER SUPPORT
                </text>
                <text x="1114" y="169" fill="#f3ca35" textAnchor="end">
                  UX RESEARCH?
                </text>
              </g>
              <g
                fill="#c1ccdc"
                fontFamily="ui-monospace, monospace"
                fontSize="11"
                letterSpacing="1"
                textAnchor="middle"
              >
                <text x="355" y="27">
                  NOTICE A PATTERN
                </text>
                <text x="705" y="25">
                  ASK A FOLLOW-UP
                </text>
                <text x="915" y="235">
                  SHARE WITH PRODUCT
                </text>
                <text x="444" y="226" fill="#ed9588">
                  ANOTHER THREAD TO EXPLORE
                </text>
              </g>
            </svg>

            <ol
              aria-label="Possible experience to explore"
              className="mt-6 border-l-4 border-[#48c4a0] pl-7 xl:hidden"
            >
              <li className="relative pb-6 before:absolute before:-left-[2.05rem] before:top-1 before:h-3 before:w-3 before:rounded-full before:border-[3px] before:border-[#0b1930] before:bg-[#f3ca35] before:ring-2 before:ring-[#f3ca35]">
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#9eacc0]">
                  Starting point
                </span>
                <span className="mt-1 block text-base font-semibold">
                  Customer support
                </span>
              </li>
              <li className="relative pb-6 before:absolute before:-left-[2.05rem] before:top-1 before:h-3 before:w-3 before:rounded-full before:border-[3px] before:border-[#0b1930] before:bg-[#48c4a0] before:ring-2 before:ring-[#48c4a0]">
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#9eacc0]">
                  Transfer point
                </span>
                <span className="mt-1 block text-base font-semibold">
                  Notice patterns in customer feedback
                </span>
              </li>
              <li className="relative pb-6 before:absolute before:-left-[2.05rem] before:top-1 before:h-3 before:w-3 before:rounded-full before:border-[3px] before:border-[#0b1930] before:bg-[#48c4a0] before:ring-2 before:ring-[#48c4a0]">
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#9eacc0]">
                  Transfer point
                </span>
                <span className="mt-1 block text-base font-semibold">
                  Ask a useful follow-up question
                </span>
              </li>
              <li className="relative before:absolute before:-left-[2.05rem] before:top-1 before:h-3 before:w-3 before:rounded-full before:border-[3px] before:border-[#0b1930] before:bg-[#f3ca35] before:ring-2 before:ring-[#f3ca35]">
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[#9eacc0]">
                  Possible direction
                </span>
                <span className="mt-1 block text-base font-semibold">
                  Explore UX research
                </span>
              </li>
            </ol>

            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-white/20 py-5">
              <Link
                id="start-chat"
                href="/chat"
                className="inline-flex min-h-12 w-fit items-center gap-5 bg-[#f3ca35] px-5 text-sm font-bold text-[#0b1930] hover:bg-[#ffe27a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ca35]"
              >
                Talk through a next move
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                href={`/chat?prompt=${encodeURIComponent(samplePrompt)}`}
                className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-[#c1ccdc] underline decoration-[#48c4a0] underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f3ca35]"
              >
                Try this example conversation
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <p className="max-w-[46ch] text-xs leading-5 text-[#b7c3d3]">
                This is an illustrative example, not a predicted route or
                guaranteed outcome.
              </p>
            </div>
          </figure>

          <section
            id="coaching-paths"
            aria-labelledby="coaching-paths-heading"
            className="scroll-mt-24 pb-12 pt-12 sm:pb-16 sm:pt-14"
          >
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="coaching-paths-heading"
                  className="text-balance text-2xl font-semibold tracking-[-0.03em] sm:text-3xl"
                >
                  Choose where to start.
                </h2>
                <p className="mt-2 max-w-[58ch] text-sm leading-6 text-[#b7c3d3]">
                  Bring a question about the next part of your working life.
                </p>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#9eacc0]">
                Conversations are saved to your workspace
              </p>
            </div>

            <nav
              aria-label="Career coaching topics"
              className="mt-7 border-y border-white/20"
            >
              {coachingPaths.map((path) => (
                <Link
                  key={path.title}
                  href={`/chat?prompt=${encodeURIComponent(path.prompt)}`}
                  className="group grid min-h-[82px] grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-white/15 py-4 last:border-b-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f3ca35] sm:grid-cols-[16px_minmax(180px,0.65fr)_minmax(0,1.35fr)_auto] sm:gap-5"
                >
                  <span
                    className="h-3 w-3 rounded-full border-[3px] border-[#48c4a0] group-hover:bg-[#48c4a0]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[#f7f8f6] group-hover:text-[#f3ca35]">
                    {path.title}
                  </span>
                  <span className="col-start-2 text-xs leading-5 text-[#b7c3d3] sm:col-start-3 sm:text-sm">
                    {path.description}
                  </span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="col-start-3 row-start-1 text-[#f3ca35] transition-transform group-hover:translate-x-1 motion-reduce:transition-none sm:col-start-4"
                  />
                </Link>
              ))}
            </nav>
          </section>
        </div>
      </main>
    </>
  );
}
