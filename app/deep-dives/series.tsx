import { readFileSync } from "node:fs"
import Link from "next/link"
import { Broke } from "@/components/site/broke"
import { MediumList } from "@/components/site/medium-list"
import { formatDate, standaloneArticles } from "@/lib/articles"

export const base = "/deep-dives/nsw-approval-agent"
export const title = "How I’d Build an AI Development Approval Agent for NSW"
export const parts = [
  {
    slug: "rulebook-engine",
    name: "The Rulebook Engine",
    image: "1-1-system-decomposition",
    intro:
      "Turn planning documents into time-aware rules and deterministic spatial checks.",
  },
  {
    slug: "application-registrar",
    name: "The Application Registrar",
    image: "2-2-version-graph",
    intro:
      "Resolve conflicting drawings across 38 files with a version graph for each sheet.",
  },
  {
    slug: "decision-engine",
    name: "The Decision Engine",
    image: "3-3-assessment-room",
    intro:
      "Test each control, assess possible conditions and leave sign-off with a human planner.",
  },
].map((part, i) => ({ ...part, number: i + 1, href: base + "/" + part.slug }))

function source(file: string) {
  return readFileSync(process.cwd() + "/content/nsw/" + file, "utf8")
}

export function SeriesParts() {
  return (
    <div className="parts">
      {parts.map((part) => (
        <Link key={part.slug} href={part.href} className="part">
          <div
            aria-hidden="true"
            className="diagram-svg"
            dangerouslySetInnerHTML={{
              __html: source("assets/fig-" + part.image + ".svg"),
            }}
          />
          <h3>{part.name}</h3>
          <p>{part.intro}</p>
        </Link>
      ))}
    </div>
  )
}

export function Series() {
  return (
    <>
      <header className="page-head">
        <Broke as="h1" />
        <p>
          My writing, in one place. The deep dives live here. The
          shorter pieces are on Medium.
        </p>
        <nav className="jump" aria-label="On this page">
          <a href="#deep-dives">Deep dives</a>
          <a href="#medium">On Medium</a>
        </nav>
      </header>
      <div id="deep-dives" />
      {standaloneArticles.length > 0 && (
        <section className="writing writing-page" aria-label="Articles">
          <ul className="essays">
            {standaloneArticles.map((article) => (
              <li key={article.slug}>
                <Link href={article.href}>
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <time dateTime={article.published}>
                    {formatDate(article.published)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="series">
        <h2>
          <Link href={base}>{title}</Link>
        </h2>
        <p>A series in three parts.</p>
        <SeriesParts />
      </section>
      <div className="writing writing-page">
        <MediumList />
      </div>
    </>
  )
}
