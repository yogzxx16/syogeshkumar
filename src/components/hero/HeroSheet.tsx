import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SITE } from '@/content/site';
import { StickyNote } from '@/components/ui/StickyNote';
import { Polaroid } from '@/components/ui/Polaroid';
import { TornEdge } from '@/components/ui/TornEdge';
import { DotMatrixCanvas } from './DotMatrixCanvas';
import { QuickActions } from './QuickActions';
import { TearControl } from './TearControl';
import { LabelTape } from './LabelTape';
import { generateTearEdgePoints } from '@/lib/seed';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function buildTearClipPath(progress: number, points: Array<{ x: number; offset: number }>): string {
  if (progress <= 0.001) {
    return 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
  }
  const waveAmp = Math.sin(progress * Math.PI);
  const topEdge = points
    .map((pt) => {
      const y = Math.min(100, Math.max(0, progress * 100 + pt.offset * waveAmp));
      return `${pt.x}% ${y.toFixed(2)}%`;
    })
    .join(', ');

  return `polygon(${topEdge}, 100% 100%, 0% 100%)`;
}

export function HeroSheet() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [tearProgress, setTearProgress] = useState(0);
  const tearPoints = useMemo(() => generateTearEdgePoints(2026, 28), []);

  const scrollToDesk = useCallback(() => {
    const workEl = document.getElementById('work');
    if (workEl) {
      workEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      workEl.focus({ preventScroll: true });
    }
  }, [reducedMotion]);

  const applyProgress = useCallback(
    (p: number) => {
      const clamped = Math.min(1, Math.max(0, p));
      setTearProgress(clamped);

      const sheet = sheetRef.current;
      if (!sheet) return;

      if (reducedMotion) {
        sheet.style.opacity = '1';
        sheet.style.clipPath = 'none';
      } else {
        sheet.style.opacity = '1';
        sheet.style.clipPath = buildTearClipPath(clamped, tearPoints);
      }
    },
    [reducedMotion, tearPoints],
  );

  const handleDragProgress = useCallback(
    (p: number) => {
      const section = sectionRef.current;
      if (!section) return;
      const scrollSpan = Math.max(120, Math.round(section.offsetHeight * 0.55));
      window.scrollTo({ top: Math.round(p * scrollSpan), behavior: 'auto' });
      applyProgress(p);
    },
    [applyProgress],
  );

  const handleDragEnd = useCallback(
    (p: number) => {
      if (p >= 0.4) {
        scrollToDesk();
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion, scrollToDesk],
  );

  // Pure scroll-driven tear: ScrollTrigger scrub maps first 55% of hero height to progress 0..1
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) {
      applyProgress(0);
      return;
    }

    let cancelled = false;
    let triggered = false;
    let revertFn: (() => void) | undefined;

    const initScroll = async () => {
      if (triggered || cancelled) return;
      triggered = true;
      const { gsap, ScrollTrigger } = await import('@/lib/gsap');
      if (cancelled) return;
      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(120, Math.round(section.offsetHeight * 0.55))}`,
          scrub: 0.3,
          onUpdate: (self) => applyProgress(self.progress),
        });
      }, sectionRef);
      revertFn = () => ctx.revert();
    };

    const onScrollStart = () => {
      void initScroll();
    };

    window.addEventListener('scroll', onScrollStart, { once: true, passive: true });
    const idleTimer = window.setTimeout(() => {
      void initScroll();
    }, 2400);
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScrollStart);
      window.clearTimeout(idleTimer);
      revertFn?.();
    };
  }, [applyProgress, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className="relative cutting-mat cutting-mat-rulers overflow-hidden"
    >
      {/* Peeling graph-paper hero sheet */}
      <div
        ref={sheetRef}
        data-tear-progress={tearProgress.toFixed(3)}
        className="relative z-10 graph-paper min-h-[calc(100svh-64px)] md:min-h-[min(calc(100svh-64px),760px)] flex flex-col justify-between px-4 sm:px-8 lg:px-12 pt-4 sm:pt-7 pb-0 will-change-[clip-path,opacity]"
      >
        <DotMatrixCanvas containerRef={sheetRef} />

        {/* Mobile compact wordmark */}
        <div className="relative z-10 flex md:hidden items-center justify-between mb-2">
          <span className="inline-flex items-center gap-2 font-display font-extrabold text-sm tracking-tight text-ink">
            <span>{SITE.firstName}</span>
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-lime border-2 border-ink text-xs font-extrabold"
            >
              {SITE.initial}
            </span>
          </span>
          <span className="font-mono text-xs text-ink/75 uppercase tracking-wider">
            Build Desk
          </span>
        </div>

        {/* Centerpiece identity */}
        <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-2 sm:py-4">
          <div className="lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
            <div className="min-w-0">
              <div className="hidden sm:block mb-5">
                <StickyNote seedKey="hero-note" rotate={-2.2}>
                  {SITE.noteCaption}
                </StickyNote>
              </div>

              <div className="relative">
                <h1 className="hero-name text-ink m-0 flex flex-col sm:flex-row sm:items-center lg:flex-nowrap gap-y-1 sm:gap-x-3 sm:pr-[104px] lg:pr-0">
                  <span className="select-text whitespace-nowrap">{SITE.firstName}</span>{' '}
                  <span className="inline-flex items-center">
                    <span
                      className="inline-flex items-center justify-center w-[1.05em] h-[1.05em] rounded-full bg-lime border-[3px] sm:border-4 border-ink shadow-[4px_4px_0_var(--ink)] text-ink leading-none select-text"
                      aria-label="S"
                    >
                      {SITE.initial}
                    </span>
                  </span>
                </h1>

                {/* Mobile & tablet (<1024px) compact taped polaroid */}
                <figure
                  style={{ transform: 'rotate(3deg)' }}
                  className="lg:hidden absolute right-1 top-[46px] sm:top-1/2 sm:-translate-y-1/2 w-[62px] sm:w-[88px] bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-1 pb-1.5 shadow-[3px_3px_0_var(--ink)] m-0"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-7 h-2.5 bg-[#e8dfbf]/85 border border-ink/15 -rotate-2 pointer-events-none"
                  />
                  <div className="aspect-[4/5] w-full bg-paper-2 border border-ink/40 overflow-hidden">
                    <img
                      src={SITE.photoPath}
                      alt="Yogeshkumar S"
                      width={640}
                      height={800}
                      loading="eager"
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                </figure>
              </div>

              <p className="mt-3 sm:mt-5 pr-[74px] sm:pr-[104px] lg:pr-0 font-accent italic text-[1.45rem] sm:text-3xl lg:text-4xl text-ink leading-snug max-w-2xl">
                {SITE.roleShort}
              </p>

              <p className="mt-1.5 pr-[74px] sm:pr-[104px] lg:pr-0 text-sm sm:text-base text-ink/80 font-medium max-w-lg">
                {SITE.education.degree} · {SITE.education.institution} ({SITE.education.cohort})
              </p>

              <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-4">
                <QuickActions onOpenDesk={scrollToDesk} />

                {/* Tablet-only single sticker */}
                <div className="hidden md:inline-block lg:hidden">
                  <span className="inline-block bg-coral text-ink border-2 border-ink rounded-[var(--radius-paper)] px-3 py-1.5 shadow-[3px_3px_0_var(--ink)] font-hand text-xl rotate-2">
                    open to internships
                  </span>
                </div>
              </div>
            </div>

            {/* Desktop (>=1024px) right-side Polaroid + sticker cluster */}
            <div className="hidden lg:flex flex-col items-center justify-center relative py-2 pr-4">
              <div className="relative">
                <div className="transition-transform duration-300 ease-[var(--ease-snap)] motion-safe:hover:rotate-1">
                  <Polaroid
                    src={SITE.photoPath}
                    alt="Yogeshkumar S"
                    initials={SITE.initials}
                    caption="Build Desk · 2026"
                    seedKey="hero-polaroid"
                    loading="eager"
                  />
                </div>

                {/* Pink star sticker with neon-lime tip accent */}
                <span
                  aria-hidden="true"
                  className="absolute -top-4 -right-5 w-12 h-12 flex items-center justify-center transition-transform duration-300 ease-[var(--ease-snap)] motion-safe:hover:rotate-12"
                >
                  <svg viewBox="0 0 48 48" className="w-12 h-12 drop-shadow-[3px_3px_0_#1B1B1F]">
                    <defs>
                      <clipPath id="hero-star-clip">
                        <path d="M24 2 L29.5 16.5 L45 18 L33 28 L36.5 44 L24 35.5 L11.5 44 L15 28 L3 18 L18.5 16.5 Z" />
                      </clipPath>
                    </defs>
                    <g clipPath="url(#hero-star-clip)">
                      <path
                        d="M24 2 L29.5 16.5 L45 18 L33 28 L36.5 44 L24 35.5 L11.5 44 L15 28 L3 18 L18.5 16.5 Z"
                        fill="var(--pink)"
                      />
                      {/* ~18% neon-green accent in top & right tips */}
                      <polygon points="24,0 31,17 17,17" fill="var(--lime)" />
                      <polygon points="29,16 48,17 33,29" fill="var(--lime)" />
                    </g>
                    <path
                      d="M24 2 L29.5 16.5 L45 18 L33 28 L36.5 44 L24 35.5 L11.5 44 L15 28 L3 18 L18.5 16.5 Z"
                      fill="none"
                      stroke="#1B1B1F"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                {/* Chennai stamp */}
                <span className="absolute -top-3 -left-7 inline-flex items-center justify-center px-3 py-1 rounded-full bg-paper border-2 border-dashed border-cobalt text-cobalt font-mono text-xs font-extrabold uppercase tracking-wider -rotate-6 shadow-[2px_2px_0_var(--ink)] transition-transform duration-300 ease-[var(--ease-snap)] motion-safe:hover:rotate-0">
                  Chennai
                </span>

                {/* Coral sticky note */}
                <span className="absolute -bottom-7 -right-6 inline-block bg-coral text-ink border-2 border-ink rounded-[var(--radius-paper)] px-3.5 py-2 shadow-[4px_4px_0_var(--ink)] font-hand text-[1.25rem] leading-none rotate-3 transition-transform duration-300 ease-[var(--ease-snap)] motion-safe:hover:-rotate-2">
                  open to internships
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LabelTape + bottom tear control */}
        <div className="relative z-10 max-w-7xl w-full mx-auto mt-3 sm:mt-4 space-y-5 sm:space-y-6">
          <LabelTape />
          <TearControl
            onDragProgress={handleDragProgress}
            onDragEnd={handleDragEnd}
          />
        </div>
      </div>

      {/* Static torn edge separating Hero Sheet from the Cutting Mat Desk */}
      <div className="relative z-20 -mt-5 pointer-events-none">
        <TornEdge fill="var(--mat)" />
      </div>
    </section>
  );
}
