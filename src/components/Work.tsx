import BlockchainCard from "./BlockchainCard"
import WasteWise from "./WasteWise"
import ZombieCard from "./ZombieCard"
import { Reveal, SectionHeader } from "./ui"

export default function Work() {
  return (
    <section id="work" className="py-20 md:py-28">
      <SectionHeader
        index="01"
        eyebrow="Selected work"
        title={
          <>
            Systems that <span className="text-electric">read, sense</span> and simulate.
          </>
        }
      >
        Three projects across applied AI, security and simulation. Open any card for the short
        case study.
      </SectionHeader>
      <div className="flex flex-col gap-6">
        <Reveal>
          <WasteWise />
        </Reveal>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Reveal>
            <BlockchainCard />
          </Reveal>
          <Reveal delay={120}>
            <ZombieCard />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
