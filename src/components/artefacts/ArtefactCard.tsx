import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Project } from '@/content/projects';
import { ArtefactGraphic } from './ArtefactGraphic';
import { ProjectLinkIcons } from './ProjectLinks';

interface ArtefactCardProps {
  project: Project;
  isDraggingCanvas?: boolean;
  onOpenProject?: (project: Project, element: HTMLAnchorElement) => void;
  showPeelHint?: boolean;
  peelHintLabel?: string;
}

export function ArtefactCard({
  project,
  isDraggingCanvas = false,
  onOpenProject,
  showPeelHint = false,
  peelHintLabel,
}: ArtefactCardProps) {
  const location = useLocation();
  const [lifted, setLifted] = useState(false);
  const pressTimer = useRef<number | null>(null);
  const longPressed = useRef(false);

  const handleTouchStart = () => {
    longPressed.current = false;
    pressTimer.current = window.setTimeout(() => {
      longPressed.current = true;
      setLifted(true);
    }, 350);
  };

  const clearTouch = () => {
    if (pressTimer.current !== null) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    if (lifted) {
      window.setTimeout(() => setLifted(false), 600);
    }
  };

  return (
    <div
      data-lifted={lifted || showPeelHint ? 'true' : 'false'}
      onTouchStart={handleTouchStart}
      onTouchEnd={clearTouch}
      onTouchCancel={clearTouch}
      className="artefact-card group relative flex flex-col justify-between w-full h-full rounded-[var(--radius-paper)] p-3 bg-paper/95 border-2 border-ink shadow-[0_14px_30px_-12px_rgba(27,27,31,0.35)] text-ink transition-transform duration-300 ease-[var(--ease-out)] motion-safe:hover:-translate-y-3 motion-safe:hover:rotate-0 active:scale-[0.98]"
    >
      <span className="artefact-curl" aria-hidden="true" />

      {showPeelHint && peelHintLabel && (
        <span
          role="status"
          className="absolute -top-3 right-3 z-30 px-2.5 py-0.5 rounded-full bg-sticky border border-ink font-hand text-base text-ink shadow-[2px_2px_0_var(--ink)] pointer-events-none"
        >
          {peelHintLabel}
        </span>
      )}

      <div className="py-1">
        <ArtefactGraphic kind={project.artefact} />
      </div>

      <div className="mt-3 pt-2.5 border-t border-ink/20 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg leading-tight text-ink m-0">
            <Link
              to={`/work/${project.slug}`}
              state={{ backgroundLocation: location, sourceSlug: project.slug }}
              data-slug={project.slug}
              onClick={(e) => {
                if (isDraggingCanvas || longPressed.current) {
                  e.preventDefault();
                  longPressed.current = false;
                  return;
                }
                if (onOpenProject && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                  e.preventDefault();
                  onOpenProject(project, e.currentTarget);
                }
              }}
              className="static text-ink no-underline after:content-[''] after:absolute after:inset-0 after:z-10 focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-3 rounded-[var(--radius-paper)]"
            >
              {project.title}
            </Link>
          </h3>
          <span className="font-mono text-xs text-ink/70">{project.year}</span>
        </div>

        <p className="text-xs text-ink/80 leading-snug line-clamp-2 m-0">
          {project.tagline}
        </p>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1 min-w-0">
            {project.category.map((cat) => (
              <span
                key={cat}
                className="px-2 py-0.5 rounded-full bg-paper-2 border border-ink/40 font-mono text-[10px] font-semibold text-ink"
              >
                {cat}
              </span>
            ))}
          </div>

          <ProjectLinkIcons project={project} />
        </div>
      </div>
    </div>
  );
}
