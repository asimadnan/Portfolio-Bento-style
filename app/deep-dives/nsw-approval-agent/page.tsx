import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { nswArticles } from "@/lib/articles"
import { author, personSchema, siteOrigin } from "@/lib/site"
import { base, SeriesParts, title } from "../series"

const description =
  "A three-part series on designing an AI agent for NSW development assessment: time-aware policy retrieval, document version graphs and multi-agent decisions with human sign-off."

export const metadata: Metadata = {
  title: `${title} | ${author.name}`,
  description,
  alternates: { canonical: base },
  openGraph: { title, description, url: base },
}

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "CreativeWorkSeries",
              name: title,
              description,
              url: siteOrigin + base,
              author: { "@id": personSchema["@id"] },
              hasPart: nswArticles.map((article) => ({
                "@type": "TechArticle",
                "@id": `${siteOrigin}${article.href}#article`,
                headline: article.title,
                url: siteOrigin + article.href,
                position: article.part,
              })),
            },
            personSchema,
          ],
        }}
      />
      <header className="page-head">
        <h1>{title}</h1>
        <p>
          Assessing a development application means checking a changing folder
          of documents against rules that also change. This series breaks that
          job into three systems: one for the rules, one for the application and
          one for the decision. A human planner signs off at the end.
        </p>
      </header>
      <section className="series">
        <SeriesParts />
      </section>
    </>
  )
}
