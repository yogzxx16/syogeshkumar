export function PillLabel() {
  const bars = [14, 24, 34, 20, 30, 16, 26, 12];

  return (
    <div
      aria-hidden="true"
      className="relative w-[200px] h-[176px] mx-auto flex flex-col items-center select-none"
    >
      {/* Bottle cap */}
      <div className="w-[104px] h-6 bg-paper-2 border-2 border-ink rounded-t-[4px] flex justify-around items-center px-2">
        <span className="w-0.5 h-3 bg-ink/40" />
        <span className="w-0.5 h-3 bg-ink/40" />
        <span className="w-0.5 h-3 bg-ink/40" />
        <span className="w-0.5 h-3 bg-ink/40" />
      </div>

      {/* Bottle body */}
      <div className="w-[172px] flex-1 bg-paper border-2 border-ink rounded-[10px] shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between overflow-hidden">
        <div className="bg-mat text-paper px-2 py-1 rounded-xs flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold tracking-wider">RX · VOICE</span>
          <span className="w-2.5 h-2.5 rounded-full bg-lime border border-ink" />
        </div>

        {/* Voice waveform that animates on hover */}
        <div className="flex items-center justify-center gap-1.5 h-10">
          {bars.map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}px`, transitionDelay: `${i * 25}ms` }}
              className="w-1.5 rounded-full bg-mat transition-transform duration-300 ease-[var(--ease-snap)] group-hover:scale-y-125 group-hover:bg-cobalt"
            />
          ))}
        </div>

        <div className="border-t border-ink/25 pt-1.5 flex items-center justify-between font-mono text-[10px] text-ink">
          <span className="font-bold">MedReminder</span>
          <span>08:00</span>
        </div>
      </div>
    </div>
  );
}
