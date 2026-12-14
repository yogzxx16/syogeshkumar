import { Link } from 'react-router-dom';
import type { Project } from '@/content/projects';
import { pickReadableText } from '@/lib/contrast';

export interface TopToolEntry {
  name: string;
  projects: Project[];
}

interface ClipboardProps {
  topTools: TopToolEntry[];
  selectedSkill: string | null;
  selectedProjects: Project[];
  onReset: () => void;
}

export function Clipboard({
  topTools,
  selectedSkill,
  selectedProjects,
  onReset,
}: ClipboardProps) {
  return (
    <aside
      aria-label="Tool usage clipboard"
      className="relative mt-6 lg:mt-0 bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-5 sm:p-6 shadow-[6px_6px_0_var(--ink)] lg:rotate-[1.5deg] text-ink"
    >
      {/* Metal clip at top */}
      <div
        aria-hidden="true"
        className="absolute -top-4 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none"
      >
        <div className="w-8 h-3 rounded-t-full border-2 border-ink bg-paper-2" />
        <div className="w-20 h-3.5 rounded-xs border-2 border-ink bg-[#c9c4b8] shadow-[2px_2px_0_var(--ink)]" />
      </div>

      {selectedSkill ? (
        <div className="pt-2 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-ink/20 pb-3">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink/70">
                Selected tool
              </span>
              <h3 className="font-display font-extrabold text-2xl text-ink m-0 mt-0.5">
                {selectedSkill}
              </h3>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-mono font-bold text-cobalt underline underline-offset-4 cursor-pointer bg-transparent border-0 py-1"
            >
              Back to overview
            </button>
          </div>

          <div className="space-y-2.5">
            <span className="block font-mono text-xs font-bold uppercase tracking-wider text-ink/75">
              Used in
            </span>

            {selectedProjects.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedProjects.map((project) => {
                  const text = pickReadableText(project.color).text;
                  return (
                    <Link
                      key={project.slug}
                      to={`/work/${project.slug}`}
                      style={{ backgroundColor: project.color, color: text }}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-full border-2 border-ink text-xs font-bold no-underline shadow-[2px_2px_0_var(--ink)] motion-safe:hover:-translate-y-0.5 transition-transform"
                    >
                      <span>{project.title}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-ink/75 bg-paper-2 border border-ink/30 rounded-[var(--radius-paper)] px-3 py-2 m-0">
                Not used in a listed project yet
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="pt-2 space-y-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-ink/20 pb-3">
            <h3 className="font-display font-bold text-lg sm:text-xl text-ink m-0">
              Most used across my builds
            </h3>
            <span className="font-hand text-lg text-ink/75 shrink-0">tap a tool</span>
          </div>

          <ul className="space-y-2.5 list-none p-0 m-0">
            {topTools.map((entry) => (
              <li
                key={entry.name}
                className="flex items-center justify-between gap-3 py-1.5 border-b border-dashed border-ink/20 last:border-b-0"
              >
                <span className="font-mono text-xs sm:text-sm font-bold text-ink">
                  {entry.name}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {entry.projects.map((p) => (
                      <span
                        key={p.slug}
                        title={p.title}
                        style={{ backgroundColor: p.color }}
                        className="w-2.5 h-2.5 rounded-full border border-ink"
                      />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-extrabold text-ink w-4 text-right">
                    {entry.projects.length}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <p className="font-mono text-xs text-ink/75 m-0 mt-4 pt-3 border-t border-ink/15">
            Git &amp; GitHub: every project
          </p>
        </div>
      )}
    </aside>
  );
}
