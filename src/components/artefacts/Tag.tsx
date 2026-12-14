export function Tag() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[176px] h-[184px] mx-auto flex flex-col items-center select-none origin-top transition-transform duration-500 ease-[var(--ease-snap)] group-hover:rotate-6"
    >
      {/* String */}
      <div className="w-0.5 h-6 bg-ink" />

      {/* Shopping tag body */}
      <div className="w-[152px] flex-1 bg-coral border-2 border-ink rounded-[var(--radius-paper)] shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between items-center text-ink">
        <div className="w-4 h-4 rounded-full bg-paper border-2 border-ink" />

        <div className="text-center">
          <div className="font-display font-extrabold text-lg leading-tight">
            E-COMMERCE
          </div>
          <div className="mt-1 inline-block px-2 py-0.5 rounded bg-sticky border border-ink font-mono text-[10px] font-bold">
            STOREFRONT
          </div>
        </div>

        {/* Barcode motif */}
        <div className="w-full h-4 flex items-stretch justify-center gap-0.5 opacity-80">
          {[2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2].map((w, idx) => (
            <span key={idx} style={{ width: `${w * 2}px` }} className="bg-ink" />
          ))}
        </div>
      </div>
    </div>
  );
}
