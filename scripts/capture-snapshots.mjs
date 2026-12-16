import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { launchChromium } from './browser.mjs';
import { loadTsModule } from './load-ts.mjs';
import { computeSnapshotSourceHash } from './snapshot-hash.mjs';

const { getVisibleProjects } = loadTsModule('src/content/projects.ts');

const DIST_DIR = path.resolve('dist');
const SNAPSHOT_DIR = path.resolve('scripts/snapshots');
const WORK_SNAPSHOT_DIR = path.join(SNAPSHOT_DIR, 'work');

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
      res.setHeader('Content-Length', String(data.length));
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch {
      res.statusCode = 404;
      res.end('Not found');
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  return { server, url: `http://127.0.0.1:${addr.port}` };
}

async function main() {
  const projects = getVisibleProjects(false);
  await fs.mkdir(WORK_SNAPSHOT_DIR, { recursive: true });

  const { server, url: baseUrl } = await startStaticServer(DIST_DIR);
  const browser = await launchChromium();

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    // 1. Capture Home /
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
    await fs.writeFile(path.join(SNAPSHOT_DIR, 'home.html'), homeRootHtml, 'utf8');

    // 2. Capture every published /work/:slug
    for (const project of projects) {
      await page.goto(`${baseUrl}/work/${project.slug}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('article h1');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);

      const projectRootHtml = await page.evaluate(() => {
        const root = document.getElementById('root');
        return root ? root.innerHTML : '';
      });
      await fs.writeFile(
        path.join(WORK_SNAPSHOT_DIR, `${project.slug}.html`),
        projectRootHtml,
        'utf8',
      );
    }

    await context.close();
  } finally {
    await browser.close();
    server.close();
  }

  const sourceHash = await computeSnapshotSourceHash(process.cwd());
  const manifest = {
    sourceHash,
    publishedSlugs: projects.map((p) => p.slug),
    generatedAt: new Date().toISOString(),
  };
  await fs.writeFile(
    path.join(SNAPSHOT_DIR, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );

  console.log(
    `Captured static snapshots for / and ${projects.length} /work/:slug routes (hash=${sourceHash.slice(0, 12)})`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
