import { useId, useState } from "react"
import { Scan } from "./Icons"
import { CaseStudyPanel, CaseStudyToggle, Label, Tag, type CaseStudyData } from "./ui"

type N = {
  id: string
  x: number
  y: number
  label: string
  kind: "wallet" | "exchange" | "victim" | "flagged"
  info: string
}

const nodes: N[] = [
  { id: "a", x: 52, y: 44, label: "0x3f…a1", kind: "wallet", info: "Regular wallet. Balanced inbound and outbound transfers." },
  { id: "b", x: 132, y: 34, label: "0x71…9c", kind: "wallet", info: "Regular wallet. Long history, low-value transfers." },
  { id: "c", x: 100, y: 108, label: "0xb2…04", kind: "wallet", info: "Regular wallet. Interacts with one exchange." },
  { id: "x", x: 254, y: 52, label: "Exchange", kind: "exchange", info: "Known exchange deposit address." },
  { id: "d", x: 190, y: 104, label: "0xd8…5e", kind: "wallet", info: "Regular wallet. Occasional exchange deposits." },
  { id: "v1", x: 40, y: 198, label: "victim", kind: "victim", info: "Sent funds after approving a lookalike contract." },
  { id: "v2", x: 96, y: 236, label: "victim", kind: "victim", info: "Single large outbound transfer to an unfamiliar wallet." },
  { id: "v3", x: 164, y: 232, label: "victim", kind: "victim", info: "Signed a suspicious approval, then emptied." },
  { id: "h", x: 214, y: 176, label: "0x9a…f2", kind: "flagged", info: "Risk 92/100. 7 inbound from new wallets, forwarded within 2 blocks." },
  { id: "m", x: 306, y: 218, label: "mixer", kind: "flagged", info: "Risk 88/100. Receives from flagged hub, splits into many small transfers." },
  { id: "k", x: 360, y: 138, label: "cash-out", kind: "flagged", info: "Risk 81/100. Fresh wallet fed only by the mixer." },
]

const edges: [string, string, boolean][] = [
  ["a", "b", false],
  ["b", "c", false],
  ["a", "c", false],
  ["b", "x", false],
  ["d", "x", false],
  ["c", "d", false],
  ["v1", "h", true],
  ["v2", "h", true],
  ["v3", "h", true],
  ["d", "h", false],
  ["h", "m", true],
  ["m", "k", true],
]

const study: CaseStudyData = {
  problem:
    "Phishing drainers move stolen crypto through patterns that are hard to see in a flat list of transactions but obvious when drawn as a graph.",
  approach:
    "Model wallets and transfers as a directed graph, then score nodes on heuristics such as fan-in from new wallets, rapid forwarding and links to mixers.",
  takeaway:
    "Graph structure carries signal that per-transaction checks miss, and explaining why a wallet was flagged matters as much as the score.",
  stack: ["Graph analysis", "Heuristic scoring", "Blockchain data", "Security"],
}

const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))

export default function BlockchainCard() {
  const [scan, setScan] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const id = useId()
  const selected = sel ? byId[sel] : null

  const nodeStyle = (n: N) => {
    const flagged = scan && n.kind === "flagged"
    if (flagged) return { fill: "rgba(251,191,36,0.16)", stroke: "#fbbf24" }
    if (n.kind === "exchange") return { fill: "rgba(155,140,255,0.2)", stroke: "#9b8cff" }
    return { fill: "#0a1324", stroke: "#22d8f5" }
  }

  return (
    <article className="flex flex-col border border-line bg-panel/80 p-6 transition-colors duration-300 hover:border-line-strong sm:p-8">
      <div className="mb-5 flex flex-wrap gap-2">
        <Tag>Security</Tag>
        <Tag>Graph analysis</Tag>
      </div>
      <Label className="mb-3 text-electric">Project / 02</Label>
      <h3 className="text-3xl font-bold tracking-[-0.025em] text-ice">Blockchain Security System</h3>
      <p className="mt-3 text-[16px] leading-relaxed text-mist">
        Maps wallet-to-wallet transfers as a graph and surfaces the shape of a phishing cash-out.
      </p>

      <div className="fine-grid mt-6 border border-line bg-navy/60">
        <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2">
          <Label>tx-graph · sample</Label>
          <button
            type="button"
            onClick={() => setScan((v) => !v)}
            aria-pressed={scan}
            className={`inline-flex h-9 items-center gap-2 border px-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${scan ? "border-amber/70 bg-amber/10 text-amber" : "border-line-strong text-ice hover:border-electric hover:text-electric"}`}
          >
            <Scan width={14} height={14} />
            {scan ? "Flagged: 3 wallets" : "Run phishing scan"}
          </button>
        </div>
        <svg
          viewBox="0 0 410 266"
          className="block w-full"
          role="group"
          aria-label="Transaction graph. Select a wallet to inspect it."
        >
          <defs>
            <marker id={`${id}-arr`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 10 5 0 10z" fill="context-stroke" />
            </marker>
          </defs>
          {edges.map(([a, b, bad], i) => {
            const A = byId[a]
            const B = byId[b]
            const hot = scan && bad
            // shorten line so arrow does not sit under node
            const dx = B.x - A.x
            const dy = B.y - A.y
            const len = Math.hypot(dx, dy)
            const ex = B.x - (dx / len) * 13
            const ey = B.y - (dy / len) * 13
            return (
              <line
                key={i}
                x1={A.x}
                y1={A.y}
                x2={ex}
                y2={ey}
                stroke={hot ? "#fbbf24" : "rgba(34,216,245,0.4)"}
                strokeWidth={hot ? 1.8 : 1}
                markerEnd={`url(#${id}-arr)`}
                className={hot ? "edge-flow" : ""}
                style={{ transition: "stroke 0.4s" }}
              />
            )
          })}
          {nodes.map((n) => {
            const s = nodeStyle(n)
            const flagged = scan && n.kind === "flagged"
            const isSel = sel === n.id
            return (
              <g
                key={n.id}
                className="svg-node cursor-pointer"
                role="button"
                tabIndex={0}
                aria-pressed={isSel}
                aria-label={`${n.label}${flagged ? ", flagged as likely phishing" : ""}`}
                onClick={() => setSel(isSel ? null : n.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setSel(isSel ? null : n.id)
                  }
                }}
              >
                <circle cx={n.x} cy={n.y} r={20} fill="transparent" />
                <circle
                  className="node-ring"
                  cx={n.x}
                  cy={n.y}
                  r={isSel ? 11 : 9}
                  fill={s.fill}
                  stroke={isSel ? "#ffffff" : s.stroke}
                  strokeWidth={1.5}
                  strokeDasharray={flagged ? "3 2.5" : undefined}
                  style={{ transition: "all 0.3s" }}
                />
                {flagged && <path d={`M${n.x} ${n.y - 4}v4.5M${n.x} ${n.y + 4.5}v.01`} stroke="#fbbf24" strokeWidth={1.8} strokeLinecap="round" />}
                <text
                  x={n.x}
                  y={n.y + 24}
                  textAnchor="middle"
                  className="fill-dim font-mono"
                  style={{ fontSize: 8.5 }}
                >
                  {n.label}
                </text>
              </g>
            )
          })}
        </svg>
        <p
          aria-live="polite"
          className="min-h-[3.25rem] border-t border-line px-3 py-2.5 font-mono text-[12px] leading-snug text-mist"
        >
          {selected ? (
            <>
              <span className="text-ice">{selected.label}</span> — {selected.info}
            </>
          ) : (
            "Select a node to inspect it, or run the scan."
          )}
        </p>
      </div>

      <div className="mt-6">
        <CaseStudyToggle open={open} onToggle={() => setOpen((v) => !v)} controls={`${id}-cs`} />
      </div>
      <CaseStudyPanel id={`${id}-cs`} open={open} data={study} />
    </article>
  )
}
