import { useEffect, useRef, useState } from 'react';
import { useDeviceTier } from '@/hooks/useDeviceTier';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Dot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  phase: number;
}

interface DotMatrixCanvasProps {
  containerRef: React.RefObject<HTMLElement | null>;
  variant?: 'hero' | 'pegboard';
  onCanvasActiveChange?: (active: boolean) => void;
}

const HERO_MAX_DOTS = 6000;
const PEGBOARD_MAX_DOTS = 3000;
const DAMPING = 0.85;
const SPRING = 0.08;
const ASSEMBLE_MS = 600;

export function DotMatrixCanvas({
  containerRef,
  variant = 'hero',
  onCanvasActiveChange,
}: DotMatrixCanvasProps) {
  const isPegboard = variant === 'pegboard';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();
  const [canvasReady, setCanvasReady] = useState(false);

  const useStaticFallback = reducedMotion || tier === 'low';

  // Defer canvas startup until after paint (hero) or within 200px of viewport (pegboard)
  useEffect(() => {
    if (useStaticFallback) {
      onCanvasActiveChange?.(false);
      return;
    }

    let cancelled = false;
    let idleId = 0;
    let timerId = 0;
    let obs: IntersectionObserver | null = null;

    const start = () => {
      if (!cancelled) setCanvasReady(true);
    };

    if (isPegboard) {
      const container = containerRef.current;
      if (!container || typeof IntersectionObserver === 'undefined') {
        start();
        return;
      }
      obs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            start();
            obs?.disconnect();
          }
        },
        { rootMargin: '200px 0px' },
      );
      obs.observe(container);
    } else {
      const container = containerRef.current;
      const triggerStart = () => start();
      container?.addEventListener('pointermove', triggerStart, { once: true, passive: true });
      container?.addEventListener('touchstart', triggerStart, { once: true, passive: true });
      window.addEventListener('scroll', triggerStart, { once: true, passive: true });
      timerId = globalThis.setTimeout(() => {
        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(start, { timeout: 600 });
        } else {
          start();
        }
      }, 2200);
      return () => {
        cancelled = true;
        container?.removeEventListener('pointermove', triggerStart);
        container?.removeEventListener('touchstart', triggerStart);
        window.removeEventListener('scroll', triggerStart);
        if (idleId && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleId);
        }
        if (timerId) globalThis.clearTimeout(timerId);
      };
    }

    return () => {
      cancelled = true;
      obs?.disconnect();
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId) globalThis.clearTimeout(timerId);
    };
  }, [containerRef, isPegboard, onCanvasActiveChange, useStaticFallback]);

  useEffect(() => {
    if (useStaticFallback || !canvasReady) {
      onCanvasActiveChange?.(false);
      return;
    }
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onCanvasActiveChange?.(false);
      return;
    }

    onCanvasActiveChange?.(true);

    const maxDots = isPegboard ? PEGBOARD_MAX_DOTS : HERO_MAX_DOTS;
    const repelRadius = isPegboard ? 110 : 140;
    const maxPushPx = isPegboard ? 14 : 999;

    let dots: Dot[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let startTime = performance.now();
    let lastDrawTime = 0;
    let lastScrollY = window.scrollY;
    let scrollPulse = 0;
    let scrollPulseOriginY = 0;
    const minFrameInterval = isPegboard
      ? tier === 'mid'
        ? 1000 / 30
        : 0
      : tier === 'mid' || window.innerWidth < 1024
        ? 1000 / 24
        : 0;

    const pointer = { x: -9999, y: -9999, active: false };

    const buildDots = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = width >= 1024 ? Math.min(window.devicePixelRatio || 1, 2) : 1;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let spacing = isPegboard ? 20 : width >= 1024 ? 12 : 24;
      const estimated = Math.ceil(width / spacing) * Math.ceil(height / spacing);
      if (estimated > maxDots) {
        spacing = Math.ceil(Math.sqrt((width * height) / maxDots));
      }

      const nextDots: Dot[] = [];
      const centerX = width * 0.5;
      const centerY = height * 0.42;

      for (let y = spacing * 0.5; y < height; y += spacing) {
        for (let x = spacing * 0.5; x < width; x += spacing) {
          if (nextDots.length >= maxDots) break;

          if (isPegboard) {
            nextDots.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              baseRadius: 1.5,
              phase: 0,
            });
          } else {
            const dx = (x - centerX) / (width * 0.45);
            const dy = (y - centerY) / (height * 0.28);
            const distSq = dx * dx + dy * dy;
            const halftoneBoost = Math.max(0.75, 1.35 - distSq * 0.35);

            nextDots.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              baseRadius: 1.5 * halftoneBoost,
              phase: (x * 0.02 + y * 0.03) % (Math.PI * 2),
            });
          }
        }
      }

      dots = nextDots;
      startTime = performance.now();
    };

    const scheduleTick = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastDrawTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      scheduleTick();
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = touch.clientX - rect.left;
      pointer.y = touch.clientY - rect.top;
      pointer.active = true;
      scheduleTick();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
      scheduleTick();
    };

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible) {
        scheduleTick();
      }
    };

    const onScroll = () => {
      if (isPegboard) return;
      const dy = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (dy > 1) {
        scrollPulse = Math.min(1.5, scrollPulse + Math.min(0.6, dy * 0.012));
        scrollPulseOriginY = height * 0.85;
        scheduleTick();
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;

      if (minFrameInterval > 0 && now - lastDrawTime < minFrameInterval) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;

      const elapsed = now - startTime;
      const assembleT = isPegboard ? 1 : Math.min(1, elapsed / ASSEMBLE_MS);
      const easeAssemble = isPegboard ? 1 : 1 - Math.pow(1 - assembleT, 3);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = isPegboard ? 'rgba(27, 27, 31, 0.28)' : 'rgba(43, 75, 255, 0.45)';

      const breathTime = now * 0.0022;
      const rSqLimit = repelRadius * repelRadius;
      const heroCenterX = width * 0.5;
      const heroCenterY = height * 0.42;
      if (!isPegboard && scrollPulse > 0.005) {
        scrollPulse *= 0.92;
      } else if (!isPegboard) {
        scrollPulse = 0;
      }
      let anyMoving = false;

      ctx.beginPath();
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let boost = 1;

        if (pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < rSqLimit && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const falloff = (repelRadius - dist) / repelRadius;
            const force = falloff * (isPegboard ? 3.2 : 6.2);
            d.vx += (dx / dist) * force;
            d.vy += (dy / dist) * force;
            boost = 1 + falloff * (isPegboard ? 0.65 : 0.45);
          }
        }

        if (!isPegboard && scrollPulse > 0.01) {
          const sdx = d.ox - heroCenterX;
          const sdy = d.oy - scrollPulseOriginY;
          const sDist = Math.hypot(sdx, sdy) || 1;
          const waveBand = Math.sin(sDist * 0.038 - breathTime * 5) * scrollPulse;
          d.vx += (sdx / sDist) * waveBand * 0.45;
          d.vy += (sdy / sDist) * waveBand * 0.45;
          boost += Math.max(0, waveBand) * 0.35;
        }

        d.vx += (d.ox - d.x) * SPRING;
        d.vy += (d.oy - d.y) * SPRING;
        d.vx *= DAMPING;
        d.vy *= DAMPING;
        d.x += d.vx;
        d.y += d.vy;

        if (isPegboard) {
          const dispX = d.x - d.ox;
          const dispY = d.y - d.oy;
          const dispSq = dispX * dispX + dispY * dispY;
          if (dispSq > maxPushPx * maxPushPx) {
            const disp = Math.sqrt(dispSq);
            d.x = d.ox + (dispX / disp) * maxPushPx;
            d.y = d.oy + (dispY / disp) * maxPushPx;
          }
          if (
            Math.abs(d.vx) > 0.02 ||
            Math.abs(d.vy) > 0.02 ||
            Math.abs(d.x - d.ox) > 0.05 ||
            Math.abs(d.y - d.oy) > 0.05
          ) {
            anyMoving = true;
          }
        }

        let radialRipple = 1;
        if (!isPegboard) {
          const arcDist = Math.hypot(d.ox - heroCenterX, d.oy - heroCenterY);
          radialRipple = 1 + Math.sin(arcDist * 0.032 - breathTime * 2.1) * 0.34;
        }
        const radius = d.baseRadius * boost * radialRipple * easeAssemble;
        if (radius <= 0.1) continue;

        ctx.moveTo(d.x + radius, d.y);
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
      }
      ctx.fill();

      if (isPegboard) {
        if (anyMoving || pointer.active) {
          rafId = requestAnimationFrame(tick);
        }
        return;
      }

      // Hero: on mobile/touch (<1024px) without active interaction/scroll ripple, pause rAF once assembled
      if (width < 1024 && assembleT >= 1 && !pointer.active && scrollPulse <= 0.01) {
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    buildDots();
    rafId = requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => {
      buildDots();
      scheduleTick();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !document.hidden) {
          scheduleTick();
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(container);

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });
    container.addEventListener('touchend', onPointerLeave, { passive: true });
    if (!isPegboard) window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      onCanvasActiveChange?.(false);
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onPointerLeave);
      if (!isPegboard) window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [canvasReady, containerRef, isPegboard, onCanvasActiveChange, tier, useStaticFallback]);

  if (isPegboard) {
    if (useStaticFallback || !canvasReady) return null;
    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />
    );
  }

  return (
    <>
      {/* Instant CSS radial-gradient background so first paint is never delayed */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none dot-matrix-static transition-opacity duration-300 ${
          canvasReady && !useStaticFallback ? 'opacity-0' : 'opacity-80'
        }`}
      />
      {!useStaticFallback && canvasReady && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}
    </>
  );
}
