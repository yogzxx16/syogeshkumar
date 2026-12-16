import fs from 'node:fs/promises';
import path from 'node:path';
import { loadTsModule } from './load-ts.mjs';

const {
  HTML_LANG,
  SITE_NAME,
  SITE_URL,
  buildCanonicalUrl,
} = loadTsModule('src/content/seo.ts');
const { PROJECTS, getVisibleProjects } = loadTsModule('src/content/projects.ts');
const { SKILLS } = loadTsModule('src/content/skills.ts');

const GOOGLE_SITE_VERIFICATION_TAG =
  '<meta name="google-site-verification" content="fcchym-ZBoyuE87ctqSYlQWXxvk5tBur3Ums8TNwgMA" />';

const DIST_DIR = path.resolve('dist');
const errors = [];

function fail(msg) {
  errors.push(msg);
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;/g, "'");
}

function extractAttr(tag, attr) {
  const re = new RegExp(`${attr}=["']([^"']*)["']`, 'i');
  const m = tag.match(re);
  return m ? decodeHtmlEntities(m[1]) : null;
}

function getMetaContent(html, attrName, attrVal) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const val = extractAttr(tag, attrName);
    if (val && val.toLowerCase() === attrVal.toLowerCase()) {
      return extractAttr(tag, 'content');
    }
  }
  return null;
}

async function listHtmlFiles(dir) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await listHtmlFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function validateHeadingHierarchy(html, label) {
  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map((m) => ({
    level: Number(m[1]),
    text: m[2].replace(/<[^>]+>/g, '').trim(),
  }));

  const h1s = headings.filter((h) => h.level === 1);
  if (h1s.length !== 1) {
    fail(`${label}: expected exactly 1 <h1>, found ${h1s.length}`);
  }

  let prev = 0;
  for (const h of headings) {
    if (prev > 0 && h.level > prev + 1) {
      fail(`${label}: skipped heading level h${prev} -> h${h.level} ("${h.text}")`);
    }
    prev = h.level;
  }
}

function validateImagesAndLinks(html, label) {
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    if (!/\balt=["'][^"']*["']/i.test(img)) {
      fail(`${label}: <img> missing alt attribute: ${img.slice(0, 120)}`);
    }
  }

  const anchors = html.match(/<a\b[^>]*>/gi) || [];
  for (const a of anchors) {
    const target = extractAttr(a, 'target');
    if (target === '_blank') {
      const rel = (extractAttr(a, 'rel') || '').toLowerCase().split(/\s+/);
      if (!rel.includes('noopener') || !rel.includes('noreferrer')) {
        fail(`${label}: external target="_blank" link missing rel="noopener noreferrer": ${a.slice(0, 120)}`);
      }
    }
  }
}

function validateJsonLdBlocks(html, label, isProject, hiddenSkillSet) {
  const blocks = [
    ...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];

  if (blocks.length === 0) {
    fail(`${label}: missing JSON-LD <script type="application/ld+json">`);
    return 0;
  }

  for (const match of blocks) {
    const raw = match[1].trim();
    if (/,\s*[}\]]/.test(raw)) {
      fail(`${label}: JSON-LD contains trailing comma`);
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      fail(`${label}: invalid JSON-LD: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }

    if (data['@context'] !== 'https://schema.org') {
      fail(`${label}: JSON-LD @context must be https://schema.org`);
    }

    const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
    const findNode = (type) => graph.find((n) => n && n['@type'] === type);

    if (!isProject) {
      const website = findNode('WebSite');
      const person = findNode('Person');
      const profile = findNode('ProfilePage');

      if (!website || !website.url || !website.name || website.inLanguage !== HTML_LANG) {
        fail(`${label}: WebSite JSON-LD missing required fields`);
      }
      if (
        !person ||
        person['@id'] !== `${SITE_URL}/#person` ||
        !person.name ||
        !person.jobTitle ||
        !person.url ||
        !person.image ||
        !person.description ||
        !person.address?.addressLocality ||
        !person.address?.addressCountry ||
        !Array.isArray(person.sameAs) ||
        person.sameAs.length < 3 ||
        !Array.isArray(person.knowsAbout) ||
        person.knowsAbout.length === 0
      ) {
        fail(`${label}: Person JSON-LD missing required fields`);
      } else {
        if (person.email || person.telephone || person.address?.streetAddress) {
          fail(`${label}: Person JSON-LD must not contain email, phone, or streetAddress`);
        }
        for (const item of person.knowsAbout) {
          if (hiddenSkillSet.has(String(item).toLowerCase())) {
            fail(`${label}: Person knowsAbout leaks hidden skill "${item}"`);
          }
        }
      }
      if (!profile || profile.mainEntity?.['@id'] !== `${SITE_URL}/#person`) {
        fail(`${label}: ProfilePage JSON-LD missing mainEntity -> Person @id`);
      }
    } else {
      const breadcrumb = findNode('BreadcrumbList');
      const app = findNode('SoftwareApplication') || findNode('CreativeWork');
      if (
        !breadcrumb ||
        !Array.isArray(breadcrumb.itemListElement) ||
        breadcrumb.itemListElement.length !== 3
      ) {
        fail(`${label}: BreadcrumbList JSON-LD must have 3 items (Home > Work > Project)`);
      }
      if (
        !app ||
        !app.name ||
        !app.description ||
        !app.url ||
        app.author?.['@id'] !== `${SITE_URL}/#person`
      ) {
        fail(`${label}: SoftwareApplication/CreativeWork JSON-LD missing required fields`);
      }
    }
  }

  return blocks.length;
}

async function main() {
  const hiddenSkillSet = new Set(
    SKILLS.filter((s) => s.hidden).map((s) => s.name.toLowerCase()),
  );
  const publishedProjects = getVisibleProjects(false);
  const hiddenProjects = PROJECTS.filter((p) => p.status !== 'published');

  const htmlFiles = await listHtmlFiles(DIST_DIR);
  const seenTitles = new Map();
  const seenCanonicals = new Set();

  console.log('=== SEO AUDIT SUMMARY ===');

  for (const fullPath of htmlFiles) {
    const rel = path.relative(DIST_DIR, fullPath).replace(/\\/g, '/');
    const html = await fs.readFile(fullPath, 'utf8');
    const is404 = rel === '404.html';
    const isProject = rel.startsWith('work/') && rel.endsWith('/index.html');

    if (!new RegExp(`<html\\b[^>]*lang=["']${HTML_LANG}["']`, 'i').test(html)) {
      fail(`${rel}: missing <html lang="${HTML_LANG}">`);
    }

    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : '';
    const desc = getMetaContent(html, 'name', 'description') || '';

    if (!title) fail(`${rel}: missing <title>`);
    if (title.length > 60) fail(`${rel}: <title> exceeds 60 chars (${title.length}): "${title}"`);

    if (!desc) fail(`${rel}: missing <meta name="description">`);
    if (desc.length > 155) {
      fail(`${rel}: description exceeds 155 chars (${desc.length})`);
    }
    if (isProject && desc.length < 120) {
      fail(`${rel}: project description under 120 chars (${desc.length})`);
    }

    if (!is404) {
      if (seenTitles.has(title)) {
        fail(`${rel}: duplicate <title> also used on ${seenTitles.get(title)}`);
      }
      seenTitles.set(title, rel);

      const canonicalMatch = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
      const canonical = canonicalMatch ? extractAttr(canonicalMatch[0], 'href') : null;
      if (!canonical || !canonical.startsWith(SITE_URL)) {
        fail(`${rel}: invalid canonical "${canonical}"`);
      } else if (seenCanonicals.has(canonical)) {
        fail(`${rel}: duplicate canonical "${canonical}"`);
      } else {
        seenCanonicals.add(canonical);
      }

      const robotsMeta = getMetaContent(html, 'name', 'robots');
      if (robotsMeta !== 'index,follow,max-image-preview:large') {
        fail(`${rel}: unexpected robots meta "${robotsMeta}"`);
      }

      const ogType = getMetaContent(html, 'property', 'og:type');
      const ogSite = getMetaContent(html, 'property', 'og:site_name');
      const ogLocale = getMetaContent(html, 'property', 'og:locale');
      const ogTitle = getMetaContent(html, 'property', 'og:title');
      const ogDesc = getMetaContent(html, 'property', 'og:description');
      const ogUrl = getMetaContent(html, 'property', 'og:url');
      const ogImage = getMetaContent(html, 'property', 'og:image');
      const ogW = getMetaContent(html, 'property', 'og:image:width');
      const ogH = getMetaContent(html, 'property', 'og:image:height');
      const ogAlt = getMetaContent(html, 'property', 'og:image:alt');
      const twCard = getMetaContent(html, 'name', 'twitter:card');
      const twTitle = getMetaContent(html, 'name', 'twitter:title');
      const twDesc = getMetaContent(html, 'name', 'twitter:description');
      const twImg = getMetaContent(html, 'name', 'twitter:image');
      const twAlt = getMetaContent(html, 'name', 'twitter:image:alt');

      if (ogType !== 'website' || ogSite !== SITE_NAME || ogLocale !== 'en_IN') {
        fail(`${rel}: incomplete og:type / og:site_name / og:locale`);
      }
      if (!ogTitle || !ogDesc || ogUrl !== canonical || !ogImage || ogW !== '1200' || ogH !== '630' || !ogAlt) {
        fail(`${rel}: missing Open Graph tags or og:url != canonical`);
      }
      if (twCard !== 'summary_large_image' || !twTitle || !twDesc || twImg !== ogImage || !twAlt) {
        fail(`${rel}: missing Twitter summary_large_image tags`);
      }

      if (ogImage && ogImage.startsWith(SITE_URL)) {
        const ogRel = ogImage.slice(SITE_URL.length).replace(/^\//, '');
        const ogDiskPath = path.join(DIST_DIR, ogRel);
        try {
          const st = await fs.stat(ogDiskPath);
          const limit = isProject ? 250 * 1024 : 300 * 1024;
          if (st.size >= limit) {
            fail(`${rel}: OG image ${ogRel} exceeds size budget (${st.size} bytes)`);
          }
        } catch {
          fail(`${rel}: OG image file missing in dist/: ${ogRel}`);
        }
      }

      const gscCount = (
        html.match(/<meta\b[^>]*name=["']google-site-verification["'][^>]*>/gi) || []
      ).length;
      if (gscCount !== 1 || !html.includes(GOOGLE_SITE_VERIFICATION_TAG)) {
        fail(`${rel}: expected exact google-site-verification tag once, found ${gscCount}`);
      }

      const ldCount = validateJsonLdBlocks(html, rel, isProject, hiddenSkillSet);
      console.log(
        `${rel} | title=${title.length}ch | desc=${desc.length}ch | canonical=${canonical} | jsonLd=${ldCount}`,
      );
    } else {
      const robotsMeta = getMetaContent(html, 'name', 'robots');
      if (robotsMeta !== 'noindex') {
        fail(`${rel}: expected <meta name="robots" content="noindex">, got "${robotsMeta}"`);
      }
      console.log(`${rel} | title=${title.length}ch | desc=${desc.length}ch | robots=${robotsMeta}`);
    }

    validateHeadingHierarchy(html, rel);
    validateImagesAndLinks(html, rel);

    if (html.includes('syogeshkumar-portfolio.vercel.app') || html.includes('YOUR-DOMAIN')) {
      fail(`${rel}: contains forbidden legacy/placeholder domain`);
    }
  }

  // Verify prerendered semantic content on / and /work/:slug
  const homeHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const h1Match = homeHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const homeH1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : '';
  if (homeH1Text !== 'YOGESHKUMAR S') {
    fail(`dist/index.html: expected <h1> textContent "YOGESHKUMAR S", got "${homeH1Text}"`);
  }
  if (!homeHtml.includes('the lore?')) {
    fail('dist/index.html: missing prerendered About Now text');
  }
  if (!homeHtml.includes('Download resume (PDF)')) {
    fail('dist/index.html: missing footer "Download resume (PDF)" link');
  }
  for (const p of publishedProjects) {
    if (!homeHtml.includes(`href="/work/${p.slug}"`) || !homeHtml.includes(p.title)) {
      fail(`dist/index.html: missing prerendered project link for ${p.slug}`);
    }
    const slugHtml = await fs.readFile(path.join(DIST_DIR, 'work', p.slug, 'index.html'), 'utf8');
    if (!slugHtml.includes('aria-label="Breadcrumb"') || !slugHtml.includes(p.simple.built)) {
      fail(`dist/work/${p.slug}/index.html: missing breadcrumb or prerendered case-study body`);
    }
  }
  for (const hp of hiddenProjects) {
    if (homeHtml.includes(`/work/${hp.slug}`)) {
      fail(`dist/index.html: leaked hidden/verify project ${hp.slug}`);
    }
  }

  // Verify sitemap.xml and robots.txt
  const sitemap = await fs.readFile(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
  const robots = await fs.readFile(path.join(DIST_DIR, 'robots.txt'), 'utf8');
  if (!sitemap.includes(`<loc>${buildCanonicalUrl('/')}</loc>`) || sitemap.includes('#')) {
    fail('dist/sitemap.xml: invalid root <loc> or hash URL present');
  }
  for (const p of publishedProjects) {
    if (!sitemap.includes(`<loc>${buildCanonicalUrl(`/work/${p.slug}`)}</loc>`)) {
      fail(`dist/sitemap.xml: missing published project /work/${p.slug}`);
    }
  }
  for (const hp of hiddenProjects) {
    if (sitemap.includes(hp.slug)) {
      fail(`dist/sitemap.xml: contains hidden project ${hp.slug}`);
    }
  }
  if (
    !robots.includes('Disallow: /api/') ||
    !robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)
  ) {
    fail('dist/robots.txt: missing Disallow: /api/ or Sitemap line');
  }

  // Verify vercel.json routing guarantees real 404 (no blanket 200 catch-all)
  const vercelRaw = await fs.readFile(path.resolve('vercel.json'), 'utf8');
  const vercelCfg = JSON.parse(vercelRaw);
  const rewrites = vercelCfg.rewrites || [];
  if (rewrites.some((r) => String(r.destination) === '/index.html')) {
    fail('vercel.json: blanket rewrite to /index.html would return 200 instead of 404 for unknown paths');
  }
  for (const p of publishedProjects) {
    if (!rewrites.some((r) => r.source === `/work/${p.slug}` && r.destination === `/work/${p.slug}/index.html`)) {
      fail(`vercel.json: missing explicit rewrite for /work/${p.slug}`);
    }
  }

  // Verify Resume PDF metadata Title & Author remain set
  const pdfTxt = (await fs.readFile(path.resolve('public/Yogeshkumar_S_Resume.pdf'))).toString('latin1');
  if (!pdfTxt.includes('/Title') || !pdfTxt.includes('/Author')) {
    fail('public/Yogeshkumar_S_Resume.pdf: missing PDF /Title or /Author metadata');
  }

  if (errors.length > 0) {
    console.error('\nSEO CHECK FAILED:');
    for (const err of errors) console.error(` - ${err}`);
    process.exit(1);
  }

  console.log('\ncheck:seo PASSED (0 errors)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
