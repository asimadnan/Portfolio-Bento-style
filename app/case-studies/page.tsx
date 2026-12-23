import { WorkTile } from "@/components/site/work-tile"
import { caseStudies } from "@/lib/case-studies"

export const metadata = {
  title: "Case Studies | Asim Adnan Eijaz",
  description:
    "AI systems Asim Adnan Eijaz has built or helped build, from an AI social media agent to executive reporting and governed knowledge assistants.",
  alternates: { canonical: "/case-studies" },
}

export default function CaseStudiesPage() {
  return (
    <>
      <header className="page-head">
        <h1>
          Built for the day <span>after the demo.</span>
        </h1>
        <p>
          Each case study covers the problem, how the system works, how it was
          kept trustworthy and what changed.
        </p>
      </header>
      <section className="work work-page" aria-label="Case studies">
        <div className="tiles">
          {caseStudies.map((study) => (
            <WorkTile key={study.slug} study={study} />
          ))}
        </div>
      </section>
    </>
  )
}
