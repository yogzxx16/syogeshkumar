import { useEffect, useRef } from 'react';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';
import { useHintOnce } from '@/hooks/useHintOnce';

interface TearControlProps {
  onDragProgress: (progress: number) => void;
  onDragEnd: (progress: number) => void;
}

const DRAG_DISTANCE_PX = 160;

export function TearControl({
  onDragProgress,
  onDragEnd,
}: TearControlProps) {
  const coarsePointer = useCoarsePointer();
  const tearHint = useHintOnce('tear');
  const dragStartY = useRef<number | null>(null);
  const currentProgress = useRef(0);
  const didDrag = useRef(false);

  useEffect(() => {
    if (!tearHint.active) return;
    const onScroll = () => {
      if (window.scrollY > 120) {
        tearHint.markSeen();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [tearHint]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (coarsePointer || e.pointerType === 'touch') return;
    tearHint.markSeen();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    currentProgress.current = 0;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const dy = Math.max(0, e.clientY - dragStartY.current);
    if (dy > 4) didDrag.current = true;
    const next = Math.min(1, dy / DRAG_DISTANCE_PX);
    currentProgress.current = next;
    if (didDrag.current) {
      onDragProgress(next);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartY.current = null;
    if (didDrag.current) {
      onDragEnd(currentProgress.current);
      didDrag.current = false;
    }
  };

  return (
    <div
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: coarsePointer ? 'manipulation' : 'none' }}
      className={`relative w-full pt-1 pb-6 select-none ${
        coarsePointer ? '' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Perforated dashed line */}
      <div className="w-full border-t-2 border-dashed border-ink/40" />
    </div>
  );
}
