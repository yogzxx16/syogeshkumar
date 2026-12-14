export function LeafSensor() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[224px] h-[168px] mx-auto select-none flex items-center justify-center"
    >
      {/* Soil sensor tag */}
      <div className="relative w-[198px] h-[142px] rounded-[var(--radius-paper)] bg-mat border-2 border-ink shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between text-paper">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded bg-sticky text-ink border border-ink font-mono text-[9px] font-bold uppercase tracking-wider">
            AGRI · OS
          </span>
          <span className="w-2.5 h-2.5 rounded-full bg-lime border border-ink transition-transform duration-300 group-hover:scale-125" />
        </div>

        {/* Leaf & probe SVG */}
        <div className="flex items-center justify-center gap-3 my-1">
          <svg
            viewBox="0 0 64 56"
            className="w-14 h-12 transition-transform duration-300 ease-[var(--ease-snap)] group-hover:-rotate-6"
          >
            <path
              d="M12 44 C12 20, 30 8, 54 10 C52 34, 38 48, 16 46 Z"
              fill="#FFC93C"
              stroke="#1B1B1F"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M12 46 Q 28 30, 48 14"
              fill="none"
              stroke="#1B1B1F"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="font-mono text-[10px] leading-snug text-paper/90">
            <div className="text-lime font-bold">SOIL: OK</div>
            <div>NPK · ML</div>
          </div>
        </div>

        <div className="border-t border-paper/25 pt-1.5 flex items-center justify-between font-mono text-[10px]">
          <span className="font-bold text-sticky">KRISHIMITRA</span>
          <span>SENSOR</span>
        </div>
      </div>
    </div>
  );
}
