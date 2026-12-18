import { ImageResponse } from "next/og"
import { parts, title } from "../../series"
import { notFound } from "next/navigation"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const part = parts.find((p) => p.slug === slug)
  if (!part) notFound()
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
      <div style={{ fontSize: 30, letterSpacing: 4, color: "#bfd852" }}>
        {"TECHNICAL DEEP DIVES · 0" + part.number + " / 03"}
      </div>
      <div style={{ fontSize: 78 }}>{part.name}</div>
      <div style={{ fontSize: 34 }}>{title}</div>
      <div style={{ fontSize: 26 }}>ASIM ADNAN</div>
    </div>,
    size,
  )
}
