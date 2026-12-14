import { useEffect, useState } from 'react';
import { SITE } from '@/content/site';

/**
 * Checks whether the resume PDF actually exists in /public.
 * If missing (or SPA fallback returns text/html), keeps the button hidden.
 */
export function useResumeAvailable(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(SITE.resumePath, { method: 'HEAD' })
      .then((res) => {
        if (!active) return;
        const ct = res.headers.get('content-type') || '';
        setAvailable(res.ok && ct.toLowerCase().includes('pdf'));
      })
      .catch(() => {
        if (active) setAvailable(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return available;
}
