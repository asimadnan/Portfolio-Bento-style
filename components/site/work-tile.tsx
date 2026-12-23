import Link from "next/link"
import type { CaseStudy } from "@/lib/case-studies"
import { Scene, workCopy } from "./scenes"

export function WorkTile({ study }: { study: CaseStudy }) {
  const copy = workCopy[study.slug] ?? { line: study.summary, tone: "cobalt" }
  return (
    <Link
      href={`/case-studies/${study.slug}`}
      className={`tile tone-${copy.tone}`}
      data-reveal
    >
      <Scene slug={study.slug} />
      <div className="tile-words">
        <h3>{copy.line}</h3>
        <p>{study.title}</p>
      </div>
    </Link>
  )
}
