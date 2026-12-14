import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { Project } from '@/content/projects';
import { ArtefactGraphic } from '@/components/artefacts/ArtefactGraphic';
import { ProjectLinkIcons } from '@/components/artefacts/ProjectLinks';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';

interface ListViewProps {
  projects: Project[];
  onOpenProject: (project: Project, element: HTMLAnchorElement) => void;
}

export function ListView({ projects, onOpenProject }: ListViewProps) {
  const location = useLocation();
  const coarsePointer = useCoarsePointer();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [gridCursor, setGridCursor] = useState({ x: -999, y: -999 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (coarsePointer) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setGridCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    setCursor({ x: e.clientX + 24, y: e.clientY - 80 });
  };

  const handleMouseLeave = () => {
    setHoveredProject(null);
    setGridCursor({ x: -999, y: -999 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink overflow-hidden shadow-[6px_6px_0_var(--ink)]"
    >
      {/* Wireframe grid with radial-gradient cursor warp/highlight (no heavy shader) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      {!coarsePointer && gridCursor.x > -100 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            backgroundImage:
              'linear-gradient(rgba(43, 75, 255, 0.34) 1px, transparent 1px), linear-gradient(90deg, rgba(43, 75, 255, 0.34) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            backgroundPosition: `${(gridCursor.x % 26) * 0.15}px ${(gridCursor.y % 26) * 0.15}px`,
            WebkitMaskImage: `radial-gradient(180px circle at ${gridCursor.x}px ${gridCursor.y}px, black 0%, transparent 100%)`,
            maskImage: `radial-gradient(180px circle at ${gridCursor.x}px ${gridCursor.y}px, black 0%, transparent 100%)`,
          }}
        />
      )}

      <div className="relative z-10 divide-y divide-ink/25">
        {projects.map((project, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const isExpanded = expandedSlug === project.slug;

          return (
            <div key={project.slug} className="group">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 sm:px-6 py-4 hover:bg-lime/25 transition-colors">
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  <span className="font-mono text-sm font-bold text-cobalt shrink-0 pt-0.5 sm:pt-0">
                    {num}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/work/${project.slug}`}
                        state={{ backgroundLocation: location, sourceSlug: project.slug }}
                        data-slug={project.slug}
                        onMouseEnter={() => {
                          if (!coarsePointer) setHoveredProject(project);
                        }}
                        onFocus={() => {
                          if (!coarsePointer) setHoveredProject(project);
                        }}
                        onBlur={() => setHoveredProject(null)}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
                            e.preventDefault();
                            onOpenProject(project, e.currentTarget);
                          }
                        }}
                        className="font-display font-bold text-xl text-ink no-underline hover:text-cobalt underline-offset-4 hover:underline"
                      >
                        {project.title}
                      </Link>
                    </div>

                    <p className="mt-0.5 text-sm text-ink/80 m-0 truncate">
                      {project.tagline}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 pl-8 md:pl-0">
                  <div className="flex flex-wrap gap-1.5">
                    {project.category.map((cat) => (
                      <span
                        key={cat}
                        className="px-2.5 py-0.5 rounded-full bg-paper-2 border border-ink/50 font-mono text-xs font-medium"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>

                  <span className="font-mono text-sm font-semibold text-ink/75 shrink-0">
                    {project.year}
                  </span>

                  <div className="hidden md:flex items-center">
                    <ProjectLinkIcons project={project} />
                  </div>

                  {coarsePointer && (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedSlug((prev) => (prev === project.slug ? null : project.slug))
                      }
                      className="min-h-[48px] px-3 py-1 rounded-full border border-ink bg-paper-2 text-xs font-semibold cursor-pointer"
                    >
                      {isExpanded ? 'Hide' : 'Preview'}
                    </button>
                  )}
                </div>
              </div>

              {/* Touch inline expansion */}
              {coarsePointer && isExpanded && (
                <div className="px-4 pb-5 pt-3 bg-paper-2/70 border-t border-ink/15 flex flex-col gap-3">
                  <ArtefactGraphic kind={project.artefact} />
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-ink/75">Project links</span>
                    <ProjectLinkIcons project={project} />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {projects.length === 0 && (
          <div className="p-8 text-center text-ink/75 font-medium">
            No projects match this filter.
          </div>
        )}
      </div>

      {/* Floating cursor preview (fine pointer only) */}
      {!coarsePointer && hoveredProject && (
        <div
          aria-hidden="true"
          style={{
            left: `${Math.min(cursor.x, window.innerWidth - 280)}px`,
            top: `${Math.max(16, Math.min(cursor.y, window.innerHeight - 220))}px`,
          }}
          className="fixed z-50 pointer-events-none hidden lg:block p-3 rounded-[var(--radius-paper)] bg-paper border-2 border-ink shadow-[6px_6px_0_var(--ink)]"
        >
          <ArtefactGraphic kind={hoveredProject.artefact} />
        </div>
      )}
    </div>
  );
}
