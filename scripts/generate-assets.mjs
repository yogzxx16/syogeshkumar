import QRCode from 'qrcode';
import { execFileSync } from 'node:child_process';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadTsModule } from './load-ts.mjs';

const {
  ALUMNI_ORG,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  buildCanonicalUrl,
} = loadTsModule('src/content/seo.ts');
const { getVisibleProjects } = loadTsModule('src/content/projects.ts');

const PUBLIC_DIR = path.resolve('public');

function getGitLastMod(filePath, fallbackIso) {
  if (!fsSync.existsSync(path.resolve('.git'))) {
    return fallbackIso;
  }
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', filePath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return out;
  } catch {
    // Fall back to build timestamp when git is missing or shallow
  }
  return fallbackIso;
}

async function generateQr() {
  const svg = await QRCode.toString(SOCIAL_PROFILES.linktree, {
    type: 'svg',
    errorCorrectionLevel: 'Q',
    margin: 4,
    color: {
      dark: '#1B1B1F',
      light: '#F4F0E6',
    },
  });
  await fs.writeFile(path.join(PUBLIC_DIR, 'qr.svg'), svg, 'utf8');
}

async function generateVCard() {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:S;Yogeshkumar;;;',
    `FN:${SITE_NAME}`,
    'TITLE:Software Developer',
    `ORG:${ALUMNI_ORG}`,
    `URL:${buildCanonicalUrl('/')}`,
    `X-SOCIALPROFILE;TYPE=github:${SOCIAL_PROFILES.github}`,
    `X-SOCIALPROFILE;TYPE=linkedin:${SOCIAL_PROFILES.linkedin}`,
    'END:VCARD',
  ];
  await fs.writeFile(path.join(PUBLIC_DIR, 'Yogeshkumar_S.vcf'), `${lines.join('\n')}\n`, 'utf8');
}

async function generateSitemapAndRobots() {
  const buildIso = new Date().toISOString();
  const homeLastMod = getGitLastMod('src/pages/Home.tsx', buildIso);
  const projectLastMod = getGitLastMod('src/content/projects.ts', buildIso);

  const publishedProjects = getVisibleProjects(false);
  const entries = [
    { loc: buildCanonicalUrl('/'), lastmod: homeLastMod },
    ...publishedProjects.map((p) => ({
      loc: buildCanonicalUrl(`/work/${p.slug}`),
      lastmod: projectLastMod,
    })),
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${entry.lastmod}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  const robots = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`;

  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf8');
}

async function main() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await generateQr();
  await generateVCard();
  await generateSitemapAndRobots();
  console.log('Generated qr.svg, Yogeshkumar_S.vcf, sitemap.xml, and robots.txt');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
