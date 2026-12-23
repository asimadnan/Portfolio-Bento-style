import saved from "@/data/medium.json"
import { allArticles } from "@/lib/articles"

export type MediumPost = { title: string; url: string; published: string }

const feed = "https://medium.com/feed/@asimadnan"
const idOf = (url: string) => url.match(/([0-9a-f]{10,12})$/)?.[1] ?? url

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" }

function parse(xml: string): MediumPost[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const read = (tag: string) =>
      item
        .match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1]
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1")
        .replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => entities[name])
        .trim()
    const title = read("title")
    const url = read("link")?.split("?")[0]
    const date = new Date(read("pubDate") ?? "")
    if (!title || !url?.startsWith("https://medium.com/") || Number.isNaN(date.getTime())) return []
    return [{ title, url, published: date.toISOString().slice(0, 10) }]
  })
}

/**
 * Medium articles, newest first, without the ones that have a page on this site.
 * The feed only holds the latest ten, so data/medium.json keeps the older ones
 * and covers for the feed when Medium can't be reached.
 */
export async function getMediumPosts(): Promise<MediumPost[]> {
  let latest: MediumPost[] = []
  try {
    const response = await fetch(feed, {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(5000),
    })
    if (response.ok) latest = parse(await response.text())
  } catch {
    // The saved list below still renders.
  }
  const here = new Set(allArticles.flatMap(({ medium }) => medium ?? []))
  const posts = new Map([...saved, ...latest].map((post) => [idOf(post.url), post]))
  return [...posts]
    .filter(([id]) => !here.has(id))
    .map(([, post]) => post)
    .sort((a, b) => b.published.localeCompare(a.published))
}
