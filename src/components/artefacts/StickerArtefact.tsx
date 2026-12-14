export function StickerArtefact() {
  return (
    <div
      aria-hidden="true"
      className="relative w-[224px] h-[168px] mx-auto select-none flex items-center justify-center"
    >
      {/* Die-cut browser window sticker */}
      <div className="relative w-[196px] h-[138px] rounded-[8px] bg-paper border-[3px] border-ink shadow-[4px_4px_0_var(--cobalt)] overflow-hidden flex flex-col transition-transform duration-300 ease-[var(--ease-snap)] group-hover:-rotate-2 group-hover:-translate-y-1">
        {/* Title bar */}
        <div className="h-7 bg-ink text-paper px-2.5 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-coral" />
            <span className="w-2 h-2 rounded-full bg-sticky" />
            <span className="w-2 h-2 rounded-full bg-lime" />
          </div>
          <span className="font-mono text-[9px] font-bold tracking-wider text-paper/80">
            CREATEON.DEV
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 p-3 flex flex-col justify-between bg-cobalt/10">
          <div className="inline-block self-start px-2 py-0.5 rounded bg-cobalt text-paper font-mono text-[9px] font-bold uppercase tracking-wider">
            WEB STUDIO
          </div>
          <div className="font-display font-extrabold text-lg leading-tight text-ink">
            Create. Learn. Grow.
          </div>
        </div>
      </div>

      {/* Pointer cursor sticker */}
      <svg
        viewBox="0 0 32 32"
        className="w-8 h-8 absolute right-2 bottom-2 drop-shadow-[2px_2px_0_#1B1B1F] transition-transform duration-300 ease-[var(--ease-snap)] group-hover:translate-x-1 group-hover:-translate-y-1"
      >
        <path
          d="M5 3 L26 14 L16 17 L13 27 Z"
          fill="#2B4BFF"
          stroke="#1B1B1F"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
