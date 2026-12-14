import { useEffect, useRef, useState } from 'react';
import { SITE, type NavItem } from '@/content/site';
import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function TopBar() {
  const [activeId, setActiveId] = useState<NavItem['id'] | null>(null);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (window.innerWidth < 768) return;
    let cancelled = false;
    let started = false;
    const triggers: Array<{ kill: () => void }> = [];

    const setup = async () => {
      if (started || cancelled) return;
      started = true;
      const { ScrollTrigger } = await import('@/lib/gsap');
      if (cancelled) return;
      SITE.nav.forEach((item) => {
        const el = document.getElementById(item.id);
        if (!el) return;
        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveId(item.id),
          onEnterBack: () => setActiveId(item.id),
        });
        triggers.push(st);
      });
    };

    const onScrollStart = () => {
      void setup();
    };
    window.addEventListener('scroll', onScrollStart, { once: true, passive: true });
    const timer = window.setTimeout(() => {
      void setup();
    }, 2400);
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScrollStart);
      window.clearTimeout(timer);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setHidden(false);
      return;
    }

    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 80) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 8) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 8) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  return (
    <header
      className={`hidden md:block sticky top-0 z-40 bg-paper/95 backdrop-blur-xs border-b border-ink transition-transform duration-300 ease-[var(--ease-out)] ${
        hidden ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <a
          href="#top"
          className="inline-flex items-center min-h-[48px] gap-2.5 font-display font-extrabold text-lg tracking-tight text-ink no-underline"
        >
          <span>{SITE.firstName}</span>
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-lime border-2 border-ink text-sm font-extrabold"
          >
            {SITE.initial}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-6">
          {SITE.nav.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className="relative inline-flex items-center min-h-[48px] px-2 text-base font-medium text-ink no-underline hover:text-cobalt transition-colors"
              >
                <span>{item.label}</span>
                <span className="absolute left-0 right-0 -bottom-0.5">
                  <MarkerUnderline active={isActive} />
                </span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
