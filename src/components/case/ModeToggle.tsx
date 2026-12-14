import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { CaseStudyMode } from '@/hooks/useSegmentPref';

interface ModeToggleProps {
  mode: CaseStudyMode;
  onChange: (mode: CaseStudyMode) => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="sticky top-2 z-30 flex items-center justify-between gap-4 py-3 px-4 rounded-[var(--radius-paper)] bg-paper/95 backdrop-blur-xs border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
      <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink/80">
        Reading mode
      </span>
      <SegmentedControl
        ariaLabel="Case study detail level"
        value={mode}
        onChange={onChange}
        options={[
          { value: 'simple', label: 'Simple' },
          { value: 'deep', label: 'Under the hood' },
        ]}
      />
    </div>
  );
}
