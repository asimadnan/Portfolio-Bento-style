import type { Metadata } from "next"
import { author } from "@/lib/site"
import { Series } from "./series"

export const metadata: Metadata = {
  title: `AI Engineering Deep Dives | ${author.name}`,
  description:
    "Technical articles on building production AI systems: AI agents, retrieval, document processing, evaluation and human review.",
  alternates: { canonical: "/deep-dives" },
}

export default function Page() {
  return <Series index />
}
