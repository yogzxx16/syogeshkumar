import { ALUMNI_ORG, PORTRAIT_PATH, SITE_NAME, SITE_URL, SOCIAL_PROFILES } from './seo';

export const CANONICAL_URL = `${SITE_URL}/`;
export const QR_TARGET_URL = SOCIAL_PROFILES.linktree;

export interface NavItem {
  id: 'work' | 'about' | 'skills' | 'experience' | 'contact';
  label: string;
  href: string;
}

export const SITE = {
  name: SITE_NAME.toUpperCase(),
  firstName: 'YOGESHKUMAR',
  initial: 'S',
  initials: 'YS',
  wordmark: 'YOGESHKUMAR.S',
  roleLine: 'Software Developer · B.Tech IT student · Creative web builder',
  roleShort: 'Software Developer · B.Tech IT student',
  noteCaption: 'hi, I build things →',
  location: 'Chennai, Tamil Nadu, India',
  education: {
    degree: 'B.Tech Information Technology',
    institution: ALUMNI_ORG,
    cohort: '2025–2029',
  },
  links: {
    github: SOCIAL_PROFILES.github,
    linkedin: SOCIAL_PROFILES.linkedin,
    portfolio: CANONICAL_URL,
    qrTarget: QR_TARGET_URL,
  },
  email: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || undefined,
  photoPath: PORTRAIT_PATH,
  cutoutPhotoPath: '/images/yogesh-cutout.webp',
  resumePath: '/Yogeshkumar_S_Resume.pdf',
  nav: [
    { id: 'work', label: 'Work', href: '#work' },
    { id: 'about', label: 'About', href: '#about' },
    { id: 'skills', label: 'Skills', href: '#skills' },
    { id: 'experience', label: 'Experience', href: '#experience' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ] satisfies NavItem[],
} as const;
