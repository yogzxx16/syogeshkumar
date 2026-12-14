import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

export type DeviceTier = 'high' | 'mid' | 'low';

interface NavigatorWithDeviceInfo extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
  };
}

function getInitialTier(reducedMotion: boolean): DeviceTier {
  if (reducedMotion || typeof navigator === 'undefined') return 'low';
  const nav = navigator as NavigatorWithDeviceInfo;
  if (nav.connection?.saveData) return 'low';

  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;

  if (cores <= 2 || mem <= 2) return 'low';
  if (cores <= 4 || mem <= 4) return 'mid';
  return 'high';
}

/**
 * Computes device performance tier ('high' | 'mid' | 'low') from hardware hints
 * plus a 1-second requestAnimationFrame frame-time probe.
 */
export function useDeviceTier(): DeviceTier {
  const reducedMotion = useReducedMotion();
  const [tier, setTier] = useState<DeviceTier>(() => getInitialTier(reducedMotion));

  useEffect(() => {
    const initial = getInitialTier(reducedMotion);
    setTier(initial);

    if (initial === 'low' || typeof window === 'undefined') return;

    let rafId = 0;
    let startTime = 0;
    let lastTime = 0;
    let slowFrames = 0;
    let totalFrames = 0;
    let cancelled = false;

    const probe = (now: number) => {
      if (cancelled) return;
      if (!startTime) {
        startTime = now;
        lastTime = now;
      } else {
        const dt = now - lastTime;
        lastTime = now;
        totalFrames += 1;
        if (dt > 50) slowFrames += 1;
      }

      if (now - startTime < 1000) {
        rafId = requestAnimationFrame(probe);
      } else if (totalFrames > 5) {
        const slowRatio = slowFrames / totalFrames;
        if (slowRatio > 0.65) {
          setTier('low');
        } else if (slowRatio > 0.35 && initial === 'high') {
          setTier('mid');
        }
      }
    };

    // Wait past initial hydration / lazy chunk / font-swap burst before probing FPS
    const delayTimer = window.setTimeout(() => {
      if (!cancelled) {
        rafId = requestAnimationFrame(probe);
      }
    }, 1200);

    return () => {
      cancelled = true;
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return reducedMotion ? 'low' : tier;
}
