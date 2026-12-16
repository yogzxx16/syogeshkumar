import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ProjectArchitecture } from '@/content/projects';
import { resolvePeelPalette } from '@/lib/contrast';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface BlueprintPeelProps {
  architecture: ProjectArchitecture;
  peel: { ground: string; accent: string };
  headingLevel?: 'h2' | 'h3';
  children: React.ReactNode;
}

const DRAG_THRESHOLD_PX = 180;

function buildCoverClip(progress: number): string {
  if (progress <= 0.001) {
    return 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
  }
  if (progress >= 0.999) {
    return 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
  }
  const cutX = Math.max(0, 100 - progress * 115);
  const cutY = Math.min(100, progress * 115);
  return `polygon(0% 0%, ${cutX.toFixed(1)}% 0%, 100% ${cutY.toFixed(1)}%, 100% 100%, 0% 100%)`;
}

export function BlueprintPeel({
  architecture,
  peel,
  headingLevel = 'h2',
  children,
}: BlueprintPeelProps) {
  const HeadingTag = headingLevel;
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [peelProgress, setPeelProgress] = useState(0);
  const coverLayerRef = useRef<HTMLDivElement | null>(null);
  const peelBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const animRef = useRef({ progress: 0 });
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const didDrag = useRef(false);

  const headings = architecture.columnHeadings ?? ['Routes', 'Data Model', "What I'd Improve"];

  const palette = useMemo(
    () => resolvePeelPalette(peel.ground, peel.accent),
    [peel.accent, peel.ground],
  );

  const applyProgress = useCallback(
    (p: number) => {
      const clamped = Math.min(1, Math.max(0, p));
      animRef.current.progress = clamped;
      setPeelProgress(clamped);

      const el = coverLayerRef.current;
      if (!el) return;

      if (reducedMotion) {
        el.style.opacity = String(1 - clamped);
        el.style.clipPath = 'none';
      } else {
        el.style.opacity = '1';
        el.style.clipPath = buildCoverClip(clamped);
      }
    },
    [reducedMotion],
  );

  const animateTo = useCallback(
    (open: boolean, returnFocus = false) => {
      setIsOpen(open);
      gsap.killTweensOf(animRef.current);
      gsap.to(animRef.current, {
        progress: open ? 1 : 0,
        duration: reducedMotion ? 0.25 : 0.7,
        ease: 'power2.inOut',
        onUpdate: () => applyProgress(animRef.current.progress),
      });
      if (open) {
        window.requestAnimationFrame(() => closeBtnRef.current?.focus());
      } else if (returnFocus) {
        window.requestAnimationFrame(() => peelBtnRef.current?.focus());
      }
    },
    [applyProgress, reducedMotion],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        animateTo(false, true);
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [animateTo, isOpen]);

  const handleFlapPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = { x: e.clientX, y: e.clientY };
    didDrag.current = false;
  };

  const handleFlapPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStart.current) return;
    const dx = dragStart.current.x - e.clientX;
    const dy = e.clientY - dragStart.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      didDrag.current = true;
    }
    const dist = Math.max(0, (dx + dy) * 0.7);
    applyProgress(Math.min(1, dist / DRAG_THRESHOLD_PX));
  };

  const handleFlapPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragStart.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStart.current = null;
    animateTo(animRef.current.progress >= 0.45);
  };

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-paper)] border-2 border-ink">
      {/* Blueprint layer underneath — always stays in the DOM for SEO & assistive tech */}
      <div
        aria-hidden={!isOpen && peelProgress < 0.1 ? undefined : false}
        className="absolute inset-0 overflow-y-auto p-6 sm:p-8 font-mono text-xs sm:text-sm"
        style={{
          backgroundColor: palette.ground,
          color: palette.text,
          backgroundImage: `linear-gradient(${palette.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${palette.gridLine} 1px, transparent 1px)`,
          backgroundSize: '20px 20px',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pr-20">
          <span
            style={{
              backgroundColor: palette.tagBg,
              color: palette.tagText,
            }}
            className="px-2.5 py-1 rounded font-bold uppercase tracking-wider border border-ink"
          >
            BLUEPRINT LAYER
          </span>
          {isOpen && (
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => animateTo(false, true)}
              className="min-h-[48px] px-3.5 py-1.5 rounded-full bg-paper text-ink border-2 border-ink font-bold text-xs cursor-pointer shadow-[3px_3px_0_var(--ink)]"
            >
              Close blueprint
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {architecture.routes && architecture.routes.length > 0 && (
            <div>
              <HeadingTag
                style={{ color: palette.headingColor }}
                className="font-bold uppercase tracking-wider text-xs mb-2 mt-0"
              >
                {headings[0]}
              </HeadingTag>
              <ul className="space-y-1.5 pl-4 m-0">
                {architecture.routes.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {architecture.dataModel && architecture.dataModel.length > 0 && (
            <div>
              <HeadingTag
                style={{ color: palette.headingColor }}
                className="font-bold uppercase tracking-wider text-xs mb-2 mt-0"
              >
                {headings[1]}
              </HeadingTag>
              <ul className="space-y-1.5 pl-4 m-0">
                {architecture.dataModel.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {architecture.improvements && architecture.improvements.length > 0 && (
            <div>
              <HeadingTag
                style={{ color: palette.headingColor }}
                className="font-bold uppercase tracking-wider text-xs mb-2 mt-0"
              >
                {headings[2]}
              </HeadingTag>
              <ul className="space-y-1.5 pl-4 m-0">
                {architecture.improvements.map((imp) => (
                  <li key={imp}>{imp}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Cover layer on top */}
      <div
        ref={coverLayerRef}
        className={`relative z-10 ${isOpen ? 'pointer-events-none' : ''}`}
      >
        {children}

        {/* Top-right curled flap & accessible toggle button */}
        <button
          ref={peelBtnRef}
          type="button"
          aria-expanded={isOpen}
          aria-label="Peel to show blueprint"
          aria-hidden={isOpen || undefined}
          tabIndex={isOpen ? -1 : 0}
          onClick={() => {
            if (didDrag.current) {
              didDrag.current = false;
              return;
            }
            animateTo(!isOpen);
          }}
          onPointerDown={handleFlapPointerDown}
          onPointerMove={handleFlapPointerMove}
          onPointerUp={handleFlapPointerUp}
          onPointerCancel={handleFlapPointerUp}
          className="group absolute top-0 right-0 z-20 min-h-[48px] min-w-[48px] flex items-center gap-2 pl-4 pr-3 py-2 bg-paper text-ink border-b-2 border-l-2 border-ink rounded-bl-[10px] shadow-[-4px_4px_0_var(--ink)] font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-transform duration-200 motion-safe:hover:-translate-x-1 motion-safe:hover:translate-y-1"
        >
          <span
            className="w-2.5 h-2.5 rounded-full border border-ink"
            style={{ backgroundColor: peel.accent }}
            aria-hidden="true"
          />
          <span>Peel</span>
        </button>
      </div>
    </div>
  );
}
