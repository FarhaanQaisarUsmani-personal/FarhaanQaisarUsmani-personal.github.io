export default function Monogram({ className = "" }: { className?: string }) {
  return (
    <a
      href="#top"
      aria-label="Farhaan Qaisar Usmani, back to top"
      className={`group relative grid h-11 w-11 place-items-center border border-line-strong bg-navy font-display text-[13px] font-bold tracking-[0.02em] text-ice transition-colors hover:border-electric ${className}`}
    >
      <span aria-hidden="true">
        F<span className="text-electric">Q</span>U
      </span>
      {/* corner ticks */}
      <i className="absolute -left-px -top-px h-1.5 w-1.5 border-l border-t border-electric" />
      <i className="absolute -bottom-px -right-px h-1.5 w-1.5 border-b border-r border-electric" />
    </a>
  )
}
