import type { Metadata } from "next"
import { Series } from "./deep-dives/series"
import "./deep-dives/diagrams.css"
import HomePage from "./home-page"

export const metadata: Metadata = {
  title: "Asim Adnan Eijaz | AI Engineer in Sydney, Australia",
  description: "Asim Adnan Eijaz is a senior applied AI engineer in Sydney, Australia. Explore his work building production AI agents and data systems for property and enterprise teams.",
  alternates: { canonical: "/" },
}

export default function Page() {
  return <HomePage><Series /></HomePage>
}
