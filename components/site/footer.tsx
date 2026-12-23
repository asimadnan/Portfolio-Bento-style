import Link from "next/link"
import { author, bookingHref } from "@/lib/site"
import { DotField } from "./dot-field"
import { Socials } from "./socials"

const mediumHref = author.profiles.find(({ label }) => label === "Medium")?.href

export function Footer() {
  return (
    <footer className="end">
      <DotField />
      <h2>
        Give it a <span>real job.</span>
      </h2>
      <div className="end-foot">
        <p>
          Tell me what your company does and the job you’d hand over first. The
          first call is free.
        </p>
        <a href={bookingHref} className="button button-sun">
          Book a free call
        </a>
      </div>
      <div className="end-links">
        <a href={`mailto:${author.email}`}>{author.email}</a>
        <nav aria-label="Footer">
          <Link href="/services">Services</Link>
          <Link href="/case-studies">Case studies</Link>
          <Link href="/deep-dives">Writing</Link>
          <a href={mediumHref} rel="me">
            Medium
          </a>
        </nav>
        <span>Sydney, Australia</span>
        <Socials />
      </div>
    </footer>
  )
}
