import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { discoveryHref } from "@/lib/site"

export function ConsultingCta() {
  return (
    <aside className="rounded-xl border border-transparent bg-[#070b0c] p-7 dark:border-white/15 text-white">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#bdd64d]">
        Work with me
      </p>
      <h2 className="mt-3 text-2xl font-medium leading-tight">
        Need an AI team without hiring one?
      </h2>
      <p className="mt-3 max-w-[620px] text-base leading-7 text-white/75">
        I work on retainer with companies of 10–50 people. We start with a
        discovery session to find the use cases worth building, then I take the
        one you choose to production.
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
        <a
          href={discoveryHref}
          className="inline-flex items-center gap-3 rounded bg-white px-6 py-3 text-black transition hover:bg-[#c7df57]"
        >
          Book a discovery session <ArrowRight size={15} />
        </a>
        <Link href="/services" className="underline underline-offset-4">
          See how it works
        </Link>
      </div>
    </aside>
  )
}
