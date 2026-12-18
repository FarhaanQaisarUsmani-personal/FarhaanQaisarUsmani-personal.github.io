import { Label, Panel, Reveal, SectionHeader } from "./ui"

const groups = [
  {
    key: "01",
    title: "Languages",
    note: "What I write backends and tools in.",
    items: ["Python", "C#", "JavaScript", "SQL"],
  },
  {
    key: "02",
    title: "AI",
    note: "Applied machine learning for real inputs.",
    items: ["PyTorch", "Machine learning", "Computer vision", "Receipt OCR"],
  },
  {
    key: "03",
    title: "Cloud & tools",
    note: "Where it runs and how it ships.",
    items: ["Firebase", "Cloud computing", "REST APIs", "Git"],
  },
]

export default function Skills() {
  return (
    <section id="skills" className="py-20 md:py-28">
      <SectionHeader
        index="03"
        eyebrow="Skills & education"
        title={
          <>
            The <span className="text-electric">toolkit</span>, grouped by what it does.
          </>
        }
      />
      <div className="grid gap-5 md:grid-cols-3">
        {groups.map((g, i) => (
          <Reveal key={g.key} delay={i * 100}>
            <Panel className="group h-full p-6">
              <div className="flex items-center justify-between">
                <Label className="text-electric">{g.key}</Label>
                <span className="h-px flex-1 mx-3 bg-line transition-colors group-hover:bg-electric/50" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-2xl font-bold tracking-[-0.02em] text-ice">{g.title}</h3>
              <p className="mt-1.5 text-[15px] text-mist">{g.note}</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li
                    key={s}
                    className="border border-line-strong px-3 py-1.5 font-mono text-[12.5px] text-ice transition-colors hover:border-electric hover:bg-electric/8 hover:text-electric"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </Panel>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-5">
        <div className="grid border border-line bg-panel/80 sm:grid-cols-3 [&>div+div]:border-t sm:[&>div+div]:border-l sm:[&>div+div]:border-t-0 [&>div]:border-line">
          <div className="p-6">
            <Label>Cumulative GPA</Label>
            <p className="mt-3 flex items-baseline gap-2 text-6xl font-bold tracking-[-0.04em] text-ice">
              3.93
              <span className="font-mono text-sm font-medium tracking-normal text-dim">CGPA / 4.0</span>
            </p>
          </div>
          <div className="p-6">
            <Label>Expected graduation</Label>
            <p className="mt-3 text-4xl font-bold tracking-[-0.03em] text-electric sm:text-5xl">April 2028</p>
          </div>
          <div className="p-6">
            <Label>Program</Label>
            <p className="mt-3 text-xl font-semibold leading-snug text-ice">Computer Science</p>
            <p className="font-mono text-[12.5px] leading-relaxed text-mist">
              Cloud Computing · Sheridan College
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
