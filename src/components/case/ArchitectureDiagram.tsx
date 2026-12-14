import { Fragment, useEffect, useRef, useState } from 'react';
import type { ProjectArchitecture } from '@/content/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface ArchitectureDiagramProps {
  architecture: ProjectArchitecture;
  stack?: string[];
  variant?: 'paper' | 'blueprint';
}

const UI_STACK = new Set([
  'React.js',
  'React',
  'Tailwind CSS',
  'Vite',
  'HTML5/CSS3',
  'JavaScript',
  'TypeScript',
  'React Router',
]);

const API_STACK = new Set(['Node.js', 'Express.js', 'REST APIs', 'FastAPI', 'authentication']);

const DATA_STACK = new Set(['MongoDB', 'Firebase', 'Firestore', 'SQL', 'Redis']);

const TOOLING_STACK = new Set([
  'Git',
  'GitHub',
  'Vercel',
  'Render',
  'Postman',
  'AI-assisted development',
]);

function shortenTitle(title: string, maxLen = 34): string {
  if (title.length <= maxLen) return title;
  const words = title.split(/\s+/);
  let out = '';
  for (const w of words) {
    const next = out ? `${out} ${w}` : w;
    if (next.length > maxLen) break;
    out = next;
  }
  return out || title.slice(0, maxLen);
}

function classifyStack(stack: string[]) {
  const ui: string[] = [];
  const api: string[] = [];
  const data: string[] = [];
  const services: string[] = [];
  const tooling: string[] = [];

  for (const item of stack) {
    if (UI_STACK.has(item)) ui.push(item);
    else if (API_STACK.has(item)) api.push(item);
    else if (DATA_STACK.has(item)) data.push(item);
    else if (TOOLING_STACK.has(item)) tooling.push(item);
    else services.push(item);
  }

  return {
    ui: ui.slice(0, 5),
    api: api.slice(0, 5),
    data: data.slice(0, 5),
    services,
    tooling,
  };
}

const TAG_STYLE: Record<'ui' | 'api' | 'data', string> = {
  ui: 'bg-lime text-ink border border-ink',
  api: 'bg-paper-2 text-ink border border-ink',
  data: 'bg-sticky text-ink border border-ink',
};

export function ArchitectureDiagram({
  architecture,
  stack = [],
  variant = 'paper',
}: ArchitectureDiagramProps) {
  const isBlueprint = variant === 'blueprint';
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(reducedMotion);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion]);

  const classified = classifyStack(stack);
  const layers: Array<'ui' | 'api' | 'data'> = ['ui', 'api', 'data'];

  const cards = layers.map((layer) => {
    const node = architecture.nodes.find((n) => n.layer === layer);
    const title = shortenTitle(node?.label ?? layer.toUpperCase());
    const chips = classified[layer];
    return { layer, title, chips, id: node?.id };
  });

  const edgeLabels = [
    architecture.edges[0]?.label,
    architecture.edges[1]?.label,
  ];

  const containerClass = isBlueprint
    ? 'rounded-[var(--radius-paper)] border-2 border-paper/45 bg-cobalt text-paper p-5 sm:p-6'
    : 'graph-paper rounded-[var(--radius-paper)] border-2 border-ink text-ink p-5 sm:p-6';

  const cardBgClass = isBlueprint
    ? 'bg-paper text-ink border-2 border-ink'
    : 'bg-paper text-ink border-2 border-ink';

  const arrowStroke = isBlueprint ? '#F4F0E6' : '#1B1B1F';
  const arrowActiveStroke = isBlueprint ? '#C8F031' : '#2B4BFF';

  return (
    <div
      ref={rootRef}
      data-arch-diagram
      className={containerClass}
      style={
        isBlueprint
          ? {
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }
          : undefined
      }
    >
      {/* Header row */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 mb-5">
        <span className="font-mono text-xs font-bold uppercase tracking-wider">
          ARCHITECTURE
        </span>
        <span
          className={`font-mono text-xs font-bold ${
            isBlueprint ? 'text-lime' : 'text-cobalt'
          }`}
        >
          UI → API → data
        </span>
      </div>

      {/* Semantic ordered list: 3 equal columns on >=768px with 128px arrow gutters */}
      <ol
        aria-label="Architecture: UI to API to data"
        className="relative z-10 list-none p-0 m-0 flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_128px_minmax(0,1fr)_128px_minmax(0,1fr)] md:items-stretch gap-3 md:gap-0"
      >
        {cards.map((card, idx) => {
          const isCardHighlighted = hoveredIdx === idx;
          const isArrowAfterHighlighted =
            hoveredIdx === idx || hoveredIdx === idx + 1;
          const labelAfter = idx < 2 ? edgeLabels[idx] : undefined;

          return (
            <Fragment key={card.layer}>
              <li
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        opacity: revealed ? 1 : 0,
                        transform: revealed ? 'translateY(0)' : 'translateY(8px)',
                        transition: `opacity 350ms var(--ease-out) ${idx * 60}ms, transform 350ms var(--ease-out) ${idx * 60}ms, box-shadow 200ms var(--ease-out)`,
                      }
                }
                className={`rounded-[var(--radius-paper)] p-4 flex flex-col justify-start gap-2.5 ${cardBgClass} ${
                  isCardHighlighted
                    ? 'shadow-[6px_6px_0_var(--lime)]'
                    : 'shadow-[4px_4px_0_var(--ink)]'
                }`}
              >
                <span
                  className={`self-start px-2 py-0.5 rounded font-mono text-[11px] font-bold uppercase tracking-wider ${TAG_STYLE[card.layer]}`}
                >
                  {card.layer.toUpperCase()}
                </span>

                <div className="font-display font-bold text-base sm:text-lg leading-snug text-ink break-words">
                  {card.title}
                </div>

                {card.chips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 mt-auto">
                    {card.chips.map((chip) => (
                      <span
                        key={chip}
                        className="px-2 py-0.5 rounded bg-paper-2 border border-ink/50 font-mono text-[11px] font-semibold text-ink"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}
              </li>

              {/* Gutter arrow between columns (desktop horizontal, mobile vertical) */}
              {idx < 2 && (
                <li
                  aria-hidden="true"
                  className="flex flex-col items-center justify-center px-2 py-1 md:py-0"
                >
                  {labelAfter && (
                    <span
                      className={`font-mono text-[11px] font-bold leading-tight text-center mb-1.5 break-words max-w-[120px] ${
                        isBlueprint ? 'text-lime' : 'text-cobalt'
                      }`}
                    >
                      {labelAfter}
                    </span>
                  )}

                  {/* Desktop horizontal arrow */}
                  <svg
                    viewBox="0 0 100 16"
                    className="hidden md:block w-full h-4 overflow-visible"
                  >
                    <line
                      x1="2"
                      y1="8"
                      x2="90"
                      y2="8"
                      stroke={isArrowAfterHighlighted ? arrowActiveStroke : arrowStroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                      style={
                        reducedMotion
                          ? undefined
                          : {
                              strokeDasharray: 96,
                              strokeDashoffset: revealed ? 0 : 96,
                              transition: `stroke-dashoffset 500ms var(--ease-out) ${idx * 120}ms, stroke 200ms`,
                            }
                      }
                    />
                    <path
                      d="M86 3 L96 8 L86 13"
                      fill="none"
                      stroke={isArrowAfterHighlighted ? arrowActiveStroke : arrowStroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* Mobile vertical down arrow */}
                  <svg
                    viewBox="0 0 16 32"
                    className="md:hidden w-4 h-7 overflow-visible"
                  >
                    <line
                      x1="8"
                      y1="2"
                      x2="8"
                      y2="25"
                      stroke={arrowStroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M3 21 L8 29 L13 21"
                      fill="none"
                      stroke={arrowStroke}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>

      {/* Connected services row (hidden when empty) */}
      {classified.services.length > 0 && (
        <div
          className={`relative z-10 mt-5 pt-4 border-t ${
            isBlueprint ? 'border-paper/30' : 'border-ink/25'
          } flex flex-wrap items-center gap-2`}
        >
          <span
            className={`font-mono text-[11px] font-bold uppercase tracking-wider mr-1 ${
              isBlueprint ? 'text-lime' : 'text-ink/80'
            }`}
          >
            CONNECTED SERVICES
          </span>
          {classified.services.map((svc) => (
            <span
              key={svc}
              className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border ${
                isBlueprint
                  ? 'bg-paper text-ink border-ink'
                  : 'bg-paper-2 text-ink border-ink/60'
              }`}
            >
              {svc}
            </span>
          ))}
        </div>
      )}

      {/* Tooling & hosting row (hidden when empty) */}
      {classified.tooling.length > 0 && (
        <div
          className={`relative z-10 mt-4 pt-4 border-t ${
            isBlueprint ? 'border-paper/30' : 'border-ink/25'
          } flex flex-wrap items-center gap-2`}
        >
          <span
            className={`font-mono text-[11px] font-bold uppercase tracking-wider mr-1 ${
              isBlueprint ? 'text-lime' : 'text-ink/80'
            }`}
          >
            TOOLING &amp; HOSTING
          </span>
          {classified.tooling.map((tool) => (
            <span
              key={tool}
              className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-semibold border ${
                isBlueprint
                  ? 'bg-paper text-ink border-ink'
                  : 'bg-paper-2 text-ink border-ink/60'
              }`}
            >
              {tool}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
