import { useEffect, useRef, useState } from 'react';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function EcgStrip() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting ?? true),
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const paused = !inView || reducedMotion || tier === 'low';

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative w-[240px] h-[146px] mx-auto bg-paper border-2 border-ink rounded-[var(--radius-paper)] shadow-[4px_4px_0_var(--ink)] p-3 flex flex-col justify-between overflow-hidden select-none ${
        paused ? 'ecg-paused' : ''
      }`}
    >
      {/* Grid strip background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#FF5A36 1px, transparent 1px), linear-gradient(90deg, #FF5A36 1px, transparent 1px)',
          backgroundSize: '12px 12px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
          PULSE-LINK
        </span>
        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-coral text-ink border border-ink font-mono text-[10px] font-bold">
          URGENT
        </span>
      </div>

      <svg
        viewBox="0 0 220 56"
        className="relative z-10 w-full h-14 overflow-visible"
      >
        <path
          d="M0 32 L38 32 L50 32 L58 14 L68 48 L78 6 L88 42 L98 32 L145 32 L155 18 L164 44 L174 10 L182 32 L220 32"
          fill="none"
          stroke="#FF5A36"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="ecg-line-anim"
        />
      </svg>

      <div className="relative z-10 font-mono text-[10px] text-ink/80 flex justify-between">
        <span>O- / AB+ MATCH</span>
        <span>REST API</span>
      </div>
    </div>
  );
}
