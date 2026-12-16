import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { HeroSheet } from '@/components/hero/HeroSheet';
import { Desk } from '@/components/desk/Desk';
import { Notebook } from '@/components/about/Notebook';
import { Pegboard } from '@/components/skills/Pegboard';
import { StampStrip } from '@/components/experience/StampStrip';
import { ContactSection } from '@/components/contact/ContactSection';
import type { Project } from '@/content/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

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

      <div className="below-fold-section">
        <Desk onOpenProject={handleOpenProject} />
      </div>

      <div className="below-fold-section">
        <Notebook />
      </div>

      <div className="below-fold-section">
        <Pegboard />
      </div>

      <div className="below-fold-section">
        <StampStrip />
      </div>

      <div className="below-fold-section">
        <ContactSection />
      </div>
    </PageShell>
  );
}
