import type { MetadataRoute } from "next"
import { parts } from "./deep-dives/series"
import { caseStudies } from "@/lib/case-studies"
import { siteOrigin } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/case-studies",
    ...caseStudies.map((study) => `/case-studies/${study.slug}`),
    "/netflix",
    "/deep-dives",
    ...parts.map(({ href }) => href),
  ]

  return paths.map((path) => ({ url: new URL(path, siteOrigin).href }))
}
