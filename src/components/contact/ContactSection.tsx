import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { PostcardForm } from './PostcardForm';
import { LanyardFallback } from './LanyardFallback';

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-paper-2 px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-t border-ink"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10">
          <h2
            id="contact-heading"
            className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink inline-block m-0"
          >
            Let&apos;s build something
            <MarkerUnderline active color="var(--coral)" className="mt-1" />
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <PostcardForm />
          </div>

          <div className="lg:col-span-5">
            <LanyardFallback />
          </div>
        </div>
      </div>
    </section>
  );
}
