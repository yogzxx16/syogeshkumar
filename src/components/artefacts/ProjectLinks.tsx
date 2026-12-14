import type { Project } from '@/content/projects';

export function CodeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M7 6L3 10l4 4" />
      <path d="M13 6l4 4-4 4" />
      <path d="M11 4l-2 12" />
    </svg>
  );
}

export function ExternalIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M11 4h5v5" />
      <path d="M16 4L9 11" />
      <path d="M15 11v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4" />
    </svg>
  );
}

interface ProjectLinkIconsProps {
  project: Project;
}

export function ProjectLinkIcons({ project }: ProjectLinkIconsProps) {
  const liveHref = project.links.live || project.links.demo;
  const hasLinks = Boolean(
    project.links.github || liveHref || project.links.private || project.links.privateLive,
  );

  if (!hasLinks) return null;

  return (
    <div className="relative z-20 flex items-center gap-1.5 shrink-0">
      {project.links.github && (
        <a
          href={project.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} source code on GitHub (opens in new tab)`}
          title="GitHub repository"
          className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink hover:bg-lime transition-colors focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2"
        >
          <CodeIcon className="w-4 h-4" />
        </a>
      )}
      {liveHref && (
        <a
          href={liveHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} live demo (opens in new tab)`}
          title="Live demo"
          className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] rounded-[var(--radius-paper)] border-2 border-ink bg-ink text-paper hover:bg-cobalt transition-colors focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2"
        >
          <ExternalIcon className="w-4 h-4" />
        </a>
      )}
      {project.links.privateLive && !liveHref && (
        <span className="inline-block bg-sticky text-ink border border-ink rounded-[var(--radius-paper)] px-2 py-0.5 shadow-[2px_2px_0_var(--ink)] font-mono text-[11px] font-bold uppercase tracking-wider -rotate-2 select-none">
          Private deployment
        </span>
      )}
      {project.links.private && !project.links.github && (
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink/70 px-1.5">
          Private
        </span>
      )}
    </div>
  );
}
