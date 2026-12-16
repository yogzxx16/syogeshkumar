import { useEffect, useMemo, useRef } from 'react';
import { getVisibleExperience } from '@/content/experience';
import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { Stub } from './Stub';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function StampStrip() {
  const entries = useMemo(() => getVisibleExperience(), []);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = stripRef.current;
    if (!container || reducedMotion) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    const runAnim = () => {
      import('@/lib/gsap').then(({ gsap }) => {
        if (cancelled) return;
        ctx = gsap.context(() => {
          gsap.from('.exp-stub', {
            scale: 1.1,
            rotation: -2,
            duration: 0.35,
            stagger: 0.06,
            ease: 'back.out(1.4)',
            clearProps: 'transform',
          });
        }, stripRef);
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      runAnim();
      return () => {
        cancelled = true;
        ctx?.revert();
      };
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          obs.disconnect();
          runAnim();
        }
      },
      { rootMargin: '80px 0px', threshold: 0.05 },
    );
    obs.observe(container);

    return () => {
      cancelled = true;
      obs.disconnect();
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="graph-paper px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-t border-ink"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="experience-heading"
            className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink inline-block m-0"
          >
            Experience &amp; stamps
            <MarkerUnderline active color="var(--lime)" className="mt-1" />
          </h2>
          <p className="hidden md:block lg:hidden font-mono text-xs text-ink/75 m-0" aria-hidden="true">
            Swipe or focus &amp; use ← / → keys
          </p>
        </div>

        <div className="relative">
          <div
            ref={stripRef}
            tabIndex={0}
            role="region"
            aria-label="Experience timeline"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                e.currentTarget.scrollBy({ left: 280, behavior: reducedMotion ? 'auto' : 'smooth' });
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                e.currentTarget.scrollBy({ left: -280, behavior: reducedMotion ? 'auto' : 'smooth' });
              }
            }}
            className="flex flex-col md:flex-row md:overflow-x-auto lg:grid lg:grid-cols-3 lg:overflow-visible gap-5 pb-3 pr-2 lg:pr-0 focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-3 rounded-[var(--radius-paper)]"
          >
            {entries.map((entry) => (
              <Stub key={entry.id} entry={entry} />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="hidden md:block lg:hidden pointer-events-none absolute top-0 right-0 bottom-3 w-10 bg-gradient-to-l from-paper to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
