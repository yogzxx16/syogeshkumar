import { seededRotation } from '@/lib/seed';
import type { SkillItem } from '@/content/skills';

interface ToolTileProps {
  skill: SkillItem;
  usedIn: string[];
  isActive: boolean;
  isDimmed: boolean;
  swingOnce?: boolean;
  onActivate: (skillName: string) => void;
}

export function ToolTile({
  skill,
  usedIn,
  isActive,
  isDimmed,
  swingOnce = false,
  onActivate,
}: ToolTileProps) {
  const angle = seededRotation(skill.name, 2);

  return (
    <div
      className={`relative max-w-full shrink-0 transition-opacity duration-200 ${
        isDimmed ? 'opacity-35' : 'opacity-100'
      }`}
    >
      {isActive && usedIn.length > 0 && (
        <div
          role="status"
          className="lg:hidden absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-30 pointer-events-none w-max max-w-[210px] text-center px-2.5 py-1 rounded-[var(--radius-paper)] bg-ink text-paper font-mono text-[11px] leading-snug shadow-[3px_3px_0_var(--lime)]"
        >
          Used in: {usedIn.join(', ')}
        </div>
      )}

      <button
        type="button"
        onMouseEnter={() => onActivate(skill.name)}
        onFocus={() => onActivate(skill.name)}
        onClick={() => onActivate(skill.name)}
        style={{
          transform: `rotate(${angle}deg)`,
          transformOrigin: 'top center',
        }}
        className={`group relative flex flex-col items-center max-w-full min-w-[116px] min-h-[56px] px-3.5 pt-4 pb-2.5 rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink shadow-[3px_3px_0_var(--ink)] cursor-pointer transition-transform duration-500 ease-[var(--ease-snap)] motion-safe:hover:rotate-0 motion-safe:hover:-translate-y-0.5 ${
          isActive ? 'bg-lime' : ''
        } ${swingOnce ? 'peg-swing-once' : ''}`.trim()}
      >
        {/* Peg hole */}
        <span
          aria-hidden="true"
          className="absolute top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-ink/25 border border-ink"
        />
        <span className="font-mono text-xs sm:text-sm font-bold leading-tight text-center break-words">
          {skill.name}
        </span>
      </button>
    </div>
  );
}
