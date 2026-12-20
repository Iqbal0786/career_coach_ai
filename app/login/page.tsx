import Link from "next/link";
import { AuthForm } from "@/components/AuthForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="min-h-screen bg-[#f7f8f6] text-[#0b1930] lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)]">
      <a
        href="#account-access"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:not-sr-only focus:bg-[#f3ca35] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[#0b1930]"
      >
        Skip to account access
      </a>

      <section className="flex min-h-[280px] flex-col bg-[#0b1930] px-5 pb-8 pt-5 text-[#f7f8f6] sm:min-h-[320px] sm:px-8 sm:pb-10 lg:min-h-screen lg:px-12 lg:py-8 xl:px-16">
        <Link
          href="/"
          aria-label="Career Coach home"
          className="inline-flex min-h-11 w-fit items-center gap-3 font-sans text-sm font-bold tracking-[-0.03em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3ca35]"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-[#f3ca35] font-mono text-[10px] font-bold text-[#f3ca35]">
            CC
          </span>
          <span>Career Coach</span>
        </Link>

        <div className="mx-auto mt-7 w-full max-w-[580px] lg:my-auto lg:pb-10">
          <h1 className="max-w-[16ch] text-3xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-4xl">
            A place to think through what&apos;s next.
          </h1>
          <p className="mt-4 max-w-[52ch] text-sm leading-6 text-[#c1ccdc] sm:text-base sm:leading-7">
            Bring a career decision, an interview question, or a resume you want
            feedback on.
          </p>

          <div className="mt-7 max-w-[500px]">
            <svg
              aria-hidden="true"
              className="h-auto w-full"
              viewBox="0 0 500 54"
              fill="none"
            >
              <path
                d="M12 27H150C166 27 174 19 190 19H330C346 19 354 35 370 35H488"
                stroke="#48c4a0"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M190 19V44H270"
                stroke="#ed6956"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="13" cy="27" r="7" fill="#f3ca35" />
              <circle
                cx="190"
                cy="19"
                r="6"
                fill="#0b1930"
                stroke="#48c4a0"
                strokeWidth="3"
              />
              <circle
                cx="370"
                cy="35"
                r="6"
                fill="#0b1930"
                stroke="#48c4a0"
                strokeWidth="3"
              />
              <circle cx="488" cy="35" r="7" fill="#f3ca35" />
            </svg>
            <div className="mt-2 grid grid-cols-3 gap-3 font-mono text-[10px] uppercase leading-4 tracking-[0.08em] text-[#b7c3d3]">
              <span>Your experience</span>
              <span className="text-center">Questions</span>
              <span className="text-right">Next steps</span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="account-access"
        aria-label="Account access"
        className="flex min-h-[520px] items-center justify-center px-5 py-10 sm:px-8 lg:min-h-screen lg:px-12"
      >
        <div className="w-full max-w-[420px]">
          <AuthForm nextPath={next} />
        </div>
      </section>
    </main>
  );
}
