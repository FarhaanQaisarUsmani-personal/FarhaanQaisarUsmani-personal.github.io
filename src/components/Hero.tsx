import { profile } from "../data"
import { ArrowUpRight } from "./Icons"
import NodeCloud, { graphStats } from "./NodeCloud"
import { Button, Label } from "./ui"

export default function Hero() {
  return (
    <section
      id="top"
      className="grid items-center gap-10 py-14 sm:py-20 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:py-20"
    >
      <div className="relative z-10">
        <div className="mb-8 flex items-center gap-3">
          <Label className="text-electric">Portfolio / 2026</Label>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Label>Toronto, ON</Label>
        </div>

        <h1 className="text-[clamp(3.4rem,13vw,6.25rem)] font-bold leading-[0.92] tracking-[-0.04em] text-ice">
          Farhaan
          <br />
          Qaisar
          <br />
          Usmani
        </h1>

        <p className="mt-8 max-w-[26rem] text-[1.6rem] font-medium leading-[1.2] tracking-[-0.01em] text-ice sm:text-[1.9rem]">
          I build <span className="text-electric">backend systems</span> and{" "}
          <span className="text-electric">AI-powered apps.</span>
        </p>

        <p className="mt-5 font-mono text-[13px] leading-relaxed tracking-wide text-mist">
          Computer Science • Cloud Computing at Sheridan College
        </p>

        <div className="mt-6 inline-flex items-center gap-3 border border-line bg-panel/60 py-2 pl-3 pr-4">
          <span className="status-dot relative h-2 w-2 rounded-full bg-electric shadow-[0_0_8px_rgba(34,216,245,0.9)]" aria-hidden="true" />
          <span className="font-mono text-[12px] font-medium text-ice">
            Available for Summer 2027 internships
          </span>
        </div>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button href="#work">View Projects</Button>
          <Button href={profile.resume} variant="secondary" icon={<ArrowUpRight />} external>
            View Résumé
          </Button>
        </div>
      </div>

      <div className="relative">
        {/* violet light behind the cloud */}
        <div
          className="pointer-events-none absolute -inset-10 -z-0 opacity-70"
          style={{
            background:
              "radial-gradient(closest-side at 60% 45%, rgba(120,98,255,0.18), transparent 70%)",
          }}
          aria-hidden="true"
        />
        <div className="fine-grid relative border border-line">
          <i className="absolute -left-px -top-px h-3 w-3 border-l border-t border-electric" aria-hidden="true" />
          <i className="absolute -right-px -top-px h-3 w-3 border-r border-t border-electric" aria-hidden="true" />
          <i className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-electric" aria-hidden="true" />
          <i className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-electric" aria-hidden="true" />
          <div className="flex items-center justify-between px-4 pt-3">
            <Label>fqu.graph</Label>
            <Label>
              {graphStats.nodes} nodes · {graphStats.edges} edges
            </Label>
          </div>
          <NodeCloud />
          <div className="flex items-center justify-between px-4 pb-3">
            <Label>move cursor to orbit</Label>
            <Label className="text-electric">● live</Label>
          </div>
        </div>
      </div>
    </section>
  )
}
