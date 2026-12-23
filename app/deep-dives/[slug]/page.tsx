import { notFound } from "next/navigation"
import { standaloneArticles } from "@/lib/articles"
import { ArticlePage, articleMetadata } from "../article-page"

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return standaloneArticles.map(({ slug }) => ({ slug }))
}

async function find({ params }: Props) {
  const { slug } = await params
  return standaloneArticles.find((item) => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  return articleMetadata(await find(props))
}

export default async function Page(props: Props) {
  return <ArticlePage article={await find(props)} />
}
