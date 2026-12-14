import { useState } from 'react';
import { Tape } from './Tape';
import { seededRotation } from '@/lib/seed';

interface PolaroidProps {
  src: string;
  alt: string;
  initials: string;
  caption: string;
  seedKey?: string;
  loading?: 'eager' | 'lazy';
  className?: string;
}

export function Polaroid({
  src,
  alt,
  initials,
  caption,
  seedKey = 'polaroid',
  loading = 'lazy',
  className = '',
}: PolaroidProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const angle = seededRotation(seedKey, 2.5);

  return (
    <figure
      style={{ transform: `rotate(${angle}deg)` }}
      className={`relative inline-block bg-paper border-2 border-ink rounded-[var(--radius-paper)] p-3 pb-[28px] shadow-[4px_4px_0_var(--ink)] m-0 ${className || 'w-52'}`.trim()}
    >
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <Tape seedKey={`${seedKey}-tape`} />
      </div>

      <div className="aspect-[4/5] w-full bg-paper-2 border border-ink/40 overflow-hidden flex items-center justify-center">
        {!imgFailed ? (
          <img
            src={src}
            alt={alt}
            width={640}
            height={800}
            loading={loading}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center block"
          />
        ) : (
          <div className="w-24 h-24 rounded-full bg-lime border-3 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-center font-display font-extrabold text-3xl text-ink select-none">
            {initials}
          </div>
        )}
      </div>

      <figcaption className="mt-2.5 text-center font-hand text-xl text-ink leading-none">
        {caption}
      </figcaption>
    </figure>
  );
}
