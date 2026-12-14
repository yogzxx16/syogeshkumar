import { useEffect, useMemo, useRef, useState } from 'react';
import { getVisibleSkills, SKILL_GROUPS } from '@/content/skills';
import { getVisibleProjects, type Project } from '@/content/projects';
import { MarkerUnderline } from '@/components/ui/MarkerUnderline';
import { DotMatrixCanvas } from '@/components/hero/DotMatrixCanvas';
import { ToolTile } from './ToolTile';
import { Clipboard, type TopToolEntry } from './Clipboard';
import { useHintOnce } from '@/hooks/useHintOnce';

export function Pegboard() {
  const skills = useMemo(() => getVisibleSkills(), []);
  const projects = useMemo(() => getVisibleProjects(), []);

  const [activeGroup, setActiveGroup] = useState<string>('all');
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [swingFirst, setSwingFirst] = useState(false);
  const [pegCanvasActive, setPegCanvasActive] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const pegHint = useHintOnce('pegboard-swing');

  useEffect(() => {
    if (!pegHint.active) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setSwingFirst(true);
          obs.disconnect();
          timer = window.setTimeout(() => {
            setSwingFirst(false);
            pegHint.markSeen();
          }, 700);
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [pegHint]);

  const usedInProjectsMap = useMemo(() => {
    const map = new Map<string, Project[]>();
    skills.forEach((skill) => {
      const needles = [skill.name, ...(skill.aliases ?? [])].map((n) => n.toLowerCase());
      const matches = projects.filter((p) =>
        p.stack.some((st) => {
          const lower = st.toLowerCase();
          return needles.some((n) => lower.includes(n) || n.includes(lower));
        }),
      );
      map.set(skill.name, matches);
    });
    return map;
  }, [projects, skills]);

  const topTools = useMemo<TopToolEntry[]>(() => {
    return skills
      .filter((s) => s.name !== 'Git' && s.name !== 'GitHub')
      .map((s) => ({ name: s.name, projects: usedInProjectsMap.get(s.name) ?? [] }))
      .filter((entry) => entry.projects.length > 0)
      .sort((a, b) => b.projects.length - a.projects.length)
      .slice(0, 5);
  }, [skills, usedInProjectsMap]);

  const selectedProjects = activeSkill ? usedInProjectsMap.get(activeSkill) ?? [] : [];

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-labelledby="skills-heading"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && activeSkill) {
          setActiveSkill(null);
        }
      }}
      className="bg-paper-2 px-4 sm:px-8 lg:px-12 py-16 sm:py-24 border-t border-ink"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="skills-heading"
              className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink inline-block m-0"
            >
              Tools on the pegboard
              <MarkerUnderline active color="var(--coral)" className="mt-1" />
            </h2>
            <p className="mt-3 text-ink/80 text-base sm:text-lg m-0">
              Hover or tap any tool tag to see which builds use it.
            </p>
          </div>
        </div>

        {/* Group filter chips */}
        <div
          role="group"
          aria-label="Highlight skill group"
          className="flex flex-wrap gap-2 mb-6"
        >
          <button
            type="button"
            aria-pressed={activeGroup === 'all'}
            onClick={() => setActiveGroup('all')}
            className={`min-h-[48px] min-w-[48px] px-3.5 py-1.5 rounded-full border-2 border-ink text-sm font-semibold cursor-pointer ${
              activeGroup === 'all' ? 'bg-ink text-paper' : 'bg-paper text-ink'
            }`}
          >
            All groups
          </button>
          {SKILL_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              aria-pressed={activeGroup === grp.id}
              onClick={() => setActiveGroup(grp.id)}
              className={`min-h-[48px] min-w-[48px] px-3.5 py-1.5 rounded-full border-2 border-ink text-sm font-semibold cursor-pointer ${
                activeGroup === grp.id ? 'bg-lime text-ink' : 'bg-paper text-ink'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>

        {/* Dotted pegboard panel: 2-column on >=1024px (tools left ~60%, Clipboard right ~40%) */}
        <div
          ref={boardRef}
          className="relative rounded-[var(--radius-paper)] border-2 border-ink bg-[#dfd7c3] p-5 sm:p-8 shadow-[6px_6px_0_var(--ink)] overflow-hidden"
          style={{
            touchAction: 'pan-y',
            backgroundImage: pegCanvasActive
              ? 'none'
              : 'radial-gradient(circle, rgba(27, 27, 31, 0.28) 1.5px, transparent 1.5px)',
            backgroundSize: '20px 20px',
          }}
        >
          <DotMatrixCanvas
            containerRef={boardRef}
            variant="pegboard"
            onCanvasActiveChange={setPegCanvasActive}
          />
          <div className="relative z-10 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
            <div className="lg:col-span-7 space-y-6">
              {SKILL_GROUPS.map((group, groupIdx) => {
                const groupSkills = skills.filter((s) => s.group === group.id);
                const isDimmed = activeGroup !== 'all' && activeGroup !== group.id;

                return (
                  <div key={group.id} className="space-y-2.5">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink bg-paper/90 inline-block px-2.5 py-1 rounded border border-ink m-0">
                      {group.label}
                    </h3>

                    <div className="flex flex-wrap items-start gap-3 pb-1">
                      {groupSkills.map((skill, skillIdx) => {
                        const usedTitles = (usedInProjectsMap.get(skill.name) ?? []).map(
                          (p) => p.title,
                        );
                        return (
                          <ToolTile
                            key={skill.name}
                            skill={skill}
                            usedIn={usedTitles}
                            isActive={activeSkill === skill.name}
                            isDimmed={isDimmed}
                            swingOnce={swingFirst && groupIdx === 0 && skillIdx === 0}
                            onActivate={(name) => setActiveSkill(name)}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-5">
              <Clipboard
                topTools={topTools}
                selectedSkill={activeSkill}
                selectedProjects={selectedProjects}
                onReset={() => setActiveSkill(null)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
