import { useState } from 'react';

export type CaseStudyMode = 'simple' | 'deep';

const STORAGE_KEY = 'build-desk-case-mode';

function readStoredMode(): CaseStudyMode {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'deep' ? 'deep' : 'simple';
  } catch {
    return 'simple';
  }
}

export function useSegmentPref(): [CaseStudyMode, (mode: CaseStudyMode) => void] {
  const [mode, setMode] = useState<CaseStudyMode>(readStoredMode);

  const updateMode = (next: CaseStudyMode) => {
    setMode(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return [mode, updateMode];
}
