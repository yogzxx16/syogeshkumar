import { useCallback, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { useDeviceTier } from './useDeviceTier';

const PREFIX = 'build_desk_hint_';

export function useHintOnce(key: string) {
  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();

  const [seen, setSeen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(`${PREFIX}${key}`) === 'seen';
    } catch {
      return false;
    }
  });

  const markSeen = useCallback(() => {
    setSeen(true);
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, 'seen');
    } catch {
      // Ignore storage errors in private / in-app browsers
    }
  }, [key]);

  const active = !seen && !reducedMotion && tier !== 'low';

  return { active, seen, markSeen };
}
