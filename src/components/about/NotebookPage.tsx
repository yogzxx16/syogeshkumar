import type { ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface NotebookPageProps {
  children: ReactNode;
  isFlipping?: boolean;
  isMobile?: boolean;
  height?: number | null;
}

export function NotebookPage({
  children,
  isFlipping = false,
  isMobile = false,
  height = null,
}: NotebookPageProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      style={{
        transformOrigin: 'left center',
        transform: isFlipping
          ? isMobile
            ? 'translateX(-18px)'
            : 'rotateY(-24deg)'
          : 'none',
        opacity: isFlipping ? 0.5 : 1,
        height: height !== null ? `${height}px` : undefined,
        transition: reducedMotion
          ? 'none'
          : isMobile
            ? 'transform 300ms var(--ease-out), opacity 300ms var(--ease-out), height 180ms var(--ease-out)'
            : 'transform 600ms var(--ease-out), opacity 400ms var(--ease-out), height 180ms var(--ease-out)',
      }}
      className="notebook-page-card relative bg-paper-2 border-2 border-ink rounded-[var(--radius-paper)] shadow-[6px_6px_0_var(--ink)] overflow-hidden min-w-0"
    >
      {/* Ruled notebook lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage: 'linear-gradient(transparent 31px, rgba(43, 75, 255, 0.25) 32px)',
          backgroundSize: '100% 32px',
        }}
      />
      <div className="relative z-10 px-5 py-5 lg:px-8 lg:py-7 text-[17px] sm:text-[18px] leading-[1.6] text-ink break-words min-w-0">
        {children}
      </div>
    </div>
  );
}
