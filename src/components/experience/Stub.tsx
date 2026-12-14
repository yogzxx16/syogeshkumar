import type { ExperienceEntry } from '@/content/experience';

interface StubProps {
  entry: ExperienceEntry;
}

export function Stub({ entry }: StubProps) {
  return (
    <article
      className={`exp-stub relative shrink-0 w-full md:w-[330px] lg:w-auto bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-5 shadow-[4px_4px_0_var(--ink)] flex flex-col ${
        entry.summary.length > 0 ? 'justify-start' : 'justify-center'
      } gap-4`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-cobalt">
            {entry.dates}
          </span>
          <h3 className="font-display font-bold text-lg text-ink mt-1 mb-0 leading-snug">
            {entry.role}
          </h3>
          <p className="text-sm font-medium text-ink/80 mt-0.5 mb-0">
            {entry.organization}
          </p>
        </div>

        {/* Circular rubber-stamp motif */}
        <div
          aria-hidden="true"
          className="shrink-0 w-16 h-16 rounded-full border-[2.5px] border-dashed border-coral bg-coral/10 text-coral flex items-center justify-center font-mono text-sm font-extrabold -rotate-12 select-none"
        >
          {entry.initials}
        </div>
      </div>

      {entry.summary.length > 0 && (
        <ul className="space-y-1.5 pl-4 m-0 text-sm text-ink/85 leading-relaxed">
          {entry.summary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </article>
  );
}
