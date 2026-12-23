"use client"
import { useEffect, useRef } from "react"

const mess = [
  ["pdf", "invoice_0412.pdf"], ["mail", "Re: Re: Fwd: pricing"], ["xls", "Q3 final FINAL.xlsx"],
  ["chat", "Anyone got the latest?"], ["pdf", "Contract v7, signed"], ["note", "Call the supplier back"],
  ["mail", "Quick question"], ["xls", "Stock count (old)"], ["pdf", "scan0031.pdf"],
  ["chat", "It’s in the shared drive"], ["note", "Ask Sam, Sam knows"], ["mail", "Following up again"],
  ["xls", "Leads export.csv"], ["pdf", "Site report, page 84"], ["chat", "Which version though?"],
  ["note", "Monthly report due"], ["mail", "Out of office"], ["pdf", "Policy 2019.pdf"],
]

/** Work spirals into the bird's eye, and the eye becomes the next section. */
export function Pull() {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const root = section.current!
    const cards = [...root.querySelectorAll<HTMLElement>(".mess")]
    const eye = root.querySelector<HTMLElement>(".pull-eye")!
    let frame = 0
    let smooth = 0
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    root.dataset.live = ""
    function draw(now: number) {
      const box = root.getBoundingClientRect()
      const [W, H] = [innerWidth, innerHeight]
      smooth += (clamp(-box.top / (box.height - H)) - smooth) * 0.14
      const p = smooth
      cards.forEach((card, i) => {
        const n = i / cards.length
        const local = clamp((p * 1.62 - n * 0.42) / 0.62)
        const fall = local * local * (3 - 2 * local)
        const angle = i * 2.4 + now / 9000 + fall * 5.4
        const reach = (0.62 + (i % 4) * 0.13) * (1 - fall)
        const x = Math.cos(angle) * reach * W * 0.5
        const y = Math.sin(angle) * reach * H * 0.56
        const spin = Math.sin(now / 2600 + i) * 16
        card.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${(1 - fall) * ((i % 5) - 2) * 90}px) rotateX(${spin + fall * 150}deg) rotateY(${spin * 1.4 - fall * 210}deg) rotateZ(${(i % 7) * 6 - 18 + fall * 120}deg) scale(${1 - fall * 0.94})`
        card.style.opacity = String(1 - clamp((local - 0.82) / 0.18))
      })
      const grow = clamp((p - 0.52) / 0.38)
      eye.style.transform = `translate(-50%,-50%) scale(${0.62 + p * 0.45 + grow ** 3 * 11})`
      root.style.setProperty("--p", p.toFixed(4))
      frame = requestAnimationFrame(draw)
    }
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    seen.observe(root)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="pull" ref={section}>
      <div className="pull-pin">
        <h2>
          <span>Your business runs on</span>
          <span>PDFs, inboxes and that one spreadsheet.</span>
        </h2>
        <div aria-hidden="true" className="pull-mess">
          {mess.map(([kind, text]) => (
            <div key={text} className={`mess mess-${kind}`}>
              {text}
            </div>
          ))}
        </div>
        <div className="pull-eye" aria-hidden="true">
          <i />
        </div>
        <p className="pull-after">
          Feed it to something <em>clever.</em>
        </p>
      </div>
    </section>
  )
}
