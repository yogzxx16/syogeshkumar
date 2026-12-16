import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';
import { DEFAULT_TITLE, SITE_NAME } from '@/content/seo';

export function NotFound() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Page not on the desk (404) | ${SITE_NAME}`;
    const robotsEl = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const prevRobots = robotsEl?.content;
    if (robotsEl) robotsEl.content = 'noindex';
    return () => {
      document.title = prevTitle || DEFAULT_TITLE;
      if (robotsEl && prevRobots) robotsEl.content = prevRobots;
    };
  }, []);

  return (
    <PageShell>
      <section className="graph-paper min-h-[calc(100svh-64px)] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-paper-2 border-2 border-ink rounded-[var(--radius-paper)] p-8 shadow-[6px_6px_0_var(--ink)] text-center">
          <p className="font-mono text-sm uppercase tracking-wider text-ink/75 m-0">404</p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-2 mb-0">
            Page not on the desk
          </h1>
          <p className="mt-3 text-ink/80">
            That sheet isn&apos;t here. Head back to the main desk or browse projects.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/" className="no-underline">
              <Button variant="primary">Back to Build Desk</Button>
            </Link>
            <Link to="/#work" className="no-underline">
              <Button variant="secondary">View projects</Button>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
