"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useRef } from "react"
import { bookingHref } from "@/lib/site"
import { Socials } from "./socials"

const links = [
  { href: "/#work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/deep-dives", label: "Writing" },
  { href: "/#about", label: "About" },
]

function toggleTheme() {
  const dark = !document.documentElement.classList.contains("dark")
  localStorage.setItem("themePreference", dark ? "dark" : "light")
  document.documentElement.classList.toggle("dark", dark)
}

export function Header() {
  const home = usePathname() === "/"
  const menu = useRef<HTMLDivElement>(null)

  return (
    <header className="bar">
      <Link href="/" className="bar-name" aria-label="Asim Adnan, home">
        <svg viewBox="0 0 26 24" className="bar-crest" aria-hidden="true">
          <path d="M11 23C9 14 7 8 1 6c6-3 12 2 13 17zM13 23c-1-10 0-17-4-22 8 1 10 11 8 22zM16 23c1-9 4-14 2-20 7 4 6 13 2 20z" />
        </svg>
        Asim Adnan
      </Link>
      <nav className="bar-links" aria-label="Main">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      {!home && (
        <button
          type="button"
          className="bar-theme"
          onClick={toggleTheme}
          aria-label="Switch between light and dark"
        >
          <span aria-hidden="true" />
        </button>
      )}
      <a href={bookingHref} className="bar-talk">
        Let’s talk
      </a>
      <button type="button" className="bar-menu" popoverTarget="menu" aria-label="Menu">
        <span aria-hidden="true" />
      </button>
      <div id="menu" popover="auto" ref={menu} className="menu">
        <nav aria-label="Menu">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => menu.current?.hidePopover()}
            >
              {link.label}
            </Link>
          ))}
          <a href={bookingHref}>Let’s talk</a>
        </nav>
        <Socials />
      </div>
    </header>
  )
}
