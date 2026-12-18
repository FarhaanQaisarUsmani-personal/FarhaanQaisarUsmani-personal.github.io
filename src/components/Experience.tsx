import { useEffect, useRef, useState } from "react"
import { Label, Reveal, SectionHeader, Tag } from "./ui"

function Highlight() {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), {
      threshold: 0.4,
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      className="relative mt-6 overflow-hidden border border-electric/40 bg-gradient-to-br from-electric/10 via-panel to-violet/10 p-6 sm:p-7"
    >
      <Label className="text-electric">Highlight / Staff CMS</Label>
      <p className="mt-3 max-w-xl text-xl font-semibold leading-snug tracking-[-0.01em] text-ice sm:text-2xl">
        Built a content management system used by 20+ staff that cut website update time by 50%.
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-10">
        <dl className="flex gap-8">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Staff users</dt>
            <dd className="text-5xl font-bold tracking-[-0.04em] text-ice">20+</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Update time</dt>
            <dd className="text-5xl font-bold tracking-[-0.04em] text-electric">−50%</dd>
          </div>
        </dl>
        <div className="space-y-2.5" role="img" aria-label="Update time before the CMS compared with after: reduced by half">
          {[
            ["Before", 100, "bg-line-strong"],
            ["After", 50, "bg-electric"],
          ].map(([k, v, c]) => (
            <div key={k as string} className="flex items-center gap-3">
              <span className="w-12 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">{k}</span>
              <div className="h-2 flex-1 bg-navy/70">
                <div
                  className={`h-full ${c} transition-[width] duration-[1400ms] ease-out`}
                  style={{ width: on ? `${v}%` : "0%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type Item = {
  org: string
  role: string
  kind: string
  points: string[]
  tags: string[]
  highlight?: boolean
}

const items: Item[] = [
  {
    org: "Sheridan College",
    role: "Peer Mentor",
    kind: "Mentorship",
    points: [
      "Support fellow students with coursework, study habits and settling into the program.",
      "Explain technical concepts clearly and point people to the right campus resources.",
    ],
    tags: ["Mentoring", "Communication"],
  },
  {
    org: "Radhwa International School",
    role: "IT Intern & Website Developer",
    kind: "IT + Web",
    points: [
      "Supported day-to-day IT needs across the school.",
      "Designed and developed the school website, then built a CMS so non-technical staff could manage content themselves.",
    ],
    tags: ["Web development", "CMS", "IT support"],
    highlight: true,
  },
]

export default function Experience() {
  return (
    <section id="experience" className="py-20 md:py-28">
      <SectionHeader
        index="02"
        eyebrow="Experience"
        title={
          <>
            Shipping for <span className="text-electric">real users</span>, early.
          </>
        }
      />
      <ol className="relative space-y-12">
        {items.map((it) => (
          <li key={it.org} className="relative border-l border-line-strong pl-6 sm:pl-10">
            <span
              className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full border border-electric bg-navy"
              aria-hidden="true"
            />
            <Reveal>
              <div className="grid gap-4 lg:grid-cols-[200px_1fr] lg:gap-10">
                <div>
                  <Label className="text-electric">{it.kind}</Label>
                  <p className="mt-2 font-mono text-[12px] leading-relaxed text-mist">{it.org}</p>
                </div>
                <div>
                  <h3 className="text-2xl font-bold tracking-[-0.02em] text-ice sm:text-[1.75rem]">{it.role}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {it.points.map((p) => (
                      <li key={p} className="flex gap-3 text-[16px] leading-relaxed text-mist">
                        <span className="mt-[0.7em] h-px w-3 shrink-0 bg-electric" aria-hidden="true" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {it.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                  {it.highlight && <Highlight />}
                </div>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
