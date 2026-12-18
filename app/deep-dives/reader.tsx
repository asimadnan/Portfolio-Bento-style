"use client"
import { useEffect, useRef, useState } from "react"
export default function Reader({
  sections,
  children,
}: {
  sections: { id: string; label: string }[]
  children: React.ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState("")
  useEffect(() => {
    const headings = sections.map((s) => document.getElementById(s.id)!)
    function update() {
      const height = document.documentElement.scrollHeight - innerHeight
      if (bar.current)
        bar.current.style.transform =
          "scaleX(" + scrollY / Math.max(1, height) + ")"
      setActive(
        headings.filter((h) => h.getBoundingClientRect().top < 120).at(-1)
          ?.id ?? "",
      )
    }
    update()
    window.addEventListener("scroll", update)
    return () => window.removeEventListener("scroll", update)
  }, [sections])
  return (
    <div
      onClick={async (e) => {
        const button = (e.target as Element).closest("button")
        if (button?.matches(".snippet button")) {
          try {
            await navigator.clipboard.writeText(
              button.nextElementSibling!.textContent!,
            )
            button.textContent = "Copied"
          } catch {
            button.textContent = "Select code to copy"
          }
          setTimeout(() => (button.textContent = "Copy"), 1800)
        }
        if (button?.matches(".diagram-svg")) {
          const modal = dialog.current!
          const box = modal.querySelector("div")!
          const media = button.querySelector("svg, img")!
          const width = media instanceof HTMLImageElement
            ? media.naturalWidth
            : Number(media.getAttribute("width"))
          box.innerHTML = media.outerHTML.replaceAll(/f(\d+)-/g, "zoom-f$1-")
          box.dataset.width = width + "px"
          box.style.width = `min(100%, ${width}px)`
          modal.showModal()
          modal.scrollTo(0, 0)
        }
      }}
    >
      <div
        ref={bar}
        className="fixed top-0 left-0 z-50 h-[3px] w-full origin-left bg-[#9bb627]"
      />
      <nav aria-label="On this page">
        <b className="text-xs uppercase tracking-widest">On this page</b>
        {sections.map((s) => (
          <a
            key={s.id}
            href={"#" + s.id}
            aria-current={active === s.id ? "location" : undefined}
          >
            {s.label}
          </a>
        ))}
      </nav>
      {children}
      <dialog
        ref={dialog}
        aria-label="Expanded figure"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <button
          className="sticky top-2 left-[90%] rounded-full bg-black px-4 py-2 text-sm text-white"
          onClick={() => dialog.current?.close()}
        >
          Close ×
        </button>
        <div
          className="diagram-svg mx-auto"
          onClick={(e) => {
            const box = e.currentTarget
            box.style.width = box.style.width.startsWith("min")
              ? box.dataset.width!
              : `min(100%, ${box.dataset.width})`
          }}
        />
      </dialog>
    </div>
  )
}
