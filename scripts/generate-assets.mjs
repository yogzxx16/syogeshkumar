import QRCode from 'qrcode';
import fs from 'node:fs/promises';
import path from 'node:path';

const CANONICAL_URL = 'https://syogeshkumar.vercel.app/';
const QR_TARGET_URL = 'https://linktr.ee/yogzxx16';
const PUBLIC_DIR = path.resolve('public');

const PUBLISHED_SLUGS = [
  'skillswap',
  'pulse-link',
  'outreachiq',
  'medreminder',
  'ciniverse',
  'createon-software',
  'ecommerce-app',
  'krishimitra-os',
  'minutos-erp',
];

async function generateQr() {
  const svg = await QRCode.toString(QR_TARGET_URL, {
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

async function generateSitemapAndRobots() {
  const urls = [CANONICAL_URL, ...PUBLISHED_SLUGS.map((s) => `${CANONICAL_URL}work/${s}`)];
  const today = new Date().toISOString().slice(0, 10);

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${today}</lastmod>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  const robots = `User-agent: *
Allow: /

Sitemap: ${CANONICAL_URL}sitemap.xml
`;

  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemap, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robots, 'utf8');
}

async function main() {
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await generateQr();
  await generateSitemapAndRobots();
  console.log('Generated qr.svg, sitemap.xml, and robots.txt');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
