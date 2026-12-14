export function KanbanCards() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[228px] h-[168px] mx-auto bg-sticky border-2 border-ink rounded-[var(--radius-paper)] shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between select-none"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
          OUTREACHIQ
        </span>
        <span className="px-1.5 py-0.5 rounded bg-cobalt text-paper font-mono text-[9px] font-bold">
          AI CRM
        </span>
      </div>

      {/* Three mini cards that re-order on hover */}
      <div className="relative flex flex-col gap-1.5">
        <div className="bg-paper border border-ink rounded-xs px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-ink transition-transform duration-300 ease-[var(--ease-snap)] group-hover:translate-y-8">
          <span>Lead #1 · Score 74</span>
          <span className="font-mono text-[9px] text-ink/70">DRAFT</span>
        </div>

        <div className="bg-paper border border-ink rounded-xs px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-ink transition-transform duration-300 ease-[var(--ease-snap)] group-hover:-translate-y-8 group-hover:bg-lime">
          <span>Lead #2 · Score 96</span>
          <span className="font-mono text-[9px] font-bold text-cobalt">DECK</span>
        </div>

        <div className="bg-paper border border-ink rounded-xs px-2.5 py-1.5 flex items-center justify-between text-[11px] font-semibold text-ink transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1">
          <span>Lead #3 · Sent</span>
          <span className="font-mono text-[9px] text-ink/70">CRM</span>
        </div>
      </div>
    </div>
  );
}
