import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { loadTsModule } from './load-ts.mjs';
import { computeSnapshotSourceHash } from './snapshot-hash.mjs';

const {
  DEFAULT_LOCALE,
  SITE_NAME,
  buildProjectJsonLd,
  getProjectSeo,
} = loadTsModule('src/content/seo.ts');
const { getVisibleProjects } = loadTsModule('src/content/projects.ts');

const DIST_DIR = path.resolve('dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const SNAPSHOT_DIR = path.resolve('scripts/snapshots');
const WORK_SNAPSHOT_DIR = path.join(SNAPSHOT_DIR, 'work');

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

async function assertSnapshotsFresh(projects) {
  const manifestPath = path.join(SNAPSHOT_DIR, 'manifest.json');
  if (!fsSync.existsSync(manifestPath)) {
    throw new Error(
      'Missing scripts/snapshots/manifest.json. Run "npm run prepare:static" locally and commit scripts/snapshots/ and public/og/.',
    );
  }

  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const currentHash = await computeSnapshotSourceHash(process.cwd());
  if (manifest.sourceHash !== currentHash) {
    throw new Error(
      `Stale prerender snapshots detected (expected ${currentHash.slice(0, 12)}, got ${String(manifest.sourceHash).slice(0, 12)}). Run "npm run prepare:static" locally and commit the updated outputs.`,
    );
  }

  const homeSnapPath = path.join(SNAPSHOT_DIR, 'home.html');
  if (!fsSync.existsSync(homeSnapPath)) {
    throw new Error('Missing scripts/snapshots/home.html. Run "npm run prepare:static".');
  }

  if (!fsSync.existsSync(path.join(DIST_DIR, 'og.png'))) {
    throw new Error('Missing dist/og.png. Run "npm run prepare:static" locally and commit public/og.png.');
  }

  for (const project of projects) {
    const snapPath = path.join(WORK_SNAPSHOT_DIR, `${project.slug}.html`);
    if (!fsSync.existsSync(snapPath)) {
      throw new Error(
        `Missing snapshot for /work/${project.slug} (${snapPath}). Run "npm run prepare:static" locally and commit scripts/snapshots/.`,
      );
    }
    const ogPath = path.join(DIST_DIR, 'og', `${project.slug}.png`);
    if (!fsSync.existsSync(ogPath)) {
      throw new Error(
        `Missing OG image dist/og/${project.slug}.png. Run "npm run prepare:static" locally and commit public/og/${project.slug}.png.`,
      );
    }
  }
}

async function main() {
  const projects = getVisibleProjects(false);
  await assertSnapshotsFresh(projects);

  const rawIndexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const homePreloads = await findFontPreloads(true);
  const projectPreloads = await findFontPreloads(false);

  // 1. Assemble Home /
  const homeRootHtml = await fs.readFile(path.join(SNAPSHOT_DIR, 'home.html'), 'utf8');
  const homeWithPreloads = homePreloads
    ? rawIndexHtml.replace('</head>', `    ${homePreloads}\n  </head>`)
    : rawIndexHtml;
  const finalHomeHtml = homeWithPreloads.replace(
    '<div id="root"></div>',
    `<div id="root">${homeRootHtml}</div>`,
  );
  await fs.writeFile(path.join(DIST_DIR, 'index.html'), finalHomeHtml, 'utf8');

  // 2. Assemble every published /work/:slug
  const projectBase = projectPreloads
    ? rawIndexHtml.replace('</head>', `    ${projectPreloads}\n  </head>`)
    : rawIndexHtml;

  for (const project of projects) {
    const projectRootHtml = await fs.readFile(
      path.join(WORK_SNAPSHOT_DIR, `${project.slug}.html`),
      'utf8',
    );
    const withMeta = replaceProjectHeadTags(projectBase, project);
    const finalProjectHtml = withMeta.replace(
      '<div id="root"></div>',
      `<div id="root">${projectRootHtml}</div>`,
    );

    const outDir = path.join(DIST_DIR, 'work', project.slug);
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(path.join(outDir, 'index.html'), finalProjectHtml, 'utf8');
  }

  console.log(
    `Pre-rendered / and ${projects.length} /work/:slug routes from committed snapshots (no browser used)`,
  );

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
