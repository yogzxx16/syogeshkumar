interface MarkerUnderlineProps {
  active?: boolean;
  color?: string;
  className?: string;
}

export function MarkerUnderline({
  active = true,
  color = 'var(--lime)',
  className = '',
}: MarkerUnderlineProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      className={`w-full h-2.5 pointer-events-none ${className}`.trim()}
    >
      <path
        d="M2 8.5 C 28 3.5, 62 10.5, 118 5.5"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        style={{
          strokeDasharray: 140,
          strokeDashoffset: active ? 0 : 140,
          transition: 'stroke-dashoffset 250ms var(--ease-out)',
        }}
      />
    </svg>
  );
}
