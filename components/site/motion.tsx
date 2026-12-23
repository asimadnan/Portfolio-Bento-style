"use client"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

/**
 * One scroll loop for the whole site.
 * [data-reveal] gets .in when it enters the screen.
 * [data-progress="pass"] sets --p from entering to centred.
 * [data-progress="pin"] sets --p across a tall section with a sticky child.
 */
export function Motion() {
  const path = usePathname()

  useEffect(() => {
    const reveals = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add("in")
          reveals.unobserve(entry.target)
        }),
      { rootMargin: "0px 0px -8% 0px" },
    )
    document
      .querySelectorAll("[data-reveal]")
      .forEach((element) => reveals.observe(element))

    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return () => reveals.disconnect()

    const tracked = [
      ...document.querySelectorAll<HTMLElement>("[data-progress]"),
    ]
    let frame = 0
    function update() {
      frame = 0
      const view = innerHeight
      for (const element of tracked) {
        const box = element.getBoundingClientRect()
        const value =
          element.dataset.progress === "pin"
            ? -box.top / Math.max(1, box.height - view)
            : (view - box.top) / (view * 0.62 + box.height * 0.5)
        element.style.setProperty(
          "--p",
          Math.min(1, Math.max(0, value)).toFixed(4),
        )
      }
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    addEventListener("scroll", request, { passive: true })
    addEventListener("resize", request)
    return () => {
      reveals.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener("scroll", request)
      removeEventListener("resize", request)
    }
  }, [path])

  return null
}
