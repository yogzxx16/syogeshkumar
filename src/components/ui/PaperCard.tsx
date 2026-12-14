import type { ReactNode } from 'react';

interface PaperCardProps {
  children: ReactNode;
  className?: string;
}

export function PaperCard({ children, className = '' }: PaperCardProps) {
  return (
    <div
      className={`bg-paper-2 text-ink border border-ink rounded-[var(--radius-paper)] p-5 shadow-[0_14px_30px_-12px_rgba(27,27,31,0.22)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}
