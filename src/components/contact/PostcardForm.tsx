import { useId, useState } from 'react';
import { SITE } from '@/content/site';
import { Button } from '@/components/ui/Button';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function PostcardForm() {
  const nameId = useId();
  const emailId = useId();
  const msgId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Please enter a valid email address.';
    if (message.trim().length < 10)
      next.message = 'Please write a short message (at least 10 characters).';
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus('error');
      setStatusMessage('Please fix the highlighted fields.');
      return;
    }

    setStatus('sending');
    setStatusMessage('Sending postcard...');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        if (res.status === 503 && data.error === 'not_configured') {
          throw new Error("The message service isn't set up yet. Please reach me on LinkedIn.");
        }
        if (res.status === 429) {
          throw new Error(
            'Too many messages sent recently. Please try again in an hour or reach me on LinkedIn.',
          );
        }
        throw new Error(data.error || 'Could not send message.');
      }

      setStatus('sent');
      setStatusMessage('Postcard sent! Thanks for reaching out.');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setStatusMessage(
        err instanceof Error ? err.message : 'Something went wrong sending your message.',
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="relative bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-5 sm:p-7 shadow-[6px_6px_0_var(--ink)] space-y-4"
    >
      {/* Postcard stamp corner */}
      <div className="flex items-center justify-between border-b border-dashed border-ink/30 pb-3">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink/75">
          Postcard · Direct Message
        </span>
        {status === 'sent' ? (
          <span className="px-3 py-1 rounded-[var(--radius-paper)] bg-lime text-ink border-2 border-ink font-mono text-xs font-extrabold uppercase rotate-3 shadow-[2px_2px_0_var(--ink)]">
            SENT
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="w-10 h-12 border-2 border-dashed border-ink/40 rounded-xs flex items-center justify-center font-mono text-[10px] text-ink/75"
          >
            STAMP
          </span>
        )}
      </div>

      <p className="text-base text-ink/85 mt-0 mb-5">
        Got an idea or opportunity? Hit me up. Let&apos;s make it happen.
      </p>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor={nameId} className="block font-semibold text-sm text-ink mb-1">
          Name
        </label>
        <input
          id={nameId}
          name="name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${nameId}-err` : undefined}
          className="w-full min-h-[48px] px-1 py-2 bg-transparent border-0 border-b-2 border-ink/80 focus:border-cobalt focus:outline-none text-ink text-base"
        />
        <svg aria-hidden="true" viewBox="0 0 240 6" preserveAspectRatio="none" className="w-full h-1.5 -mt-0.5 pointer-events-none">
          <path d="M0 3 Q 60 1, 120 3.5 T 240 2.5" fill="none" stroke="rgba(27,27,31,0.35)" strokeWidth="1.5" />
        </svg>
        {errors.name && (
          <p id={`${nameId}-err`} className="mt-1 text-sm font-medium text-coral m-0">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={emailId} className="block font-semibold text-sm text-ink mb-1">
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${emailId}-err` : undefined}
          className="w-full min-h-[48px] px-1 py-2 bg-transparent border-0 border-b-2 border-ink/80 focus:border-cobalt focus:outline-none text-ink text-base"
        />
        <svg aria-hidden="true" viewBox="0 0 240 6" preserveAspectRatio="none" className="w-full h-1.5 -mt-0.5 pointer-events-none">
          <path d="M0 3.5 Q 80 1.5, 160 3 T 240 2" fill="none" stroke="rgba(27,27,31,0.35)" strokeWidth="1.5" />
        </svg>
        {errors.email && (
          <p id={`${emailId}-err`} className="mt-1 text-sm font-medium text-coral m-0">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={msgId} className="block font-semibold text-sm text-ink mb-1">
          Message
        </label>
        <textarea
          id={msgId}
          name="message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? `${msgId}-err` : undefined}
          className="w-full px-1 py-2 bg-transparent border-0 border-b-2 border-ink/80 focus:border-cobalt focus:outline-none text-ink text-base resize-y"
        />
        <svg aria-hidden="true" viewBox="0 0 240 6" preserveAspectRatio="none" className="w-full h-1.5 -mt-0.5 pointer-events-none">
          <path d="M0 2.5 Q 70 4.5, 140 2.5 T 240 3" fill="none" stroke="rgba(27,27,31,0.35)" strokeWidth="1.5" />
        </svg>
        {errors.message && (
          <p id={`${msgId}-err`} className="mt-1 text-sm font-medium text-coral m-0">
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Button type="submit" variant="primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send postcard'}
        </Button>

        {status === 'error' && SITE.email && (
          <a
            href={`mailto:${SITE.email}?subject=Build%20Desk%20Contact`}
            className="text-sm font-semibold text-cobalt underline underline-offset-4"
          >
            Or open email app
          </a>
        )}
      </div>

      <div aria-live="polite" className="min-h-[24px] text-sm font-medium text-ink">
        {statusMessage}
      </div>
    </form>
  );
}
