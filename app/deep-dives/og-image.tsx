import { ImageResponse } from "next/og"
import type { Article } from "@/lib/articles"
import { author } from "@/lib/site"

export const ogSize = { width: 1200, height: 630 }

export function articleImage(article: Article) {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#080b0c",
        color: "#f8f7f2",
        width: "100%",
        height: "100%",
        padding: 80,
      }}
    >
      <div style={{ fontSize: 28, letterSpacing: 4, color: "#bfd852" }}>
        {(article.partTitle
          ? `PART ${article.part} · ${article.partTitle}`
          : article.topics[0]
        ).toUpperCase()}
      </div>
      <div style={{ fontSize: 60, lineHeight: 1.15 }}>{article.title}</div>
      <div style={{ fontSize: 28 }}>
        {`${author.name} · ${author.jobTitle}`}
      </div>
    </div>,
    ogSize,
  )
}
