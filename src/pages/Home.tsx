import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { HeroSheet } from '@/components/hero/HeroSheet';
import type { Project } from '@/content/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const Desk = lazy(() =>
  import('@/components/desk/Desk').then((m) => ({ default: m.Desk })),
);
const Notebook = lazy(() =>
  import('@/components/about/Notebook').then((m) => ({ default: m.Notebook })),
);
const Pegboard = lazy(() =>
  import('@/components/skills/Pegboard').then((m) => ({ default: m.Pegboard })),
);
const StampStrip = lazy(() =>
  import('@/components/experience/StampStrip').then((m) => ({ default: m.StampStrip })),
);
const ContactSection = lazy(() =>
  import('@/components/contact/ContactSection').then((m) => ({ default: m.ContactSection })),
);

interface DeferredSectionProps {
  id: string;
  minHeight: string;
  className: string;
  idleMs?: number;
  children: React.ReactNode;
}

function DeferredSection({
  id,
  minHeight,
  className,
  idleMs = 4800,
  children,
}: DeferredSectionProps) {
  const hostRef = useRef<HTMLElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    let done = false;
    const mount = () => {
      if (!done) {
        done = true;
        setMounted(true);
      }
    };

    if (window.location.hash === `#${id}`) {
      mount();
      return;
    }

    const onHash = () => {
      if (window.location.hash === `#${id}`) mount();
    };
    window.addEventListener('hashchange', onHash);

    const obs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                mount();
                obs?.disconnect();
              }
            },
            { rootMargin: '200px 0px' },
          )
        : null;

    obs?.observe(el);

    return () => {
      window.removeEventListener('hashchange', onHash);
      obs?.disconnect();
    };
  }, [id, idleMs]);

  if (!mounted) {
    return (
      <section
        ref={hostRef}
        id={id}
        style={{ minHeight }}
        className={`below-fold-section ${className}`}
      />
    );
  }

  return (
    <div className="below-fold-section">
      <Suspense fallback={<section id={id} style={{ minHeight }} className={className} />}>
        {children}
      </Suspense>
    </div>
  );
}

export function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const handleOpenProject = useCallback(
    (project: Project) => {
      const go = () => {
        navigate(`/work/${project.slug}`, {
          state: { backgroundLocation: location, sourceSlug: project.slug },
        });
      };

      if (
        !reducedMotion &&
        'startViewTransition' in document &&
        typeof document.startViewTransition === 'function'
      ) {
        document.startViewTransition(go);
      } else {
        go();
      }
    },
    [location, navigate, reducedMotion],
  );

  return (
    <PageShell>
      <HeroSheet />

      <DeferredSection id="work" minHeight="65svh" className="cutting-mat" idleMs={4200}>
        <Desk onOpenProject={handleOpenProject} />
      </DeferredSection>

      <DeferredSection id="about" minHeight="420px" className="graph-paper" idleMs={4900}>
        <Notebook />
      </DeferredSection>

      <DeferredSection id="skills" minHeight="420px" className="bg-paper-2" idleMs={5600}>
        <Pegboard />
      </DeferredSection>

      <DeferredSection id="experience" minHeight="320px" className="graph-paper" idleMs={6300}>
        <StampStrip />
      </DeferredSection>

      <DeferredSection id="contact" minHeight="460px" className="bg-paper-2" idleMs={7000}>
        <ContactSection />
      </DeferredSection>
    </PageShell>
  );
}
