import type { ReactNode } from 'react';

interface PillProps {
  children: ReactNode;
  tone?: 'paper' | 'lime' | 'cobalt' | 'coral' | 'ink';
  className?: string;
}

const toneMap: Record<NonNullable<PillProps['tone']>, string> = {
  paper: 'bg-paper text-ink border-ink',
  lime: 'bg-lime text-ink border-ink',
  cobalt: 'bg-cobalt text-paper border-ink',
  coral: 'bg-coral text-ink border-ink',
  ink: 'bg-ink text-paper border-ink',
};

export function Pill({ children, tone = 'paper', className = '' }: PillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 max-w-full px-3 py-1 rounded-full border text-sm font-medium leading-tight ${toneMap[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
