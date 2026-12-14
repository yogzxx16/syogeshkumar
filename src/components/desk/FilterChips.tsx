interface FilterChipsProps {
  categories: string[];
  activeCategory: string;
  onSelect: (category: string) => void;
}

export function FilterChips({ categories, activeCategory, onSelect }: FilterChipsProps) {
  return (
    <div
      role="group"
      aria-label="Filter projects by category"
      className="flex flex-wrap items-center gap-2"
    >
      {categories.map((cat) => {
        const active = cat === activeCategory;
        return (
          <button
            key={cat}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(cat)}
            className={`min-h-[48px] min-w-[48px] px-3.5 py-1.5 rounded-full border-2 text-sm font-semibold transition-colors duration-150 cursor-pointer ${
              active
                ? 'bg-lime text-ink border-ink shadow-[2px_2px_0_var(--ink)]'
                : 'bg-paper/95 text-ink border-ink/70 hover:bg-paper'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
