import { useCallback, useEffect, useId, useRef, useState } from "react"
import { useReducedMotion } from "../lib/useReducedMotion"
import { Pause, Play, Reset, StepIcon } from "./Icons"
import { CaseStudyPanel, CaseStudyToggle, Label, Tag, type CaseStudyData } from "./ui"

const W = 28
const H = 16
const C = 12 // px per cell (internal resolution)
const EMPTY = 0
const HUMAN = 1
const ZOMBIE = 2

const study: CaseStudyData = {
  problem:
    "How does an outbreak spread when every person only follows simple local rules? I wanted to see emergent behaviour from tiny decisions.",
  approach:
    "A C# grid simulation where humans flee nearby zombies and zombies chase the nearest human, infecting on contact with a set probability. State and rendering are kept separate.",
  takeaway:
    "Small rules produce surprising outcomes, and tuning one probability can flip a run from containment to total collapse.",
  stack: ["C#", "Simulation", "Cellular grid", "State vs. rendering"],
}

function seed() {
  const g = new Uint8Array(W * H)
  let humans = 0
  while (humans < 92) {
    const i = Math.floor(Math.random() * g.length)
    if (g[i] === EMPTY) {
      g[i] = HUMAN
      humans++
    }
  }
  let z = 0
  while (z < 2) {
    const i = Math.floor(Math.random() * g.length)
    if (g[i] === EMPTY) {
      g[i] = ZOMBIE
      z++
    }
  }
  return g
}

function nearest(g: Uint8Array, x: number, y: number, kind: number, r: number) {
  let best: [number, number] | null = null
  let bd = Infinity
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || (!dx && !dy)) continue
      if (g[ny * W + nx] === kind) {
        const d = dx * dx + dy * dy
        if (d < bd) {
          bd = d
          best = [nx, ny]
        }
      }
    }
  }
  return best
}

function tick(src: Uint8Array) {
  const g = src.slice()
  const moved = new Uint8Array(g.length)
  const order = Array.from({ length: g.length }, (_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const tryMove = (from: number, nx: number, ny: number) => {
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) return false
    const to = ny * W + nx
    if (g[to] !== EMPTY) return false
    g[to] = g[from]
    g[from] = EMPTY
    moved[to] = 1
    return true
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]

  for (const idx of order) {
    if (moved[idx] || g[idx] === EMPTY) continue
    const x = idx % W
    const y = (idx / W) | 0
    if (g[idx] === ZOMBIE) {
      const t = nearest(g, x, y, HUMAN, 7)
      if (t) {
        const cheb = Math.max(Math.abs(t[0] - x), Math.abs(t[1] - y))
        if (cheb === 1) {
          if (Math.random() < 0.55) {
            g[t[1] * W + t[0]] = ZOMBIE
            moved[t[1] * W + t[0]] = 1
          }
          moved[idx] = 1
          continue
        }
        if (Math.random() < 0.75) {
          const sx = Math.sign(t[0] - x)
          const sy = Math.sign(t[1] - y)
          if (tryMove(idx, x + sx, y + sy) || tryMove(idx, x + sx, y) || tryMove(idx, x, y + sy)) continue
        }
      } else if (Math.random() < 0.5) {
        const d = dirs[Math.floor(Math.random() * 8)]
        tryMove(idx, x + d[0], y + d[1])
      }
    } else {
      const z = nearest(g, x, y, ZOMBIE, 5)
      if (z && Math.random() < 0.92) {
        const sx = -Math.sign(z[0] - x)
        const sy = -Math.sign(z[1] - y)
        if (tryMove(idx, x + sx, y + sy) || tryMove(idx, x + sx, y) || tryMove(idx, x, y + sy)) continue
      }
      if (Math.random() < 0.35) {
        const d = dirs[Math.floor(Math.random() * 8)]
        tryMove(idx, x + d[0], y + d[1])
      }
    }
  }
  return g
}

function count(g: Uint8Array) {
  let h = 0
  let z = 0
  for (const c of g) {
    if (c === HUMAN) h++
    else if (c === ZOMBIE) z++
  }
  return { h, z }
}

export default function ZombieCard() {
  const reduced = useReducedMotion()
  const id = useId()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const grid = useRef<Uint8Array>(seed())
  const [stats, setStats] = useState(() => count(grid.current))
  const [playing, setPlaying] = useState(!reduced)
  const [gen, setGen] = useState(0)
  const [open, setOpen] = useState(false)

  const draw = useCallback(() => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext("2d")!
    ctx.clearRect(0, 0, cv.width, cv.height)
    const g = grid.current
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = g[y * W + x]
        const px = x * C
        const py = y * C
        if (c === EMPTY) {
          ctx.fillStyle = "rgba(150,180,255,0.14)"
          ctx.fillRect(px + 5, py + 5, 2, 2)
        } else if (c === HUMAN) {
          ctx.fillStyle = "#22d8f5"
          ctx.fillRect(px + 2, py + 2, 8, 8)
        } else {
          ctx.fillStyle = "#f0abfc"
          ctx.fillRect(px + 1, py + 1, 10, 10)
          ctx.fillStyle = "#060b16"
          ctx.fillRect(px + 3, py + 4, 2, 2)
          ctx.fillRect(px + 7, py + 4, 2, 2)
        }
      }
    }
  }, [])

  const advance = useCallback(() => {
    grid.current = tick(grid.current)
    setStats(count(grid.current))
    draw()
  }, [draw])

  useEffect(() => draw(), [draw, gen])

  useEffect(() => {
    if (!playing) return
    const t = setInterval(advance, 170)
    return () => clearInterval(t)
  }, [playing, advance])

  // auto-restart after total outbreak
  useEffect(() => {
    if (stats.h > 0 || !playing) return
    const t = setTimeout(() => {
      grid.current = seed()
      setStats(count(grid.current))
      setGen((v) => v + 1)
    }, 2600)
    return () => clearTimeout(t)
  }, [stats.h, playing])

  const reset = () => {
    grid.current = seed()
    setStats(count(grid.current))
    setGen((v) => v + 1)
  }

  const infectAt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = Math.floor(((e.clientX - r.left) / r.width) * W)
    const y = Math.floor(((e.clientY - r.top) / r.height) * H)
    if (x < 0 || y < 0 || x >= W || y >= H) return
    grid.current[y * W + x] = ZOMBIE
    setStats(count(grid.current))
    draw()
  }

  const addZombie = () => {
    const g = grid.current
    for (let n = 0; n < 200; n++) {
      const i = Math.floor(Math.random() * g.length)
      if (g[i] === HUMAN || g[i] === EMPTY) {
        g[i] = ZOMBIE
        break
      }
    }
    setStats(count(g))
    draw()
  }

  const ctl =
    "inline-flex h-9 items-center gap-2 border border-line-strong px-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-ice transition-colors hover:border-electric hover:text-electric"

  return (
    <article className="flex flex-col border border-line bg-panel/80 p-6 transition-colors duration-300 hover:border-line-strong sm:p-8">
      <div className="mb-5 flex flex-wrap gap-2">
        <Tag>C#</Tag>
        <Tag>Simulation</Tag>
      </div>
      <Label className="mb-3 text-electric">Project / 03</Label>
      <h3 className="text-3xl font-bold tracking-[-0.025em] text-ice">
        Schrozberg Zombie Outbreak Simulator
      </h3>
      <p className="mt-3 text-[16px] leading-relaxed text-mist">
        A pixel-grid outbreak where humans flee, zombies hunt, and one tiny probability decides who
        survives.
      </p>

      <div className="mt-6 border border-line bg-navy/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-3 py-2">
          <Label>Simulation.cs</Label>
          <div className="flex items-center gap-4 font-mono text-[11px]" aria-live="off">
            <span className="inline-flex items-center gap-1.5 text-ice">
              <i className="inline-block h-2 w-2 bg-electric" aria-hidden="true" />
              Humans {stats.h}
            </span>
            <span className="inline-flex items-center gap-1.5 text-ice">
              <i className="inline-block h-2 w-2 bg-zombie" aria-hidden="true" />
              Zombies {stats.z}
            </span>
          </div>
        </div>
        <div className="p-3">
          <canvas
            ref={canvasRef}
            width={W * C}
            height={H * C}
            onPointerDown={infectAt}
            className="block w-full cursor-crosshair bg-navy [image-rendering:pixelated]"
            role="img"
            aria-label={`Pixel grid simulation with ${stats.h} humans and ${stats.z} zombies. Click a cell to spawn a zombie.`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2.5">
          <button type="button" className={ctl} onClick={() => setPlaying((v) => !v)} aria-pressed={playing}>
            {playing ? <Pause width={13} height={13} /> : <Play width={13} height={13} />}
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className={ctl} onClick={advance} disabled={playing} style={playing ? { opacity: 0.45 } : undefined}>
            <StepIcon width={13} height={13} />
            Step
          </button>
          <button type="button" className={ctl} onClick={addZombie}>
            + Zombie
          </button>
          <button type="button" className={`${ctl} ml-auto`} onClick={reset}>
            <Reset width={13} height={13} />
            Reset
          </button>
        </div>
        <pre className="overflow-x-auto border-t border-line px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-dim">
          <span className="text-violet">if</span> (zombie.Adjacent(Cell.Human))
          {"\n"}  Infect(<span className="text-electric">p: 0.55f</span>);
        </pre>
      </div>

      <div className="mt-6">
        <CaseStudyToggle open={open} onToggle={() => setOpen((v) => !v)} controls={`${id}-cs`} />
      </div>
      <CaseStudyPanel id={`${id}-cs`} open={open} data={study} />
    </article>
  )
}
