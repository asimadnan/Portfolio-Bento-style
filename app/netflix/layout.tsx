import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "Project Portfolio | Asim Adnan Eijaz",
  description: "Explore Asim Adnan Eijaz's AI and software engineering projects.",
  alternates: { canonical: "/netflix" },
}

export default function Layout({ children }: { children: ReactNode }) {
  return children
}
