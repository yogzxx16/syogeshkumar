export const CANONICAL_URL = 'https://syogeshkumar.vercel.app/';
export const QR_TARGET_URL = 'https://linktr.ee/yogzxx16';

export interface NavItem {
  id: 'work' | 'about' | 'skills' | 'experience' | 'contact';
  label: string;
  href: string;
}

export const SITE = {
  name: 'YOGESHKUMAR S',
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
    institution: 'SRM Institute of Science and Technology, Ramapuram',
    cohort: '2025–2029',
  },
  links: {
    github: 'https://github.com/yogzxx16',
    linkedin: 'https://linkedin.com/in/yogeshkumar-s-tech',
    portfolio: CANONICAL_URL,
    qrTarget: QR_TARGET_URL,
  },
  email: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || undefined,
  photoPath: '/images/yogesh.webp',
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
