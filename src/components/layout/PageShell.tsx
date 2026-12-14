import type { ReactNode } from 'react';
import { SkipLink } from './SkipLink';
import { TopBar } from './TopBar';
import { BottomBar } from './BottomBar';
import { Footer } from './Footer';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div id="top" className="min-h-[100svh] flex flex-col bg-paper text-ink">
      <SkipLink />
      <TopBar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <BottomBar />
    </div>
  );
}
