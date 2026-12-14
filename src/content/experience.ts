export const DECODE_LABS_END = 'June 2026';

export interface ExperienceEntry {
  id: string;
  role: string;
  organization: string;
  initials: string;
  dates: string;
  summary: string[];
  kind: 'education' | 'internship' | 'community' | 'hackathon';
  verify: boolean;
}

export const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    id: 'education-srm',
    role: 'B.Tech Information Technology',
    organization: 'SRM Institute of Science and Technology, Ramapuram',
    initials: 'SRM',
    dates: '2025–2029',
    summary: [],
    kind: 'education',
    verify: false,
  },
  {
    id: 'future-interns',
    role: 'Full Stack Web Development Intern',
    organization: 'Future Interns',
    initials: 'FI',
    dates: 'Dec 2025 – Jan 2026',
    summary: [
      'Built responsive React interfaces backed by Node.js, connected them through REST APIs, and deployed the work to Vercel and Render.',
    ],
    kind: 'internship',
    verify: false,
  },
  {
    id: 'decode-labs',
    role: 'Full Stack Development Intern',
    organization: 'Decode Labs',
    initials: 'DL',
    dates: `May 2026 – ${DECODE_LABS_END}`,
    summary: [
      'Developed and refined React and Node.js features with REST API integrations, working through Git feature branches and code review.',
    ],
    kind: 'internship',
    verify: false,
  },
  {
    id: 'gsa-2026',
    role: 'Google Student Ambassador 2026',
    organization: 'Campus Community',
    initials: 'GSA',
    dates: '2026',
    summary: ['Organising campus workshops and developer events.'],
    kind: 'community',
    verify: false,
  },
  {
    id: 'hackathons',
    role: 'Hackathon Builder & Finalist',
    organization: 'National & Campus Hackathons',
    initials: 'HACK',
    dates: '2025–2026',
    summary: [
      "Hackcelerate'2026 finalist (Top 30 of 1,000+ registrations).",
      'Buildathon top 8 of 45 teams.',
      'Strong prototypes built at hackathons.',
    ],
    kind: 'hackathon',
    verify: false,
  },
];

export function getVisibleExperience(includeVerify = !import.meta.env.PROD): ExperienceEntry[] {
  if (includeVerify) return EXPERIENCE_ENTRIES;
  return EXPERIENCE_ENTRIES.filter((entry) => !entry.verify);
}
