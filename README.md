# emmanuelsarzi.dev

> **Buy the domain before the first public deploy.** Every canonical URL, sitemap entry, `security.txt` contact and OG tag points at `emmanuelsarzi.dev`. If the site goes live on `*.workers.dev` first, anyone can register the domain and capture links and vulnerability reports. Register it (registrar lock + DNSSEC) first, or build previews with `SITE_URL=https://<worker>.<subdomain>.workers.dev`.

Personal portfolio of Emmanuel Sarzi. Static Astro site, Spanish by default (`/`), English under `/en/`. No server code, no third-party scripts, fonts or CDNs, no cookies.

## Stack

Astro 7 (static output), TypeScript strict, Tailwind CSS v4, self-hosted variable fonts (Bricolage Grotesque, Source Serif 4, Latin subset, woff2). The only client JS is one tiny external module on the contact page that decodes the obfuscated e-mail.

> Requires **Node >= 22.23.4** (CI and Cloudflare use Node 24) and npm 11 (`packageManager` is pinned to `npm@11.6.2`; the lockfile is generated with it). `.npmrc` sets `ignore-scripts=true` and `engine-strict=true`, so installs never run lifecycle scripts, locally, in CI or on Cloudflare.

## Run it

```powershell
npm install
npm run dev        # http://localhost:4321
npm run build      # astro check (type-check) + astro build -> dist/
npm run preview    # serve dist/
```

## Content

All text comes from `content/` (a copy of the shared content folder): `resume.json`, `resume.es.json`, `case-studies.md`, `ai-engineering.md`. Nothing from the CV is hard-coded in components.

- To refresh from the upstream folder: `npm run sync` (copies `../content/*` into `./content/`), then rebuild.
- The markdown files are parsed at build time by `src/lib/md.ts` / `src/lib/content.ts`. Case studies are matched to slugs by order (`caseSlugs` in `src/i18n/ui.ts`); the build fails if the count changes.
- UI strings (navigation, pillar blurbs, Spanish case titles) live in `src/i18n/ui.ts`.
- Any profile link whose URL contains `[CONFIRMAR…]` is hidden automatically.
- `/resume.json` and `/resume.es.json` are built from the content with `basics.email` removed (scraper protection).
- `public/og.png` is generated locally with `node scripts/make-og.mjs` (needs system fonts) and committed.

## Security notes

- `public/_headers` (Cloudflare Workers static assets): strict CSP (`default-src 'none'`, scripts/styles/fonts only from `'self'`, no `unsafe-inline`/`unsafe-eval`), HSTS with preload, nosniff, strict referrer policy, minimal Permissions-Policy, COOP/CORP, `frame-ancestors 'none'`.
- The build emits no inline scripts or styles (`inlineStylesheets: 'never'`, `assetsInlineLimit: 0`). The only inline script is the JSON-LD data block, which CSP does not execute. Never add `style="..."` attributes or inline `<script>` blocks.
- The whole `.dev` TLD is already HSTS-preloaded in browsers, so submitting to hstspreload.org adds nothing. Turn on Always Use HTTPS for non-browser clients.
- `*.workers.dev` copies are served with `X-Robots-Tag: noindex` via `_headers`; per-version preview URLs are disabled (`preview_urls: false`).
- CSP also enforces Trusted Types (`require-trusted-types-for 'script'; trusted-types 'none'`); the contact decoder only uses `textContent`/`href`, so it is compliant. Keep it that way.
- `/.well-known/security.txt` expires on 2027-06-30: a monthly workflow (`security-txt-expiry.yml`) fails 30 days before that date. Renew it then.
- CI (`.github/workflows/ci.yml`): Node 24 + npm 11, `npm ci`, type-check, build, blocking `npm audit --audit-level=moderate` and `npm audit signatures`. CodeQL (JS/TS and workflows) runs weekly and on PRs. Actions are pinned by full commit SHA; Dependabot (7-day cooldown) keeps npm and Actions current. Enable branch protection on `main` once the remote exists.

## Deploy to Cloudflare Workers (static assets, git-connected)

`wrangler.jsonc` defines an assets-only Worker named `emmanuelsarzi`: no Worker script runs, Cloudflare serves `dist/` and applies `_headers`. Wrangler is a pinned devDependency, so the deploy uses the lockfile version.

1. Cloudflare dashboard → Workers & Pages → Create application → Import a repository → `esarzi/Portfolio`.
2. Project name: `emmanuelsarzi` (must match `name` in `wrangler.jsonc`).
3. Build command `npm run build`; deploy command `npx wrangler deploy`; leave "Enable preview builds" off. API token: let Cloudflare create it.
4. Advanced settings → Build variables: `NODE_VERSION` = `24` (the lockfile needs npm 11).
5. Deploy. The site is first available at `https://emmanuelsarzi.<account-subdomain>.workers.dev`, served with `noindex`.
6. Check headers: `curl -sI <url>/en/`, `curl -sI <url>/no-such-page/` and `curl -sI <url>/_headers` (must be 404), then <https://securityheaders.com> and <https://developer.mozilla.org/en-US/observatory>.

Local dry run (no login): `npm run build && npx wrangler deploy --dry-run`.

### Attach emmanuelsarzi.dev

1. Register `emmanuelsarzi.dev` (Cloudflare Registrar) **before sharing the site publicly**. Until then canonical URLs, the sitemap, `robots.txt`, `security.txt` and the OG tags point at that domain anyway.
2. Worker → Settings → Domains & Routes → Add custom domain `emmanuelsarzi.dev` (and `www.emmanuelsarzi.dev`, redirected to the apex with a Redirect Rule).
3. Turn on Always Use HTTPS and DNSSEC in the zone. Then set `"workers_dev": false` in `wrangler.jsonc` so only the real domain serves the site.
