export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = '',
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center p-1 rounded-full border-2 border-ink bg-paper-2 ${className}`.trim()}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`min-h-[48px] px-4 py-1.5 rounded-full text-sm font-semibold transition-colors duration-150 cursor-pointer ${
              active
                ? 'bg-ink text-paper shadow-[2px_2px_0_var(--lime)]'
                : 'text-ink hover:bg-paper/70'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
