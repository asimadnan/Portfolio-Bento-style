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
        background:
          "#ffe14a",
        color: "#1d1d1b",
        width: "100%",
        height: "100%",
        padding: 80,
      }}
    >
      <div style={{ fontSize: 28, color: "#1d1d1b" }}>
        {article.partTitle
          ? `Part ${article.part}: ${article.partTitle}`
          : article.topics[0]}
      </div>
      <div style={{ fontSize: 60, lineHeight: 1.15 }}>{article.title}</div>
      <div style={{ fontSize: 28 }}>
        {`${author.name} · ${author.jobTitle}`}
      </div>
    </div>,
    ogSize,
  )
}
