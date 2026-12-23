import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ConsultingCta } from "@/components/consulting-cta"
import { Scene, workCopy } from "@/components/site/scenes"
import { caseStudies, getCaseStudy, type CaseStudySection } from "@/lib/case-studies"

type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const study = getCaseStudy(slug)

  if (!study) {
    return {
      title: "Case Study Not Found | Asim Adnan",
    }
  }

  return {
    title: `${study.title} | Case Study`,
    description: study.summary,
    alternates: { canonical: `/case-studies/${study.slug}` },
    authors: [{ name: "Asim Adnan Eijaz", url: "/#about" }],
  }
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params
  const study = getCaseStudy(slug)

  if (!study) notFound()

  const nextStudy = caseStudies[(caseStudies.findIndex((item) => item.slug === study.slug) + 1) % caseStudies.length]

  const copy = workCopy[study.slug] ?? { line: study.hero, tone: "cobalt" }

  return (
    <article className="case">
      <header className={`case-head tone-${copy.tone}`}>
        <div>
          <h1>{study.title}</h1>
          <p>{copy.line}</p>
        </div>
        <Scene slug={study.slug} />
      </header>
      <div className="case-facts">
        <p>{study.hero}.</p>
        <dl>
          {[
            ["Client", study.client],
            ["Industry", study.industry],
            ["Year", study.year],
            ["Status", study.status],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
          <div>
            <dt>By</dt>
            <dd>
              <Link href="/#about" rel="author">
                Asim Adnan Eijaz
              </Link>
            </dd>
          </div>
        </dl>
      </div>
      {study.sections.map((section, index) => (
        <StudySection key={`${section.title}-${index}`} section={section} />
      ))}
      <div className="case-end">
        <ConsultingCta />
        <Link href={`/case-studies/${nextStudy.slug}`} className="case-next">
          <span>Next</span>
          {nextStudy.title}
        </Link>
      </div>
    </article>
  )
}

function StudySection({ section }: { section: CaseStudySection }) {
  return (
    <section className="case-section">
      <h2>{section.title}</h2>
      <div>
        {section.paragraphs?.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {section.bullets && (
          <ul>
            {section.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        {section.steps && (
          <ol>
            {section.steps.map((step) => (
              <li key={step.label}>
                <h3>{step.label}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        )}
        {section.closing && (
          <p className="case-closing">{section.closing}</p>
        )}
      </div>
    </section>
  )
}
