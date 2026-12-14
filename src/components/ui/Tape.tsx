import { seededRotation } from '@/lib/seed';

interface TapeProps {
  seedKey?: string;
  className?: string;
}

export function Tape({ seedKey = 'tape', className = '' }: TapeProps) {
  const angle = seededRotation(seedKey, 4);

  return (
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${angle}deg)` }}
      className={`inline-block w-16 h-5 bg-[#e8dfbf]/80 border border-ink/15 shadow-xs pointer-events-none ${className}`.trim()}
    />
  );
}
