import Link from "next/link"
import { Marked, marked, Renderer } from "marked"
import { notFound } from "next/navigation"
import { parts, source, title } from "../../series"
import Reader from "../../reader"

type Props = { params: Promise<{ slug: string }> }
export function generateStaticParams() {
  return parts.map(({ slug }) => ({ slug }))
}
function article(slug: string) {
  const part = parts.find((p) => p.slug === slug)
  if (!part) notFound()
  const raw = source("0" + part.number + "-the-" + slug + ".md")
  const [, meta, body] = raw.match(/^---([\s\S]*?)\n---([\s\S]*)$/)!
  const description = meta.match(/^description: "(.*)"$/m)![1]
  const heading = meta.match(/^title: ".*? — (.*)"$/m)![1]
  return { part, description, heading, body }
}
export async function generateMetadata({ params }: Props) {
  const { part, description, heading } = article((await params).slug)
  return {
    alternates: { canonical: part.href },
    title: heading + " | Asim Adnan",
    description,
    openGraph: {
      type: "article",
      title: part.name,
      description,
      authors: ["Asim Adnan"],
    },
  }
}
export default async function Page({ params }: Props) {
  const { part, heading, body } = article((await params).slug)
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
  const markdown = body.replace(
    /^!\[(.*?)\]\((assets\/[\w-]+\.svg|source-pages\/[\w-]+\.png)\)\n\n\*(Figure [^\n]+)\*\n\n\*(Source: [^\n]+)\*/gm,
    (_, alt: string, file: string, caption: string, credit: string) =>
      '<figure><button type="button" class="diagram-svg" aria-label="Expand ' +
      caption.split(" —")[0] +
      '">' +
      (file.endsWith(".svg")
        ? source(file).replaceAll("\n", "")
        : marked.parseInline(`![${alt}](/deep-dives/${file})`)) +
      "<span>Expand ↗</span></button><figcaption>" +
      marked.parseInline(caption) +
      "<small>" +
      marked.parseInline(credit) +
      "</small></figcaption></figure>",
  )
  const html = parser.parse(markdown, { async: false })
  return (
    <div className="reading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "TechArticle",
            headline: heading,
            author: { "@type": "Person", name: "Asim Adnan" },
            isPartOf: { "@type": "CreativeWorkSeries", name: title },
          }),
        }}
      />
      <header>
        <Link href="/#writing" className="text-sm opacity-70 hover:underline">
          ← All deep dives
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-[#687e0d] dark:text-[#bfd852]">
          Part 0{part.number} / 03 · {part.name}
        </p>
        <h1 className="my-5 text-4xl leading-[1.08] font-medium md:text-5xl">
          {heading}
        </h1>
        <Link href="/deep-dives/nsw-approval-agent" className="hover:underline">
          {title}
        </Link>
        <p className="mt-4 text-sm opacity-65">
          Asim Adnan · {Math.ceil(body.trim().split(/\s+/).length / 210)} min
          read
        </p>
      </header>
      <Reader sections={sections}>
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </Reader>
      <footer className="flex flex-wrap justify-between gap-5 border-t border-current/20 pt-7">
        {parts
          .filter((p) => p !== part)
          .map((p) => (
            <a className="hover:underline" key={p.href} href={p.href}>
              {p.number < part.number ? "← " : ""}Part {p.number} · {p.name}
              {p.number > part.number ? " →" : ""}
            </a>
          ))}
      </footer>
    </div>
  )
}
