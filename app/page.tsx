import type { Metadata } from "next"
import Link from "next/link"
import { JsonLd } from "@/components/json-ld"
import { Blinds } from "@/components/site/blinds"
import { Broke } from "@/components/site/broke"
import { Hero } from "@/components/site/hero"
import { Jobs } from "@/components/site/jobs"
import { MediumList } from "@/components/site/medium-list"
import { Pull } from "@/components/site/pull"
import Shell from "@/components/site/shell"
import { Socials } from "@/components/site/socials"
import { WorkList } from "@/components/site/work-list"
import { allArticles, formatDate } from "@/lib/articles"
import { caseStudies } from "@/lib/case-studies"
import { author, personSchema, siteOrigin } from "@/lib/site"

export const metadata: Metadata = {
  title: "Asim Adnan Eijaz | AI Engineer in Sydney, Australia",
  description:
    "Asim Adnan Eijaz is a senior applied AI engineer in Sydney, Australia. He helps companies of 10–50 people put AI agents to work that save time or bring in money.",
  alternates: { canonical: "/" },
}

const climb = [0.5, 0.28, 0.4, 0.12, 0, 0.2, 0.08, 0.34, 0.22, 0.48]

export default function Page() {
  return (
    <Shell home>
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

      <Hero />
      <Pull />

      <section id="work" className="dark-work">
        <div className="dark-head">
          <h2>
            Work that went <em>to work.</em>
          </h2>
          <p>Systems I’ve built or helped build, from executive reports to AI avatar videos.</p>
        </div>
        <WorkList studies={caseStudies} />
      </section>

      <section id="services" className="offer" data-progress="pass">
        <div className="climb" aria-hidden="true">
          {climb.map((delay, i) => (
            <i key={i} style={{ "--d": delay } as React.CSSProperties} />
          ))}
        </div>
        <h2 className="giant" data-reveal>
          AI that pays <span>for itself.</span>
        </h2>
        <div className="offer-intro">
          <p>
            I build AI agents for companies of 10–⁠50 people, in any industry.
            Each one has to save you time or bring in money. The target is 2–⁠5
            times what you put in. If the sums don’t work, we don’t build it.
          </p>
          <Link href="/services#worth" className="button">
            Work out what it’s worth
          </Link>
        </div>
        <h3 className="offer-ask">What would you hand over first?</h3>
        <Jobs />
        <h3 className="offer-ask">How it goes.</h3>
        <p className="pen">psst, pull a cord</p>
        <Blinds />
      </section>

      <section id="writing" className="writing">
        <Broke />
        <ul className="essays">
          {allArticles.slice(0, 5).map((article) => (
            <li key={article.href}>
              <Link href={article.href}>
                <h3>{article.title}</h3>
                <p>{article.takeaways[0]}</p>
                <time dateTime={article.published}>
                  {formatDate(article.published)}
                </time>
              </Link>
            </li>
          ))}
        </ul>
        <MediumList limit={4} />
      </section>

      <section id="about" className="about">
        <div className="about-words">
          <h2>
            Hi, I’m <em>Asim.</em>
          </h2>
          <p>
            I work across discovery, design and delivery. My background spans
            software engineering, data science and applied AI research.
          </p>
          <p>
            I currently work as a Senior Applied AI Engineer at Stockland. My
            consulting is independent.
          </p>
          <p className="about-belief">
            I’d rather talk you out of a bad idea than build you an impressive
            one nobody uses.
          </p>
          <p className="about-links">
            <a href="https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0278988">
              Published research
            </a>
            <a href="https://digitalhealthcrc.com/talent-hub/asim-adnan-eijaz/">
              Digital Health CRC profile
            </a>
          </p>
          <Socials />
        </div>
      </section>
    </Shell>
  )
}
