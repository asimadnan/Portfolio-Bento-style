"use client"
import { useEffect, useRef, useState } from "react"
import { consultingSteps } from "@/lib/consulting"

/** Four roller blinds. They drop as they arrive, and each cord rolls its blind up again. */
export function Blinds() {
  const list = useRef<HTMLOListElement>(null)
  const [open, setOpen] = useState(consultingSteps.map(() => true))

  const toggle = (i: number) =>
    setOpen((all) => all.map((was, n) => (n === i ? !was : was)))

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const items = [...list.current!.children]
    const timers: ReturnType<typeof setTimeout>[] = []
    const wide = innerWidth > 760
    setOpen(items.map((item) => item.getBoundingClientRect().top < innerHeight * 0.5))
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          seen.unobserve(entry.target)
          const i = items.indexOf(entry.target)
          timers.push(setTimeout(
              () => setOpen((all) => all.map((was, n) => n === i || was)),
              wide ? i * 170 : 0,
            ))
        }),
      { threshold: 0.35 },
    )
    items.forEach((item) => seen.observe(item))
    return () => {
      seen.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <ol className="blinds" ref={list}>
      {consultingSteps.map((step, i) => (
        <li key={step.title} className="blind" data-open={open[i]}>
          <div className="blind-tube" aria-hidden="true" />
          <div className="blind-cloth">
            <div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          </div>
          <button
            type="button"
            className="blind-cord"
            onClick={() => toggle(i)}
            aria-label={`${open[i] ? "Roll up" : "Pull down"}: ${step.title}`}
          />
        </li>
      ))}
    </ol>
  )
}
