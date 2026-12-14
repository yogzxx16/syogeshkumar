import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './styles/critical-fonts.css';
import './styles/globals.css';
import { App } from './App';
import { loadSecondaryFonts } from './lib/secondaryFonts';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (typeof window !== 'undefined') {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => loadSecondaryFonts(), { timeout: 1200 });
  } else {
    setTimeout(loadSecondaryFonts, 120);
  }
}
