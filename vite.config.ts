import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  DEFAULT_LOCALE,
  SITE_NAME,
  THEME_COLOR,
  buildHomeJsonLd,
  getHomeSeo,
} from './src/content/seo.ts';
import { getVisibleSkills } from './src/content/skills.ts';

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function seoHtmlPlugin(): Plugin {
  let verificationTags = '';
  return {
    name: 'seo-html-sync',
    configResolved(config) {
      const env = loadEnv(config.mode, process.cwd(), '');
      const tags: string[] = [];
      const google = env.VITE_GOOGLE_SITE_VERIFICATION?.trim();
      const bing = env.VITE_BING_SITE_VERIFICATION?.trim();
      if (google) {
        tags.push(`<meta name="google-site-verification" content="${escapeHtmlAttr(google)}" />`);
      }
      if (bing) {
        tags.push(`<meta name="msvalidate.01" content="${escapeHtmlAttr(bing)}" />`);
      }
      verificationTags = tags.join('\n    ');
    },
    transformIndexHtml(html) {
      const seo = getHomeSeo();
      const skillNames = getVisibleSkills()
        .filter((s) => s.name !== 'authentication')
        .map((s) => s.name);
      const jsonLd = JSON.stringify(buildHomeJsonLd(skillNames), null, 2).replace(/<\/script>/gi, '<\\/script>');

      return html
        .replace(/<title>.*?<\/title>/, `<title>${escapeHtmlAttr(seo.title)}</title>`)
        .replace(
          /<meta\s+name="description"[\s\S]*?content="[^"]*"\s*\/>/,
          `<meta name="description" content="${escapeHtmlAttr(seo.description)}" />`,
        )
        .replace(
          /<meta\s+name="author"\s+content="[^"]*"\s*\/>/,
          `<meta name="author" content="${escapeHtmlAttr(SITE_NAME)}" />`,
        )
        .replace(
          /<meta\s+name="theme-color"\s+content="[^"]*"\s*\/>/,
          `<meta name="theme-color" content="${escapeHtmlAttr(THEME_COLOR)}" />`,
        )
        .replace(
          /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
          `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
        )
        .replace(
          /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
        )
        .replace(
          /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:locale" content="${escapeHtmlAttr(DEFAULT_LOCALE)}" />`,
        )
        .replace(
          /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`,
        )
        .replace(
          /<meta\s+property="og:description"[\s\S]*?content="[^"]*"\s*\/>/,
          `<meta property="og:description" content="${escapeHtmlAttr(seo.description)}" />`,
        )
        .replace(
          /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`,
        )
        .replace(
          /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
          `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImageUrl)}" />`,
        )
        .replace(
          /<meta\s+property="og:image:alt"[\s\S]*?content="[^"]*"\s*\/>/,
          `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
        )
        .replace(
          /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
          `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`,
        )
        .replace(
          /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"\s*\/>/,
          `<meta name="twitter:description" content="${escapeHtmlAttr(seo.description)}" />`,
        )
        .replace(
          /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
          `<meta name="twitter:image" content="${escapeHtmlAttr(seo.ogImageUrl)}" />`,
        )
        .replace(
          /<meta\s+name="twitter:image:alt"[\s\S]*?content="[^"]*"\s*\/>/,
          `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" />`,
        )
        .replace('<!-- SITE_VERIFICATION -->', verificationTags)
        .replace(
          /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
          `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
        );
    },
  };
}

function devContactApiPlugin(): Plugin {
  return {
    name: 'dev-contact-api',
    configureServer(server) {
      const env = loadEnv(server.config.mode, process.cwd(), '');
      for (const key of ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL']) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      server.middlewares.use('/api/contact', async (req: IncomingMessage, res: ServerResponse) => {
        const chunks: Buffer[] = [];
        req.on('data', (c: Buffer) => chunks.push(c));
        req.on('end', async () => {
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const mod = await server.ssrLoadModule('/api/contact.ts');
          const handler = mod.default;

          let statusCode = 200;
          const contactRes = {
            status(code: number) {
              statusCode = code;
              return contactRes;
            },
            json(payload: unknown) {
              res.statusCode = statusCode;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.end(JSON.stringify(payload));
            },
          };

          await handler(
            {
              method: req.method,
              headers: req.headers,
              body: rawBody,
            },
            contactRes,
          );
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devContactApiPlugin(), seoHtmlPlugin()],
  define: {
    __RESUME_EXISTS__: JSON.stringify(
      fs.existsSync(path.resolve(__dirname, 'public/Yogeshkumar_S_Resume.pdf')),
    ),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          gsap: ['gsap', '@gsap/react'],
          router: ['react-router-dom'],
        },
      },
    },
  },
});
