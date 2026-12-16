import { SITE } from '@/content/site';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useResumeAvailable } from '@/hooks/useResumeAvailable';
import { GitHubIcon, LinkedInIcon, ResumeDocIcon } from '@/components/ui/SocialIcons';

const FOOTER_ICON_BTN =
  'inline-flex items-center justify-center w-11 h-11 md:w-8 md:h-8 [@media(pointer:coarse)]:w-11 [@media(pointer:coarse)]:h-11 rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink shadow-[2px_2px_0_var(--ink)] transition-transform transition-colors duration-150 hover:-translate-y-[1px] hover:bg-lime focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2';

export function Footer() {
  const reducedMotion = useReducedMotion();
  const resumeAvailable = useResumeAvailable();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="graph-paper border-t-2 border-ink px-4 sm:px-8 lg:px-12 py-12 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-display font-extrabold text-xl text-ink">
            <span>{SITE.firstName}</span>
            <span
              aria-hidden="true"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-lime border-2 border-ink text-sm"
            >
              {SITE.initial}
            </span>
          </div>
          <p className="text-sm text-ink/80 m-0">
            © 2026 Yogeshkumar S · Built with React, Vite and too much graph paper.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
          {SITE.nav.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="inline-flex items-center justify-center min-w-[48px] min-h-[48px] px-2 text-ink no-underline hover:text-cobalt"
            >
              {item.label}
            </a>
          ))}
          <a
            href={SITE.links.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub profile"
            className={FOOTER_ICON_BTN}
          >
            <GitHubIcon className="w-[18px] h-[18px]" />
          </a>
          <a
            href={SITE.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            title="LinkedIn profile"
            className={FOOTER_ICON_BTN}
          >
            <LinkedInIcon className="w-[18px] h-[18px]" />
          </a>
          {resumeAvailable && (
            <a
              href={SITE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              download="Yogeshkumar_S_Resume.pdf"
              className="inline-flex items-center gap-1.5 min-h-[48px] px-3 py-1.5 rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink shadow-[2px_2px_0_var(--ink)] text-xs font-semibold no-underline transition-transform transition-colors duration-150 hover:-translate-y-[1px] hover:bg-lime focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2"
            >
              <ResumeDocIcon className="w-[16px] h-[16px] shrink-0" />
              <span>Download resume (PDF)</span>
            </a>
          )}

          {/* Pushpin back-to-top button */}
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 min-h-[48px] px-3.5 py-1.5 rounded-full bg-paper border-2 border-ink shadow-[3px_3px_0_var(--ink)] text-xs font-mono font-bold uppercase cursor-pointer hover:-translate-y-0.5 transition-transform"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-coral border border-ink" aria-hidden="true" />
            <span>Top ↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
