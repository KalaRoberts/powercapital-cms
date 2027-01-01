# AGENTS.md: maintaining powercapital.cloud

Guide for anyone, human or AI agent, changing this repo. Read it before editing. For the product overview and design decisions, see [README.md](README.md).

## Ground rules

- **`main` is the live site.** Every push to `main` deploys to https://powercapital.cloud in about 5 minutes. Work on a branch, check its preview, then merge.
- **The client edits content in the TinaCloud editor**, and each save is a commit to `main`. Always `git pull` before you start, and never force-push `main` without warning the client first.
- **Never commit secrets.** `TINA_TOKEN` lives only in Cloudflare build settings. `.env*`, `*.log`, `dist/`, `.astro/`, `.wrangler/`, `public/admin/` and `tina/__generated__/` are ignored.
- **Stage files by name.** Don't use `git add .`.
- **Commit `tina/tina-lock.json` whenever it changes,** after any schema edit or Tina upgrade. If you don't, the cloud build fails.
- **How the maintainer works:** Owner runs git and npm. An agent writes files, reads them back to check, including the commands if needed.

## Stack and versions

| | |
|---|---|
| Node | **22.x** (`.nvmrc`, `engines`). Node 26 breaks Tina's `better-sqlite3`, and Node 20 is end-of-life |
| Astro | 7.5.x, `output: 'static'`, `@astrojs/cloudflare` 14.4.x (`imageService: 'passthrough'`) |
| TinaCMS | `tinacms` 3.15.x, `@tinacms/cli` 4.0.x, `@tinacms/astro` 0.8.x (live editing, no React) |
| Hosting | Cloudflare Workers. Worker name `powercapital-cms`, which must match `wrangler.jsonc` |
| `cookie` | **^2.0.2, pinned on purpose.** Without the pin, Astro 7 fails with "Named export 'parseCookie' not found" |

Don't run `npm audit fix --force`, because it breaks the build. The audit warnings are in build tools only.

## Commands

```powershell
npm install
npm run dev     # site http://localhost:4321 · editor http://localhost:4321/admin (local mode, saves to content/)
npx tinacms build --local --skip-cloud-checks -c "astro build"   # offline production build (same as CI)
npm test          # unit + content tests
npm run test:dist # checks the built pages in dist/client/ (run after a build)
```
- **"npm is not recognized":** open PowerShell 7 as Administrator and run `nvm use 22`.
- **The dev server ignores Ctrl+C:** close the window, or run `Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force`.

## How it fits together

```
content/pages/<slug>.json    page content: menuLabel, SEO fields, ordered `blocks`
content/settings/site.json   site-wide: footerTagline
tina/config.ts               schema: "settings" + "page" collections, block templates, field rules
src/pages/<slug>.astro       getPage(slug) → <TinaIsland name="page" primary> → <PageBlocks>
src/pages/tina-island/[name].ts   editor-only on-demand route (prerender=false) → the reason we use Workers
src/components/PageBlocks.astro   maps block _template / __typename → component; builds the breadcrumb
src/components/blocks/*.astro     one component per section type
src/lib/tina/data.ts         getPage, getSettings, getMenuLabels (requestWithMetadata)
src/lib/tina/islands.ts      editable regions: "page" → PageBlocks, "footer" → FooterContent
src/lib/nav.ts               fixed menu addresses + default names (NAV, labelFor, navItems)
src/lib/inline.ts            inline(): **bold** → <strong> (escaped) · localImg(): TinaCloud image path (with or without /__file/) → /assets/img/…
src/layouts/BaseLayout.astro <head>, SEO/OG/JSON-LD, GA4 (window.gtag, page_type), CF Web Analytics
public/assets/js/main.js     menu toggle, scroll reveal, certificate full-size view, contact form, GA4 events
public/_redirects            301s from the old .html addresses
scripts/copy-bridge.mjs      dev only: copies Tina's bridge.js into public/admin (otherwise it 404s)
```

### Section types (reuse before adding new ones)

| Template | Used on | Notes |
|---|---|---|
| `hero` | Home | portrait, stats, badge |
| `painPoints` | Home, Industries | theme, 2 or 3 columns, centered, closing note |
| `positioningBanner`, `process`, `ctaBand` | Home and others | banner · numbered steps · closing call to action |
| `pageHero` | interior pages | title banner. The breadcrumb is automatic, so there's no field for it |
| `bio`, `timeline` | About | paragraphs and checklist · career timeline (first item = green dot) |
| `featureCards` | several | theme, columns, `cardStyle` card or industry, optional subtitle and lead |
| `textSection`, `recommendations` | About, Credentials | text block · quotes {quote, name, role} |
| `numberedList`, `plans` | Services | pillars · plans with a `featured` toggle and badge |
| `certificates` | Credentials | certificate images {image, name, verifyUrl, hidden}, full-size view |
| `contactSection` | Contact | Web3Forms form and details panel |

**To add a section type:** add a template to `tina/config.ts` and to the `templates` list, create `src/components/blocks/X.astro`, register it in `PageBlocks.astro`, run `npm run dev`, then commit with the updated `tina-lock.json`.

**To add a page:** create `content/pages/<slug>.json`, copy an existing `src/pages/*.astro` and change the slug, add it to `NAV` in `nav.ts`, `public/sitemap.xml`, and the JSON-LD/SEO props if needed.

## Tests

- `tests/*.test.ts` (`npm test`): helpers, page content (SEO fields, menu labels, known section types), settings in sync (`navLabelLimit` = `NAV_MAX`, menu ↔ content ↔ routes ↔ sitemap), images exist, redirects, `main.js` cache version.
- `tests/dist.check.ts` (`npm run test:dist`): each built page has one `<h1>`, `<main id="main">`, title, description, canonical, valid JSON-LD and alt on every image.
- Adding a page or section type: the tests read `NAV` and `PageBlocks.astro`, so they pick it up automatically.

## Rules that prevent known bugs

- **Cache version:** `main.js` is cached for 30 days (`public/_headers`). When you change it, bump `?v=` on its `<script>` in `BaseLayout.astro`, or visitors keep the old copy. Then update `tests/main-js.lock.json` with the new version and hash; `npm test` fails and prints the values until you do.
- **Fonts:** Inter and Lora are self-hosted from the `@fontsource/inter` and `@fontsource/lora` packages, imported at the top of `BaseLayout.astro` (Latin subset, one import per weight). To add a weight, add an import. Don't add Google Fonts links back. The fonts seen in the first screen (Lora 600, Inter 400/600/700) are preloaded in `BaseLayout.astro`; if the hero's fonts or weights change, update `PRELOAD_FONTS`, or the font swap shifts the page (CLS).
- **Font Awesome:** loaded in the background (`rel="preload"` + `onload`, with a `<noscript>` fallback) in `BaseLayout.astro`, so it doesn't block the first paint. Keep it that way; don't switch back to a plain stylesheet link.
- **Hero portrait:** served as WebP copies (`john-roberts-400/600/760.webp`) via `src/lib/responsive.ts`. If the client uploads a new photo, the original is used until you create its WebP copies and add it to `RESPONSIVE`. `npm test` checks every listed copy exists.
- **Logo:** the header and footer serve `logo-rich.webp` (96×140) with `logo-rich.png` as the fallback. If the logo changes, replace both files.
- **Footer colours:** the footer is navy, so `--muted` text fails contrast there. Use `#9fb3c8`, and keep links in the bottom line underlined.
- **Accessibility:** page content sits in `<main id="main">` with a skip link. Icon-only links need an `aria-label`, and icons get `aria-hidden="true"`. Check contrast is at least 4.5:1 before changing colours (white text goes on `--accent-600`, not `--accent`).

- **Lists must be lists of objects** (for example `{text}`), rendered with `tinaField(item, "text")`. Plain string lists save, but don't update live while typing.
- **Every editable element needs `data-tina-field`.** Never put it on navigation links: it turns them into edit targets, so they stop navigating. That's why `Header.astro` isn't an island.
- **Images:** pass them through `localImg()`. TinaCloud rewrites paths to `assets.tina.io` (short cache, may not have the file). The media root is `public/assets/img`. Local builds never see these addresses, so confirm image addresses on a branch preview.
- **GA4:** `gtag` must stay on `window`. Astro's `define:vars` wraps the script in a function, and a local `function gtag` silently drops every custom event.
- **Integrations stay in code, not the CMS:** GA4 ID, Cloudflare Web Analytics token, Web3Forms access key (public by design), honeypot, hCaptcha, form field names.
- **Menu labels:** limit of 14 characters. Keep `navLabelLimit` in `tina/config.ts` equal to `NAV_MAX` in `nav.ts`. The header and footer update after Save and the rebuild; the breadcrumb updates live.
- **Scroll reveal:** `main.js` shows everything inside the editor frame and watches for re-rendered sections. Keep that, or cards go blank in the editor.
- **Analytics events:**
  - `contact_cta_click` (`cta_location`, `cta_text`)
  - `linkedin_click` (`link_location`, `cta_text`)
  - `generate_lead` (`form_service`), sent only after a successful submission

  All are skipped inside the editor.

## Branch workflow

```powershell
git checkout main; git pull; git checkout -b <branch>
# edit, npm run dev, test
git add <files> [tina/tina-lock.json]; git commit -m "area: outcome"; git push -u origin <branch>
```
1. TinaCloud (client's project) → **Refresh Branches**.
2. Preview: `https://<branch>-powercapital-cms.jr-1791.workers.dev`, also listed under Cloudflare → Worker → Previews. Check the site and `/admin` there.
3. The GitHub **Build** check (CI) must pass.
4. Merge: `git checkout main; git pull; git merge <branch> --no-edit; git push`, then `git branch -d <branch>; git push origin --delete <branch>`.

TinaCloud Site URLs use a wildcard (`https://*-powercapital-cms.jr-1791.workers.dev`), so a new branch doesn't need its own entry. Use `git pull --rebase` to avoid noisy merge commits.

## Cloudflare and TinaCloud settings

- **Workers Builds:** build `npm run build` · deploy `npx wrangler deploy` · preview `npx wrangler preview`.
- **Build variables** (Settings → Build, **Production and Preview**, not the runtime Variables): `NEXT_PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN` (secret, content token with branch access `*`).
- **Custom Domains** on the Worker: `powercapital.cloud`, `www.powercapital.cloud`.
- **DNS:** don't touch the email records (MX/TXT) or the `google-site-verification` TXT record, which keeps Search Console verified.
- **TinaCloud Media** must be synced (Media → Sync Media) for image picking to work.

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Branch is not on TinaCloud" / "schema doesn't match remote" | Commit `tina/tina-lock.json`, push, then Refresh Branches |
| 403 "not authorized to access branch" | The token's branch access must be `*` |
| "Missing clientId, token" | Add both build variables to that preview (or Previews Base), then retry |
| Editor: "config is missing for domain" | Add the address to TinaCloud Site URLs |
| Editor: "nothing to edit" | `/tina-island/page?slug=…` must return 200. Check the code is deployed to a Workers address |
| Deploy fails `[code: 10013]` | Temporary Cloudflare error. Retry the build |
| Saved in the editor, but no deploy | Check GitHub for the TinaCloud commit and Cloudflare's build history |
| GA4 events missing | Use Realtime with ad blockers off. `typeof gtag` must be `"function"` |
| Search Console "Invalid sitemap address" | Domain property: enter the full `https://powercapital.cloud/sitemap.xml` |
| Build warning `INEFFECTIVE_DYNAMIC_IMPORT` (nav.ts) | Harmless |
| Git opens Vim | Esc, `:wq`, Enter. Use `--no-edit` on merges |

## Editor how-tos (for the client)

- **Edit text or images:** open `powercapital.cloud/admin`, click the item, type, then Save. It's live in about 5 minutes.
- **Footer tagline:** Site Settings. **Menu name:** each page's Menu Label field.
- **Add a certificate:** Credentials → click a certificate → Certificates → Add item. Fill in the image, the name, and the Verify link (optional). Drag to reorder, or use **Hide** to keep one saved but not shown.
- **Dropdown options** in the contact form can't be clicked on the page. Edit them in the side panel.

## Backlog (consider next)

- **Combine the six page files into one `[slug].astro` route** using `getStaticPaths`. Keep each page's SEO and JSON-LD props (Home: ProfessionalService, About: Person) and the Contact-only Web3Forms script.
- **Visual regression tests on branch previews,** for example Playwright screenshots of each page compared against `main`.
- **An editable form placeholder for every contact field.** Only the message hint is editable today. Add each field to `contactSection` as a `{text}`-style field, and commit `tina-lock.json`.
- **Cloudflare adapter v15 migration.** `@astrojs/cloudflare` 15 no longer reads `wrangler.jsonc`, so the build fails until it's migrated. Steps: run `npx cf migrate --bundler vite` to create `cloudflare.config.ts`, delete `wrangler.jsonc`, change the Workers Builds deploy and preview commands from `wrangler` to `cf`, and note that build output moves to `.cloudflare/output/v1/`. Do it on a branch, and check live editing (`/tina-island`) and branch previews before merging. Dependabot skips this major update on purpose.
