import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowRight, Minus, Plus } from "./Icons"

/** Mono micro-label */
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-dim ${className}`}
    >
      {children}
    </span>
  )
}

type ButtonProps = {
  href: string
  variant?: "primary" | "secondary"
  icon?: ReactNode
  children: ReactNode
  external?: boolean
  download?: boolean
  className?: string
}

/** Pill-free, square-ish button. Primary = filled cyan, secondary = outlined */
export function Button({
  href,
  variant = "primary",
  icon,
  children,
  external,
  download,
  className = "",
}: ButtonProps) {
  const base =
    "group inline-flex h-12 items-center justify-center gap-2.5 px-5 font-display text-[15px] font-semibold transition-all duration-200 rounded-[3px]"
  const styles =
    variant === "primary"
      ? "bg-electric text-navy hover:bg-white hover:-translate-y-0.5"
      : "border border-line-strong text-ice hover:border-electric hover:bg-electric/8 hover:text-white hover:-translate-y-0.5"
  return (
    <a
      href={href}
      className={`${base} ${styles} ${className}`}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      {...(download ? { download: true } : {})}
    >
      {children}
      <span className="transition-transform duration-200 group-hover:translate-x-0.5">
        {icon ?? <ArrowRight />}
      </span>
    </a>
  )
}

/** Small mono tag. tone="status" for in-development style */
export function Tag({
  children,
  tone = "default",
}: {
  children: ReactNode
  tone?: "default" | "status" | "violet"
}) {
  const tones = {
    default: "border-line-strong text-mist",
    status: "border-electric/50 bg-electric/10 text-electric",
    violet: "border-violet/40 bg-violet/10 text-violet",
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

/** Section header with a node that plugs into the page spine */
export function SectionHeader({
  index,
  eyebrow,
  title,
  children,
}: {
  index: string
  eyebrow: string
  title: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="relative mb-12 md:mb-16">
      <span data-spine-node className="spine-node" aria-hidden="true" />
      <div className="mb-5 flex items-center gap-3">
        <Label className="text-electric">{index}</Label>
        <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
        <Label>{eyebrow}</Label>
      </div>
      <h2 className="max-w-3xl text-[2.25rem] font-bold leading-[1.02] tracking-[-0.025em] text-ice sm:text-5xl md:text-[3.5rem]">
        {title}
      </h2>
      {children && <p className="mt-5 max-w-xl text-lg leading-relaxed text-mist">{children}</p>}
    </header>
  )
}

/** Fade + rise on scroll-in */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

export type CaseStudyData = {
  problem: string
  approach: string
  takeaway: string
  takeawayLabel?: string
  stack: string[]
}

export function CaseStudyToggle({
  open,
  onToggle,
  controls,
}: {
  open: boolean
  onToggle: () => void
  controls: string
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      className="group inline-flex h-11 items-center gap-2.5 border-b border-line-strong pr-1 font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-ice transition-colors hover:border-electric hover:text-electric"
    >
      <span className="grid h-5 w-5 place-items-center rounded-full border border-current transition-transform group-hover:rotate-90">
        {open ? <Minus width={12} height={12} /> : <Plus width={12} height={12} />}
      </span>
      {open ? "Close case study" : "Read case study"}
    </button>
  )
}

/** Animated expand/collapse using grid rows */
export function CaseStudyPanel({
  id,
  open,
  data,
}: {
  id: string
  open: boolean
  data: CaseStudyData
}) {
  return (
    <div
      id={id}
      role="region"
      aria-label="Case study"
      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
      // Hide collapsed content from assistive tech and tab order
      {...(!open ? { inert: true } : {})}
    >
      <div className="overflow-hidden">
        <dl className="mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-3">
          {[
            ["Problem", data.problem],
            ["Approach", data.approach],
            [data.takeawayLabel ?? "Takeaway", data.takeaway],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-electric">
                {k}
              </dt>
              <dd className="text-[15px] leading-relaxed text-mist">{v}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
          {data.stack.map((s) => (
            <li
              key={s}
              className="rounded-[2px] border border-line px-2 py-1 font-mono text-[11px] text-dim"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Bordered surface with corner ticks */
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`relative border border-line bg-panel/80 transition-colors duration-300 hover:border-line-strong ${className}`}
    >
      {children}
    </div>
  )
}
