import { Link } from 'react-router-dom';
import type { Project } from '@/content/projects';
import { ArtefactGraphic } from '@/components/artefacts/ArtefactGraphic';
import { CodeIcon, ExternalIcon } from '@/components/artefacts/ProjectLinks';
import { Pill } from '@/components/ui/Pill';
import { Button } from '@/components/ui/Button';
import { useSegmentPref } from '@/hooks/useSegmentPref';
import { ModeToggle } from './ModeToggle';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { DeviceDashboard } from './DeviceDashboard';
import { BlueprintPeel } from './BlueprintPeel';

interface CaseStudyProps {
  project: Project;
  nextProject?: Project;
  isOverlay?: boolean;
  onClose?: () => void;
}

export function CaseStudy({
  project,
  nextProject,
  isOverlay = false,
  onClose,
}: CaseStudyProps) {
  const [mode, setMode] = useSegmentPref();
  const isDeep = mode === 'deep';
  const narrative = isDeep ? project.deep : project.simple;

  const liveHref = project.links.live || project.links.demo;
  const hasLinksOrPrivate = Boolean(
    liveHref || project.links.github || project.links.private || project.links.privateLive,
  );

  const coverContent = (
    <div
      style={{ backgroundColor: project.color }}
      className="py-12 sm:py-14 px-6 sm:px-10 flex flex-col justify-center text-ink relative"
    >
      <div className="relative z-10 bg-paper/95 border-2 border-ink rounded-[var(--radius-paper)] p-5 sm:p-7 shadow-[6px_6px_0_var(--ink)] max-w-3xl">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {project.category.map((cat) => (
            <Pill key={cat} tone="paper">
              {cat}
            </Pill>
          ))}
          <Pill tone="lime">{project.year}</Pill>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            {isOverlay ? (
              <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink m-0">
                {project.title}
              </h2>
            ) : (
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink m-0">
                {project.title}
              </h1>
            )}
            <p className="mt-2 text-base sm:text-lg text-ink/85 m-0">
              {project.tagline}
            </p>

            {hasLinksOrPrivate && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {liveHref ? (
                  <Button
                    variant="primary"
                    href={liveHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalIcon className="w-4 h-4" />
                    <span>Live demo</span>
                  </Button>
                ) : (
                  project.links.privateLive && (
                    <span className="font-mono text-xs text-ink/75 bg-paper/80 border border-ink/40 rounded-full px-3 py-1.5">
                      Live deployment is private
                    </span>
                  )
                )}
                {project.links.github && (
                  <Button
                    variant="secondary"
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <CodeIcon className="w-4 h-4" />
                    <span>GitHub</span>
                  </Button>
                )}
                {project.links.private && (
                  <span className="font-mono text-xs uppercase tracking-wider text-ink/70">
                    Private
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="scale-95 sm:scale-105">
              <ArtefactGraphic kind={project.artefact} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <article className="space-y-8">
      {/* Top bar inside case study */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {isOverlay && onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] px-4 py-2 rounded-full bg-paper border-2 border-ink text-sm font-semibold shadow-[3px_3px_0_var(--ink)] cursor-pointer hover:-translate-y-0.5 transition-transform"
          >
            ← Back to desk
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/#work"
              className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-full bg-paper border-2 border-ink text-sm font-semibold text-ink no-underline shadow-[3px_3px_0_var(--ink)]"
            >
              ← Back to desk
            </Link>
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 list-none p-0 m-0 font-mono text-xs text-ink/80">
                <li>
                  <Link to="/" className="text-ink/80 hover:text-cobalt no-underline hover:underline">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link to="/#work" className="text-ink/80 hover:text-cobalt no-underline hover:underline">
                    Work
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-bold text-ink">
                  {project.title}
                </li>
              </ol>
            </nav>
          </div>
        )}

        <span className="font-mono text-xs uppercase tracking-wider text-ink/70">
          Case Study
        </span>
      </div>

      {/* 1. Cover + optional Blueprint Peel */}
      {project.architecture ? (
        <BlueprintPeel
          architecture={project.architecture}
          peel={project.peel}
          headingLevel={isOverlay ? 'h3' : 'h2'}
        >
          {coverContent}
        </BlueprintPeel>
      ) : (
        <div className="rounded-[var(--radius-paper)] border-2 border-ink overflow-hidden">
          {coverContent}
        </div>
      )}

      {/* 2. Sticky ModeToggle */}
      <ModeToggle mode={mode} onChange={setMode} />

      {/* 3. Problem, What I built, Key features */}
      <div
        key={mode}
        className="space-y-6 transition-opacity duration-250 ease-[var(--ease-out)]"
      >
        <section className="bg-paper-2 border-2 border-ink rounded-[var(--radius-paper)] p-5 sm:p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt m-0">
            Problem
          </h2>
          <p className="mt-2 text-lg text-ink leading-relaxed m-0">{narrative.problem}</p>
        </section>

        <section className="bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-5 sm:p-6">
          <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-cobalt m-0">
            What I built
          </h2>
          <p className="mt-2 text-base sm:text-lg text-ink leading-relaxed m-0">
            {narrative.built}
          </p>
        </section>

        <section>
          <h2 className="font-display font-bold text-xl text-ink mb-3 mt-0">
            Key features
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
            {project.features.map((feat) => (
              <li
                key={feat}
                className="bg-paper border-2 border-ink rounded-[var(--radius-paper)] px-4 py-3 shadow-[3px_3px_0_var(--lime)] text-sm sm:text-base font-medium text-ink"
              >
                {feat}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 4. Under the hood only */}
      {isDeep && (
        <div className="space-y-6 pt-2 border-t-2 border-dashed border-ink/25">
          {project.architecture && (
            <ArchitectureDiagram architecture={project.architecture} stack={project.stack} />
          )}

          <section>
            <h2 className="font-display font-bold text-xl text-ink mb-3 mt-0">Stack</h2>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <Pill key={tech} tone="paper">
                  {tech}
                </Pill>
              ))}
            </div>
          </section>

          {project.challenges.length > 0 && (
            <section>
              <h2 className="font-display font-bold text-xl text-ink mb-3 mt-0">
                Challenges &amp; solutions
              </h2>
              <div className="space-y-3">
                {project.challenges.map((ch, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-paper-2 border-2 border-ink rounded-[var(--radius-paper)] p-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold uppercase text-coral">
                        Problem
                      </span>
                      <p className="mt-1 text-sm sm:text-base text-ink m-0">{ch.problem}</p>
                    </div>
                    <div>
                      <span className="font-mono text-xs font-bold uppercase text-mat">
                        Solution
                      </span>
                      <p className="mt-1 text-sm sm:text-base text-ink m-0">{ch.solution}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* 5. Media */}
      {project.media.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-xl text-ink mb-3 mt-0">
            Screens
          </h2>
          <DeviceDashboard project={project} />
        </section>
      )}

      {/* 6. Next project footer */}
      {nextProject && (
        <footer className="pt-6 border-t-2 border-ink flex items-center justify-between gap-4">
          <span className="font-mono text-xs uppercase text-ink/70">Next project</span>
          <Link
            to={`/work/${nextProject.slug}`}
            className="inline-flex items-center gap-2 font-display font-bold text-xl text-cobalt hover:text-ink no-underline"
          >
            <span>{nextProject.title}</span>
            <span aria-hidden="true">→</span>
          </Link>
        </footer>
      )}
    </article>
  );
}
