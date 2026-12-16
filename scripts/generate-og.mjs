import fs from 'node:fs/promises';
import path from 'node:path';
import { launchChromium } from './browser.mjs';
import { loadTsModule } from './load-ts.mjs';

const { SITE_NAME, SITE_URL } = loadTsModule('src/content/seo.ts');
const { getVisibleProjects } = loadTsModule('src/content/projects.ts');
const { pickReadableText } = loadTsModule('src/lib/contrast.ts');

const PUBLIC_DIR = path.resolve('public');
const OG_DIR = path.join(PUBLIC_DIR, 'og');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fontDataUri(relPath) {
  const buf = await fs.readFile(path.resolve('node_modules', relPath));
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

async function buildFontStyles() {
  const [bricolage, instrumentItalic, inter, mono] = await Promise.all([
    fontDataUri('@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2'),
    fontDataUri('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'),
    fontDataUri('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2'),
    fontDataUri('@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'),
  ]);

  return `
    @font-face {
      font-family: 'Bricolage Grotesque';
      src: url('${bricolage}') format('woff2-variations');
      font-weight: 400 800;
      font-style: normal;
    }
    @font-face {
      font-family: 'Instrument Serif';
      src: url('${instrumentItalic}') format('woff2');
      font-weight: 400;
      font-style: italic;
    }
    @font-face {
      font-family: 'Inter';
      src: url('${inter}') format('woff2-variations');
      font-weight: 400 800;
      font-style: normal;
    }
    @font-face {
      font-family: 'JetBrains Mono';
      src: url('${mono}') format('woff2-variations');
      font-weight: 400 800;
      font-style: normal;
    }
  `;
}

function buildHomeHtml(fontCss) {
  const domainText = SITE_URL.replace(/^https?:\/\//, '');
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${fontCss}
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    width: 1200px;
    height: 630px;
    background-color: #F4F0E6;
    background-image:
      linear-gradient(rgba(43, 75, 255, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(43, 75, 255, 0.12) 1px, transparent 1px);
    background-size: 26px 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', sans-serif;
    color: #1B1B1F;
  }
  .card {
    width: 1104px;
    height: 534px;
    background: #EAE4D4;
    border: 3px solid #1B1B1F;
    border-radius: 10px;
    box-shadow: 12px 12px 0 #1B1B1F;
    padding: 58px 66px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .kicker {
    font-family: 'JetBrains Mono', monospace;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #2B4BFF;
  }
  .title-row {
    display: flex;
    align-items: center;
    gap: 20px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800;
    font-size: 92px;
    line-height: 0.96;
    letter-spacing: -0.03em;
    color: #1B1B1F;
  }
  .s-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 96px;
    height: 96px;
    border-radius: 999px;
    background: #C8F031;
    border: 4px solid #1B1B1F;
    box-shadow: 5px 5px 0 #1B1B1F;
    font-size: 76px;
    line-height: 1;
  }
  .role {
    margin-top: 18px;
    font-family: 'Instrument Serif', serif;
    font-style: italic;
    font-size: 46px;
    line-height: 1.15;
    color: #1B1B1F;
  }
  .url {
    font-family: 'JetBrains Mono', monospace;
    font-size: 22px;
    font-weight: 500;
    color: #1B1B1F;
    opacity: 0.88;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="kicker">THE BUILD DESK · PORTFOLIO</div>
    <div>
      <div class="title-row">
        <span>YOGESHKUMAR</span>
        <span class="s-badge">S</span>
      </div>
      <div class="role">Software Developer · B.Tech IT student</div>
    </div>
    <div class="url">${escapeHtml(domainText)}</div>
  </div>
</body>
</html>`;
}

function buildProjectHtml(fontCss, project) {
  const domainText = `${SITE_URL.replace(/^https?:\/\//, '')}/work/${project.slug}`;
  const { text: badgeText } = pickReadableText(project.color);
  const titleFontSize = project.title.length > 20 ? 64 : project.title.length > 14 ? 74 : 84;
  const badges = [...project.category, project.year]
    .map((label, i) => {
      const bg = i === 0 ? project.color : i === project.category.length ? '#C8F031' : '#F4F0E6';
      const fg = i === 0 ? badgeText : '#1B1B1F';
      return `<span class="pill" style="background:${bg};color:${fg}">${escapeHtml(label)}</span>`;
    })
    .join('');

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  ${fontCss}
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    width: 1200px;
    height: 630px;
    background-color: #F4F0E6;
    background-image:
      linear-gradient(rgba(43, 75, 255, 0.12) 1px, transparent 1px),
      linear-gradient(90deg, rgba(43, 75, 255, 0.12) 1px, transparent 1px);
    background-size: 26px 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', sans-serif;
    color: #1B1B1F;
  }
  .card {
    position: relative;
    width: 1104px;
    height: 534px;
    background: #EAE4D4;
    border: 3px solid #1B1B1F;
    border-radius: 10px;
    box-shadow: 12px 12px 0 #1B1B1F;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .color-band {
    height: 20px;
    width: 100%;
    background: ${escapeHtml(project.color)};
    border-bottom: 3px solid #1B1B1F;
  }
  .inner {
    flex: 1;
    padding: 44px 62px 46px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .kicker {
    font-family: 'JetBrains Mono', monospace;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #2B4BFF;
  }
  .pills {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .pill {
    padding: 6px 16px;
    border-radius: 999px;
    border: 2px solid #1B1B1F;
    font-family: 'JetBrains Mono', monospace;
    font-size: 16px;
    font-weight: 700;
    box-shadow: 2px 2px 0 #1B1B1F;
  }
  .main {
    margin: auto 0;
  }
  h1 {
    margin: 0;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800;
    font-size: ${titleFontSize}px;
    line-height: 1.02;
    letter-spacing: -0.03em;
    color: #1B1B1F;
  }
  .tagline {
    margin: 18px 0 0;
    font-family: 'Inter', sans-serif;
    font-size: 28px;
    line-height: 1.35;
    font-weight: 500;
    color: rgba(27, 27, 31, 0.88);
    max-width: 920px;
  }
  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 2px dashed rgba(27, 27, 31, 0.35);
    padding-top: 20px;
  }
  .author {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-weight: 800;
    font-size: 24px;
    color: #1B1B1F;
  }
  .author-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: 999px;
    background: #C8F031;
    border: 2px solid #1B1B1F;
    font-size: 19px;
  }
  .url {
    font-family: 'JetBrains Mono', monospace;
    font-size: 18px;
    font-weight: 600;
    color: rgba(27, 27, 31, 0.85);
  }
</style>
</head>
<body>
  <div class="card">
    <div class="color-band"></div>
    <div class="inner">
      <div class="top-row">
        <span class="kicker">CASE STUDY · THE BUILD DESK</span>
        <div class="pills">${badges}</div>
      </div>
      <div class="main">
        <h1>${escapeHtml(project.title)}</h1>
        <p class="tagline">${escapeHtml(project.tagline)}</p>
      </div>
      <div class="footer">
        <div class="author">
          <span class="author-badge">S</span>
          <span>${escapeHtml(SITE_NAME)}</span>
        </div>
        <span class="url">${escapeHtml(domainText)}</span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

async function generateIcons(browser, svgMarkup) {
  const targets = [
    { file: 'favicon-32x32.png', size: 32 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
  ];
  for (const t of targets) {
    const page = await browser.newPage({
      viewport: { width: t.size, height: t.size },
      deviceScaleFactor: 1,
    });
    await page.setContent(
      `<!doctype html><html><body style="margin:0;width:${t.size}px;height:${t.size}px;display:flex;align-items:center;justify-content:center;background:#F4F0E6;">${svgMarkup.replace('<svg ', `<svg width="${t.size}" height="${t.size}" `)}</body></html>`,
    );
    const outPath = path.join(PUBLIC_DIR, t.file);
    await page.screenshot({ path: outPath, type: 'png' });
    await page.close();
  }
}

async function main() {
  await fs.mkdir(OG_DIR, { recursive: true });
  const fontCss = await buildFontStyles();
  const faviconSvg = await fs.readFile(path.join(PUBLIC_DIR, 'favicon.svg'), 'utf8');
  const projects = getVisibleProjects(false);

  const browser = await launchChromium();
  try {
    await generateIcons(browser, faviconSvg);

    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
    });

    // Home OG
    await page.setContent(buildHomeHtml(fontCss), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const homeOut = path.join(PUBLIC_DIR, 'og.png');
    await page.screenshot({ path: homeOut, type: 'png' });
    const homeSize = (await fs.stat(homeOut)).size;
    if (homeSize >= 300 * 1024) {
      throw new Error(`og.png exceeds 300KB limit (${homeSize} bytes)`);
    }
    console.log(`Generated public/og.png (${(homeSize / 1024).toFixed(1)} KB)`);

    // Per-project OG
    for (const project of projects) {
      await page.setContent(buildProjectHtml(fontCss, project), { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const out = path.join(OG_DIR, `${project.slug}.png`);
      await page.screenshot({ path: out, type: 'png' });
      const size = (await fs.stat(out)).size;
      if (size >= 250 * 1024) {
        throw new Error(`public/og/${project.slug}.png exceeds 250KB limit (${size} bytes)`);
      }
      console.log(`Generated public/og/${project.slug}.png (${(size / 1024).toFixed(1)} KB)`);
    }

    await page.close();
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
