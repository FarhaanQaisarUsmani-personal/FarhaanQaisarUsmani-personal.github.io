import { useEffect, useRef } from "react"
import { useReducedMotion } from "../lib/useReducedMotion"

type V3 = [number, number, number]
type Edge = { a: number; b: number; faint: boolean }

/* ---------- Graph construction (runs once) ---------- */

function resample(pts: [number, number][], closed: boolean, step: number) {
  const p = closed ? [...pts, pts[0]] : pts
  const seg: number[] = []
  let len = 0
  for (let i = 1; i < p.length; i++) {
    const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
    seg.push(d)
    len += d
  }
  const n = Math.max(1, Math.round(len / step))
  const count = closed ? n : n + 1
  const out: [number, number][] = []
  for (let k = 0; k < count; k++) {
    let t = (k * len) / n
    let i = 0
    while (i < seg.length - 1 && t > seg[i]) {
      t -= seg[i]
      i++
    }
    const f = seg[i] === 0 ? 0 : Math.min(1, t / seg[i])
    out.push([p[i][0] + (p[i + 1][0] - p[i][0]) * f, p[i][1] + (p[i + 1][1] - p[i][1]) * f])
  }
  return out
}

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildGraph() {
  const strokes: { pts: [number, number][]; closed?: boolean }[] = []
  // F
  strokes.push({ pts: [[0, 1.4], [0, 0], [0.82, 0]] })
  strokes.push({ pts: [[0, 0.7], [0.62, 0.7]] })
  // Q
  const ox = 1.5
  const ell: [number, number][] = []
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2
    ell.push([ox + 0.5 + Math.cos(a) * 0.5, 0.7 + Math.sin(a) * 0.7])
  }
  strokes.push({ pts: ell, closed: true })
  strokes.push({ pts: [[ox + 0.55, 1.0], [ox + 1.02, 1.48]] })
  // U
  const ux = 3.0
  const u: [number, number][] = [[ux, 0], [ux, 0.95]]
  for (let i = 1; i < 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI
    u.push([ux + 0.5 + Math.cos(a) * 0.5, 0.95 + Math.sin(a) * 0.5])
  }
  u.push([ux + 1, 0.95], [ux + 1, 0])
  strokes.push({ pts: u })

  const cx = (ux + 1) / 2
  const cy = 0.72
  const nodes: V3[] = []
  const edges: Edge[] = []
  const layers = [-0.16, 0.16]
  const layerIdx: number[][] = [[], []]

  layers.forEach((z, L) => {
    const local: [number, number][] = []
    const find = (x: number, y: number) => local.findIndex((q) => Math.hypot(q[0] - x, q[1] - y) < 0.13)
    const idxOf: number[] = []
    for (const s of strokes) {
      const pts = resample(s.pts, !!s.closed, 0.3)
      let prev = -1
      const first = { i: -1 }
      pts.forEach((p) => {
        let k = find(p[0], p[1])
        if (k < 0) {
          local.push(p)
          nodes.push([p[0] - cx, p[1] - cy, z])
          idxOf.push(nodes.length - 1)
          k = local.length - 1
        }
        const id = idxOf[k]
        if (first.i < 0) first.i = id
        if (prev >= 0 && prev !== id) edges.push({ a: prev, b: id, faint: false })
        prev = id
      })
      if (s.closed && prev !== first.i) edges.push({ a: prev, b: first.i, faint: false })
    }
    layerIdx[L] = idxOf
  })
  // Depth links between layers
  for (let i = 0; i < layerIdx[0].length; i++) {
    edges.push({ a: layerIdx[0][i], b: layerIdx[1][i], faint: false })
  }
  const letterCount = nodes.length

  // Ambient satellites
  const r = rng(27)
  for (let i = 0; i < 30; i++) {
    let p: V3
    do {
      p = [(r() - 0.5) * 6.4, (r() - 0.5) * 3.8, (r() - 0.5) * 3.4]
    } while (Math.abs(p[0]) < 2.1 && Math.abs(p[1]) < 0.95 && Math.abs(p[2]) < 0.5)
    nodes.push(p)
    const me = nodes.length - 1
    const ds = nodes
      .slice(0, letterCount)
      .map((q, j) => [Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), j] as const)
      .sort((x, y) => x[0] - y[0])
    edges.push({ a: me, b: ds[0][1], faint: true })
    if (i % 2 === 0) edges.push({ a: me, b: ds[1][1], faint: true })
  }

  const adj: number[][] = nodes.map(() => [])
  edges.forEach((e, i) => {
    adj[e.a].push(i)
    adj[e.b].push(i)
  })
  return { nodes, edges, adj, letterCount }
}

const G = buildGraph()
export const graphStats = { nodes: G.nodes.length, edges: G.edges.length }

/* ---------- Component ---------- */

type Pulse = { e: number; from: number; p: number; speed: number }

export default function NodeCloud() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current!
    const canvas = canvasRef.current!
    const ctx = canvas.getContext("2d")!
    const { nodes, edges, adj } = G
    let w = 0
    let h = 0
    let dpr = 1
    let raf = 0
    let visible = true
    let last = performance.now()
    const start = last
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
    const flash = new Float32Array(nodes.length)
    const rand = rng(91)
    const pulses: Pulse[] = []
    const spawn = (): Pulse => {
      const e = Math.floor(rand() * edges.length)
      return { e, from: rand() < 0.5 ? edges[e].a : edges[e].b, p: 0, speed: 0.45 + rand() * 0.5 }
    }
    if (!reduced) for (let i = 0; i < 16; i++) pulses.push({ ...spawn(), p: rand() })

    const resize = () => {
      const r = wrap.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduced) draw(0)
    }

    const proj = new Float32Array(nodes.length * 3)

    function draw(t: number) {
      ctx.clearRect(0, 0, w, h)
      const yaw = reduced ? -0.42 : -0.3 + Math.sin(t * 0.35) * 0.3 + mouse.x * 0.45
      const pitch = reduced ? 0.12 : 0.1 + Math.sin(t * 0.27) * 0.06 - mouse.y * 0.2
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      const cam = 7
      const scale = Math.min(w / 5.1, h / 2.9)
      const ox = w / 2
      const oy = h / 2

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const bob = reduced ? 0 : Math.sin(t * 0.9 + i * 1.7) * 0.035
        const x0 = n[0]
        const y0 = n[1] + bob
        const z0 = n[2]
        const x1 = x0 * cy + z0 * sy
        const z1 = -x0 * sy + z0 * cy
        const y2 = y0 * cp - z1 * sp
        const z2 = y0 * sp + z1 * cp
        const f = cam / (cam - z2)
        proj[i * 3] = ox + x1 * scale * f
        proj[i * 3 + 1] = oy + y2 * scale * f
        proj[i * 3 + 2] = z2
      }
      const depthA = (z: number) => Math.min(1, Math.max(0, (z + 1.8) / 3.6))

      // edges
      ctx.lineCap = "round"
      for (const e of edges) {
        const ax = proj[e.a * 3], ay = proj[e.a * 3 + 1], az = proj[e.a * 3 + 2]
        const bx = proj[e.b * 3], by = proj[e.b * 3 + 1], bz = proj[e.b * 3 + 2]
        const d = depthA((az + bz) / 2)
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        if (e.faint) {
          ctx.strokeStyle = `rgba(155,140,255,${0.1 + d * 0.22})`
          ctx.lineWidth = 0.8
        } else {
          ctx.strokeStyle = `rgba(34,216,245,${0.2 + d * 0.38})`
          ctx.lineWidth = 1
        }
        ctx.stroke()
      }

      // pulses
      for (const p of pulses) {
        const e = edges[p.e]
        const to = p.from === e.a ? e.b : e.a
        const ax = proj[p.from * 3], ay = proj[p.from * 3 + 1]
        const bx = proj[to * 3], by = proj[to * 3 + 1]
        const hx = ax + (bx - ax) * p.p
        const hy = ay + (by - ay) * p.p
        const tp = Math.max(0, p.p - 0.35)
        const tx = ax + (bx - ax) * tp
        const ty = ay + (by - ay) * tp
        const g = ctx.createLinearGradient(tx, ty, hx, hy)
        g.addColorStop(0, "rgba(34,216,245,0)")
        g.addColorStop(1, "rgba(220,250,255,0.95)")
        ctx.strokeStyle = g
        ctx.lineWidth = 1.8
        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.stroke()
        ctx.fillStyle = "#e9fdff"
        ctx.beginPath()
        ctx.arc(hx, hy, 1.7, 0, Math.PI * 2)
        ctx.fill()
      }

      // nodes (back to front by simple depth alpha)
      for (let i = 0; i < nodes.length; i++) {
        const x = proj[i * 3], y = proj[i * 3 + 1], z = proj[i * 3 + 2]
        const d = depthA(z)
        const ambient = i >= G.letterCount
        const r = (ambient ? 1.3 : 2) + d * (ambient ? 1.2 : 1.6)
        if (flash[i] > 0.02) {
          ctx.strokeStyle = `rgba(34,216,245,${flash[i] * 0.7})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(x, y, r + 3 + (1 - flash[i]) * 6, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.fillStyle = ambient ? `rgba(190,180,255,${0.35 + d * 0.5})` : `rgba(234,243,255,${0.5 + d * 0.5})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!visible) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      for (let i = 0; i < flash.length; i++) flash[i] *= 0.94
      for (const p of pulses) {
        p.p += dt * p.speed
        if (p.p >= 1) {
          const e = edges[p.e]
          const to = p.from === e.a ? e.b : e.a
          flash[to] = 1
          const opts = adj[to].filter((x) => x !== p.e)
          const next = opts.length ? opts[Math.floor(rand() * opts.length)] : p.e
          p.e = next
          p.from = to
          p.p = 0
          p.speed = 0.45 + rand() * 0.5
        }
      }
      draw((now - start) / 1000)
    }

    const onMove = (ev: PointerEvent) => {
      const r = wrap.getBoundingClientRect()
      mouse.tx = ((ev.clientX - r.left) / r.width - 0.5) * 2
      mouse.ty = ((ev.clientY - r.top) / r.height - 0.5) * 2
    }
    const onLeave = () => {
      mouse.tx = 0
      mouse.ty = 0
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    resize()
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(wrap)
    if (!reduced) {
      raf = requestAnimationFrame(frame)
      wrap.addEventListener("pointermove", onMove)
      wrap.addEventListener("pointerleave", onLeave)
    }
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      wrap.removeEventListener("pointermove", onMove)
      wrap.removeEventListener("pointerleave", onLeave)
    }
  }, [reduced])

  return (
    <div
      ref={wrapRef}
      className="relative aspect-[5/4] w-full select-none sm:aspect-[4/3] lg:aspect-[5/4]"
      role="img"
      aria-label="Animated 3D cloud of connected nodes forming the initials F, Q and U, with light pulses travelling along the connections"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
    </div>
  )
}
