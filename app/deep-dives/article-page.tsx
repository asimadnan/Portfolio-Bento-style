import { readFileSync } from "node:fs"
import type { Metadata } from "next"
import Link from "next/link"
import { Marked, marked, Renderer } from "marked"
import { ConsultingCta } from "@/components/consulting-cta"
import { JsonLd } from "@/components/json-ld"
import { formatDate, type Article } from "@/lib/articles"
import { author, personSchema, siteOrigin } from "@/lib/site"
import Reader from "./reader"

type SeriesLink = { title: string; href: string; articles: Article[] }

export function articleMetadata(article: Article): Metadata {
  return {
    alternates: { canonical: article.href },
    title: `${article.title} | ${author.name}`,
    description: article.description,
    authors: [{ name: author.name, url: siteOrigin }],
    openGraph: {
      type: "article",
      url: article.href,
      title: article.title,
      description: article.description,
      publishedTime: article.published,
      modifiedTime: article.updated,
      authors: [author.name],
      tags: article.topics,
    },
  }
}

function render(article: Article) {
  const sections: { id: string; label: string }[] = []
  const parser = new Marked({
    renderer: {
      heading({ depth, text, tokens }) {
        const id = "section-" + (sections.length + 1)
        if (depth === 2)
          sections.push({ id, label: text.replace(/[*_`]/g, "") })
        return (
          "<h" +
          depth +
          (depth === 2 ? ' id="' + id + '"' : "") +
          ">" +
          this.parser.parseInline(tokens) +
          "</h" +
          depth +
          ">"
        )
      },
      code(token) {
        return (
          '<div class="snippet"><button type="button">Copy</button>' +
          new Renderer().code(token) +
          "</div>"
        )
      },
    },
  })
  // Only trusted local Markdown and authored SVG files are inlined.
  const markdown = article.body.replace(
    /^!\[(.*?)\]\((assets\/[\w-]+\.svg|source-pages\/[\w-]+\.png)\)\n\n\*(Figure [^\n]+)\*\n\n\*(Source: [^\n]+)\*/gm,
    (_, alt: string, file: string, caption: string, credit: string) =>
      '<figure><button type="button" class="diagram-svg" aria-label="Expand ' +
      caption.split(" —")[0] +
      '">' +
      (file.endsWith(".svg")
        ? readFileSync(
            `${process.cwd()}/content/${article.folder}/${file}`,
            "utf8",
          ).replaceAll("\n", "")
        : marked.parseInline(`![${alt}](/deep-dives/${file})`)) +
      "<span>Expand ↗</span></button><figcaption>" +
      marked.parseInline(caption) +
      "<small>" +
      marked.parseInline(credit) +
      "</small></figcaption></figure>",
  )
  return { html: parser.parse(markdown, { async: false }), sections }
}

export function ArticlePage({
  article,
  series,
}: {
  article: Article
  series?: SeriesLink
}) {
  const { html, sections } = render(article)
  const url = siteOrigin + article.href
  const words = article.body.trim().split(/\s+/).length
  const crumbs = [
    { name: "Deep dives", href: "/deep-dives" },
    ...(series ? [{ name: series.title, href: series.href }] : []),
    { name: article.title, href: article.href },
  ]

  return (
    <div className="reading">
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "TechArticle",
              "@id": `${url}#article`,
              mainEntityOfPage: url,
              headline: article.title,
              description: article.description,
              image: `${url}/opengraph-image`,
              datePublished: article.published,
              dateModified: article.updated,
              keywords: article.topics,
              wordCount: words,
              inLanguage: "en-AU",
              author: { "@id": personSchema["@id"] },
              publisher: { "@id": personSchema["@id"] },
              ...(series && {
                isPartOf: {
                  "@type": "CreativeWorkSeries",
                  name: series.title,
                  url: siteOrigin + series.href,
                },
                position: article.part,
              }),
            },
            personSchema,
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((crumb, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: crumb.name,
                item: siteOrigin + crumb.href,
              })),
            },
          ],
        }}
      />
      <header>
        <Link
          href="/deep-dives"
          className="text-sm opacity-70 hover:underline"
        >
          ← All deep dives
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-[#687e0d] dark:text-[#bfd852]">
          {series
            ? `Part ${article.part} of ${series.articles.length} · ${article.partTitle}`
            : article.topics[0]}
        </p>
        <h1 className="my-5 text-4xl leading-[1.08] font-medium md:text-5xl">
          {article.title}
        </h1>
        {series && (
          <Link href={series.href} className="hover:underline">
            Series: {series.title}
          </Link>
        )}
        <p className="mt-4 text-sm opacity-75">
          By{" "}
          <a href="#author" rel="author" className="underline underline-offset-4">
            {author.name}
          </a>{" "}
          · Published{" "}
          <time dateTime={article.published}>
            {formatDate(article.published)}
          </time>
          {article.updated !== article.published && (
            <>
              {" "}
              · Updated{" "}
              <time dateTime={article.updated}>
                {formatDate(article.updated)}
              </time>
            </>
          )}{" "}
          · {Math.ceil(words / 210)} min read
        </p>
      </header>
      <section
        aria-labelledby="takeaways"
        className="mt-9 rounded-lg border border-current/15 bg-white/65 p-6 dark:bg-white/6"
      >
        <h2 id="takeaways" className="!text-xl font-medium">
          Key takeaways
        </h2>
        <ul className="mt-3 text-base leading-7">
          {article.takeaways.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <Reader sections={sections}>
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </Reader>
      <section
        id="author"
        aria-label="About the author"
        className="mb-8 border-t border-current/20 pt-7"
      >
        <p className="text-lg font-medium">About {author.name}</p>
        <p className="mt-2 leading-7 opacity-80">{author.bio}</p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
          {author.profiles.map((profile) => (
            <a
              key={profile.href}
              href={profile.href}
              rel="me"
              className="underline underline-offset-4"
            >
              {profile.label}
            </a>
          ))}
        </p>
      </section>
      <ConsultingCta />
      {series && (
        <footer className="mt-10 flex flex-wrap justify-between gap-5 border-t border-current/20 pt-7">
          {series.articles
            .filter((other) => other.slug !== article.slug)
            .map((other) => (
              <Link
                className="hover:underline"
                key={other.href}
                href={other.href}
              >
                {other.part! < article.part! ? "← " : ""}Part {other.part} ·{" "}
                {other.partTitle}
                {other.part! > article.part! ? " →" : ""}
              </Link>
            ))}
        </footer>
      )}
    </div>
  )
}
