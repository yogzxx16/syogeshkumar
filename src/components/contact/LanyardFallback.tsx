import { useState } from 'react';
import { SITE } from '@/content/site';
import { downloadVCard } from '@/lib/vcard';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useResumeAvailable } from '@/hooks/useResumeAvailable';
import { GitHubIcon, LinkedInIcon, ResumeDocIcon } from '@/components/ui/SocialIcons';

export function LanyardFallback() {
  const coarsePointer = useCoarsePointer();
  const reducedMotion = useReducedMotion();
  const resumeAvailable = useResumeAvailable();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    if (!SITE.email) return;
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.assign(`mailto:${SITE.email}`);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (coarsePointer || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-ny * 10).toFixed(2)), ry: Number((nx * 10).toFixed(2)) });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="relative flex flex-col items-center w-full">
      {/* Original lanyard strap & clip */}
      <div aria-hidden="true" className="w-6 h-10 bg-cobalt border-x-2 border-ink" />
      <div aria-hidden="true" className="w-10 h-4 bg-paper-2 border-2 border-ink rounded-t-sm" />

      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        style={{
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 220ms var(--ease-out)',
        }}
        className="w-full max-w-[440px] bg-paper border-2 border-ink rounded-[12px] shadow-[7px_7px_0_var(--ink)] p-6 sm:p-7 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-ink/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-lime border-2 border-ink font-display font-extrabold text-base">
              {SITE.initial}
            </span>
            <div>
              <p className="font-display font-extrabold text-lg leading-none text-ink m-0">
                {SITE.name}
              </p>
              <p className="font-mono text-xs text-ink/75 mt-1 mb-0">
                Software Developer
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-ink text-paper font-mono text-xs font-bold">
            ID
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="text-base text-ink/85 space-y-1">
            <p className="font-semibold m-0">{SITE.location}</p>
            <p className="font-mono text-xs text-ink/70 m-0">Scan for my links</p>
          </div>

          <img
            src="/qr.svg"
            alt="QR code linking to Yogeshkumar's Linktree"
            width={96}
            height={96}
            loading="lazy"
            className="w-[96px] h-[96px] border border-ink rounded-xs bg-paper p-1.5 shrink-0"
          />
        </div>

        <div className={`grid gap-2 pt-2 border-t border-ink/20 ${resumeAvailable ? 'grid-cols-3' : 'grid-cols-2'}`}>
          {SITE.email && (
            <div className={`${resumeAvailable ? 'col-span-3' : 'col-span-2'} flex items-center gap-2`}>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="flex-1 min-h-[48px] flex items-center justify-center rounded-[var(--radius-paper)] border border-ink bg-paper-2 text-xs font-bold text-ink cursor-pointer hover:bg-lime"
              >
                {copiedEmail ? 'Copied!' : 'Copy email'}
              </button>
              <a
                href={`mailto:${SITE.email}`}
                aria-label="Send email with mail app"
                className="min-h-[48px] px-3 flex items-center justify-center rounded-[var(--radius-paper)] border border-ink bg-paper text-xs font-bold text-ink no-underline hover:bg-lime"
              >
                Mailto
              </a>
              <span className="sr-only" role="status" aria-live="polite">
                {copiedEmail ? 'Email address copied to clipboard' : ''}
              </span>
            </div>
          )}
          <a
            href={SITE.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-[var(--radius-paper)] border border-ink bg-paper-2 text-xs font-bold text-ink no-underline hover:bg-lime"
          >
            <LinkedInIcon className="w-4 h-4 shrink-0" />
            <span>LinkedIn</span>
          </a>
          <a
            href={SITE.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-[var(--radius-paper)] border border-ink bg-paper-2 text-xs font-bold text-ink no-underline hover:bg-lime"
          >
            <GitHubIcon className="w-4 h-4 shrink-0" />
            <span>GitHub</span>
          </a>
          {resumeAvailable && (
            <a
              href={SITE.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              download="Yogeshkumar_S_Resume.pdf"
              className="min-h-[48px] flex items-center justify-center gap-1.5 rounded-[var(--radius-paper)] border border-ink bg-paper-2 text-xs font-bold text-ink no-underline hover:bg-lime"
            >
              <ResumeDocIcon className="w-4 h-4 shrink-0" />
              <span>Resume</span>
            </a>
          )}
          <button
            type="button"
            onClick={downloadVCard}
            className={`${resumeAvailable ? 'col-span-3' : 'col-span-2'} min-h-[48px] flex items-center justify-center rounded-[var(--radius-paper)] border-2 border-ink bg-ink text-paper text-xs font-bold cursor-pointer shadow-[3px_3px_0_var(--lime)]`}
          >
            Save contact (.vcf)
          </button>
        </div>
      </div>
    </div>
  );
}
