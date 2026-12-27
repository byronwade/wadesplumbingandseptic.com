# Wade's Plumbing & Septic

Public site for [www.wadesplumbingandseptic.com](https://www.wadesplumbingandseptic.com): licensed plumbing and septic work for Santa Cruz County.

TanStack Start (Vite, React 19, TanStack Router) on a single Cloudflare Worker. Markdown under `content/` is the source of record. There is no public CMS. Cloudflare D1 holds page-view counts, tip signups, and quote-lead backups.

## Architecture

```
Browser
  → Cloudflare Worker (src/server.ts)
      redirects, apex→www 308, .md twins, Cache-Control, CSP
      TanStack Start SSR / prerender
      static assets from Worker Assets (`/assets/*`, `/images/*`, `/fonts/*`)
```

File routes live in `src/routes/`. Pathless `_site` wraps header, footer, and the mobile call bar. Content pages (about, contact, service-area hubs, expert tips, blog posts) resolve through the splat `src/routes/_site/$.tsx`. Data is loaded in route loaders; page components stay synchronous.

Eve, the private SEO operations sidecar, stays at `automation/seo-agent`. The public Worker does not import Eve code or Eve environment values. Eve Cron still runs on Vercel (`vercel.json`).

## Features

- 619+ public HTML routes plus `.md` twins, `/llms.txt`, `/llms-full*.txt`, `/sitemap.xml`, `/robots.txt`
- 55 service-area URLs: 30 town hubs and 25 city × service spokes (no Campbell or Cupertino)
- Homepage showcase (twilight redwood hero, espresso craft chapter, JSON-LD under 15 KiB)
- Lazy MapLibre service-area map and lazy YouTube facades (Leaks & Logic)
- GA4 `G-0XZEMVRJF1` after `window.load` plus idle time on every visit
- Quote form with call/email fallback when Resend is unset (`/contact#quote`)
- Tip signup, page-view ranking, and quote-lead backup via Cloudflare D1 (`DB` binding)
- Google Search Console file `public/google9923d8f225157eab.html` (never remove it)

## Tech stack

| Layer    | Choice                                        |
| -------- | --------------------------------------------- |
| App      | TanStack Start + TanStack Router              |
| UI       | React 19, Tailwind CSS 4                      |
| Build    | Vite 8, `@cloudflare/vite-plugin`             |
| Deploy   | Cloudflare Workers (`wrangler.jsonc`)         |
| Content  | Markdown + `lib/generated/content-index.json` |
| Images   | Local AVIF/WebP siblings, explicit dimensions |
| OG cards | satori + `@resvg/resvg-wasm`                  |
| CI       | Self-hosted `wades-ci` runners only           |

## Local development

```bash
npm install
npm run dev
```

Dev server: `http://127.0.0.1:3000`.

```bash
npm run build
npm run preview
```

Preview uses the production Worker bundle. `npm start` is `vite preview` on port 3000.

## Environment variables

Copy `.env.example` to `.env.local` for Node preview. On Cloudflare, set Worker secrets with `wrangler secret put`.

| Name                 | Required          | Purpose                                                                                                                                                           |
| -------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare D1 (`DB`) | Production Worker | Durable page-view counts, tip signups, and quote-lead backups. Bound in `wrangler.jsonc`. Ranking falls back to `data/page-views.json` when the binding is unset. |
| `RESEND_API_KEY`     | No                | Quote form email. Unset: the public form asks visitors to call `831-225-4344` or email `support@wadesinc.io`.                                                     |
| `QUOTE_FROM_EMAIL`   | No                | Resend From address. Defaults to the public support inbox.                                                                                                        |
| `ENVIRONMENT`        | Production Worker | Set to `production` so the quote form fail-closes when Resend is missing.                                                                                         |
| `VITE_GA_ID`         | No                | Override GA4 measurement ID. Default is `G-0XZEMVRJF1`.                                                                                                           |

Do not add paid lead services or fake leads.

## Scripts

| Script                          | What it does                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `npm run dev`                   | Vite + TanStack Start dev server                                                   |
| `npm run build`                 | Generate content index, then `vite build`                                          |
| `npm run preview` / `npm start` | Production preview                                                                 |
| `npm run deploy`                | Build and `wrangler deploy`                                                        |
| `npm run lint`                  | ESLint, zero warnings                                                              |
| `npm run typecheck`             | `tsc --noEmit`                                                                     |
| `npm run format:check`          | Prettier                                                                           |
| `npm run seo:check`             | Business facts, JSON-LD, dashes, sitemap, llms, images, GA, more                   |
| `npm run ci:built-seo-server`   | Production preview plus crawl of sitemap URLs, `.md` twins, `llms*.txt`, redirects |
| `npm run audit:production`      | `npm audit --omit=dev --audit-level=high`                                          |
| `npm run check`                 | Lint, typecheck, format, focused CI, then production build                         |

## SEO and AI discovery

CI (`npm run seo:check`) enforces:

- Business facts: Wade's Inc. dba Wade's Plumbing & Septic, 7737 Highway 9, Ben Lomond, CA 95005, `831-225-4344`, `support@wadesinc.io`, Monday to Friday 09:00 to 17:00, CSLB #1087260 (C-36, C-42), free quotes, no emergency/24-7, no septic tank pumping
- Banned claims (satisfaction guaranteed, years in business, review stars, `AggregateRating`, and the rest in `AGENTS.md`)
- No em dash, en dash, or spaced hyphen asides in user-facing copy
- Canonical JSON-LD `@id`s (`#business`, `#byron-wade`, `#website`) and speakable selectors
- `/llms.txt` plus section files `/llms-full-*.txt` (each under 1,600,000 bytes)
- `.md` twin for every HTML page
- `/review` 308 to the Google review URL; apex host 308 to `www`

Content lives in:

- `content/pages` company, location, service-area, resource pages
- `content/services` service landings
- `content/posts` expert tips and homeowner guides

`npm run generate:content` (postinstall and prebuild) writes `lib/generated/content-index.json` so the Worker does not read the filesystem at runtime.

## Cloudflare Workers deployment

Worker name: `wadesplumbingandseptic-com` (Byron's Cloudflare account). Wrangler `name` is the deploy target, not a rename of an existing script. `npm run deploy` uploads `wadesplumbingandseptic-com`. Secrets and custom domains on `wades-plumbing-and-septic` stay there until you move them.

```bash
npx wrangler login
npm run deploy
```

D1 is bound in `wrangler.jsonc` as `DB` (`wadesplumbingandseptic-com`). Schema lives in `db/schema.sql`. Apply it to a local D1 before testing writes:

```bash
npx wrangler d1 execute wadesplumbingandseptic-com --local --file=db/schema.sql
```

Put secrets on `wadesplumbingandseptic-com` before pointing the public hostnames at it:

```bash
npx wrangler secret put RESEND_API_KEY --name wadesplumbingandseptic-com
npx wrangler secret put ENVIRONMENT --name wadesplumbingandseptic-com
```

Set `ENVIRONMENT` to `production`. Then point `wadesplumbingandseptic.com` and `www.wadesplumbingandseptic.com` at `wadesplumbingandseptic-com`. Apex requests 308 to `www`. Do not move the domains first: the new Worker would serve production without those secrets.

HTML, host redirects, `.md` twins, `llms*.txt`, and the Google Search Console file run through the Worker first (`run_worker_first`: `/*`). Hashed `/assets/*`, images, fonts, MapLibre, and GeoJSON stay asset-first so they skip a Worker invocation. `src/server.ts` then sets CSP and short `Cache-Control` on HTML and text. `public/_headers` covers the immutable static files.

Pretty URLs stay slashless: Wrangler `html_handling: drop-trailing-slash` keeps `/about-us` at HTTP 200 (matching the sitemap). `/about-us/` 307s to `/about-us`. The GSC file is Worker-first so Cloudflare does not strip `.html`.

## Project structure

```
src/routes/           TanStack file routes (pages, APIs, sitemap, llms, robots)
src/server.ts         Worker fetch: redirects, .md twins, cache and security headers
src/router.tsx        getRouter()
components/           UI
lib/                  Content, SEO, redirects, JSON-LD, page views
content/              Markdown source of record
public/               Images, fonts, GSC verification file, MapLibre
config/redirects.ts   Permanent URL map
scripts/ci/           Deterministic SEO and accuracy checks
automation/seo-agent/ Isolated Eve sidecar (Vercel Cron)
```

## CI

GitHub Actions run only on self-hosted `wades-ci` runners. Never switch workflows to GitHub-hosted labels. See [`ops/self-hosted-runners/README.md`](ops/self-hosted-runners/README.md).

## Eve SEO Agent

Eve is a private backend SEO service. The public site does not import it. Cron routes under `/_internal/eve/` stay on Vercel. Setup: [`docs/seo-agent/MANUAL_SETUP.md`](docs/seo-agent/MANUAL_SETUP.md). Contract: [`docs/seo-agent/BUILD_SPEC.md`](docs/seo-agent/BUILD_SPEC.md).

## IndexNow

After a production content change, tell Bing which URLs changed. Run by hand, not from CI against production.

```bash
npm run indexnow -- --changed origin/main HEAD --dry-run
npm run indexnow -- --changed origin/main HEAD
```

The public key file is `public/<32-hex>.txt`.
