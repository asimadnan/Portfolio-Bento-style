import { readFileSync } from "node:fs"
import { ArrowRight } from "lucide-react"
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
    <div className="mt-6 grid gap-6 md:grid-cols-3">
      {parts.map((part) => (
        <a
          key={part.slug}
          href={part.href}
          className="flex flex-col overflow-hidden rounded-lg border border-current/12 bg-white/65 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:bg-white/6"
        >
          <div
            aria-hidden="true"
            className="diagram-svg flex items-center justify-center border-b border-current/10 bg-white dark:bg-[#0c1319]"
            dangerouslySetInnerHTML={{
              __html: source("assets/fig-" + part.image + ".svg"),
            }}
          />
          <div className="flex flex-1 flex-col p-5">
            <h4 className="text-xl font-medium">{part.name}</h4>
            <p className="mt-2 mb-5 text-sm leading-relaxed opacity-75">
              {part.intro}
            </p>
            <span className="mt-auto inline-flex items-center gap-3 text-sm font-semibold">
              Read Part {part.number} <ArrowRight size={15} />
            </span>
          </div>
        </a>
      ))}
    </div>
  )
}

export function Series({ index = false }: { index?: boolean }) {
  const Heading = index ? "h1" : "h2"
  return (
    <section
      id="writing"
      className="mx-auto max-w-[1440px] px-6 py-10 md:px-12 lg:px-16"
    >
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#687e0d] dark:text-[#bfd852]">
        Technical deep dives
      </p>
      <Heading className="mt-3 text-3xl font-medium md:text-4xl">
        How I design AI systems.
      </Heading>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-current/15 pt-6">
        <div>
          <p className="mb-2 font-mono text-xs uppercase tracking-widest opacity-65">
            Featured series · 03 parts
          </p>
          <h3 className="text-xl font-medium md:text-2xl">{title}</h3>
        </div>
        <a
          className="inline-flex items-center gap-3 text-sm font-semibold hover:text-[#839b18]"
          href={parts[0].href}
        >
          Start reading <ArrowRight size={16} />
        </a>
      </div>
      <SeriesParts />
      {standaloneArticles.length > 0 && (
        <div className="mt-12 border-t border-current/15 pt-6">
          <h3 className="text-xl font-medium md:text-2xl">Articles</h3>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            {(index ? standaloneArticles : standaloneArticles.slice(0, 3)).map(
              (article) => (
                <a
                  key={article.slug}
                  href={article.href}
                  className="rounded-lg border border-current/12 bg-white/65 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:bg-white/6"
                >
                  <time
                    dateTime={article.published}
                    className="text-xs opacity-65"
                  >
                    {formatDate(article.published)}
                  </time>
                  <h4 className="mt-2 text-xl font-medium">{article.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed opacity-75">
                    {article.description}
                  </p>
                </a>
              ),
            )}
          </div>
        </div>
      )}
    </section>
  )
}
