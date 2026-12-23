import type { Metadata } from "next"
import { JsonLd } from "@/components/json-ld"
import { allArticles } from "@/lib/articles"
import { author, personSchema, siteOrigin } from "@/lib/site"
import { Series } from "./deep-dives/series"
import "./deep-dives/diagrams.css"
import HomePage from "./home-page"

export const metadata: Metadata = {
  title: "Asim Adnan Eijaz | AI Engineer in Sydney, Australia",
  description: "Asim Adnan Eijaz is a senior applied AI engineer in Sydney, Australia. He builds production AI agents and data systems, and offers an AI team on retainer for companies of 10–50 people.",
  alternates: { canonical: "/" },
}

const articleTitles = allArticles.map(({ title }) => title)

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebSite",
              name: author.name,
              url: siteOrigin,
              publisher: { "@id": personSchema["@id"] },
            },
            personSchema,
          ],
        }}
      />
      <HomePage articleTitles={articleTitles}><Series /></HomePage>
    </>
  )
}
