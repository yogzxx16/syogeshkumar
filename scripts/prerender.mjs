import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { launchChromium } from './browser.mjs';
import {
  DEFAULT_LOCALE,
  SITE_NAME,
  buildProjectJsonLd,
  getProjectSeo,
} from '../src/content/seo.ts';
import { getVisibleProjects } from '../src/content/projects.ts';

const DIST_DIR = path.resolve('dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.vcf': 'text/vcard; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function findFontPreloads(includeHeroPortrait) {
  const files = await fs.readdir(ASSETS_DIR);
  const targets = files.filter(
    (f) =>
      f.endsWith('.woff2') &&
      (f.startsWith('bricolage-grotesque-latin-wght-normal-') ||
        f.startsWith('inter-latin-wght-normal-')),
  );
  const tags = targets.map(
    (f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`,
  );
  if (includeHeroPortrait) {
    tags.push(
      '<link rel="preload" as="image" href="/images/yogesh.webp" media="(min-width: 1024px)" />',
    );
  }
  return tags.join('\n    ');
}

async function startStaticServer(rootDir) {
  const server = http.createServer(async (req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    const clean = decodeURIComponent(reqPath);
    const hasExtension = path.extname(clean) !== '';

    let filePath = path.join(rootDir, clean === '/' ? 'index.html' : clean);
    try {
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
    } catch {
      if (!hasExtension) {
        filePath = path.join(rootDir, 'index.html');
      } else {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
    }

    try {
      const data = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.end('Not found');
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  const url = `http://127.0.0.1:${addr.port}`;
  return { server, url };
}

function replaceProjectHeadTags(baseHtml, project) {
  const seo = getProjectSeo(project);
  const jsonLd = JSON.stringify(buildProjectJsonLd(project), null, 2).replace(
    /<\/script>/gi,
    '<\\/script>',
  );

  return baseHtml
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    )
    .replace(
      /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:locale" content="${escapeHtml(DEFAULT_LOCALE)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:image" content="${escapeHtml(seo.ogImageUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:image:alt"[\s\S]*?content="[^"]*"\s*\/>/,
      `<meta property="og:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:image" content="${escapeHtml(seo.ogImageUrl)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image:alt"[\s\S]*?content="[^"]*"\s*\/>/,
      `<meta name="twitter:image:alt" content="${escapeHtml(seo.ogImageAlt)}" />`,
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
    );
}

async function main() {
  const rawIndexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const homePreloads = await findFontPreloads(true);
  const projectPreloads = await findFontPreloads(false);
  const projects = getVisibleProjects(false);

  const { server, url: baseUrl } = await startStaticServer(DIST_DIR);
  const browser = await launchChromium();

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    // 1. Snapshot Home /
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#work a[data-slug]');
    await page.waitForSelector('#about');
    await page.waitForSelector('#skills');
    await page.waitForSelector('#experience');
    await page.waitForSelector('#contact');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    const homeRootHtml = await page.evaluate(() => {
      const root = document.getElementById('root');
      return root ? root.innerHTML : '';
    });

    const homeWithPreloads = homePreloads
      ? rawIndexHtml.replace('</head>', `    ${homePreloads}\n  </head>`)
      : rawIndexHtml;
    const finalHomeHtml = homeWithPreloads.replace(
      '<div id="root"></div>',
      `<div id="root">${homeRootHtml}</div>`,
    );
    await fs.writeFile(path.join(DIST_DIR, 'index.html'), finalHomeHtml, 'utf8');

    // 2. Snapshot every published /work/:slug page
    const projectBase = projectPreloads
      ? rawIndexHtml.replace('</head>', `    ${projectPreloads}\n  </head>`)
      : rawIndexHtml;

    for (const project of projects) {
      await page.goto(`${baseUrl}/work/${project.slug}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('article h1');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);

      const projectRootHtml = await page.evaluate(() => {
        const root = document.getElementById('root');
        return root ? root.innerHTML : '';
      });

      const withMeta = replaceProjectHeadTags(projectBase, project);
      const finalProjectHtml = withMeta.replace(
        '<div id="root"></div>',
        `<div id="root">${projectRootHtml}</div>`,
      );

      const outDir = path.join(DIST_DIR, 'work', project.slug);
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), finalProjectHtml, 'utf8');
    }

    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`Pre-rendered full DOM for / and ${projects.length} /work/:slug routes`);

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
