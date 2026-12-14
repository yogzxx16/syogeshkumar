import fs from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const CANONICAL_URL = 'https://syogeshkumar.vercel.app/';

const PROJECTS = [
  {
    slug: 'skillswap',
    title: 'SkillSwap',
    description:
      'Peer-to-peer skill exchange platform built with React, Tailwind CSS, Firebase, Jitsi Meet video rooms, and AI-powered practice quizzes by Yogeshkumar S.',
  },
  {
    slug: 'pulse-link',
    title: 'Pulse-Link',
    description:
      'Emergency blood-donor matching REST API built with Node.js and Express.js featuring availability states and priority matching logic by Yogeshkumar S.',
  },
  {
    slug: 'outreachiq',
    title: 'OutreachIQ',
    description:
      'AI-powered B2B outreach workspace featuring automated lead scoring, pitch-deck generation, and a CRM tracking pipeline built by Yogeshkumar S.',
  },
  {
    slug: 'medreminder',
    title: 'MedReminder',
    description:
      'Voice-guided medication management and daily vitals tracking web app using the Web Speech API and Node.js, designed for accessibility by Yogeshkumar S.',
  },
  {
    slug: 'ciniverse',
    title: 'Ciniverse',
    description:
      'Responsive movie discovery web app built with React, Vite, Tailwind CSS, React Router, and debounced TMDB API search and watchlists by Yogeshkumar S.',
  },
  {
    slug: 'createon-software',
    title: 'CreateOn Software',
    description:
      'Create. Learn. Grow. Brand and studio web platform showcasing custom web applications and digital experiences built with React and Vercel by Yogeshkumar S.',
  },
  {
    slug: 'ecommerce-app',
    title: 'E-Commerce Web Application',
    description:
      'Full-stack e-commerce storefront web application featuring product browsing, shopping cart management, and checkout workflows built by Yogeshkumar S.',
  },
  {
    slug: 'krishimitra-os',
    title: 'KrishiMitra-OS',
    description:
      'Smart Agriculture & Farmer Support Operating System delivering crop advisory, plant diagnostics, and AI-assisted farming tools built by Yogeshkumar S.',
  },
  {
    slug: 'minutos-erp',
    title: 'Minutos ERP',
    description:
      'Modular ERP platform for employee, project, and task management built with React, TypeScript, Node.js, Express, MongoDB, Redis, RBAC, and Socket.io.',
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function findFontPreloads() {
  const files = await fs.readdir(ASSETS_DIR);
  const targets = files.filter(
    (f) =>
      f.endsWith('.woff2') &&
      (f.startsWith('bricolage-grotesque-latin-wght-normal-') ||
        f.startsWith('inter-latin-wght-normal-')),
  );
  const fontTags = targets.map(
    (f) =>
      `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`,
  );
  fontTags.push(
    '<link rel="preload" as="image" href="/images/yogesh.webp" media="(min-width: 1024px)" />',
  );
  return fontTags.join('\n    ');
}

async function main() {
  const baseHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const preloadTags = await findFontPreloads();
  const withPreloads = preloadTags
    ? baseHtml.replace('</head>', `    ${preloadTags}\n  </head>`)
    : baseHtml;

  // Pre-rendered static Hero shell inside #root so LCP paints before JS finishes
  const heroPrerender = `<div class="min-h-[100svh] flex flex-col bg-paper text-ink"><main id="main-content" class="flex-1"><section aria-label="Introduction" class="relative cutting-mat cutting-mat-rulers overflow-hidden"><div class="relative z-10 graph-paper min-h-[calc(100svh-64px)] flex flex-col justify-between px-4 sm:px-8 lg:px-12 pt-4 sm:pt-8 pb-0"><div aria-hidden="true" class="absolute inset-0 pointer-events-none dot-matrix-static opacity-80"></div><div class="relative z-10 max-w-7xl w-full mx-auto my-auto py-2 sm:py-6"><h1 class="hero-name text-ink m-0 flex flex-col sm:flex-row sm:items-baseline sm:flex-wrap gap-y-1 sm:gap-x-4"><span>YOGESHKUMAR</span><span class="inline-flex items-center gap-2"><span class="inline-flex items-center justify-center w-[1.05em] h-[1.05em] rounded-full bg-lime border-[3px] sm:border-4 border-ink shadow-[4px_4px_0_var(--ink)] text-ink leading-none">S</span></span></h1><p class="mt-3 sm:mt-5 font-accent italic text-[1.45rem] sm:text-3xl lg:text-4xl text-ink leading-snug max-w-2xl">Software Developer · B.Tech IT student</p><p class="mt-1.5 text-sm sm:text-base text-ink/80 font-medium">B.Tech Information Technology · SRM Institute of Science and Technology, Ramapuram (2025–2029)</p></div></div></section></main></div>`;

  const homeHtml = withPreloads.replace(
    '<div id="root"></div>',
    `<div id="root">${heroPrerender}</div>`,
  );
  await fs.writeFile(path.join(DIST_DIR, 'index.html'), homeHtml, 'utf8');

  for (const project of PROJECTS) {
    const pageTitle = `${project.title} — Yogeshkumar S`;
    const pageUrl = `${CANONICAL_URL}work/${project.slug}`;
    const desc = escapeHtml(project.description);

    let html = withPreloads
      .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`)
      .replace(
        /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/>/,
        `<meta name="description" content="${desc}" />`,
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
        `<link rel="canonical" href="${pageUrl}" />`,
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
        `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`,
      )
      .replace(
        /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/>/,
        `<meta property="og:description" content="${desc}" />`,
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
        `<meta property="og:url" content="${pageUrl}" />`,
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
        `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`,
      )
      .replace(
        /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/>/,
        `<meta name="twitter:description" content="${desc}" />`,
      );

    const projectPrerender = `<div class="min-h-[100svh] flex flex-col bg-paper text-ink"><main id="main-content" class="flex-1"><div class="graph-paper min-h-[100svh] px-4 sm:px-8 lg:px-12 py-8 sm:py-12"><div class="max-w-5xl mx-auto"><h1 class="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-ink m-0">${escapeHtml(project.title)}</h1><p class="mt-2 text-base sm:text-lg text-ink/85 m-0">${desc}</p></div></div></main></div>`;
    html = html.replace('<div id="root"></div>', `<div id="root">${projectPrerender}</div>`);

    const outDir = path.join(DIST_DIR, 'work', project.slug);
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf8');
  }

  console.log(`Pre-rendered / (with font preloads) and ${PROJECTS.length} /work/:slug routes`);

  // Verify no Resend API key or secret leaked into dist/
  async function scanDir(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await scanDir(full);
      } else if (/\.(js|html|css|txt|xml|json)$/i.test(entry.name)) {
        const content = await fs.readFile(full, 'utf8');
        if (content.includes('RESEND_API_KEY') || /re_[A-Za-z0-9_]{20,}/.test(content)) {
          throw new Error(`Secret leak detected in build output: ${full}`);
        }
      }
    }
  }
  await scanDir(DIST_DIR);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
