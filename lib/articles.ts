import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

export type Article = {
  title: string
  description: string
  slug: string
  published: string
  updated: string
  topics: string[]
  takeaways: string[]
  /** Medium post id, used to leave the copy out of the Medium list. */
  medium?: string
  series?: string
  part?: number
  partTitle?: string
  /** Folder under content/ that holds this article and its assets. */
  folder: string
  href: string
  body: string
}

const root = join(process.cwd(), "content")
const isDate = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value))
const isText = (value: unknown) => typeof value === "string" && value.length > 0
const isList = (value: unknown, min: number, max: number) =>
  Array.isArray(value) &&
  value.length >= min &&
  value.length <= max &&
  value.every(isText)

// Each frontmatter line is `key: <JSON value>`, which is also valid YAML.
// Anything missing or malformed throws, so a bad article fails the build.
function parse(folder: string, file: string, basePath: string): Article {
  const where = `content/${folder}/${file}`
  const match = readFileSync(join(root, folder, file), "utf8").match(
    /^---\n([\s\S]*?)\n---\n([\s\S]*)$/,
  )
  if (!match) throw new Error(`${where}: missing frontmatter`)

  const meta: Record<string, unknown> = {}
  for (const line of match[1].split("\n")) {
    const split = line.indexOf(": ")
    try {
      meta[line.slice(0, split)] = JSON.parse(line.slice(split + 2))
    } catch {
      throw new Error(`${where}: frontmatter value is not valid JSON: ${line}`)
    }
  }

  const problems = [
    ...["title", "description", "slug"]
      .filter((key) => !isText(meta[key]))
      .map((key) => `${key} is required`),
    ...["published", "updated"]
      .filter((key) => !isDate(meta[key]))
      .map((key) => `${key} must be a YYYY-MM-DD date`),
    ...(isList(meta.topics, 1, 5) ? [] : ["topics needs 1–5 entries"]),
    ...(isList(meta.takeaways, 3, 5) ? [] : ["takeaways needs 3–5 entries"]),
    ...(String(meta.updated) < String(meta.published)
      ? ["updated is earlier than published"]
      : []),
    ...(file.endsWith(`${meta.slug}.md`)
      ? []
      : ["file name must end with the slug"]),
  ]
  if (problems.length) throw new Error(`${where}: ${problems.join("; ")}`)

  return {
    ...(meta as Omit<Article, "folder" | "href" | "body">),
    folder,
    href: `${basePath}/${meta.slug}`,
    body: match[2],
  }
}

function load(folder: string, basePath: string) {
  if (!existsSync(join(root, folder))) return []
  return readdirSync(join(root, folder))
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => parse(folder, file, basePath))
}

export const nswArticles = load("nsw", "/deep-dives/nsw-approval-agent")

export const standaloneArticles = load("articles", "/deep-dives").sort((a, b) =>
  b.published.localeCompare(a.published),
)

export const allArticles = [...standaloneArticles, ...nswArticles]

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
}
