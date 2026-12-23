import { notFound } from "next/navigation"
import { standaloneArticles } from "@/lib/articles"
import { articleImage, ogSize } from "../og-image"

export const size = ogSize
export const contentType = "image/png"

// Prerendered, because content/ is not guaranteed to exist at runtime on Vercel.
export function generateStaticParams() {
  return standaloneArticles.map(({ slug }) => ({ slug }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const article = standaloneArticles.find((item) => item.slug === slug)
  if (!article) notFound()
  return articleImage(article)
}
