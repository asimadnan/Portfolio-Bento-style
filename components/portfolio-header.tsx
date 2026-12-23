"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, Sun, Moon } from "lucide-react"
type Theme = "light" | "dark"
function getStoredThemePreference() {
  const preference = window.localStorage.getItem("themePreference")
  return preference === "light" || preference === "dark" ? preference : null
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

export function usePortfolioTheme() {
  const [theme, setTheme] = useState<Theme>("light")
  useEffect(() => {
    window.localStorage.removeItem("theme")

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const initial =
      getStoredThemePreference() ?? (media.matches ? "dark" : "light")

    applyTheme(initial)
    setTheme(initial)

    function handleSystemThemeChange(event: MediaQueryListEvent) {
      if (getStoredThemePreference()) return
      const nextTheme = event.matches ? "dark" : "light"
      applyTheme(nextTheme)
      setTheme(nextTheme)
    }

    media.addEventListener("change", handleSystemThemeChange)

    return () => {
      media.removeEventListener("change", handleSystemThemeChange)
    }
  }, [])

  function handleThemeToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark"
    window.localStorage.setItem("themePreference", nextTheme)
    applyTheme(nextTheme)
    setTheme(nextTheme)
  }

  return { theme, handleThemeToggle }
}

export function PortfolioHeader({
  theme,
  handleThemeToggle,
}: ReturnType<typeof usePortfolioTheme>) {
  return (
    <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-4 md:px-12 lg:px-16">
      <Link href="/" className="leading-none" aria-label="Asim Adnan home">
        <div className="flex items-start gap-1 text-xl font-semibold tracking-[0.08em]">
          ASIM ADNAN <span className="mt-0.5 text-[#9bb627]">•</span>
        </div>
        <div className="mt-2 text-[10px] font-medium uppercase tracking-[0.22em] text-black/50 dark:text-white/45">
          Senior Applied AI Engineer
        </div>
      </Link>

      <nav className="hidden items-center gap-6 text-sm font-semibold md:flex lg:gap-11">
        <Link href="/services" className="hover:text-[#80951e]">
          Services
        </Link>
        <Link href="/#work" className="hover:text-[#80951e]">
          Work
        </Link>
        <Link href="/#readiness" className="hidden hover:text-[#80951e] lg:block">
          AI Readiness
        </Link>
        <Link href="/#writing" className="hover:text-[#80951e]">
          Writing
        </Link>
        <Link href="/#about" className="hover:text-[#80951e]">
          About
        </Link>
      </nav>

      <div className="flex items-center gap-3">
        <Link
          href="/services"
          className="text-sm font-semibold hover:text-[#80951e] md:hidden"
        >
          Services
        </Link>
        <button
          type="button"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          onClick={handleThemeToggle}
          className="grid size-10 place-items-center rounded-full border border-black/10 bg-white/70 text-black shadow-sm transition hover:border-[#9bb627] dark:border-white/15 dark:bg-white/8 dark:text-white"
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <a
          href="mailto:hello@asimadnan.com"
          className="hidden items-center gap-3 whitespace-nowrap rounded bg-[#080b0c] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9bb627] hover:text-black dark:bg-white dark:text-black dark:hover:bg-[#c7df57] sm:flex"
        >
          Let&apos;s Talk <ArrowRight size={15} />
        </a>
      </div>
    </header>
  )
}
