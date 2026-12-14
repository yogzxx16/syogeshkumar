export function Ticket() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[236px] h-[156px] mx-auto flex items-stretch select-none"
    >
      {/* Main ticket body */}
      <div className="flex-1 bg-coral border-2 border-ink rounded-l-[var(--radius-paper)] p-3.5 flex flex-col justify-between shadow-[4px_4px_0_var(--ink)] text-ink">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest bg-ink text-paper px-1.5 py-0.5 rounded-xs">
            ADMIT ONE
          </span>
          <span className="font-mono text-[11px] font-bold">TMDB</span>
        </div>
        <div>
          <div className="font-display font-extrabold text-2xl leading-none tracking-tight">
            CINIVERSE
          </div>
          <div className="font-mono text-[10px] mt-1 opacity-80">ROW A · WATCHLIST</div>
        </div>
      </div>

      {/* Perforated stub that tears 6px on hover */}
      <div className="w-[54px] bg-paper border-2 border-l-0 border-dashed border-ink rounded-r-[var(--radius-paper)] p-2 flex flex-col items-center justify-between shadow-[4px_4px_0_var(--ink)] transition-transform duration-300 ease-[var(--ease-snap)] group-hover:translate-x-1.5 group-hover:rotate-3">
        <span className="font-mono text-[9px] font-bold text-ink tracking-widest [writing-mode:vertical-rl]">
          #0025
        </span>
        <span className="w-4 h-4 rounded-full bg-coral border border-ink" />
      </div>
    </div>
  );
}
