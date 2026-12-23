import Link from "next/link"
import { bookingHref } from "@/lib/site"

export function ConsultingCta() {
  return (
    <aside className="cta">
      <h2>What would you hand to an AI agent first?</h2>
      <p>
        I build AI agents for companies of 10–⁠50 people. Each one has to save
        time or bring in money. The first call is free, and we do the sums
        before anything gets built.
      </p>
      <div className="actions">
        <a href={bookingHref} className="button">
          Book a free call
        </a>
        <Link href="/services" className="link">
          See how it works
        </Link>
      </div>
    </aside>
  )
}
