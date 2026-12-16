import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getProjectBySlug, getVisibleProjects } from '@/content/projects';
import { getHomeSeo, getProjectSeo } from '@/content/seo';
import { PageShell } from '@/components/layout/PageShell';
import { CaseStudy } from '@/components/case/CaseStudy';
import { NotFound } from './NotFound';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface WorkDetailProps {
  isOverlay?: boolean;
}

export function WorkDetail({ isOverlay = false }: WorkDetailProps) {
  const { slug = '' } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const project = getProjectBySlug(slug);
  const visibleProjects = useMemo(() => getVisibleProjects(), []);

  const nextProject = useMemo(() => {
    if (!project || visibleProjects.length <= 1) return undefined;
    const idx = visibleProjects.findIndex((p) => p.slug === project.slug);
    return visibleProjects[(idx + 1) % visibleProjects.length];
  }, [project, visibleProjects]);

  const sourceSlug =
    (location.state as { sourceSlug?: string } | null)?.sourceSlug || slug;

  const restoreFocusToArtefact = useCallback(() => {
    window.requestAnimationFrame(() => {
      const target = document.querySelector<HTMLElement>(
        `[data-slug="${CSS.escape(sourceSlug)}"]`,
      );
      target?.focus();
    });
  }, [sourceSlug]);

  const handleClose = useCallback(() => {
    const goBack = () => {
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate('/#work', { replace: true });
      }
      restoreFocusToArtefact();
    };

    if (
      !reducedMotion &&
      'startViewTransition' in document &&
      typeof document.startViewTransition === 'function'
    ) {
      document.startViewTransition(goBack);
    } else {
      goBack();
    }
  }, [navigate, reducedMotion, restoreFocusToArtefact]);

  // Per-project document title, description, canonical & Open Graph tags
  useEffect(() => {
    if (!project) return;
    const projectSeo = getProjectSeo(project);
    const homeSeo = getHomeSeo();

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.content = content;
    };

    const applySeo = (seo: ReturnType<typeof getHomeSeo>) => {
      document.title = seo.title;
      setMeta('meta[name="description"]', seo.description);
      const canonEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonEl) canonEl.href = seo.canonicalUrl;
      setMeta('meta[property="og:title"]', seo.title);
      setMeta('meta[property="og:description"]', seo.description);
      setMeta('meta[property="og:url"]', seo.canonicalUrl);
      setMeta('meta[property="og:image"]', seo.ogImageUrl);
      setMeta('meta[property="og:image:alt"]', seo.ogImageAlt);
      setMeta('meta[name="twitter:title"]', seo.title);
      setMeta('meta[name="twitter:description"]', seo.description);
      setMeta('meta[name="twitter:image"]', seo.ogImageUrl);
      setMeta('meta[name="twitter:image:alt"]', seo.ogImageAlt);
    };

    applySeo(projectSeo);
    return () => applySeo(homeSeo);
  }, [project]);

  // Overlay entrance animation, focus trap & Esc key
  useEffect(() => {
    if (!isOverlay || !project) return;

    const panel = panelRef.current;
    if (panel && !reducedMotion) {
      gsap.fromTo(
        panel,
        { opacity: 0, y: 24, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' },
      );
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the dialog container on open
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [handleClose, isOverlay, project, reducedMotion]);

  if (!project) {
    return <NotFound />;
  }

  if (isOverlay) {
    return (
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} case study`}
        tabIndex={-1}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
        className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs overflow-y-auto p-3 sm:p-6 md:p-10 flex justify-center items-start"
      >
        <div
          ref={panelRef}
          className="relative w-full max-w-5xl graph-paper border-2 border-ink rounded-[var(--radius-paper)] shadow-[8px_8px_0_var(--ink)] p-4 sm:p-8 my-2"
        >
          <CaseStudy
            project={project}
            nextProject={nextProject}
            isOverlay
            onClose={handleClose}
          />
        </div>
      </div>
    );
  }

  return (
    <PageShell>
      <div className="graph-paper min-h-[100svh] px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <div className="max-w-5xl mx-auto">
          <CaseStudy project={project} nextProject={nextProject} />
        </div>
      </div>
    </PageShell>
  );
}
