export function SwapCards() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[220px] h-[168px] mx-auto select-none"
    >
      {/* Back card (lime) */}
      <div className="absolute right-2 top-3 w-[160px] h-[120px] rounded-[var(--radius-paper)] bg-lime border-2 border-ink shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between transition-transform duration-300 ease-[var(--ease-snap)] group-hover:-translate-x-5 group-hover:-translate-y-2 group-hover:-rotate-6">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink/80">
          Learn
        </span>
        <span className="font-display font-extrabold text-lg text-ink leading-tight">
          UI / React
        </span>
      </div>

      {/* Front card (cobalt) */}
      <div className="absolute left-2 bottom-2 w-[166px] h-[126px] rounded-[var(--radius-paper)] bg-cobalt border-2 border-ink shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between text-paper transition-transform duration-300 ease-[var(--ease-snap)] group-hover:translate-x-5 group-hover:translate-y-1 group-hover:rotate-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-paper/85">
            Teach
          </span>
          <span className="px-1.5 py-0.5 rounded bg-lime text-ink font-mono text-[10px] font-bold border border-ink">
            +XP
          </span>
        </div>
        <span className="font-display font-extrabold text-xl leading-tight">
          SkillSwap
        </span>
      </div>
    </div>
  );
}
