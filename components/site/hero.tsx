"use client"
import { useEffect, useRef, useState } from "react"
import { bookingHref } from "@/lib/site"
import { Cockatoo } from "./cockatoo"
import { stickers } from "./stickers"

const icons = {
  agents: (
    <>
      <rect x="6" y="14" width="36" height="26" rx="10" fill="#5ab4f5" />
      <path d="M24 14V6M17 25v5M31 25v5" />
    </>
  ),
  documents: <path d="M11 5h18l9 9v29H11zM18 22h13M18 30h13" fill="#fff" />,
  numbers: <path d="M8 42V26h8v16zM20 42V16h8v26zM32 42V7h8v35z" fill="#ffe14a" />,
  human: (
    <>
      <circle cx="24" cy="15" r="9" fill="#ff7a4d" />
      <path d="M7 43c1-13 8-17 17-17s16 4 17 17z" fill="#ff7a4d" />
    </>
  ),
  wild: (
    <>
      <path d="M12 20c6-14 20-14 26-4l8 4-9 4c1 12-9 18-19 17L4 44z" fill="#fff" />
      <path d="M20 12c-2-6-6-8-11-8 5 3 5 6 5 12z" fill="#ffe14a" />
    </>
  ),
}

function Pop({
  icon,
  i,
  children,
}: {
  icon: keyof typeof icons
  i: number
  children: React.ReactNode
}) {
  return (
    <strong className="pop" style={{ "--i": i } as React.CSSProperties}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {icons[icon]}
      </svg>
      {children}
    </strong>
  )
}

type Body = {
  el: HTMLElement
  r: number
  w: number
  h: number
  x: number
  y: number
  vx: number
  vy: number
  a: number
  va: number
  tilt: number
}

/** Round bodies, gravity, a floor and two walls. Enough to pile up and throw. */
function pile(root: HTMLElement, start: "burst" | "fall") {
  let W = root.clientWidth
  let H = root.clientHeight
  const bird = root.parentElement!.querySelector(".hero-bird")!
  const size = W < 760 ? 0.68 : 1
  const bodies: Body[] = [...root.children].flatMap((child, i, all) => {
    const el = child as HTMLElement
    const w = el.offsetWidth * size
    const h = el.offsetHeight * size
    if (!w) return []
    return {
      el, w, h,
      r: Math.max(w, h) * 0.5,
      x: ((i + 0.5) / all.length) * W,
      y: -80 - ((i * 7) % 10) * 70,
      vx: 0, vy: 0, a: 0, va: 0,
      tilt: Number(el.dataset.tilt),
    }
  })
  let held: Body | undefined
  let last = { x: 0, y: 0, t: 0 }
  let frame = 0
  let calm = 0
  let before = 0

  function burst() {
    const box = bird.getBoundingClientRect()
    const area = root.getBoundingClientRect()
    bodies.forEach((b, i) => {
      b.x = box.left - area.left + box.width * 0.48
      b.y = box.top - area.top + box.height * 0.2
      b.vx = ((i + 0.5) / bodies.length - 0.5) * W * 2.1
      b.vy = -500 - ((i * 5) % 7) * 130
      b.va = b.vx * 0.6
    })
    wake()
  }
  function step(dt: number) {
    for (const b of bodies) {
      if (b === held) continue
      b.vy += 2600 * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.va += (b.tilt - b.a) * 60 * dt
      b.va *= 0.95
      b.a += b.va * dt
      if (b.y > H - b.h / 2 - 6) {
        b.y = H - b.h / 2 - 6
        if (b.vy > 90) b.va += b.vx * 0.5
        b.vy = b.vy > 90 ? b.vy * -0.36 : 0
        b.vx *= 0.93
      }
      if (b.x < b.w / 2) [b.x, b.vx] = [b.w / 2, Math.abs(b.vx) * 0.5]
      if (b.x > W - b.w / 2) [b.x, b.vx] = [W - b.w / 2, -Math.abs(b.vx) * 0.5]
    }
    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const [a, b] = [bodies[i], bodies[j]]
        const dx = b.x - a.x || 0.1
        const dy = b.y - a.y
        const far = Math.hypot(dx, dy) || 1
        const lap = (a.r + b.r) * 0.92 - far
        if (lap <= 0) continue
        const [nx, ny] = [dx / far, dy / far]
        const pull = a === held || b === held ? 1 : 0.5
        if (a !== held) [a.x, a.y] = [a.x - nx * lap * pull * 0.5, a.y - ny * lap * pull * 0.5]
        if (b !== held) [b.x, b.y] = [b.x + nx * lap * pull * 0.5, b.y + ny * lap * pull * 0.5]
        const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (hit > 0) continue
        const push = hit * 0.62
        if (a !== held) [a.vx, a.vy] = [a.vx + push * nx, a.vy + push * ny]
        if (b !== held) [b.vx, b.vy] = [b.vx - push * nx, b.vy - push * ny]
      }
  }
  function draw() {
    for (const b of bodies)
      b.el.style.transform = `translate(${b.x}px,${b.y}px) translate(-50%,-50%) rotate(${b.a}deg) scale(${size})`
  }
  function loop(now: number) {
    const dt = Math.min(0.034, (now - before) / 1000 || 0.016)
    before = now
    step(dt / 2)
    step(dt / 2)
    draw()
    const busy = held || bodies.some((b) => Math.hypot(b.vx, b.vy) > 14 || Math.abs(b.va) > 3)
    calm = busy ? 0 : calm + 1
    frame = calm < 40 ? requestAnimationFrame(loop) : 0
  }
  function wake() {
    calm = 0
    if (!frame) {
      before = performance.now()
      frame = requestAnimationFrame(loop)
    }
  }
  function down(event: PointerEvent) {
    const el = (event.target as Element).closest<HTMLElement>("[data-tilt]")
    held = bodies.find((b) => b.el === el)
    if (!held) return
    el!.setPointerCapture(event.pointerId)
    root.append(el!)
    last = { x: event.clientX, y: event.clientY, t: event.timeStamp }
    wake()
  }
  function move(event: PointerEvent) {
    if (!held) return
    const dt = Math.max(8, event.timeStamp - last.t) / 1000
    const [dx, dy] = [event.clientX - last.x, event.clientY - last.y]
    held.x += dx
    held.y += dy
    held.vx = held.vx * 0.5 + (dx / dt) * 0.5
    held.vy = held.vy * 0.5 + (dy / dt) * 0.5
    last = { x: event.clientX, y: event.clientY, t: event.timeStamp }
  }
  function up(event: PointerEvent) {
    // Holding still before letting go should drop it, not throw it.
    if (held && event.timeStamp - last.t > 90) held.vx = held.vy = 0
    held = undefined
  }
  function resize() {
    W = root.clientWidth
    H = root.clientHeight
    wake()
  }
  root.addEventListener("pointerdown", down)
  root.addEventListener("pointermove", move)
  root.addEventListener("pointerup", up)
  root.addEventListener("pointercancel", up)
  addEventListener("resize", resize)
  root.dataset.live = ""
  draw()
  if (start === "fall") wake()
  return {
    burst,
    kick() {
      bodies.forEach((b, i) => {
        b.vy = -700 - ((i * 3) % 5) * 130
        b.vx += (((i * 7) % 9) - 4) * 70
        b.va += (((i * 5) % 7) - 3) * 60
      })
      wake()
    },
    stop() {
      cancelAnimationFrame(frame)
      root.removeEventListener("pointerdown", down)
      root.removeEventListener("pointermove", move)
      root.removeEventListener("pointerup", up)
      root.removeEventListener("pointercancel", up)
      removeEventListener("resize", resize)
    },
  }
}

/** Loose down drifting past. It moves out of the way of the pointer. */
function drift(canvas: HTMLCanvasElement) {
  const pen = canvas.getContext("2d")
  if (!pen) return () => {}
  let [W, H, frame] = [0, 0, 0]
  const mouse = { x: -999, y: -999 }
  const bits = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 0.618) % 1,
    y: (i * 0.377) % 1,
    size: i % 5 ? 2 + (i % 4) : 11 + (i % 3) * 4,
    pace: 0.018 + (i % 6) * 0.006,
    phase: i * 1.7,
    push: 0,
  }))
  const size = () => {
    const dpr = Math.min(2, devicePixelRatio)
    W = canvas.clientWidth
    H = canvas.clientHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const point = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    mouse.x = event.clientX - box.left
    mouse.y = event.clientY - box.top
  }
  let before = 0
  function draw(now: number) {
    const dt = Math.min(0.05, (now - before) / 1000)
    before = now
    pen!.clearRect(0, 0, W, H)
    for (const b of bits) {
      b.y += b.pace * dt * 1.6
      if (b.y > 1.05) b.y = -0.05
      const sway = Math.sin(now / 1500 + b.phase)
      const x = b.x * W + sway * 26 + b.push
      const y = b.y * H
      const near = 1 - Math.hypot(x - mouse.x, y - mouse.y) / 130
      b.push += near > 0 ? Math.sign(x - mouse.x || 1) * near * 300 * dt : -b.push * dt * 0.7
      pen!.save()
      pen!.translate(x, y)
      pen!.rotate(sway * 0.8 + b.phase)
      pen!.beginPath()
      if (b.size < 10) pen!.arc(0, 0, b.size, 0, 7)
      else {
        pen!.moveTo(-b.size, 0)
        pen!.quadraticCurveTo(-b.size * 0.2, -b.size * 0.75, b.size, -b.size * 0.15)
        pen!.quadraticCurveTo(b.size * 0.1, b.size * 0.5, -b.size, 0)
      }
      pen!.fillStyle = b.size > 14 ? "#ffe14a" : "#fff"
      pen!.fill()
      if (b.size > 9) {
        pen!.strokeStyle = "#1d1d1b"
        pen!.lineWidth = 1.6
        pen!.stroke()
      }
      pen!.restore()
    }
    frame = requestAnimationFrame(draw)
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
}

/** Acts: 1 the bird looks up, 2 the crest opens, 3 the page takes its place. */
export function Hero() {
  const hero = useRef<HTMLElement>(null)
  const floor = useRef<HTMLDivElement>(null)
  const down = useRef<HTMLCanvasElement>(null)
  const kick = useRef<() => void>(() => {})
  const [act, setAct] = useState(3)
  const finish = useRef<() => void>(() => {})

  useEffect(() => {
    const root = document.documentElement
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const intro = root.classList.contains("intro")
    const heap = pile(floor.current!, intro ? "burst" : "fall")
    kick.current = heap.kick
    const stopDrift = drift(down.current!)
    const timers: ReturnType<typeof setTimeout>[] = []
    let burst = false
    const open = () => {
      if (burst) return
      burst = true
      heap.burst()
    }
    const done = () => {
      timers.forEach(clearTimeout)
      open()
      setAct(3)
      root.classList.remove("intro")
      try {
        sessionStorage.setItem("intro", "seen")
      } catch {}
      removeEventListener("wheel", done)
      removeEventListener("scroll", done)
      removeEventListener("keydown", done)
    }
    finish.current = done
    if (intro) {
      timers.push(
        setTimeout(() => setAct(1), 60),
        setTimeout(() => {
          setAct(2)
          open()
        }, 1750),
        setTimeout(done, 3500),
      )
      addEventListener("wheel", done, { passive: true })
      addEventListener("scroll", done, { passive: true })
      addEventListener("keydown", done)
    }
    const look = (event: PointerEvent) => {
      const box = hero.current?.querySelector(".ck-ring")?.getBoundingClientRect()
      if (!box) return
      const angle = Math.atan2(event.clientY - box.top, event.clientX - box.left)
      hero.current!.style.setProperty("--ex", `${Math.cos(angle) * 6}px`)
      hero.current!.style.setProperty("--ey", `${Math.sin(angle) * 6}px`)
    }
    addEventListener("pointermove", look, { passive: true })
    return () => {
      timers.forEach(clearTimeout)
      heap.stop()
      stopDrift()
      removeEventListener("pointermove", look)
      removeEventListener("wheel", done)
      removeEventListener("scroll", done)
      removeEventListener("keydown", done)
    }
  }, [])

  return (
    <section className="hero" ref={hero} data-act={act}>
      <div className="hero-flash" aria-hidden="true" />
      <canvas ref={down} className="hero-down" aria-hidden="true" />
      <div className="hero-words">
        <h1>
          I teach AI to do <span>real work.</span>
        </h1>
        <p>
          Hi, I’m Asim Adnan Eijaz, a senior applied AI engineer in Sydney. I
          help companies of 10–{"\u2060"}50 people put{" "}
          <Pop icon="agents" i={0}>AI agents</Pop> to work, from the{" "}
          <Pop icon="documents" i={1}>boring paperwork</Pop> to{" "}
          <Pop icon="human" i={2}>winning customers</Pop> to the{" "}
          <Pop icon="wild" i={3}>wild ideas</Pop>. One rule: it has to{" "}
          <Pop icon="numbers" i={4}>pay for itself</Pop>.
        </p>
        <div className="actions">
          <a href={bookingHref} className="button">
            Book a free call
          </a>
          <a href="#work" className="link">
            See the work
          </a>
        </div>
      </div>
      <div className="hero-lines" aria-hidden="true">
        <p>Busywork?</p>
        <p>
          Leave it <span>with me.</span>
        </p>
      </div>
      <button
        type="button"
        className="hero-bird"
        onClick={() => kick.current()}
        aria-label="Startle the cockatoo"
      >
        <Cockatoo />
      </button>
      <div className="floor" ref={floor} aria-hidden="true">
        {stickers.map(({ id, tilt, art }) => (
          <div
            key={id}
            className={`sticker sticker-${id}`}
            data-tilt={tilt}
            style={{ rotate: "var(--still, 0deg)", "--still": `${tilt}deg` } as React.CSSProperties}
          >
            {art}
          </div>
        ))}
      </div>
      <button type="button" className="hero-skip" onClick={() => finish.current()}>
        Skip intro
      </button>
    </section>
  )
}
