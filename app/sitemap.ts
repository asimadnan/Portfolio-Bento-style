import type { MetadataRoute } from "next"
import { caseStudies } from "@/lib/case-studies"
import { siteOrigin } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/case-studies",
    ...caseStudies.map((study) => `/case-studies/${study.slug}`),
    "/netflix",
  ]

  return paths.map((path) => ({ url: new URL(path, siteOrigin).href }))
}
