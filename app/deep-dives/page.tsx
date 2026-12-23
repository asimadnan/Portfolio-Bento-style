import type { Metadata } from "next"
import { author } from "@/lib/site"
import { Series } from "./series"

export const metadata: Metadata = {
  title: `Writing on AI Engineering | ${author.name}`,
  description:
    "Asim Adnan Eijaz writes about AI engineering: deep dives on agents, retrieval, evaluation and human review, plus articles on Medium.",
  alternates: { canonical: "/deep-dives" },
}

export default function Page() {
  return <Series />
}
