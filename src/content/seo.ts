import type { Project } from './projects.ts';

export const SITE_URL = 'https://syogeshkumar.vercel.app';
export const SITE_NAME = 'Yogeshkumar S';
export const SITE_ALTERNATE_NAME = 'Yogesh';
export const DEFAULT_LOCALE = 'en_IN';
export const HTML_LANG = 'en-IN';
export const THEME_COLOR = '#F4F0E6';

export const DEFAULT_TITLE = 'Yogeshkumar S — Software Developer & Creative Web Builder';
export const DEFAULT_DESCRIPTION =
  'Yogeshkumar S — software developer and B.Tech IT student in Chennai. Explore React, Node.js and FastAPI apps like SkillSwap, KrishiMitra-OS and OutreachIQ.';

export const DEFAULT_OG_IMAGE_PATH = '/og.png';
export const DEFAULT_OG_IMAGE_ALT =
  'Yogeshkumar S — Software Developer & Creative Web Builder portfolio card';

export const PORTRAIT_PATH = '/images/yogesh.webp';
export const ALUMNI_ORG = 'SRM Institute of Science and Technology, Ramapuram';

export const LOCATION_ADDRESS = {
  locality: 'Chennai',
  region: 'Tamil Nadu',
  country: 'IN',
} as const;

export const SOCIAL_PROFILES = {
  github: 'https://github.com/yogzxx16',
  linkedin: 'https://linkedin.com/in/yogeshkumar-s-tech',
  linktree: 'https://linktr.ee/yogzxx16',
} as const;

export interface PageSeo {
  title: string;
  description: string;
  canonicalUrl: string;
  ogImageUrl: string;
  ogImageAlt: string;
}

export const PROJECT_SEO_OVERRIDES: Record<
  string,
  { title: string; description: string; ogImageAlt: string }
> = {
  skillswap: {
    title: 'SkillSwap — Peer-to-Peer Skill Exchange | Yogeshkumar S',
    description:
      'A peer-to-peer skill exchange platform built with React, Tailwind CSS and Firebase featuring live chat, Jitsi video rooms and AI practice quizzes.',
    ogImageAlt: 'SkillSwap — Peer-to-peer skill exchange platform case study by Yogeshkumar S',
  },
  'pulse-link': {
    title: 'Pulse-Link — Blood-Donor Matching API | Yogeshkumar S',
    description:
      'Emergency blood-donor matching backend built with Node.js and Express.js, filtering donors by blood group and location with priority state transitions.',
    ogImageAlt: 'Pulse-Link — Emergency blood-donor matching API case study by Yogeshkumar S',
  },
  outreachiq: {
    title: 'OutreachIQ — AI B2B Outreach Workspace | Yogeshkumar S',
    description:
      'AI-powered B2B outreach workspace built with React, Tailwind CSS and Node.js for automated lead scoring, pitch-deck generation and CRM kanban tracking.',
    ogImageAlt: 'OutreachIQ — AI-powered B2B outreach workspace case study by Yogeshkumar S',
  },
  medreminder: {
    title: 'MedReminder — Voice Medication & Vitals App | Yogeshkumar S',
    description:
      'Voice-guided medication and daily vitals tracker built with HTML5, CSS3, JavaScript, Node.js and the Web Speech API, syncing doses with stock levels.',
    ogImageAlt: 'MedReminder — Voice-guided medication tracker case study by Yogeshkumar S',
  },
  ciniverse: {
    title: 'Ciniverse — Movie Discovery Web App | Yogeshkumar S',
    description:
      'Responsive movie discovery app built with React, Vite, Tailwind CSS and React Router with debounced TMDB search, genre filters and persistent watchlists.',
    ogImageAlt: 'Ciniverse — Movie discovery web app case study by Yogeshkumar S',
  },
  'createon-software': {
    title: 'CreateOn Software — Create. Learn. Grow. | Yogeshkumar S',
    description:
      'Modern digital presence for CreateOn Software built with React, TypeScript, Vite and Tailwind CSS with services, projects, clients and analytics.',
    ogImageAlt: 'CreateOn Software — Web platform case study by Yogeshkumar S',
  },
  'ecommerce-app': {
    title: 'E-Commerce Web Application — Storefront | Yogeshkumar S',
    description:
      'A storefront web application built with React.js, Vite and Tailwind CSS featuring product browsing, a cart and a checkout flow, deployed on Vercel.',
    ogImageAlt: 'E-Commerce Web Application — Storefront case study by Yogeshkumar S',
  },
  'krishimitra-os': {
    title: 'KrishiMitra-OS — Smart Agriculture OS | Yogeshkumar S',
    description:
      'Open-source agricultural operating system built with React.js, FastAPI, Node.js and MongoDB for crop advisory, disease diagnostics and weather tracking.',
    ogImageAlt: 'KrishiMitra-OS — Smart Agriculture OS case study by Yogeshkumar S',
  },
  'minutos-erp': {
    title: 'Minutos ERP — Modular ERP Platform | Yogeshkumar S',
    description:
      'Developing a modular full-stack ERP platform with React, TypeScript, Node.js, Express, MongoDB, Redis and Socket.io for employees, projects and tasks.',
    ogImageAlt: 'Minutos ERP — Modular ERP platform case study by Yogeshkumar S',
  },
};

export function buildCanonicalUrl(pathname = '/'): string {
  const cleaned = pathname.trim();
  if (!cleaned || cleaned === '/') return `${SITE_URL}/`;
  const withLeading = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return `${SITE_URL}${withLeading.replace(/\/+$/, '')}`;
}

export function getHomeSeo(): PageSeo {
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    canonicalUrl: buildCanonicalUrl('/'),
    ogImageUrl: `${SITE_URL}${DEFAULT_OG_IMAGE_PATH}`,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
  };
}

export function getProjectSeo(project: Pick<Project, 'slug' | 'title' | 'tagline'>): PageSeo {
  const override = PROJECT_SEO_OVERRIDES[project.slug];
  const rawTitle = override?.title ?? `${project.title} — ${project.tagline} | ${SITE_NAME}`;
  const title = rawTitle.length <= 60 ? rawTitle : `${project.title} | ${SITE_NAME}`;
  const description = override?.description ?? project.tagline.slice(0, 155);

  return {
    title,
    description,
    canonicalUrl: buildCanonicalUrl(`/work/${project.slug}`),
    ogImageUrl: `${SITE_URL}/og/${project.slug}.png`,
    ogImageAlt: override?.ogImageAlt ?? `${project.title} case study preview card by ${SITE_NAME}`,
  };
}

export function buildHomeJsonLd(visibleSkillNames: string[]) {
  const personId = `${SITE_URL}/#person`;
  const homeUrl = buildCanonicalUrl('/');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: homeUrl,
        name: `${SITE_NAME} — The Build Desk`,
        inLanguage: HTML_LANG,
        publisher: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: SITE_NAME,
        alternateName: SITE_ALTERNATE_NAME,
        jobTitle: 'Software Developer',
        url: homeUrl,
        image: `${SITE_URL}${PORTRAIT_PATH}`,
        description: DEFAULT_DESCRIPTION,
        address: {
          '@type': 'PostalAddress',
          addressLocality: LOCATION_ADDRESS.locality,
          addressRegion: LOCATION_ADDRESS.region,
          addressCountry: LOCATION_ADDRESS.country,
        },
        alumniOf: {
          '@type': 'EducationalOrganization',
          name: ALUMNI_ORG,
        },
        affiliation: {
          '@type': 'EducationalOrganization',
          name: ALUMNI_ORG,
        },
        sameAs: [
          SOCIAL_PROFILES.github,
          SOCIAL_PROFILES.linkedin,
          SOCIAL_PROFILES.linktree,
        ],
        knowsAbout: visibleSkillNames,
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profile`,
        url: homeUrl,
        name: DEFAULT_TITLE,
        inLanguage: HTML_LANG,
        mainEntity: { '@id': personId },
      },
    ],
  };
}

export function buildProjectJsonLd(project: Project) {
  const seo = getProjectSeo(project);
  const personId = `${SITE_URL}/#person`;
  const sameAs = [project.links.live, project.links.github].filter(
    (u): u is string => Boolean(u),
  );

  const appNode: Record<string, unknown> = {
    '@type': 'SoftwareApplication',
    '@id': `${seo.canonicalUrl}#app`,
    name: project.title,
    description: seo.description,
    url: seo.canonicalUrl,
    image: seo.ogImageUrl,
    applicationCategory: 'WebApplication',
    operatingSystem: 'Web',
    author: {
      '@type': 'Person',
      '@id': personId,
      name: SITE_NAME,
    },
  };

  if (sameAs.length > 0) {
    appNode.sameAs = sameAs;
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${seo.canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: buildCanonicalUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Work',
            item: `${SITE_URL}/#work`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: project.title,
            item: seo.canonicalUrl,
          },
        ],
      },
      appNode,
    ],
  };
}
