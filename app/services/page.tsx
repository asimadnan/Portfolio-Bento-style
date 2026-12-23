import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Check } from "lucide-react"
import { JsonLd } from "@/components/json-ld"
import { caseStudies } from "@/lib/case-studies"
import { consultingSteps } from "@/lib/consulting"
import { author, discoveryHref, personSchema, siteOrigin } from "@/lib/site"

const description =
  "An AI team on retainer for companies of 10–50 people. Start with a discovery session to find high-value AI use cases, then take the one you choose to production."

export const metadata: Metadata = {
  title: `AI Team on Retainer for Small Companies | ${author.name}`,
  description,
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Your AI team, on retainer",
    description,
    url: "/services",
  },
}

const goodFit = [
  "You have 10–50 people and no in-house AI team.",
  "You can see where AI might help, but not which use case to start with.",
  "You have tried a demo or pilot that never became part of daily work.",
  "You want someone to own the engineering through to production.",
]

const questions = [
  {
    question: "What is an AI team on retainer?",
    answer:
      "It is ongoing AI engineering for your company without hiring an in-house team. I work with you to choose use cases, build them, put them into production and keep improving them.",
  },
  {
    question: "What happens in the discovery session?",
    answer:
      "We look at how your team works, where time is lost and what data is available. The aim is a shortlist of high-value use cases, so you can choose what to build first.",
  },
  {
    question: "Do we need to know our use case first?",
    answer:
      "No. Finding it is what the discovery session is for. If you already have one in mind, we test it against the alternatives.",
  },
  {
    question: "What kinds of systems do you build?",
    answer:
      "AI agents, knowledge assistants, document and data pipelines, and automated reporting. The case studies on this site show examples of each.",
  },
]

const heading = "text-3xl font-medium leading-tight md:text-4xl"
const card =
  "rounded-lg border border-black/12 bg-white/65 p-6 dark:border-white/12 dark:bg-white/6"
const muted = "text-black/68 dark:text-white/66"

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-20 md:px-12 lg:px-16">
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              "@id": `${siteOrigin}/services#service`,
              name: "AI team on retainer",
              serviceType: "AI consulting and engineering",
              description,
              url: `${siteOrigin}/services`,
              provider: { "@id": personSchema["@id"] },
              audience: {
                "@type": "BusinessAudience",
                audienceType: "Companies with 10–50 employees",
                numberOfEmployees: {
                  "@type": "QuantitativeValue",
                  minValue: 10,
                  maxValue: 50,
                },
              },
            },
            personSchema,
          ],
        }}
      />

      <section className="py-12 md:py-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#687e0d] dark:text-[#bfd852]">
          AI consulting for companies of 10–50 people
        </p>
        <h1 className="mt-4 max-w-[850px] text-[clamp(2.6rem,6vw,5rem)] font-medium leading-[0.98]">
          Your AI team, on retainer<span className="text-[#9bb627]">.</span>
        </h1>
        <p className={`mt-6 max-w-[680px] text-lg leading-8 ${muted}`}>
          Get AI use cases into production without building an in-house AI team.
          We start with a discovery session to find the ones worth building,
          then I build the one you choose.
        </p>
        <div className="mt-7 flex flex-wrap gap-4">
          <a
            href={discoveryHref}
            className="inline-flex items-center gap-4 rounded bg-[#080b0c] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#9bb627] hover:text-black dark:bg-white dark:text-black"
          >
            Book a discovery session <ArrowRight size={16} />
          </a>
          <a
            href="#how-it-works"
            className="inline-flex items-center rounded border border-black/20 px-7 py-4 text-sm font-semibold transition hover:border-[#9bb627] dark:border-white/25"
          >
            How it works
          </a>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-current/15 py-12">
        <h2 className={heading}>How it works</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {consultingSteps.map((step, index) => (
            <li key={step.title} className={card}>
              <span className="text-sm font-bold text-[#687e0d] dark:text-[#bfd852]">
                {index + 1}
              </span>
              <h3 className="mt-3 text-lg font-bold leading-6">{step.title}</h3>
              <p className={`mt-3 text-sm leading-6 ${muted}`}>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-8 border-t border-current/15 py-12 lg:grid-cols-2">
        <h2 className={`max-w-[440px] ${heading}`}>
          This is a good fit if any of these sound familiar
        </h2>
        <ul className="grid gap-4">
          {goodFit.map((item) => (
            <li key={item} className="flex gap-4 text-base leading-7">
              <Check size={20} className="mt-1 shrink-0 text-[#82951f]" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-current/15 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className={heading}>Production systems I’ve helped build</h2>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-3 text-sm font-semibold hover:text-[#82951f]"
          >
            View all case studies <ArrowRight size={15} />
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {caseStudies.slice(0, 3).map((study) => (
            <Link
              key={study.slug}
              href={`/case-studies/${study.slug}`}
              className={`${card} transition hover:-translate-y-1 hover:shadow-xl`}
            >
              <h3 className="text-lg font-bold leading-6">{study.title}</h3>
              <p className={`mt-3 text-sm leading-6 ${muted}`}>
                {study.summary}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-8 border-t border-current/15 py-12 lg:grid-cols-2">
        <h2 className={heading}>Common questions</h2>
        <div className="grid gap-7">
          {questions.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="text-lg font-bold leading-6">{question}</h3>
              <p className={`mt-2 text-base leading-7 ${muted}`}>{answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-transparent bg-[#070b0c] p-8 dark:border-white/15 text-white md:p-10">
        <h2 className={heading}>Start with a discovery session</h2>
        <p className="mt-4 max-w-[620px] text-base leading-7 text-white/75">
          Email me with what your company does, roughly how many people you have
          and the work you would most like to speed up.
        </p>
        <a
          href={discoveryHref}
          className="mt-6 inline-flex items-center gap-4 rounded bg-white px-7 py-4 text-sm font-semibold text-black transition hover:bg-[#c7df57]"
        >
          Email {author.email} <ArrowRight size={16} />
        </a>
      </section>
    </div>
  )
}
