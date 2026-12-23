"use client"
import { useEffect, useRef } from "react"

const gap = 11

/** A flying cockatoo, drawn small enough that one pixel becomes one dot. */
function bird(pen: CanvasRenderingContext2D, x: number, y: number, size: number, flap: number) {
  const blob = (cx: number, cy: number, rx: number, ry: number, turn = 0) => {
    pen.beginPath()
    pen.ellipse(cx, cy, rx, ry, turn, 0, 7)
    pen.fill()
  }
  const curve = (...p: number[]) => {
    pen.beginPath()
    pen.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 4)
      pen.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3])
    pen.fill()
  }
  pen.save()
  pen.translate(x, y - flap * size * 0.12)
  pen.scale(size, size)
  blob(0.05, 0.1, 0.78, 0.3, 0.28)
  blob(-0.66, -0.2, 0.31, 0.29)
  curve(-0.9, -0.36, -1.26, -0.22, -1.06, 0.12, -0.98, -0.06, -0.84, 0)
  // Crest, swept back off the crown.
  curve(-0.82, -0.42, -0.98, -0.82, -0.7, -1.02, -0.74, -0.72, -0.6, -0.46)
  curve(-0.68, -0.44, -0.62, -0.86, -0.3, -0.96, -0.46, -0.7, -0.48, -0.4)
  curve(-0.54, -0.4, -0.38, -0.66, -0.06, -0.66, -0.26, -0.5, -0.4, -0.3)
  // Tail fan.
  curve(0.55, 0.12, 1.1, 0.24, 1.6, 0.36, 1.62, 0.62, 1.42, 0.74, 0.9, 0.62, 0.45, 0.42)
  // Near wing, then the far one half a beat behind.
  const wing = (lift: number, shift: number) =>
    curve(-0.38 + shift, 0, -0.3 + shift, -lift * 1.1, 0.35 + shift, -lift * 1.85, 0.75 + shift, -lift * 1.75, 1.25 + shift, -lift * 1.3, 0.95 + shift, -lift * 0.6, 0.5 + shift, 0.25)
  wing(flap, 0)
  wing(flap * 0.72, -0.24)
  pen.restore()
}

export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const pen = canvas.getContext("2d")
    const small = document.createElement("canvas")
    const sketch = small.getContext("2d", { willReadFrequently: true })
    if (!pen || !sketch) return
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    let [W, H, cols, rows, frame] = [0, 0, 0, 0, 0]
    let glow = new Float32Array(0)
    const mouse = { x: -999, y: -999 }

    function size() {
      const dpr = Math.min(2, devicePixelRatio)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      pen!.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = small.width = Math.ceil(W / gap)
      rows = small.height = Math.ceil(H / gap)
      glow = new Float32Array(cols * rows)
    }
    function draw(now: number) {
      const t = still ? 900 : now
      sketch!.clearRect(0, 0, cols, rows)
      const unit = Math.min(cols * 0.17, rows * 0.23)
      const flap = (ms: number) => Math.sin(t / ms) * 0.3 + 0.8
      bird(sketch!, cols * 0.68 + Math.sin(t / 2600) * 3, rows * (W < 760 ? 0.44 : 0.5) + Math.cos(t / 1900) * 1.5, unit, flap(420))
      const drift = 1.2 - ((t / 26000) % 1.4)
      bird(sketch!, cols * drift, rows * 0.17, unit * 0.32, flap(230))
      bird(sketch!, cols * (drift + 0.13), rows * 0.29, unit * 0.26, flap(210))
      const shape = sketch!.getImageData(0, 0, cols, rows).data
      pen!.clearRect(0, 0, W, H)
      for (let i = 0; i < glow.length; i++) {
        const x = (i % cols) * gap + gap / 2
        const y = Math.floor(i / cols) * gap + gap / 2
        const near = 1 - Math.hypot(x - mouse.x, y - mouse.y) / 120
        glow[i] = Math.max(glow[i] * 0.955, near)
        const on = shape[i * 4 + 3] / 255
        const lit = Math.max(0, glow[i])
        const twinkle = on * (Math.sin(i * 12.9 + t / 500) > 0.96 ? 1 : 0)
        const r = 0.9 + on * 2.8 + lit * 2.8
        pen!.fillStyle = lit > 0.25 || twinkle ? "#ffe14a" : "#fff"
        pen!.globalAlpha = Math.min(1, 0.2 + on * 0.7 + lit)
        pen!.fillRect(x - r, y - r, r * 2, r * 2)
      }
      if (!still) frame = requestAnimationFrame(draw)
    }
    const point = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      mouse.x = event.clientX - box.left
      mouse.y = event.clientY - box.top
    }
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) frame = requestAnimationFrame(draw)
    })
    size()
    seen.observe(canvas)
    addEventListener("resize", size)
    addEventListener("pointermove", point, { passive: true })
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
      removeEventListener("resize", size)
      removeEventListener("pointermove", point)
    }
  }, [])

  return <canvas ref={ref} className="dots" aria-hidden="true" />
}
