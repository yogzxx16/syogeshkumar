import { useEffect, useRef, useState } from 'react';
import { SITE } from '@/content/site';
import { StickyNote } from '@/components/ui/StickyNote';
import { Sticker } from '@/components/ui/Sticker';
import { Pill } from '@/components/ui/Pill';
import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { NotebookPage } from './NotebookPage';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';
import { useDeviceTier } from '@/hooks/useDeviceTier';

type NotebookTab = 'now' | 'journey' | 'learning' | 'goals';

const TABS: Array<{ id: NotebookTab; label: string }> = [
  { id: 'now', label: 'Now' },
  { id: 'journey', label: 'Journey' },
  { id: 'learning', label: 'Learning' },
  { id: 'goals', label: 'Goals' },
];

const JOURNEY_ITEMS = [
  {
    title: 'B.Tech IT begins',
    detail: 'SRMIST Ramapuram · 2025–2029',
  },
  {
    title: 'Personal projects',
    detail: 'Building full-stack apps on my own to learn by doing',
  },
  {
    title: 'First internships',
    detail: 'Completed full-stack work at Future Interns and Decode Labs',
  },
  {
    title: 'Google Student Ambassador',
    detail: 'Campus workshops and events · 2026',
  },
  {
    title: 'Hackathons',
    detail: 'Builds and prototypes, still adding',
  },
];

const LEARNING_ITEMS = [
  {
    title: 'Machine Learning (ML)',
    caption: 'how software learns from data',
    seedKey: 'learn-ml',
    rotate: -2,
  },
  {
    title: 'Robotics & Automation',
    caption: 'code that moves things',
    seedKey: 'learn-robotics',
    rotate: 1.8,
  },
  {
    title: 'Internet of Things (IoT)',
    caption: 'sensors, devices, real-world data',
    seedKey: 'learn-iot',
    rotate: -1.2,
  },
];

export function Notebook() {
  const [activeTab, setActiveTab] = useState<NotebookTab>('now');
  const [isFlipping, setIsFlipping] = useState(false);
  const [journeyRevealed, setJourneyRevealed] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [cutoutFailed, setCutoutFailed] = useState(false);
  const polaroidWrapRef = useRef<HTMLDivElement | null>(null);
  const panelContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileTabListRef = useRef<HTMLDivElement | null>(null);
  const desktopTabListRef = useRef<HTMLDivElement | null>(null);
  const gridPanelsRef = useRef<HTMLDivElement | null>(null);
  const [pageHeight, setPageHeight] = useState<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number } | null>(null);

  const reducedMotion = useReducedMotion();
  const coarsePointer = useCoarsePointer();
  const tier = useDeviceTier();
  const canTiltPolaroid = !coarsePointer && !reducedMotion && tier !== 'low';

  const scrollToPanelTop = () => {
    const panel = panelContainerRef.current;
    if (!panel || typeof window === 'undefined') return;
    // Below 640px, do not jump scroll on tab switch so the sticky tab row stays put
    if (window.innerWidth < 640 || window.innerWidth >= 768) return;
    const stickyOffset = (mobileTabListRef.current?.offsetHeight ?? 56) + 12;
    const targetY = Math.max(0, panel.getBoundingClientRect().top + window.scrollY - stickyOffset);
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const switchTab = (next: NotebookTab) => {
    if (next === activeTab) return;
    if (reducedMotion) {
      setActiveTab(next);
      window.requestAnimationFrame(scrollToPanelTop);
      return;
    }
    setIsFlipping(true);
    window.setTimeout(() => {
      setActiveTab(next);
      setIsFlipping(false);
      window.requestAnimationFrame(scrollToPanelTop);
    }, 240);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (index + 1) % TABS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = TABS.length - 1;
    }
    if (nextIndex === null) return;
    e.preventDefault();
    const nextTab = TABS[nextIndex];
    switchTab(nextTab.id);
    const listEl = e.currentTarget.closest('[role="tablist"]');
    const buttons = listEl?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    buttons?.[nextIndex]?.focus();
  };

  const handlePanelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  const handlePanelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Only treat clearly horizontal swipes so vertical scrolling is never blocked
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.6) return;
    const currentIndex = TABS.findIndex((t) => t.id === activeTab);
    if (currentIndex < 0) return;
    const nextIndex = dx < 0 ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0 || nextIndex >= TABS.length) return;
    switchTab(TABS[nextIndex].id);
  };

  const handlePanelPointerCancel = () => {
    swipeStartRef.current = null;
  };

  useEffect(() => {
    if (activeTab === 'journey' && !journeyRevealed) {
      const id = window.requestAnimationFrame(() => setJourneyRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [activeTab, journeyRevealed]);

  useEffect(() => {
    const grid = gridPanelsRef.current;
    if (!grid) return;

    const measure = () => {
      const nowPanel = grid.querySelector<HTMLElement>('[data-notebook-panel="now"] > *');
      const journeyPanel = grid.querySelector<HTMLElement>('[data-notebook-panel="journey"] > *');
      const activePanel = grid.querySelector<HTMLElement>(`[data-notebook-panel="${activeTab}"] > *`);
      const innerPadEl = grid.parentElement;
      if (!activePanel || !innerPadEl) return;

      const cs = window.getComputedStyle(innerPadEl);
      const padV = Math.ceil(parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + 4);

      let contentH = activePanel.offsetHeight;
      if (window.innerWidth >= 640 && (activeTab === 'now' || activeTab === 'journey')) {
        contentH = Math.max(
          nowPanel?.offsetHeight ?? 0,
          journeyPanel?.offsetHeight ?? 0,
        );
      }

      const desktopTabsH =
        window.innerWidth >= 768 ? (desktopTabListRef.current?.offsetHeight ?? 0) : 0;

      const nextH = Math.ceil(Math.max(contentH + padV, desktopTabsH));
      if (nextH > 0) setPageHeight(nextH);
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [activeTab]);

  const handlePolaroidMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canTiltPolaroid) return;
    const rect = polaroidWrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: Number((-ny * 4).toFixed(2)),
      ry: Number((nx * 4).toFixed(2)),
    });
  };

  const resetPolaroidTilt = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="graph-paper px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-t border-ink"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2
            id="about-heading"
            className="font-body font-extrabold text-3xl sm:text-5xl tracking-tight text-ink inline-block m-0"
          >
            About me
            <MarkerUnderline active color="var(--lime)" className="mt-1" />
          </h2>
        </div>

        {/* Mobile tabs on top: sticky below safe area */}
        <div
          ref={mobileTabListRef}
          role="tablist"
          aria-label="Notebook sections"
          className="sticky top-0 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 -mx-4 px-4 mb-4 bg-paper/95 backdrop-blur-xs border-b-2 border-ink z-30 flex md:hidden flex-wrap items-center gap-1.5"
        >
          {TABS.map((tab, idx) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => switchTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`min-h-[44px] px-3 py-1.5 rounded-full border-2 border-ink font-body text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.08em] cursor-pointer ${
                  active
                    ? 'bg-ink text-paper shadow-[2px_2px_0_var(--lime)]'
                    : 'bg-paper text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex flex-col md:flex-row items-stretch">
          {/* Spiral rings column (desktop) */}
          <div
            aria-hidden="true"
            className="hidden md:flex flex-col justify-evenly py-6 -mr-3 z-20 pointer-events-none select-none"
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="flex items-center">
                <span className="w-7 h-3 rounded-full border-2 border-ink bg-paper shadow-[1px_1px_0_var(--ink)]" />
              </div>
            ))}
          </div>

          {/* Main notebook page with 3D perspective & horizontal swipe */}
          <div
            ref={panelContainerRef}
            onPointerDown={handlePanelPointerDown}
            onPointerUp={handlePanelPointerUp}
            onPointerCancel={handlePanelPointerCancel}
            style={{ perspective: '1400px', touchAction: 'pan-y' }}
            className="flex-1 min-w-0"
          >
            <NotebookPage isFlipping={isFlipping} isMobile={coarsePointer} height={pageHeight}>
              <div ref={gridPanelsRef} className="grid grid-cols-1 grid-rows-1 min-w-0">
                <div
                  data-notebook-panel="now"
                  aria-hidden={activeTab !== 'now'}
                  className={`col-start-1 row-start-1 min-w-0 ${
                    activeTab === 'now'
                      ? 'block visible opacity-100 pointer-events-auto'
                      : 'hidden sm:block sm:invisible sm:opacity-0 sm:pointer-events-none sm:select-none'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-center min-w-0">
                  {/* Left: Heading + Subtitle + 3 Paragraphs + Pills + Caveat note */}
                  <div className="lg:col-span-7 order-2 lg:order-1 min-w-0">
                    <h3 className="font-accent italic font-normal text-[clamp(2rem,2.6vw,2.8rem)] leading-[1.15] text-ink m-0 break-words">
                      So, what&rsquo;s{' '}
                      <mark className="bg-pink text-ink px-1.5 py-0.5 rounded-xs">
                        the lore?
                      </mark>
                    </h3>
                    <p className="mt-1.5 mb-0 font-body not-italic font-normal text-[15px] sm:text-[16px] leading-snug text-ink/70 break-words">
                      Curious by default. Systems&#x2011;minded by practice.
                    </p>

                    <div className="mt-5 space-y-[15px] max-w-[58ch] font-body font-normal text-[16px] lg:text-[18px] leading-[1.65] text-ink break-words">
                      <p className="m-0">
                        Hey, I&rsquo;m <strong className="font-bold">YOGESH</strong> — someone who rarely leaves a random &lsquo;what if?&rsquo; as just an idea.
                      </p>
                      <p className="m-0">
                        I build web apps, connect the pieces behind them, experiment with AI and occasionally get curious about how everything works under the hood.
                      </p>
                      <p className="m-0 italic text-ink/70">
                        Usually jumping between ideas, projects and a few tabs I definitely
                        don&rsquo;t need open.
                      </p>
                    </div>

                    {/* Pills */}
                    <div className="mt-6 flex flex-wrap gap-3 min-w-0">
                      <Pill tone="paper" className="font-body !text-[14px] font-medium">
                        B.Tech IT · SRMIST Ramapuram · 2025–2029
                      </Pill>
                      <Pill tone="paper" className="font-body !text-[14px] font-medium">
                        Google Student Ambassador 2026
                      </Pill>
                    </div>

                    {/* Decorative Caveat annotation pointing toward photo */}
                    <div
                      aria-hidden="true"
                      className="flex items-center gap-2 mt-4 font-hand text-xl text-ink/80"
                    >
                      <span>that&rsquo;s me</span>
                      <svg
                        viewBox="0 0 44 16"
                        className="w-10 h-4 text-ink"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M2 10 Q 20 2, 40 9" />
                        <path d="M34 4 L41 9 L34 13" />
                      </svg>
                    </div>
                  </div>

                  {/* Right: Transparent cutout portrait with irregular coral sticker outline & offset shadow */}
                  <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center min-w-0">
                    {/* SVG contour filter: dilates alpha + slight organic edge on outline only; SourceGraphic stays untouched */}
                    <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
                      <defs>
                        <filter
                          id="about-cutout-sticker"
                          x="-12%"
                          y="-12%"
                          width="126%"
                          height="128%"
                          colorInterpolationFilters="sRGB"
                        >
                          <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="dilated" />
                          <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.035"
                            numOctaves="2"
                            seed="7"
                            result="noise"
                          />
                          <feDisplacementMap
                            in="dilated"
                            in2="noise"
                            scale="3.5"
                            xChannelSelector="R"
                            yChannelSelector="G"
                            result="organicSilhouette"
                          />
                          <feFlood floodColor="#FF5A36" result="coralFill" />
                          <feComposite
                            in="coralFill"
                            in2="organicSilhouette"
                            operator="in"
                            result="coralOutline"
                          />
                          <feOffset in="organicSilhouette" dx="6" dy="6" result="shadowShape" />
                          <feFlood floodColor="#1B1B1F" floodOpacity="0.85" result="inkFill" />
                          <feComposite
                            in="inkFill"
                            in2="shadowShape"
                            operator="in"
                            result="inkShadow"
                          />
                          <feMerge>
                            <feMergeNode in="inkShadow" />
                            <feMergeNode in="coralOutline" />
                            <feMergeNode in="SourceGraphic" />
                          </feMerge>
                        </filter>
                      </defs>
                    </svg>

                    <div
                      ref={polaroidWrapRef}
                      onPointerMove={handlePolaroidMove}
                      onPointerLeave={resetPolaroidTilt}
                      style={{
                        transform: canTiltPolaroid
                          ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                          : undefined,
                        transition: canTiltPolaroid ? 'transform 150ms ease-out' : undefined,
                      }}
                      className="relative inline-flex justify-center w-[80%] max-w-[300px] sm:w-full lg:max-w-[350px] mx-auto lg:-translate-x-5 my-0"
                    >
                      {!cutoutFailed ? (
                        <img
                          src={SITE.cutoutPhotoPath}
                          alt="Yogeshkumar S"
                          width={680}
                          height={630}
                          loading="lazy"
                          decoding="async"
                          onError={() => setCutoutFailed(true)}
                          style={{ filter: 'url(#about-cutout-sticker)' }}
                          className="w-full h-auto max-h-[50vh] sm:max-h-none object-contain block select-none"
                        />
                      ) : (
                        <div className="w-32 h-32 rounded-full bg-lime border-3 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-center font-display font-extrabold text-4xl text-ink select-none">
                          {SITE.initials}
                        </div>
                      )}

                      {/* Lime sticker at bottom-left over lower jacket edge, never covering eyes/mouth */}
                      <div className="absolute bottom-0.5 left-0 sm:-bottom-2 sm:-left-4 z-20 max-w-[300px] w-max">
                        <Sticker
                          tone="lime"
                          rotate={-3}
                          seedKey="about-jack-sticker"
                          className="max-w-[152px] sm:max-w-[260px] !font-body text-[10px] sm:text-[13px] font-bold uppercase tracking-normal leading-[1.2] px-2.5 py-1.5 sm:px-[14px] sm:py-[10px]"
                        >
                          Many interests. One habit: building.
                        </Sticker>
                      </div>

                      {/* Square tilted yellow Post-it anchored relative to portrait top-right */}
                      <div className="absolute -top-[2%] -right-[17%] lg:-right-[15%] z-20 rotate-[6deg] lg:rotate-[7deg]">
                        <StickyNote
                          rotate={0}
                          seedKey="about-side-quests"
                          className="aspect-square !flex items-center justify-center text-center w-[96px] min-[376px]:w-[104px] lg:w-[132px] !p-[6px] sm:!p-[8px] !text-[0.92rem] min-[376px]:!text-[1rem] lg:!text-[1.24rem] !leading-[1.1]"
                        >
                          Too many ideas. Never enough side quests.
                        </StickyNote>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>

                <div
                  data-notebook-panel="journey"
                  aria-hidden={activeTab !== 'journey'}
                  className={`col-start-1 row-start-1 min-w-0 ${
                    activeTab === 'journey'
                      ? 'block visible opacity-100 pointer-events-auto'
                      : 'hidden sm:block sm:invisible sm:opacity-0 sm:pointer-events-none sm:select-none'
                  }`}
                >
                  <div className="space-y-4 min-w-0">
                  <h3 className="font-body font-bold text-2xl text-ink m-0">
                    The journey so far
                  </h3>

                  {/* Desktop (>=1024px): 5-col x 3-row route board */}
                  <div className="hidden lg:grid grid-cols-5 grid-rows-[1fr_44px_1fr] gap-x-3 items-stretch relative">
                    {/* Row 2: Continuous wavy 2px dashed SVG line + 5 centred lime nodes */}
                    <div className="row-start-2 col-span-5 relative h-[44px] flex items-center">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 1000 44"
                        preserveAspectRatio="none"
                        className="w-full h-[44px] pointer-events-none"
                      >
                        <path
                          d="M 0 22 Q 100 8, 200 22 T 400 22 T 600 22 T 800 22 T 1000 22"
                          fill="none"
                          stroke="var(--ink)"
                          strokeWidth="2"
                          strokeDasharray="7 6"
                        />
                      </svg>
                      {JOURNEY_ITEMS.map((item, idx) => (
                        <span
                          key={item.title}
                          data-journey-node={idx}
                          aria-hidden="true"
                          style={{ left: `${idx * 20 + 10}%` }}
                          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-lime border-2 border-ink shadow-[1px_1px_0_var(--ink)] z-10"
                        />
                      ))}
                    </div>

                    {/* Stops 1, 3, 5 in Top Row + 2, 4 in Bottom Row with 2px stems */}
                    {JOURNEY_ITEMS.map((item, idx) => {
                      const isTop = idx % 2 === 0;
                      const colClass = [
                        'col-start-1',
                        'col-start-2',
                        'col-start-3',
                        'col-start-4',
                        'col-start-5',
                      ][idx];
                      return (
                        <div
                          key={item.title}
                          data-journey-stop={idx}
                          style={{
                            opacity: reducedMotion || journeyRevealed ? 1 : 0,
                            transform:
                              reducedMotion || journeyRevealed
                                ? 'translateY(0)'
                                : 'translateY(8px)',
                            transition: reducedMotion
                              ? 'none'
                              : `opacity 260ms var(--ease-out) ${idx * 60}ms, transform 260ms var(--ease-out) ${idx * 60}ms`,
                          }}
                          className={`${colClass} ${
                            isTop ? 'row-start-1 justify-end' : 'row-start-3 justify-start'
                          } flex flex-col items-center min-w-0`}
                        >
                          {!isTop && (
                            <span
                              data-journey-stem={idx}
                              aria-hidden="true"
                              className="w-0.5 h-5 bg-ink shrink-0"
                            />
                          )}
                          <div className="w-full rounded-[var(--radius-paper)] border-2 border-ink bg-paper p-3 shadow-[3px_3px_0_var(--ink)] font-body">
                            <div className="font-body font-bold text-sm text-ink leading-snug">
                              {item.title}
                            </div>
                            <p className="text-[15px] leading-snug text-ink/80 m-0 mt-1">
                              {item.detail}
                            </p>
                          </div>
                          {isTop && (
                            <span
                              data-journey-stem={idx}
                              aria-hidden="true"
                              className="w-0.5 h-5 bg-ink shrink-0"
                            />
                          )}
                        </div>
                      );
                    })}

                    {/* Bottom row, column 5: yellow Caveat note */}
                    <div className="col-start-5 row-start-3 flex items-center justify-center">
                      <StickyNote
                        rotate={2}
                        seedKey="journey-next-stop"
                        className="text-lg px-3 py-1.5"
                      >
                        next stop: ?
                      </StickyNote>
                    </div>
                  </div>

                  {/* Mobile & Tablet (<1024px): Vertical timeline */}
                  <ol className="lg:hidden relative border-l-2 border-transparent sm:border-ink ml-3 pl-6 space-y-5 list-none m-0 max-[639px]:!mt-4">
                    {JOURNEY_ITEMS.map((item, idx) => (
                      <li
                        key={item.title}
                        style={{
                          opacity: reducedMotion || journeyRevealed ? 1 : 0,
                          transform:
                            reducedMotion || journeyRevealed
                              ? 'translateY(0)'
                              : 'translateY(8px)',
                          transition: reducedMotion
                            ? 'none'
                            : `opacity 260ms var(--ease-out) ${idx * 60}ms, transform 260ms var(--ease-out) ${idx * 60}ms`,
                        }}
                        className="relative min-w-0"
                      >
                        {idx < JOURNEY_ITEMS.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="sm:hidden absolute -left-[27px] top-[13px] bottom-[-33px] w-0.5 bg-ink"
                          />
                        )}
                        <span
                          aria-hidden="true"
                          className="absolute -left-[33px] top-1.5 w-3.5 h-3.5 rounded-full bg-lime border-2 border-ink z-10"
                        />
                        <div className="font-body font-bold text-lg text-ink leading-snug">
                          {item.title}
                        </div>
                        <p className="font-body text-[15px] text-ink/80 m-0 mt-0.5 break-words">
                          {item.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                  </div>
                </div>

                <div
                  data-notebook-panel="learning"
                  aria-hidden={activeTab !== 'learning'}
                  className={`col-start-1 row-start-1 min-w-0 ${
                    activeTab === 'learning'
                      ? 'block visible opacity-100 pointer-events-auto'
                      : 'hidden sm:block sm:invisible sm:opacity-0 sm:pointer-events-none sm:select-none'
                  }`}
                >
                  <div className="space-y-5 min-w-0">
                  <h3 className="font-body font-bold text-2xl text-ink m-0">
                    Currently exploring
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-1">
                    {LEARNING_ITEMS.map((item) => (
                      <div key={item.title} className="flex flex-col items-start gap-2.5 min-w-0">
                        <StickyNote
                          seedKey={item.seedKey}
                          rotate={item.rotate}
                          className="max-w-full"
                        >
                          {item.title}
                        </StickyNote>
                        <p className="font-body text-[15px] leading-snug text-ink/85 m-0 pl-1">
                          {item.caption}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1 font-hand text-xl text-ink/85">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 36 18"
                      className="w-8 h-4 shrink-0 text-ink"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12 C 12 4, 22 4, 32 10" />
                      <path d="M26 5 L33 10 L26 14" />
                    </svg>
                    <span>still early, building small things first</span>
                  </div>
                  </div>
                </div>

                <div
                  data-notebook-panel="goals"
                  aria-hidden={activeTab !== 'goals'}
                  className={`col-start-1 row-start-1 min-w-0 ${
                    activeTab === 'goals'
                      ? 'block visible opacity-100 pointer-events-auto'
                      : 'hidden sm:block sm:invisible sm:opacity-0 sm:pointer-events-none sm:select-none'
                  }`}
                >
                  <div className="space-y-4 min-w-0">
                  <h3 className="font-body font-bold text-2xl text-ink m-0">
                    Where I&apos;m headed
                  </h3>
                  <p className="m-0 max-w-[62ch] font-body text-[1.15rem] sm:text-[1.25rem] leading-[1.6] text-ink">
                    I started with full-stack web apps, but I&apos;m curious about what happens
                    beyond the browser. Machine learning, robotics and IoT are what I want to learn
                    next, mainly to see how software talks to sensors, devices and real systems.
                    I&apos;m still early in that, so the plan is to build small practical projects
                    and get the fundamentals right.
                  </p>
                  {/* Decorative marker-style SVG doodles: chip, gear, wifi/signal */}
                  <div className="flex items-center gap-5 pt-1" aria-hidden="true">
                    <svg viewBox="0 0 40 40" className="w-9 h-9 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="11" y="11" width="18" height="18" rx="2" fill="var(--lime)" />
                      <rect x="15" y="15" width="10" height="10" rx="1" fill="var(--paper)" />
                      <path d="M15 6v5M25 6v5M15 29v5M25 29v5M6 15h5M6 25h5M29 15h5M29 25h5" />
                    </svg>
                    <svg viewBox="0 0 40 40" className="w-9 h-9 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="20" cy="20" r="7" />
                      <circle cx="20" cy="20" r="2.5" fill="var(--lime)" />
                      <path d="M20 7v4M20 29v4M7 20h4M29 20h4M11 11l3 3M26 26l3 3M29 11l-3 3M14 26l-3 3" />
                    </svg>
                    <svg viewBox="0 0 40 40" className="w-9 h-9 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M8 18c7-7 17-7 24 0" />
                      <path d="M13 23c4.5-4.5 9.5-4.5 14 0" />
                      <circle cx="20" cy="29" r="3" fill="var(--lime)" />
                    </svg>
                  </div>
                  </div>
                </div>
              </div>
            </NotebookPage>
          </div>

          {/* Desktop right-edge tabs */}
          <div
            ref={desktopTabListRef}
            role="tablist"
            aria-label="Notebook sections"
            className="hidden md:flex flex-col gap-2 py-1 -ml-0.5 z-10 self-start"
          >
            {TABS.map((tab, idx) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => switchTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[48px] px-4 py-2 text-left !font-body text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.08em] border-2 border-l-0 border-ink rounded-r-[var(--radius-paper)] cursor-pointer transition-transform duration-150 ${
                    active
                      ? 'bg-lime text-ink translate-x-1 shadow-[3px_3px_0_var(--ink)]'
                      : 'bg-paper text-ink/80 hover:bg-paper-2'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
