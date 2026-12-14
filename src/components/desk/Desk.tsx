import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getProjectCategories,
  getVisibleProjects,
  type Project,
} from '@/content/projects';
import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { ArtefactCard } from '@/components/artefacts/ArtefactCard';
import { FilterChips } from './FilterChips';
import { ListView } from './ListView';
import { useHintOnce } from '@/hooks/useHintOnce';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';

type DeskViewMode = 'desk' | 'list';

interface DeskProps {
  onOpenProject: (project: Project, element: HTMLAnchorElement) => void;
}

export function Desk({ onOpenProject }: DeskProps) {
  const allProjects = useMemo(() => getVisibleProjects(), []);
  const categories = useMemo(() => getProjectCategories(allProjects), [allProjects]);

  const [viewMode, setViewMode] = useState<DeskViewMode>('desk');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showFirstPeelHint, setShowFirstPeelHint] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const deskHint = useHintOnce('desk-peel');
  const coarsePointer = useCoarsePointer();

  useEffect(() => {
    if (!deskHint.active) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShowFirstPeelHint(true);
          obs.disconnect();
          timer = window.setTimeout(() => {
            setShowFirstPeelHint(false);
            deskHint.markSeen();
          }, 3500);
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [deskHint]);

  const handleOpenProject = (project: Project, element: HTMLAnchorElement) => {
    setShowFirstPeelHint(false);
    deskHint.markSeen();
    onOpenProject(project, element);
  };

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return allProjects;
    return allProjects.filter((p) => p.category.includes(activeCategory));
  }, [allProjects, activeCategory]);

  return (
    <section
      ref={sectionRef}
      id="work"
      tabIndex={-1}
      aria-labelledby="work-heading"
      className="cutting-mat cutting-mat-rulers px-4 sm:px-8 lg:px-12 py-8 sm:py-12 focus:outline-none"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header & controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <h2
              id="work-heading"
              className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-paper inline-block m-0"
            >
              Things I&apos;ve built
              <MarkerUnderline active color="var(--lime)" className="mt-1" />
            </h2>
            <p className="mt-3 text-paper/85 text-base sm:text-lg max-w-xl m-0">
              Pick up any artefact on the mat to inspect the build, or peel the corner for its
              architecture.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SegmentedControl
              ariaLabel="Project view mode"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: 'desk', label: 'Desk' },
                { value: 'list', label: 'List' },
              ]}
            />
          </div>
        </div>

        {/* Category filter chips */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <FilterChips
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>

        {/* View rendering */}
        {viewMode === 'list' ? (
          <ListView projects={filteredProjects} onOpenProject={onOpenProject} />
        ) : (
          <>
            {/* Tablet (2-col grid) and Desktop (3-col centered-last-row flex-wrap) */}
            <div
              role="region"
              aria-label="Project artefacts on the cutting mat"
              className="hidden sm:grid sm:grid-cols-2 lg:flex lg:flex-wrap lg:justify-center gap-8 lg:gap-10 p-8 lg:p-10 rounded-[var(--radius-paper)] border-2 border-paper/40 cutting-mat items-stretch"
            >
              {filteredProjects.map((project, idx) => (
                <div
                  key={project.slug}
                  style={{ transform: `rotate(${project.rotate}deg)` }}
                  className="flex lg:w-[calc((100%-5rem)/3)]"
                >
                  <ArtefactCard
                    project={project}
                    onOpenProject={handleOpenProject}
                    showPeelHint={idx === 0 && showFirstPeelHint}
                    peelHintLabel={coarsePointer ? 'tap, then peel' : 'peel me'}
                  />
                </div>
              ))}
            </div>

            {/* Mobile (<sm): Horizontal scroll-snap row */}
            <div
              style={{ touchAction: 'pan-x pan-y' }}
              className="sm:hidden flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4"
            >
              {filteredProjects.map((project, idx) => (
                <div
                  key={project.slug}
                  className="snap-center shrink-0 w-[78vw] max-w-[290px] flex justify-center py-2"
                >
                  <ArtefactCard
                    project={project}
                    onOpenProject={handleOpenProject}
                    showPeelHint={idx === 0 && showFirstPeelHint}
                    peelHintLabel={coarsePointer ? 'tap, then peel' : 'peel me'}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
