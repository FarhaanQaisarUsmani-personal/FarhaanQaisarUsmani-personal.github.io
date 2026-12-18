import { useState } from "react"
import { profile } from "../data"
import { ArrowUpRight, Check, Copy, Linkedin, Mail } from "./Icons"
import { Button, Label, Reveal } from "./ui"

export default function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable; mailto link still works */
    }
  }
  return (
    <section id="contact" className="pb-24 pt-20 md:pb-32 md:pt-28">
      <header className="relative">
        <span data-spine-node className="spine-node" aria-hidden="true" />
        <div className="mb-5 flex items-center gap-3">
          <Label className="text-electric">04</Label>
          <span className="h-px w-10 bg-line-strong" aria-hidden="true" />
          <Label>Contact</Label>
        </div>
        <h2 className="max-w-4xl text-[clamp(2.75rem,9vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-ice">
          Let’s build <span className="text-electric">something</span> together
        </h2>
      </header>
      <Reveal className="mt-10">
        <p className="max-w-lg text-lg leading-relaxed text-mist">
          Hiring for Summer 2027 software engineering internships in Toronto? I’d love to hear about
          the team and what you’re building.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={`mailto:${profile.email}`}
            className="group inline-flex min-h-12 items-center gap-3 break-all border-b border-line-strong pb-1 font-mono text-[15px] text-ice transition-colors hover:border-electric hover:text-electric sm:text-lg"
          >
            <Mail />
            {profile.email}
            <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-10 w-fit items-center gap-2 border border-line-strong px-3 font-mono text-[11px] uppercase tracking-[0.12em] text-mist transition-colors hover:border-electric hover:text-electric"
          >
            {copied ? <Check width={14} height={14} /> : <Copy width={14} height={14} />}
            <span aria-live="polite">{copied ? "Copied" : "Copy email"}</span>
          </button>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={`mailto:${profile.email}`} icon={<Mail />}>
            Email me
          </Button>
          <Button href={profile.linkedin} variant="secondary" icon={<Linkedin />} external>
            LinkedIn
          </Button>
        </div>
      </Reveal>
    </section>
  )
}
