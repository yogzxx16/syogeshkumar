export interface SkillItem {
  name: string;
  group: string;
  hidden?: boolean;
  /** Optional project stack aliases to match against projects.ts */
  aliases?: string[];
}

export interface SkillGroup {
  id: string;
  label: string;
}

export const SKILL_GROUPS: SkillGroup[] = [
  { id: 'look-right', label: 'Make it look right' },
  { id: 'make-work', label: 'Make it work' },
  { id: 'keep-data', label: 'Keep the data' },
  { id: 'ship-it', label: 'Ship it' },
  { id: 'work-ai', label: 'Work with AI' },
];

export const SKILLS: SkillItem[] = [
  // Make it look right
  { name: 'React.js', group: 'look-right' },
  { name: 'Vite', group: 'look-right' },
  { name: 'Tailwind CSS', group: 'look-right' },
  { name: 'JavaScript', group: 'look-right' },
  { name: 'TypeScript', group: 'look-right' },
  { name: 'HTML5/CSS3', group: 'look-right' },

  // Make it work
  { name: 'Node.js', group: 'make-work' },
  { name: 'Express.js', group: 'make-work' },
  { name: 'REST APIs', group: 'make-work' },
  { name: 'authentication', group: 'make-work', aliases: ['Firebase Auth'] },

  // Keep the data
  { name: 'MongoDB', group: 'keep-data' },
  {
    name: 'Firebase (Auth, Firestore)',
    group: 'keep-data',
    aliases: ['Firebase', 'Firestore'],
  },
  { name: 'SQL', group: 'keep-data' },

  // Ship it
  { name: 'Git', group: 'ship-it' },
  { name: 'GitHub', group: 'ship-it' },
  { name: 'Vercel', group: 'ship-it' },
  { name: 'Render', group: 'ship-it' },
  { name: 'Postman', group: 'ship-it' },

  // Work with AI
  { name: 'AI API integrations', group: 'work-ai' },
  { name: 'AI-assisted development', group: 'work-ai' },

  // Unconfirmed items from old resume — kept hidden until owner confirms
  { name: 'Python', group: 'make-work', hidden: true },
  { name: 'C', group: 'make-work', hidden: true },
  { name: 'C++', group: 'make-work', hidden: true },
  { name: 'Next.js', group: 'look-right', hidden: true },
  { name: 'PostgreSQL', group: 'keep-data', hidden: true },
  { name: 'Framer Motion', group: 'look-right', hidden: true },
];

export function getVisibleSkills(): SkillItem[] {
  return SKILLS.filter((s) => !s.hidden);
}
