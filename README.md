# M.Nithish — Personal Portfolio

Personal portfolio built with **React 18**, **TypeScript**, **Vite**, and **Tailwind CSS**, styled around tactile torn paper, Japanese brush-ink scroll writing, and an interactive day/night koi pond across 6 fixed full-viewport frames.

## Project Structure

```text
public/
├── assets/                  Optimized runtime WebP/PNG media (8 active files)
├── robots.txt               Crawler/image-indexer opt-out
└── theme-init.js            External CSP-safe theme bootstrap script
src/
├── App.tsx                  Frame 01–02 scroll stage, media guards, theme & nav
├── main.tsx                 App entry and self-hosted fonts
├── index.css                Theme tokens (Light/Dark), fluid sizing & torn-paper styles
├── data/
│   ├── profile.ts           Personal details, interests, creations, journey & links
│   └── signatureData.ts     Extracted brush-writing vector strokes for "M.Nithish"
└── components/
    ├── koi/
    │   ├── KoiPond.tsx      Interactive Day/Night pond canvas (tap/Enter to leap)
    │   └── koiRenderer.ts   Realistic 3/4 side-view koi canvas renderer
    ├── layout/
    │   └── ScrollInkPage.tsx Shared single-frame pinned scroll-writing wrapper
    └── sections/
        ├── PersonalSections.tsx Frames 03–05 (Interests, Creations, Journey)
        └── ConnectSection.tsx   Frame 06 (Koi pond, query form & footer links)
vercel.json                  Vercel build, SPA rewrites & strict security headers
```

## Local Commands

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Type-check and build production bundle (no sourcemaps)
npm run preview  # Preview production build
```

## Push to GitHub

```bash
git add .
git commit -m "Initial portfolio release"
git branch -M main
git remote add origin https://github.com/NITHIZ-M/<your-repo-name>.git
git push -u origin main
```

## Deploy on Vercel

1. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your GitHub repo.
2. Vercel auto-detects `vercel.json` (`framework: vite`, build command `npm run build`, output `dist`).
3. Click **Deploy** — security headers, hotlink protection (`Cross-Origin-Resource-Policy: same-origin`), crawler opt-out, and asset caching are applied automatically.

## Security & Privacy Notes

- **No private phone number, home address, API keys, or secrets** are stored in the repository.
- **Included protections:** strict `Content-Security-Policy` (no `'unsafe-inline'` scripts), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin` (blocks third-party hotlinking), `X-Robots-Tag` / `robots.txt` / `<meta name="robots" content="noindex, noimageindex">`, disabled production sourcemaps (`sourcemap: false`), runtime email assembly, and casual right-click / drag / mobile long-press guards on images and canvas.
- **Important reality check:** anything displayed on a **public** website can still be screenshotted or saved through browser DevTools. If you want *zero* unauthorized access to your photos or personal details:
  1. Keep your **GitHub repository Private**.
  2. Enable **Vercel Deployment Protection / Password Protection** (Project → Settings → Deployment Protection) so only people with the password can view the site.
