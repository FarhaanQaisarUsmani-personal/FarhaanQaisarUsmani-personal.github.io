import Contact from "./components/Contact"
import Experience from "./components/Experience"
import Hero from "./components/Hero"
import Nav from "./components/Nav"
import Skills from "./components/Skills"
import Spine from "./components/Spine"
import Work from "./components/Work"
import { Label } from "./components/ui"

export default function App() {
  return (
    <div className="relative min-h-screen bg-navy text-ice">
      {/* Ambient layers: blueprint grid + subtle violet light */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="page-grid absolute inset-0" />
        <div
          className="absolute -right-40 -top-40 h-[640px] w-[640px]"
          style={{ background: "radial-gradient(closest-side, rgba(120,98,255,0.16), transparent)" }}
        />
        <div
          className="absolute -bottom-52 -left-40 h-[560px] w-[560px]"
          style={{ background: "radial-gradient(closest-side, rgba(34,216,245,0.07), transparent)" }}
        />
      </div>

      <Nav />

      <main className="relative z-10 mx-auto max-w-[1240px]">
        <Spine />
        <div className="relative z-10 pr-5 md:pr-8" style={{ paddingLeft: "var(--pl)" }}>
          <Hero />
          <Work />
          <Experience />
          <Skills />
          <Contact />
        </div>
      </main>

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 py-6 pr-5 sm:flex-row sm:items-center sm:justify-between md:pr-8" style={{ paddingLeft: "var(--pl)" }}>
          <Label>© {new Date().getFullYear()} Farhaan Qaisar Usmani</Label>
          <Label>Toronto, ON · Open to Summer 2027</Label>
        </div>
      </footer>
    </div>
  )
}
