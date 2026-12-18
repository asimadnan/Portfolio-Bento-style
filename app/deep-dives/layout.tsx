"use client"
import {
  PortfolioHeader,
  usePortfolioTheme,
} from "@/components/portfolio-header"
import "./diagrams.css"
import "./reading.css"

export default function Layout({ children }: { children: React.ReactNode }) {
  const theme = usePortfolioTheme()
  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#080b0c] dark:bg-[#070908] dark:text-[#f7f5eb]">
      <PortfolioHeader {...theme} />
      {children}
    </main>
  )
}
