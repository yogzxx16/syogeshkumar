import { SITE } from '@/content/site';
import { Button } from '@/components/ui/Button';
import { downloadVCard } from '@/lib/vcard';
import { useResumeAvailable } from '@/hooks/useResumeAvailable';
import { GitHubIcon, LinkedInIcon, ResumeDocIcon } from '@/components/ui/SocialIcons';

interface QuickActionsProps {
  onOpenDesk?: () => void;
}

const HERO_ICON_BTN =
  'inline-flex items-center justify-center w-[44px] h-[44px] md:w-[36px] md:h-[36px] [@media(pointer:coarse)]:w-[44px] [@media(pointer:coarse)]:h-[44px] rounded-[var(--radius-paper)] border-2 border-ink bg-paper text-ink shadow-[3px_3px_0_var(--ink)] transition-transform transition-colors duration-150 hover:-translate-y-[1px] hover:bg-lime focus-visible:outline-3 focus-visible:outline-cobalt focus-visible:outline-offset-2';

export function QuickActions({ onOpenDesk }: QuickActionsProps) {
  const resumeAvailable = useResumeAvailable();

  return (
    <div className="flex flex-col items-start gap-3.5 w-full sm:w-auto">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
        <Button
          variant="primary"
          href="#work"
          onClick={(e) => {
            if (onOpenDesk) {
              e.preventDefault();
              onOpenDesk();
            }
          }}
          className="w-full sm:w-auto min-h-[52px] sm:min-h-[48px]"
        >
          See my work
        </Button>

        <Button
          variant="secondary"
          href="#contact"
          className="w-full sm:w-auto min-h-[52px] sm:min-h-[48px]"
        >
          Contact me
        </Button>
      </div>

      {/* Icon-only social/resume buttons + Save contact (.vcf) on one baseline */}
      <div className="flex flex-wrap items-center gap-2.5">
        {resumeAvailable && (
          <a
            href={SITE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            download="Yogeshkumar_S_Resume.pdf"
            aria-label="Resume (PDF)"
            title="Resume (PDF)"
            className={HERO_ICON_BTN}
          >
            <ResumeDocIcon className="w-[22px] h-[22px]" />
          </a>
        )}

        <a
          href={SITE.links.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub profile"
          className={HERO_ICON_BTN}
        >
          <GitHubIcon className="w-[22px] h-[22px]" />
        </a>

        <a
          href={SITE.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          title="LinkedIn profile"
          className={HERO_ICON_BTN}
        >
          <LinkedInIcon className="w-[22px] h-[22px]" />
        </a>

        <button
          type="button"
          onClick={downloadVCard}
          className="inline-flex items-center min-h-[44px] md:min-h-[36px] [@media(pointer:coarse)]:min-h-[44px] px-1.5 text-sm font-semibold text-cobalt underline underline-offset-4 decoration-2 hover:text-ink cursor-pointer bg-transparent border-0"
        >
          Save contact (.vcf)
        </button>
      </div>
    </div>
  );
}
