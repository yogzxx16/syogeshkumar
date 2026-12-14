import { useCallback, useEffect, useRef, useState } from 'react';
import type { Project, ProjectMediaItem } from '@/content/projects';

interface DeviceDashboardProps {
  project: Project;
}

export function DeviceDashboard({ project }: DeviceDashboardProps) {
  const desktopItems = project.media.filter((m) => m.kind === 'desktop');
  const mobileItems = project.media.filter((m) => m.kind === 'mobile');
  const allItems: ProjectMediaItem[] = [...desktopItems, ...mobileItems];

  const [desktopIdx, setDesktopIdx] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const openLightbox = (item: ProjectMediaItem, btn: HTMLButtonElement) => {
    const idx = allItems.indexOf(item);
    if (idx === -1) return;
    triggerRef.current = btn;
    setLightboxIdx(idx);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      setLightboxIdx((prev) => {
        if (prev === null || allItems.length === 0) return prev;
        return (prev + delta + allItems.length) % allItems.length;
      });
    },
    [allItems.length],
  );

  // Lightbox keyboard handling (Esc, ArrowLeft, ArrowRight, Tab focus trap)
  useEffect(() => {
    if (lightboxIdx === null) return;
    lightboxRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeLightbox();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
        return;
      }
      if (e.key === 'Tab' && lightboxRef.current) {
        const focusables = Array.from(
          lightboxRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [closeLightbox, lightboxIdx, stepLightbox]);

  if (allItems.length === 0) {
    return null;
  }

  const activeDesktop = desktopItems[desktopIdx] ?? desktopItems[0];
  const activeMobile = mobileItems[mobileIdx] ?? mobileItems[0];
  const hasBoth = desktopItems.length > 0 && mobileItems.length > 0;
  const activeLightbox = lightboxIdx !== null ? allItems[lightboxIdx] : null;

  return (
    <>
      <div
        className={
          hasBoth
            ? 'grid grid-cols-1 md:grid-cols-12 gap-6 items-start'
            : desktopItems.length > 0
              ? 'w-full'
              : 'flex justify-center'
        }
      >
        {/* Desktop browser window */}
        {activeDesktop && (
          <div
            className={`${
              hasBoth ? 'md:col-span-8' : 'w-full'
            } rounded-[var(--radius-paper)] border-2 border-ink bg-paper-2 shadow-[6px_6px_0_var(--ink)] overflow-hidden`}
          >
            {/* Browser chrome */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b-2 border-ink bg-paper">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-coral border border-ink" />
                <span className="w-2.5 h-2.5 rounded-full bg-sticky border border-ink" />
                <span className="w-2.5 h-2.5 rounded-full bg-lime border border-ink" />
              </div>

              <div className="flex-1 max-w-md mx-auto px-3 py-1 rounded-full bg-paper-2 border border-ink/30 font-mono text-xs text-ink/80 truncate text-center">
                {project.title}
              </div>

              {activeDesktop.provenance === 'mockup' ? (
                <span className="px-2 py-0.5 rounded bg-sticky border border-ink font-mono text-[10px] font-bold uppercase text-ink shrink-0">
                  UI concept
                </span>
              ) : (
                <span className="w-12 hidden sm:inline-block" aria-hidden="true" />
              )}
            </div>

            {/* Image button */}
            <button
              type="button"
              onClick={(e) => openLightbox(activeDesktop, e.currentTarget)}
              aria-label={`Open ${project.title} desktop screenshot in lightbox`}
              className="block w-full p-0 border-0 bg-ink/5 cursor-zoom-in focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-[-3px]"
            >
              <img
                src={activeDesktop.src}
                alt={activeDesktop.alt}
                width={activeDesktop.width}
                height={activeDesktop.height}
                loading="lazy"
                className="w-full h-auto block"
              />
            </button>

            {/* Caption & multi-image numbered tabs */}
            <div className="px-4 py-3 border-t border-ink/20 bg-paper flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-ink/85 m-0">{activeDesktop.caption}</p>

              {desktopItems.length > 1 && (
                <div role="tablist" aria-label="Desktop screenshots" className="flex gap-1.5 shrink-0">
                  {desktopItems.map((item, idx) => (
                    <button
                      key={item.src}
                      type="button"
                      role="tab"
                      aria-selected={idx === desktopIdx}
                      onClick={() => setDesktopIdx(idx)}
                      className={`min-w-[36px] min-h-[36px] px-2.5 rounded-[var(--radius-paper)] border border-ink font-mono text-xs font-bold cursor-pointer ${
                        idx === desktopIdx ? 'bg-ink text-paper' : 'bg-paper-2 text-ink'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phone frame */}
        {activeMobile && (
          <div
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || mobileItems.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const dx = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) > 40) {
                setMobileIdx((prev) => (prev + (dx < 0 ? 1 : -1) + mobileItems.length) % mobileItems.length);
              }
            }}
            className={`${
              hasBoth ? 'md:col-span-4' : 'w-full max-w-[360px]'
            } rounded-[20px] border-2 border-ink bg-paper-2 p-3 shadow-[6px_6px_0_var(--ink)] space-y-2.5`}
          >
            {/* Notch bar + optional UI concept badge */}
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="w-10" aria-hidden="true" />
              <span className="w-16 h-1.5 bg-ink/35 rounded-full" aria-hidden="true" />
              {activeMobile.provenance === 'mockup' ? (
                <span className="px-1.5 py-0.5 rounded bg-sticky border border-ink font-mono text-[9px] font-bold uppercase text-ink">
                  UI concept
                </span>
              ) : (
                <span className="w-10" aria-hidden="true" />
              )}
            </div>

            <button
              type="button"
              onClick={(e) => openLightbox(activeMobile, e.currentTarget)}
              aria-label={`Open ${project.title} mobile screenshot in lightbox`}
              className="block w-full p-0 border border-ink/30 rounded-[12px] overflow-hidden bg-paper cursor-zoom-in focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2"
            >
              <img
                src={activeMobile.src}
                alt={activeMobile.alt}
                width={activeMobile.width}
                height={activeMobile.height}
                loading="lazy"
                className="w-full h-auto block"
              />
            </button>

            <div className="px-1 flex items-center justify-between gap-2">
              <p className="text-xs sm:text-sm text-ink/85 m-0">{activeMobile.caption}</p>

              {mobileItems.length > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous mobile screen"
                    onClick={() =>
                      setMobileIdx((prev) => (prev - 1 + mobileItems.length) % mobileItems.length)
                    }
                    className="min-w-[36px] min-h-[36px] rounded-full border border-ink bg-paper text-ink font-bold cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next mobile screen"
                    onClick={() => setMobileIdx((prev) => (prev + 1) % mobileItems.length)}
                    className="min-w-[36px] min-h-[36px] rounded-full border border-ink bg-paper text-ink font-bold cursor-pointer"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox dialog */}
      {activeLightbox && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot preview`}
          tabIndex={-1}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
          className="fixed inset-0 z-[70] bg-ink/80 backdrop-blur-xs p-4 sm:p-8 flex items-center justify-center"
        >
          <div className="relative w-full max-w-5xl bg-paper border-2 border-ink rounded-[var(--radius-paper)] shadow-[8px_8px_0_var(--ink)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase text-ink/80">
                  {project.title} · {activeLightbox.kind}
                </span>
                {activeLightbox.provenance === 'mockup' && (
                  <span className="px-2 py-0.5 rounded bg-sticky border border-ink font-mono text-[10px] font-bold uppercase">
                    UI concept
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                className="min-h-[48px] px-3.5 py-1.5 rounded-full bg-ink text-paper font-mono text-xs font-bold uppercase cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>

            <div className="flex items-center justify-center bg-paper-2 border border-ink/30 rounded-[var(--radius-paper)] overflow-hidden max-h-[70svh]">
              <img
                src={activeLightbox.src}
                alt={activeLightbox.alt}
                width={activeLightbox.width}
                height={activeLightbox.height}
                className="max-h-[70svh] w-auto h-auto object-contain block"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink m-0">{activeLightbox.caption}</p>

              {allItems.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => stepLightbox(-1)}
                    className="min-h-[40px] px-3 rounded-full border-2 border-ink bg-paper-2 font-bold cursor-pointer"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => stepLightbox(1)}
                    className="min-h-[40px] px-3 rounded-full border-2 border-ink bg-paper-2 font-bold cursor-pointer"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
