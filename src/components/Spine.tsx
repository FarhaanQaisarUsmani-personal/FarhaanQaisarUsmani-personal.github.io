import { useEffect, useRef } from "react"

/** Scroll-linked cyan line down the left edge; lights each section node it passes. */
export default function Spine() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current!.parentElement!
    const fill = fillRef.current!
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const line = vh * 0.62
      const r = wrap.getBoundingClientRect()
      const hgt = Math.max(0, Math.min(r.height, line - r.top))
      fill.style.height = `${hgt}px`
      wrap.querySelectorAll<HTMLElement>("[data-spine-node]").forEach((n) => {
        n.dataset.lit = String(n.getBoundingClientRect().top + 6 < line)
      })
    }
    const req = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", req, { passive: true })
    window.addEventListener("resize", req)
    const ro = new ResizeObserver(req)
    ro.observe(wrap)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", req)
      window.removeEventListener("resize", req)
      ro.disconnect()
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 top-0 z-0 w-px"
      style={{ left: "var(--spine-x)" }}
    >
      <div className="spine-track absolute inset-0" />
      <div ref={fillRef} className="spine-fill absolute left-0 top-0 w-px overflow-hidden" />
    </div>
  )
}
