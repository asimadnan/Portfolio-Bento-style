"use client"
import Link from "next/link"
import type { CaseStudy } from "@/lib/case-studies"
import { Scene, workCopy } from "./scenes"

/** Rows on black. Pointing at one tears it out and holds its drawing up beside the pointer. */
export function WorkList({ studies }: { studies: Pick<CaseStudy, "slug" | "title" | "summary" | "industry" | "year">[] }) {
  function follow(event: React.PointerEvent<HTMLUListElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`)
  }
  return (
    <ul className="rows" onPointerMove={follow}>
      {studies.map((study) => {
        const copy = workCopy[study.slug] ?? { line: study.summary, tone: "cobalt" }
        return (
          <li key={study.slug}>
            <Link href={`/case-studies/${study.slug}`} className="row">
              <h3>{study.title}</h3>
              <p>{copy.line}</p>
              <svg viewBox="0 0 24 24" className="row-arrow" aria-hidden="true">
                <path d="M4 12h15m-6-6l6 6-6 6" />
              </svg>
            </Link>
            <div className={`peek tone-${copy.tone}`} aria-hidden="true">
              <Scene slug={study.slug} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
