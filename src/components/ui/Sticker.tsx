import type { ReactNode } from 'react';
import { seededRotation } from '@/lib/seed';

interface StickerProps {
  children: ReactNode;
  seedKey?: string;
  rotate?: number;
  tone?: 'lime' | 'paper' | 'coral' | 'cobalt';
  className?: string;
}

const toneClasses: Record<NonNullable<StickerProps['tone']>, string> = {
  lime: 'bg-lime text-ink',
  paper: 'bg-paper text-ink',
  coral: 'bg-coral text-ink',
  cobalt: 'bg-cobalt text-paper',
};

export function Sticker({
  children,
  seedKey = 'sticker',
  rotate,
  tone = 'lime',
  className = '',
}: StickerProps) {
  const angle = rotate ?? seededRotation(seedKey, 3);

  return (
    <span
      style={{ transform: `rotate(${angle}deg)` }}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-paper)] border-2 border-ink font-mono text-xs font-bold uppercase tracking-wider shadow-[4px_4px_0_var(--ink)] ${toneClasses[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
