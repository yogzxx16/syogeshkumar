import { useEffect, useState } from 'react';
import { SITE } from '@/content/site';

let cachedCheck: Promise<boolean> | null = null;

function checkResumeOnce(): Promise<boolean> {
  if (!cachedCheck) {
    cachedCheck = fetch(SITE.resumePath, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        return res.ok && ct.toLowerCase().includes('pdf');
      })
      .catch(() => false);
  }
  return cachedCheck;
}

/**
 * Reports whether the resume PDF exists in /public (resolved at build time for
 * production builds, and checked live during dev).
 */
export function useResumeAvailable(): boolean {
  const buildExists = typeof __RESUME_EXISTS__ !== 'undefined' ? __RESUME_EXISTS__ : false;
  const [available, setAvailable] = useState(buildExists);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      setAvailable(buildExists);
      return;
    }

    let active = true;
    checkResumeOnce().then((ok) => {
      if (active) setAvailable(ok);
    });

    return () => {
      active = false;
    };
  }, [buildExists]);

  return available;
}
