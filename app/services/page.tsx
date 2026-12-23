import type { Metadata } from "next"
import Link from "next/link"
import { JsonLd } from "@/components/json-ld"
import { Cockatoo } from "@/components/site/cockatoo"
import { Jobs } from "@/components/site/jobs"
import { WorkTile } from "@/components/site/work-tile"
import { Worth } from "@/components/site/worth"
import { caseStudies } from "@/lib/case-studies"
import { consultingSteps } from "@/lib/consulting"
import { author, bookingHref, personSchema, siteOrigin } from "@/lib/site"

const description =
  "AI agents for companies of 10–50 people, built to save time or bring in money. We find the job, do the sums, then build it, aiming for 2–5 times what you put in."

export const metadata: Metadata = {
  title: `AI Agents for Small Companies | ${author.name}`,
  description,
  alternates: { canonical: "/services" },
  openGraph: {
    title: "AI that pays for itself",
    description,
    url: "/services",
  },
}

const goodFit = [
  "You have 10–50 people, and good ones are stuck doing repeat work.",
  "You know AI could help, but not where it would pay off.",
  "You tried a tool or a pilot and it never became part of the week.",
  "You have years of data and customers you’re not making the most of.",
]

const questions = [
  {
    question: "What is an AI agent?",
    answer:
      "Software that can take on a whole job, not just answer a question. It reads what it’s given, uses your tools, does the steps and checks with a person when it matters.",
  },
  {
    question: "What can you build?",
    answer:
      "Almost any job that runs on information: sales, marketing, customer support, finance, operations, research or creative work. It can be as dull as data entry or as unusual as an AI avatar that presents your videos.",
  },
  {
    question: "Will it really pay for itself?",
    answer:
      "That’s the target, not a guarantee. We estimate the value before building and aim for 2–5 times what you put in. Afterwards we measure what came back. If the estimate doesn’t stack up, I’ll tell you before you spend money on a build.",
  },
  {
    question: "What happens on the free first call?",
    answer:
      "We look at how your company runs, where time goes and where money is being missed. The aim is to find a few jobs an agent could do. It costs nothing, and you don’t have to go further.",
  },
  {
    question: "Do we need to know what we want first?",
    answer:
      "No. Finding it is what the first call is for. If you already have an idea, we test it against the alternatives.",
  },
  {
    question: "What happens after it’s live?",
    answer:
      "We compare the results with the estimate. You can keep me on to improve it and build the next one, or stop there.",
  },
]

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              "@id": `${siteOrigin}/services#service`,
              name: "AI agents for companies of 10–50 people",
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

      <section className="opening">
        <Cockatoo />
        <h1>
          AI that pays <span>for itself.</span>
        </h1>
        <div className="opening-foot">
          <p>
            I build AI agents for companies of 10–⁠50 people. They save you
            time or bring in money, and the target is 2–5 times what you put in.
          </p>
          <div className="actions">
            <a href={bookingHref} className="button">
              Book a free call
            </a>
            <a href="#how-it-works" className="link">
              How it works
            </a>
          </div>
        </div>
      </section>

      <section id="worth" className="sums">
        <h2>
          Is it <em>worth it?</em>
        </h2>
        <p>
          Think of one job your team repeats every week. Put in your own
          numbers.
        </p>
        <Worth />
      </section>

      <section className="board">
        <h2>What would you hand over first?</h2>
        <Jobs />
      </section>

      <section id="how-it-works" className="steps">
        <h2>We do the sums before we build anything.</h2>
        <ol>
          {consultingSteps.map((step) => (
            <li key={step.title} data-reveal>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="fit">
        <h2>Sound familiar?</h2>
        <ul>
          {goodFit.map((item) => (
            <li key={item} data-reveal>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="work work-page">
        <div className="work-head">
          <h2>Systems I’ve helped build.</h2>
          <Link href="/case-studies" className="link">
            All case studies
          </Link>
        </div>
        <div className="tiles tiles-three">
          {caseStudies.slice(0, 3).map((study) => (
            <WorkTile key={study.slug} study={study} />
          ))}
        </div>
      </section>

      <section className="questions">
        <h2>Fair questions.</h2>
        <dl>
          {questions.map(({ question, answer }) => (
            <div key={question}>
              <dt>{question}</dt>
              <dd>{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
