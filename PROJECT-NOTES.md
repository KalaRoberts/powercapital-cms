# Power Capital CMS — Project Notes

> Current state of the `powercapital-cms` repo, updated 2026-11-12 (all 6 pages ported). Replaces the
> earlier HANDOFF.md. **No secrets in this file.** Tokens live only in TinaCloud
> and in Cloudflare build settings.

> ✅ **Handover complete (2026-11-14).** `powercapital.cloud` is live on Cloudflare Workers. Editing runs through John's TinaCloud project. Kala stays on as a Cloudflare admin for ongoing maintenance.

## 1. What this is

The new site for **Power Capital** (John Roberts, fractional CFO, Raleigh NC),
built with **Astro + TinaCMS**. It replaces the hand-written 6-page HTML site.

| | |
|---|---|
| Live domain | **`https://powercapital.cloud`** (and `www`), served by the Cloudflare Worker `powercapital-cms` as Custom Domains since 2026-11-14 |
| This repo | `github.com/KalaRoberts/powercapital-cms` |
| Old site (retired; kept as rollback + source of original page text) | `github.com/KalaRoberts/powercapital` (GitHub Pages no longer receives traffic) |
| Hosting | **Cloudflare Workers** (Worker name `powercapital-cms`) |
| Production (`main`) | `https://powercapital.cloud`, also at `https://powercapital-cms.jr-1791.workers.dev` (Home at `/`, then `/about`, `/credentials`, …) |
| Branch previews | `https://<branch>-powercapital-cms.jr-1791.workers.dev`, listed under the Worker's **Previews** section. Each one shows the **whole site as of that branch** (Home at `/`, the ported page at `/<slug>`). |
| TinaCloud project | **John's** "Power Capital Site", client ID `0a2ead54-1e42-49c6-be31-bd39ee5b0cec` (public). Editor: `https://powercapital.cloud/admin` |
| Fallback TinaCloud project | Kala's old "Power Capital Site", client ID `aa8e00fd-4923-40cc-abc5-791d41d0f1d7`. Kept on purpose, not connected (see §7) |
| GA4 | `G-ZZ170WEYFW` (in `BaseLayout.astro`). Custom events are sent from `public/assets/js/main.js` |

### Who owns what

| Thing | Owner | Kala's access |
|---|---|---|
| Domain `powercapital.cloud` + its DNS | **Client** (their Cloudflare account) | **Admin** (kept on for maintenance) |
| Cloudflare Worker `powercapital-cms` (`jr-1791.workers.dev`) | **Client** (same Cloudflare account) | **Admin**: build logs, build settings and secrets, retries, rollback |
| GitHub repo `KalaRoberts/powercapital-cms` | **Kala** | Owner; John (`jr1791`) has Write access |
| Old GitHub Pages repo `KalaRoberts/powercapital` (rollback) | **Kala** | Owner |
| TinaCloud project (`0a2ead54-1e42-49c6-be31-bd39ee5b0cec`) | **John** (his own TinaCloud account) | Project collaborator, **Admin** (uses John's 2nd free seat) |
| GA4 property `G-ZZ170WEYFW` | **Client** (John) | As granted by John |

Kala and the client can both do anything in Cloudflare (DNS, custom domains, Worker build settings and secrets, build logs, retries, rollback). Leave email DNS records (MX, TXT) and the `google-site-verification` TXT record alone.

### Decisions
- **Framework:** Astro. Pages are prerendered (static).
- **CMS:** TinaCMS + TinaCloud, with **live visual editing** (click text on the page, edit, see it update as you type).
- **Hosting: Cloudflare Workers, not Pages.** *Changed from the original plan.* Live editing needs a small on-demand server route (`/tina-island/[name]`), and Pages can't run it: it returned 405, and the editor showed "nothing to edit". Workers runs it. Branch previews still work.
- **Editing scope:** full. Pages are made of sections that can be reordered, shown or hidden, and edited, including the lists inside them.
- **Terminology:** never write "heavy infrastructure". Use "cloud infrastructure" or "data center finance".

## 2. Status

- ✅ Home page ported, with live editing on Workers (`live-editing` branch, merged).
- ✅ **About page ported** (`port-about` branch, merged). It includes the 9-role career timeline. The Philosophy text was changed from "heavy-capital builds" to "data-center and cloud-infrastructure builds".
- ✅ **Credentials page ported** (`port-credentials` branch, merged). It has Certifications, Education, 6 LinkedIn Recommendations and a closing call-to-action. The wording is kept as-is by choice, including "build-heavy finance" and the share text's "infrastructure finance". It has **no** career timeline; that's only on About.
- ✅ **Services page ported** (`port-services` branch, merged). It has 8 core-service cards, 4 numbered pillars, and 3 engagement plans with an **editable "Most popular" highlight** (an on/off toggle on each plan). The share text's "capital-intensive builds" is kept as-is by choice.
- ✅ All cleanup done: old tokens, `pages.dev` and merged-branch Site URLs removed, the Pages project removed, merged branches deleted. **No outstanding housekeeping.**
- ✅ **Industries page ported** (`port-industries` branch, merged). It has 3 industry cards and 4 "Is it time?" sign cards with a closing note. Wording is kept as-is ("build-heavy", "covenant-heavy", "capital-intensive"). The intro reads "data centers construction and real estate", which is missing commas; it's left as-is and can be fixed in the editor.
- ✅ **Footer tagline is editable site-wide** (Site Settings → Footer tagline, stored in `content/settings/site.json`). Change it once and it updates on every page; it updates live as you type.
- ✅ **Credentials certificates** (`credential-certificates`, 2026-12-12): the two "Specialized Credentials" cards (Construction Finance, Real Estate Appraisal) were replaced by a **Certificates** section showing John's CFI Commercial Real Estate Finance Specialization (Dec 2026) as an image with a Verify link. John can add, reorder, hide or remove certificates himself (see §9).
- ✅ **Contact page ported** (`port-contact` branch, merged). It has the Web3Forms form plus the direct-contact panel. Text, dropdown options, button label, success message and the message-box hint text are editable. The access key, spam protection and field names are fixed in code.
- ✅ **Cutover prep** (`cutover-prep`, merged): `public/sitemap.xml` uses the new addresses, and `public/_redirects` sends the 6 old `.html` addresses to the new pages (301). The build log shows "Parsed 6 valid redirect rules". Plan: **`CUTOVER-PLAN.md`**.
- ✅ **Media library on** in TinaCloud (Media → Sync Media). Picking or swapping an image in the editor was tested and works.
- ✅ **Editable menu names + automatic breadcrumbs** (`editable-nav`, merged; see "Menu labels" in §4). Tested on main: save → auto-deploy → the menu updates within a few minutes.
- ✅ **Google Analytics custom dimensions** (`ga-dimensions`, merged): `page_type`, `contact_cta_click`, `linkedin_click`, `generate_lead` (+ 5 event-scoped dimensions in GA4). **Tested on the live site 2026-11-14**: all four events and their details show in GA4 Realtime. The GA4 property is John's.
- ✅ **Full-site check** (CUTOVER-PLAN.md Phase 1).
- ✅ **Client TinaCloud project** (Phase 2): John's project, client ID `0a2ead54-1e42-49c6-be31-bd39ee5b0cec`, is in the Cloudflare build variables (Production + Previews). Kala is an Admin collaborator.
- ✅ **Cutover** (Phases 3–5, 2026-11-14): GitHub Pages DNS records replaced with Worker Custom Domains for `powercapital.cloud` and `www`. Checked: HTTPS, `.html` redirects, contact form, editor (Kala and John).
- ✅ **Search Console + LinkedIn** (2026-11-14): `powercapital.cloud` is a **Domain** property, verified through Google's Cloudflare shortcut (it added a `google-site-verification` TXT record; **don't delete it**). The sitemap is submitted, indexing of the home page was requested, and John was added as an Owner. LinkedIn Post Inspector was run on `https://powercapital.cloud`.
- ✅ **Cloudflare handover** (Phase 6): the client owns the Cloudflare account. Kala stays on as an admin for maintenance.

## 3. Versions (what's installed and working)

| Package | Version |
|---|---|
| Node | 22.x (pinned in `.nvmrc` and `engines`) |
| astro | 7.4.x |
| tinacms / @tinacms/cli | 3.15.x / 4.0.x |
| @tinacms/astro | 0.8.x (live editing without React) |
| @astrojs/cloudflare | 14.4.x (targets Workers) |
| wrangler | 4.161.x |
| cookie | 2.0.x — **pinned on purpose** (see §6) |

Don't use Node 26: Tina's `better-sqlite3` fails to compile on it. Node 20 is end-of-life.

## 4. How the code fits together

```
astro.config.mjs        output 'static', cloudflare adapter (imageService passthrough), session:false, tina()
wrangler.jsonc          Worker name "powercapital-cms" (must match the dashboard), nodejs_compat, previews: {}
tina/config.ts          schema: "settings" collection (content/settings/site.json, global, single doc) + "page" collection (content/pages/*.json) with a multi-template `blocks` list
tina/tina-lock.json     MUST be committed whenever it changes (schema edits, Tina upgrades)
content/pages/*.json    page content (SEO fields + ordered blocks): home.json, about.json, credentials.json, services.json, industries.json, contact.json
content/settings/site.json   site-wide settings: footerTagline
src/lib/nav.ts          menu: fixed addresses + default names, labelFor()/navItems() (blank label -> default)
src/lib/tina/data.ts    getPage(slug), getSettings() -> requestWithMetadata(...); getMenuLabels() reads every page's menuLabel
src/lib/tina/islands.ts editable-region registry: "page" -> PageBlocks, "footer" -> FooterContent
src/pages/tina-island/[name].ts   editor-only on-demand route (prerender = false)
src/pages/index.astro   Home: loads the page via Tina, wraps <PageBlocks> in <TinaIsland ... primary>
src/pages/about.astro   About: same pattern, slug "about", Person JSON-LD
src/pages/credentials.astro   Credentials: same pattern, slug "credentials"
src/pages/services.astro      Services: same pattern, slug "services"
src/pages/industries.astro    Industries: same pattern, slug "industries"
src/pages/contact.astro       Contact: same pattern, slug "contact"; also loads the Web3Forms client script (renders hCaptcha)
src/components/Header.astro         loads menu labels, renders HeaderContent (NOT an editable island, so links navigate in the editor)
src/components/HeaderContent.astro  header markup + menu
src/components/Footer.astro         loads Site Settings + menu labels, wraps FooterContent in <TinaIsland name="footer"> (not primary)
src/components/FooterContent.astro  footer markup; tagline tagged with data-tina-field; Explore links use menu labels
src/components/blocks/PageHero.astro  breadcrumb is automatic: "<Home label> / <this page's label>" (passed in as `crumb` by PageBlocks)
src/components/PageBlocks.astro   maps each block to a component (accepts _template or __typename)
src/components/blocks/*.astro     section components; each text element has data-tina-field
src/lib/inline.ts       inline(): **bold** in text fields -> <strong>; localImg(): fixes TinaCloud image paths
scripts/copy-bridge.mjs dev-only: copies Tina's bridge.js into public/admin (see §6)
public/assets/js/main.js site JS (mobile menu via click delegation, scroll reveal, contact form)
public/_redirects       old .html addresses -> new pages (301)
```

### Section types (block templates) available

| Template | Component | Used on | Notes |
|---|---|---|---|
| `hero` | Hero | Home | big hero with portrait, stats, badge |
| `painPoints` | PainPoints | Home, Industries | accent-bordered cards. Options: background `theme` (plain/mint/soft), `columns` (3 or 2), `centered` heading, optional closing `note`; card body accepts **bold** |
| `positioningBanner` | PositioningBanner | Home | navy/mint centered banner |
| `process` | Process | Home | numbered steps + button |
| `ctaBand` | CtaBand | Home, About, Credentials, Services, Industries | closing call to action |
| `contactSection` | ContactSection | Contact | Web3Forms form + details panel. Editable: form heading/intro, service dropdown options (list of {text}), message hint text, button label, success message, details heading/intro, detail rows {icon, label, value}, LinkedIn label/link, profile photo/name/role. Fixed in code: access key, honeypot, hCaptcha, field names, email subject, required-field check |
| `certificates` | Certificates | Credentials | Certificate images, centred, wrapping (one per row on phones). Optional orange `eyebrow` label and `heading`. Each item: `image` (media library), `name` (not shown; alt text + list label), optional `verifyUrl` (shows a "Verify credential" button bottom-left), `hidden` toggle. Click opens full size (Esc/click closes; buttons hidden). Image stored in `public/assets/img/certs/` |
| `pageHero` | PageHero | About, Credentials, Services, Industries, Contact | interior-page title banner. Breadcrumb is automatic from Menu Labels (no breadcrumb field) |
| `bio` | Bio | About | photo + paragraphs + checklist + button |
| `timeline` | Timeline | About | career timeline (first item = green dot) |
| `featureCards` | FeatureCards | About, Credentials, Services, Industries | icon cards. Options: background `theme` (soft/mint/plain), `columns` (3 or 2), `cardStyle` ("card" default, or "industry" = gradient top stripe + hover lift), optional `lead`; each card has icon, title, optional grey `subtitle`, body (**bold** OK) |
| `textSection` | TextSection | About | centered eyebrow, heading, paragraph |
| `recommendations` | Recommendations | Credentials | quote cards: eyebrow, heading, lead + list of {quote, name, role} |
| `numberedList` | NumberedList | Services | numbered "pillars": background theme + list of {number, title, body} |
| `plans` | Plans | Services | engagement/pricing cards: {featured toggle, badge text, name, summary, bullets, "Good fit" line}. `featured` = orange border + badge (badge defaults to "Most popular") |

Reuse these before creating new ones. Fields marked "use **bold**" accept `**text**` for emphasis.

**Rule: every list must be a list of objects, not a list of plain strings.** Example: `{ type: "object", list: true, fields: [{ name: "text", ... }] }`, rendered with `tinaField(item, "text")`. Plain string lists (`type: "string", list: true`) can be clicked and saved, but **live typing doesn't refresh them**. We hit this on the About bio paragraphs and checklist.

### Contact form notes
- Submission logic is in `public/assets/js/main.js`: required-field check, hCaptcha check, a JSON POST to Web3Forms, and a dynamic subject "New Power Capital form submission from [Name]". The success text comes from the form's `data-success` attribute (the editor's "success message"), with a built-in fallback.
- Web3Forms access key `b98fb3af-5915-41e0-9919-e3706c71046c` is in `ContactSection.astro`. It's a public form key, not a secret.
- **Dropdown options can't be clicked to edit.** The browser draws the open list itself, so Tina can't attach to it. Edit them in the side panel under *Contact Form + Details → Service dropdown options*; the page still updates live.
- hCaptcha may only allow approved domains. If it doesn't show on a preview or `workers.dev` address, add that domain in the Web3Forms/hCaptcha settings. Re-check this at cutover for `powercapital.cloud`.

### Site-wide (global) content
The footer tagline lives in the **settings** collection, not in a page. Add more site-wide text (footer links, contact email, etc.) as fields there. Render it in `FooterContent.astro` (or another component) with `tinaField(settings, "<field>")`. Pages mark their own `<TinaIsland ... primary>`, so the editor opens the page's sections first; the footer island is not primary.

### Menu labels (page names in the menu)
- Each page has a **Menu Label** field at the top of its editor panel, above SEO title (`menuLabel` in `content/pages/<slug>.json`). Home is editable too.
- It's used by the header menu, the footer "Explore" links and the breadcrumbs. **Addresses never change** (`/about` stays `/about`); they're fixed in `src/lib/nav.ts`.
- Max **14 characters**, so the menu doesn't wrap (`navLabelLimit` in `tina/config.ts`; keep it in sync with `NAV_MAX` in `nav.ts`). A blank label falls back to the default name.
- The hint names each page's own url. It's a small custom input (`MenuLabelInput` in `tina/config.ts`) that reads the page's file name.
- **Live vs after save:** the breadcrumb on the open page updates as you type. The header and footer update only **after Save + rebuild** (up to ~5 min); the hint says so. This is on purpose: making the header an editable island made every menu link open the edit panel instead of navigating.
- Renaming a page does **not** change its SEO title or Social share title. Update those separately if wanted.
- Adding a page to the menu: add it to `NAV` in `src/lib/nav.ts`.

### Adding a new page (pattern)
1. Add any new block templates to `tina/config.ts` and register them in `PageBlocks.astro`.
2. Create `content/pages/<slug>.json` with real text from the old site.
3. Create `src/pages/<slug>.astro` by copying `index.astro`. Change it to `getPage("<slug>")` and `params={{ slug: "<slug>" }}`.
4. Add `data-tina-field={tinaField(...)}` to every editable element in new components. Use `inline()` and `localImg()` from `src/lib/inline.ts` for bold text and images.
5. Run `npm run dev` and test, then commit, **including `tina/tina-lock.json` if it changed**.

## 5. Day-to-day workflow

**Local** (PowerShell 7, in `C:\dev\powercapital-cms`):
```powershell
npm run dev          # site: http://localhost:4321  editor: http://localhost:4321/admin/index.html#/~/
npx tinacms build --local --skip-cloud-checks -c "astro build"   # offline build check
```
Saving in the local editor writes to `content/pages/*.json` on disk.

**Branches:** one branch per piece of work (e.g. `port-about`), then push.
1. TinaCloud → **Refresh Branches**.
2. **Give the new preview its Tina settings.** On `port-about`, the first build failed until `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` were added to **that branch's Preview** in Cloudflare. Cloudflare copies Previews Base settings only into *new* previews, and only if Base has them, so check **Previews Base** has both and new branches should inherit them. Until that's confirmed, check each new preview and add them there if the build says "Missing clientId, token". Then retry.
3. Get the branch's preview address from the Worker's **Previews** section.
4. Add that address to TinaCloud → **Site URLs**, so the editor can log in there.
5. Test, then merge into `main`:
   `git checkout main; git pull; git merge <branch> --no-edit; git push`

**Saving in the cloud editor** commits to that branch on GitHub and starts a rebuild. Run `git pull` before editing locally.

**Commit carefully:** name the files in `git add` instead of using `git add .`. Never commit `.env`, `*.log`, `public/admin/`, `dist/`, or `tina/__generated__/`. All of these are in `.gitignore`.

## 6. Gotchas we already hit (and fixes)

| Symptom | Cause / fix |
|---|---|
| Cloud build: "Branch is not on TinaCloud" | Commit `tina/tina-lock.json`, push, then TinaCloud → Refresh Branches. To create the file the first time, run `npx tinacms dev`, because `tinacms build` checks TinaCloud first. |
| Cloud build: 403 "not authorized to access branch" | The TinaCloud token's branch setting must be `*`. |
| Cloud build: "local GraphQL schema doesn't match remote" | `tina/tina-lock.json` changed but wasn't committed. |
| Cloud build: "Missing clientId, token" | Set them in the Worker's **Settings → Build → Build variables and secrets** for **both Production and Preview**. The runtime "Variables & Secrets" section doesn't count. **A new branch preview may not inherit them:** add them to that preview (needed for `port-about`), and/or set them in **Previews Base** so future previews get them. Then retry. |
| Live typing doesn't update some text, but clicking and saving work | That field is a plain string list. Change it to a list of objects with a `text` field (see §4). |
| Editor: "TinaCloud config is missing for domain" | Add that exact address to TinaCloud → Site URLs. |
| Editor: "nothing to edit" on a deployed site | The address is running code without live editing, e.g. `main` before a merge, or Pages. Check that `/tina-island/page?slug=...` returns 200. |
| Local dev: `/admin/bridge.js` 404 | The @tinacms/astro dev route isn't reached in this setup. `scripts/copy-bridge.mjs` runs at the start of `npm run dev` and copies it into `public/admin`. |
| Local build: "Named export 'parseCookie' not found" | Astro 7 needs `cookie@2`; an old Tina dependency installs 0.7. Fixed by pinning `cookie@^2` in `package.json`. |
| Cards/steps blank in the editor preview | The scroll fade-in (`.reveal`) ran before the editor re-rendered those sections. `main.js` now shows everything inside the editor and watches for re-rendered sections. |
| Portrait broken in the cloud build | TinaCloud rewrites image paths to `assets.tina.io`. `Hero.astro` maps them back to `/assets/img/<file>`. Reuse that helper (`localImg`) for images on new pages. |
| `npm audit` lists many vulnerabilities | They're in build tools only, and the visitor site is static. **Don't run `npm audit fix --force`** — it breaks the build. |
| Git opens a black screen (Vim) | Press Esc, type `:wq`, Enter. Git is now set to `code --wait` (VS Code). Use `--no-edit` on merges to skip the message. |
| "npm is not recognized" in a new window | Open PowerShell 7 as Administrator and run `nvm use 22`. |
| Build succeeds but deploy fails: `wrangler deploy` … `[code: 10013]` unknown error | Temporary Cloudflare API error. Retry the build (Deployments → View build history → Retry), or push `git commit --allow-empty -m "Retry deploy"`. |
| Saved in the editor but no new deployment shows | Refresh the Cloudflare page; failed builds are under View build history. Check GitHub for the TinaCloud commit. After a schema change, Refresh Branches / Reindex in TinaCloud. |
| Media Manager: "Media needs to be turned on" | TinaCloud → project → Media → Sync Media. Needed again on the client's new project. |
| Clicking a menu link in the editor opens an edit panel | An element with `data-tina-field` is click-to-edit, not a link. Keep editable fields off navigation links. |
| `Get-Process: Cannot find a process with the name "node"` | No dev server was running; harmless. Use `-ErrorAction SilentlyContinue`. |
| Build warning `INEFFECTIVE_DYNAMIC_IMPORT` for `src/lib/nav.ts` | Harmless. |
| GA4 shows page views but no custom events; Console says `gtag is not defined` | Astro's `define:vars` wraps the GA script in a function, so `function gtag()` stayed local. Fixed by defining `window.gtag = …` in `BaseLayout.astro`. Keep it on `window`. |
| GA4 Realtime shows an extra `click` event | GA4's automatic outbound-link tracking (e.g. LinkedIn). It appears next to `linkedin_click`. Expected. |
| GA4 shows `generate_lead` but not the service chosen | Expected: the service is the `form_service` parameter. Click the event in Realtime, or use Explore with the "Form service" dimension. |
| Search Console: "Invalid sitemap address" | It's a Domain property, so enter the **full** address, `https://powercapital.cloud/sitemap.xml`, not just `sitemap.xml`. |
| DNS has a `google-site-verification=…` TXT record | It keeps Search Console verified. Leave it, like the email records. |
| Testing GA4 | Use **Reports → Realtime** (about a minute). Normal reports and custom dimensions take 24–48 h. Ad blockers stop GA4. DebugView needs a debug flag; DevTools → Network, filter `collect`, also works. |

## 7. Cutover — ✅ done 2026-11-14

See `CUTOVER-PLAN.md` for the full record (Phases 0–6 plus rollback). What was done:
1. Replaced the 4 GitHub Pages `A` records and the `www` CNAME with **Custom Domains** on the Worker (`powercapital.cloud`, `www.powercapital.cloud`).
2. Switched the Cloudflare build variables `NEXT_PUBLIC_TINA_CLIENT_ID` / `TINA_TOKEN` (Production + Previews) to John's TinaCloud project.
3. Handed the Cloudflare account to the client. Kala stays on as an admin.

**Fallbacks kept on purpose (don't delete):**
- **Old site:** repo `KalaRoberts/powercapital` with its GitHub Pages setting still on. Rollback (in Cloudflare; Kala or the client): remove the Worker custom domains, then re-add the 4 `A` records (`185.199.108–111.153`) and the `www` CNAME → `kalaroberts.github.io`, all **DNS only**.
- **Old TinaCloud project:** Kala's "Power Capital Site" (`aa8e00fd-…`) still exists. To switch editing back: put its client ID and token in the Worker build variables and rebuild.
- `public/CNAME` is left over from GitHub Pages. Harmless on Workers.

**Nothing left open.** Search Console (sitemap and verification) and LinkedIn Post Inspector are done.

## 8. Housekeeping

**Nothing outstanding** as of 2026-11-14 (handover complete). Done: old TinaCloud tokens deleted; `pages.dev` and merged-branch Site URLs removed; the Cloudflare Pages project removed; merged branches deleted (`live-editing`, `port-about`, `port-credentials`, `port-services`, `port-industries`, `port-contact`, `cutover-prep`, `editable-nav`).

TinaCloud **Site URLs** (John's project): `https://powercapital.cloud`, `https://www.powercapital.cloud`, `https://powercapital-cms.jr-1791.workers.dev`, `https://*-powercapital-cms.jr-1791.workers.dev` (covers every branch preview) and `http://localhost:4321`. With the wildcard, new branches don't need their own entry.

After merging each future branch:
```powershell
git branch -d <branch>
git push origin --delete <branch>
```
No Site URL cleanup is needed (the wildcard covers previews). Deleted branches may linger in TinaCloud's Branches list until the next Refresh Branches; that's harmless.

## 9. Content reference (for porting)

- Palette: navy + forest green, burnt-orange accent. Fonts: Lora (headings) and Inter (body).
- Voice: company ("we", "our President"). Niche: finance leadership for cloud infrastructure, data center construction, and real estate.
- Facts: 16 yrs in finance (15 at AWS/Amazon, 2010–2025); led $12B/yr data center capex; $1B+ P&L (AWS Networking); market cap 4,241% ($56.9B → $2.47T); President of Power Capital Consulting LLC since Jun 2025; CFI certs in Construction Finance and Real Estate Appraisal; UW Foster (Grad Accounting Cert); Appalachian State (BS Intl Business, Magna Cum Laude).
- About page: vertical career timeline (current role = green dot, Amazon roles = orange dots).
- Credentials page: CFI certifications, education, and 6 LinkedIn recommendations (no timeline).
- Footer tagline (editable in Site Settings): "Fractional CFO leadership for growing companies investing in Data Center Construction."
- Contact (ported): Web3Forms (hCaptcha on). Fields: Name, Email, Company (optional), Service, Message. Services: CFO Advisory / Project CFO / Fractional CFO. Animated "Message sent!" with no page reload. **No free calls.**
- Footer: tagline (above) + "Designed and built by Kala Roberts" → https://kalaroberts.github.io/. Links, LinkedIn and copyright are fixed in code.
- SEO: canonical tags, Open Graph and Twitter cards, JSON-LD (ProfessionalService on Home, Person on About), page titles "Power Capital: <Page>".

### Adding a certificate (Credentials page)
1. Get the certificate image (download PNG/JPG from credential.net, or screenshot the PDF). Landscape around 1600px wide is ideal.
2. Editor → **Credentials** → click a certificate → **Certificates** list → **Add item**.
3. Upload the **image**, type the **name**, paste the **Verify link** (optional).
4. Drag to reorder (first shows first). Use **Hide** to keep one saved but not shown.
5. **Save**. Live in about 5 minutes.
