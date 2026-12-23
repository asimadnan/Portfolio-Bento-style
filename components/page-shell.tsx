"use client"
import {
  PortfolioHeader,
  usePortfolioTheme,
} from "@/components/portfolio-header"

export default function PageShell({ children }: { children: React.ReactNode }) {
  const theme = usePortfolioTheme()
  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#080b0c] dark:bg-[#070908] dark:text-[#f7f5eb]">
      <PortfolioHeader {...theme} />
      {children}
    </main>
  )
}
