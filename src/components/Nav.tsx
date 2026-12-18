import { useEffect, useState } from "react"
import { navLinks, profile } from "../data"
import { Close, Menu } from "./Icons"
import Monogram from "./Monogram"

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState("")

  useEffect(() => {
    const ids = navLinks.map((l) => l.href.slice(1))
    const onScroll = () => {
      const y = window.innerHeight * 0.35
      let cur = ""
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < y) cur = id
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-navy/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between pr-5 md:pr-8">
        <div style={{ paddingLeft: "calc(var(--spine-x) - 22px)" }}>
          <Monogram />
        </div>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => {
            const on = active === l.href.slice(1)
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={on ? "true" : undefined}
                className={`relative px-3 py-2 font-mono text-[12px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-electric ${on ? "text-electric" : "text-mist"}`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-3 -bottom-0.5 h-px bg-electric transition-transform origin-left ${on ? "scale-x-100" : "scale-x-0"}`}
                />
              </a>
            )
          })}
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-3 inline-flex h-9 items-center border border-line-strong px-3.5 font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-ice transition-colors hover:border-electric hover:text-electric"
          >
            Résumé
          </a>
        </nav>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center border border-line-strong text-ice transition-colors hover:border-electric hover:text-electric md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <Close /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-line bg-navy/95 px-5 pb-5 pt-2 md:hidden"
        >
          {navLinks.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-line py-4 text-xl font-semibold text-ice hover:text-electric"
            >
              {l.label}
              <span className="font-mono text-[11px] text-dim">0{i + 1}</span>
            </a>
          ))}
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-12 items-center justify-center border border-line-strong font-mono text-[12px] uppercase tracking-[0.14em] text-ice hover:border-electric"
          >
            View Résumé
          </a>
        </nav>
      )}
    </header>
  )
}
