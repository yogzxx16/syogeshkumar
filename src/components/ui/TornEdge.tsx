interface TornEdgeProps {
  fill?: string;
  stroke?: string;
  className?: string;
}

export function TornEdge({
  fill = 'var(--mat)',
  stroke = 'rgba(27, 27, 31, 0.25)',
  className = '',
}: TornEdgeProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 28"
      preserveAspectRatio="none"
      className={`block w-full h-6 select-none pointer-events-none ${className}`.trim()}
    >
      <path
        d="M0,10 L48,18 L96,7 L144,19 L192,9 L240,21 L288,8 L336,17 L384,11 L432,22 L480,8 L528,18 L576,10 L624,20 L672,6 L720,17 L768,9 L816,21 L864,11 L912,19 L960,7 L1008,18 L1056,10 L1104,22 L1152,9 L1200,19 L1248,8 L1296,17 L1344,10 L1392,20 L1440,12 L1440,28 L0,28 Z"
        fill={fill}
      />
      <path
        d="M0,10 L48,18 L96,7 L144,19 L192,9 L240,21 L288,8 L336,17 L384,11 L432,22 L480,8 L528,18 L576,10 L624,20 L672,6 L720,17 L768,9 L816,21 L864,11 L912,19 L960,7 L1008,18 L1056,10 L1104,22 L1152,9 L1200,19 L1248,8 L1296,17 L1344,10 L1392,20 L1440,12"
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
      />
    </svg>
  );
}
