# Yogeshkumar S — The Build Desk

Personal portfolio website built with React, TypeScript, Vite, Tailwind CSS v4, GSAP, and lazy-loaded Three.js.

## Local Setup

```bash
npm install
npm run dev
```

## Deploying to Vercel

1. **Import Project**: Connect this repository in the Vercel Dashboard.
2. **Vercel Project Settings**:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build` (runs `generate-assets.mjs` → `tsc -b` → `vite build` → `prerender.mjs`)
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
   - `vercel.json` automatically configures SPA/pre-rendered rewrites for `/work/:slug`, immutable caching on `/assets/*`, and security headers.
3. **Resend Contact Setup & Environment Variables**:
   - Create a **new** API key in Resend (`RESEND_API_KEY`).
   - Put it in `.env.local` (git-ignored) alongside `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL=Portfolio <onboarding@resend.dev>` (and optionally `VITE_CONTACT_EMAIL` if you want your email shown on the site and in the vCard).
   - Run `npm run dev` and then `npm run test:contact` in another terminal to test `POST /api/contact` locally.
   - Add `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (and optionally `VITE_CONTACT_EMAIL`) in **Vercel → Project Settings → Environment Variables** for both **Production** and **Preview**, then redeploy.
   - *Note*: `onboarding@resend.dev` can only deliver to the email address on your Resend account until you verify your own domain in Resend.

## Adding a Project

1. Add a project object in `src/content/projects.ts` (set `status: 'published'` when ready for production, or `status: 'verify'` to hide it in production builds).
2. Drop screenshots or demo videos into `public/projects/<slug>/` and reference them in the project's `media` array.
3. Add SEO overrides (`title` <= 60 chars, `description` 120–155 chars) in `src/content/seo.ts`, and run `npm run generate:og` to generate `public/og/<slug>.png`.
4. Add a per-project rewrite in `vercel.json` (`{ "source": "/work/<slug>", "destination": "/work/<slug>/index.html" }`).
5. Run `npm run build` — `scripts/generate-assets.mjs` updates `public/sitemap.xml` and `scripts/prerender.mjs` pre-renders `/work/<slug>` automatically from published entries in `src/content/projects.ts`.

## Replacing Resume & Profile Photo

- **Resume PDF**: Place `Yogeshkumar_S_Resume.pdf` at `public/Yogeshkumar_S_Resume.pdf`. While missing, Resume buttons are automatically hidden.
- **Profile Photo**: Place `yogesh.webp` at `public/images/yogesh.webp`. While missing, the Polaroid renders the `YS` initials sticker.

## How the NFC / QR URL & SEO Config Work

The canonical URL (`SITE_URL` in `src/content/seo.ts`), NFC/vCard links, Open Graph images, JSON-LD structured data, and build-time generated `public/qr.svg`, `public/sitemap.xml`, and `public/robots.txt` all derive from `src/content/seo.ts`.
- Run `npm run generate:og` to regenerate `public/og.png`, per-project `public/og/<slug>.png` cards, and PNG favicons/icons.
- Run `npm run check:seo` after building to validate JSON-LD, meta tags, canonicals, heading hierarchy, sitemap, and `vercel.json` rules.
- **Old domain redirect note**: `vercel.json` redirects `www.syogeshkumar.vercel.app` (301) to `https://syogeshkumar.vercel.app`. Old domains belonging to separate Vercel projects (such as `syogeshkumar-portfolio.vercel.app`) are not routed here and must carry their own 301 redirect in those projects to `https://syogeshkumar.vercel.app`.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
npm run check:seo
```
