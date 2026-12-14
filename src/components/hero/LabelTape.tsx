import { getVisibleSkills } from '@/content/skills';

export function LabelTape() {
  const skills = getVisibleSkills();

  const renderItems = (prefix: string) =>
    skills.map((skill) => (
      <span key={`${prefix}-${skill.name}`} className="inline-flex items-center gap-3 px-3">
        <span>{skill.name}</span>
        <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-ink/60" />
      </span>
    ));

  return (
    <div
      aria-hidden="true"
      style={{ transform: 'rotate(-1.5deg)' }}
      className="label-tape-wrap relative w-[104%] -ml-[2%] h-8 sm:h-9 bg-paper-2 border-y border-ink/25 shadow-[0_2px_6px_rgba(27,27,31,0.08)] overflow-hidden flex items-center select-none"
    >
      <div className="label-tape-track font-mono text-xs sm:text-sm font-semibold text-ink whitespace-nowrap">
        <div className="flex items-center">{renderItems('a')}</div>
        <div className="flex items-center label-tape-dup">{renderItems('b')}</div>
      </div>
    </div>
  );
}
