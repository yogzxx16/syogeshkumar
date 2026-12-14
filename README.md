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
3. Add the project's slug to `PUBLISHED_SLUGS` in `scripts/generate-assets.mjs` and `PROJECTS` in `scripts/prerender.mjs` so `sitemap.xml` and static pre-rendered HTML include it.

## Replacing Resume & Profile Photo

- **Resume PDF**: Place `Yogeshkumar_S_Resume.pdf` at `public/Yogeshkumar_S_Resume.pdf`. While missing, Resume buttons are automatically hidden.
- **Profile Photo**: Place `yogesh.webp` at `public/images/yogesh.webp`. While missing, the Polaroid renders the `YS` initials sticker.

## How the NFC / QR URL Works

The NFC card and the build-time generated `public/qr.svg` both point to the single canonical URL defined in `src/content/site.ts` (`CANONICAL_URL`, without query parameters). If the domain changes, update `CANONICAL_URL` in `src/content/site.ts`, `scripts/generate-assets.mjs`, `scripts/prerender.mjs`, and `index.html`, then run `npm run build` to regenerate `public/qr.svg`, `public/sitemap.xml`, and `public/robots.txt`.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```
