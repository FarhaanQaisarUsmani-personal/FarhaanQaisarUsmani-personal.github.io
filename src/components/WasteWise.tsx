import { useEffect, useId, useState } from "react"
import { useReducedMotion } from "../lib/useReducedMotion"
import { Bell } from "./Icons"
import { CaseStudyPanel, CaseStudyToggle, Label, Tag, type CaseStudyData } from "./ui"

const receipt = [
  { raw: "ORG MILK 2L", price: "5.49", name: "Organic milk", qty: "2 L", days: 2 },
  { raw: "BABY SPINACH 142G", price: "3.29", name: "Baby spinach", qty: "142 g", days: 3 },
  { raw: "CHKN BRST 1.1KG", price: "11.80", name: "Chicken breast", qty: "1.1 kg", days: 1 },
  { raw: "GRK YOGURT 650G", price: "6.49", name: "Greek yogurt", qty: "650 g", days: 9 },
  { raw: "WHL WHT BREAD", price: "3.99", name: "Whole wheat bread", qty: "1 loaf", days: 5 },
]

const study: CaseStudyData = {
  problem:
    "Groceries get bought, forgotten and binned. Most people have no running picture of what is in their fridge or when it turns.",
  approach:
    "A receipt photo is read into text, a PyTorch model maps terse line items like “CHKN BRST” to real foods, and shelf-life estimates become dated entries in Firebase that trigger alerts.",
  takeaway:
    "Making abbreviated receipt text reliably resolve to actual foods, then keeping the pantry in sync across devices.",
  takeawayLabel: "Current focus",
  stack: ["PyTorch", "Firebase", "Receipt OCR", "Cloud sync"],
}

export default function WasteWise() {
  const reduced = useReducedMotion()
  const [tick, setTick] = useState(0)
  const [open, setOpen] = useState(false)
  const id = useId()
  const total = receipt.length
  // 0..total scanning rows, total+1 alerts shown, total+3 hold then loop
  const cycle = total + 4

  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setTick((v) => (v + 1) % cycle), 950)
    return () => clearInterval(t)
  }, [reduced, cycle])

  const step = reduced ? 99 : tick
  const scanned = Math.min(step, total)
  const alerts = step > total
  const alertCount = receipt.filter((r) => r.days <= 3).length

  return (
    <article className="relative overflow-hidden border border-line bg-panel/80 transition-colors duration-300 hover:border-line-strong">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 opacity-60"
        style={{ background: "radial-gradient(closest-side, rgba(120,98,255,0.18), transparent)" }}
        aria-hidden="true"
      />
      <div className="relative grid gap-10 p-6 sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
        {/* Copy */}
        <div className="flex flex-col lg:col-span-4">
          <div className="mb-6 flex flex-wrap gap-2">
            <Tag tone="status">
              <span className="h-1.5 w-1.5 rounded-full bg-electric" aria-hidden="true" />
              In Development
            </Tag>
            <Tag>PyTorch</Tag>
            <Tag>Firebase</Tag>
          </div>
          <Label className="mb-3 text-electric">Featured / 01</Label>
          <h3 className="text-4xl font-bold tracking-[-0.03em] text-ice sm:text-5xl">WasteWise</h3>
          <p className="mt-5 text-[17px] leading-relaxed text-mist">
            Scan a grocery receipt and get a live pantry inventory with expiry alerts, so food gets
            eaten before it gets binned.
          </p>
          <div className="mt-8 lg:mt-auto lg:pt-8">
            <CaseStudyToggle open={open} onToggle={() => setOpen((v) => !v)} controls={id} />
          </div>
        </div>

        {/* Demo */}
        <div
          className="lg:col-span-8"
          role="img"
          aria-label="Demo: a scanned grocery receipt is parsed into an inventory list, and items close to expiry raise alerts"
        >
          <div className="fine-grid grid items-stretch gap-4 border border-line bg-navy/60 p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_56px_minmax(0,1.15fr)]">
            {/* Receipt */}
            <div className="relative">
              <Label className="mb-2 block">receipt.jpg</Label>
              <div className="relative overflow-hidden bg-[#0d1830] px-4 pb-6 pt-4 font-mono text-[11.5px] text-dim shadow-[0_0_0_1px_rgba(150,180,255,0.16)]">
                <p className="mb-3 border-b border-dashed border-line-strong pb-2 text-center tracking-[0.2em] text-mist">
                  FRESH MART #204
                </p>
                <ul className="space-y-2.5">
                  {receipt.map((r, i) => {
                    const done = i < scanned
                    return (
                      <li
                        key={r.raw}
                        className={`flex justify-between gap-2 border-l-2 pl-2 transition-colors duration-300 ${done ? "border-electric text-ice" : "border-transparent"}`}
                      >
                        <span>{r.raw}</span>
                        <span>{r.price}</span>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-3 flex justify-between border-t border-dashed border-line-strong pt-2 text-mist">
                  <span>TOTAL</span>
                  <span>31.06</span>
                </p>
                {!reduced && (
                  <div
                    className="scan-beam pointer-events-none absolute inset-x-0 h-10 -translate-y-full transition-[top] duration-[900ms] ease-linear"
                    style={{ top: `${scanned >= total ? 100 : 8 + (scanned / total) * 92}%`, opacity: step <= total ? 1 : 0 }}
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>

            {/* Connector */}
            <div className="flex items-center justify-center md:flex-col" aria-hidden="true">
              <div className="flow-line-v h-10 w-px md:hidden" />
              <div className="flow-line hidden h-px w-full md:block" />
              <span className="my-1 hidden font-mono text-[10px] uppercase tracking-widest text-electric md:block [writing-mode:vertical-rl]">
                parse
              </span>
              <div className="flow-line hidden h-px w-full md:block" />
              <div className="flow-line-v h-10 w-px md:hidden" />
            </div>

            {/* Inventory */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label>pantry / inventory</Label>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] text-amber transition-opacity duration-500 ${alerts ? "opacity-100" : "opacity-0"}`}
                >
                  <Bell width={13} height={13} />
                  {alertCount} expiring soon
                </span>
              </div>
              <ul className="space-y-2">
                {receipt.map((r, i) => {
                  const show = i < scanned
                  const soon = r.days <= 3
                  const flagged = alerts && soon
                  return (
                    <li
                      key={r.name}
                      className={`flex items-center justify-between gap-3 border px-3 py-2.5 transition-all duration-500 ${show ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"} ${flagged ? "border-amber/60 bg-amber/8" : "border-line bg-panel"}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[15px] font-medium text-ice">{r.name}</p>
                        <p className="font-mono text-[11px] text-dim">{r.qty}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-[2px] border px-2 py-1 font-mono text-[11px] font-medium ${flagged ? "border-amber/60 text-amber" : soon ? "border-line-strong text-mist" : "border-line text-dim"}`}
                      >
                        {r.days === 1 ? "1 day left" : `${r.days} days left`}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          <p className="mt-3 font-mono text-[11px] text-dim">Concept preview · illustrative data</p>
        </div>
      </div>

      <div className="relative px-6 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
        <CaseStudyPanel id={id} open={open} data={study} />
      </div>
    </article>
  )
}
