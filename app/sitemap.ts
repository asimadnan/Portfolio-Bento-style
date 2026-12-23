import type { MetadataRoute } from "next"
import { base } from "./deep-dives/series"
import { allArticles } from "@/lib/articles"
import { caseStudies } from "@/lib/case-studies"
import { siteOrigin } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/services",
    "/case-studies",
    ...caseStudies.map((study) => `/case-studies/${study.slug}`),
    "/netflix",
    "/deep-dives",
    base,
  ]

  return [
    ...paths.map((path) => ({ url: new URL(path, siteOrigin).href })),
    ...allArticles.map((article) => ({
      url: siteOrigin + article.href,
      lastModified: article.updated,
    })),
  ]
}
