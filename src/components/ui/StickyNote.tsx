import type { ReactNode } from 'react';
import { seededRotation } from '@/lib/seed';

interface StickyNoteProps {
  children: ReactNode;
  seedKey?: string;
  rotate?: number;
  className?: string;
}

export function StickyNote({
  children,
  seedKey = 'note',
  rotate,
  className = '',
}: StickyNoteProps) {
  const angle = rotate ?? seededRotation(seedKey, 3);

  return (
    <div
      style={{ transform: `rotate(${angle}deg)` }}
      className={`inline-block bg-sticky text-ink border border-ink/80 rounded-[var(--radius-paper)] px-4 py-2.5 shadow-[4px_4px_0_var(--ink)] font-hand text-[1.25rem] leading-snug transition-transform duration-300 ease-[var(--ease-snap)] motion-safe:hover:rotate-0 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
