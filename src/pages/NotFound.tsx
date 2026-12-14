import { Link } from 'react-router-dom';
import { PageShell } from '@/components/layout/PageShell';
import { Button } from '@/components/ui/Button';

export function NotFound() {
  return (
    <PageShell>
      <section className="graph-paper min-h-[calc(100svh-64px)] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-paper-2 border-2 border-ink rounded-[var(--radius-paper)] p-8 shadow-[6px_6px_0_var(--ink)] text-center">
          <p className="font-mono text-sm uppercase tracking-wider text-ink/75">404</p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-2">
            Page not on the desk
          </h1>
          <p className="mt-3 text-ink/80">
            That sheet isn&apos;t here. Head back to the main desk.
          </p>
          <div className="mt-6 flex justify-center">
            <Link to="/" className="no-underline">
              <Button variant="primary">Back to Build Desk</Button>
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
