# Power Capital: a zero-ops marketing site the owner edits himself

[![Build](https://github.com/KalaRoberts/powercapital-cms/actions/workflows/ci.yml/badge.svg)](https://github.com/KalaRoberts/powercapital-cms/actions/workflows/ci.yml)

**Live:** [powercapital.cloud](https://powercapital.cloud) · **Stack:** Astro 7 · TinaCMS 3 / TinaCloud · Cloudflare Workers · vanilla CSS/JS

A production website for **Power Capital**, the fractional-CFO practice of John Roberts. John clicks any text or image on his own pages, edits it, and sees the change as he types. Visitors get prerendered static pages, and nobody runs a server.

<!-- Add a short GIF of live editing here: docs/live-editing.gif -->

---

## The problem

| | |
|---|---|
| **User** | A solo founder: a finance expert, not a developer |
| **Need** | Update his own site (copy, services, credentials, pricing tiers) without filing a request with a developer |
| **Constraints** | No ongoing developer budget · no server to maintain · keep the search rankings the existing site already had · the client owns all infrastructure · fast pages on any device |
| **Starting point** | A hand-written 6-page HTML site on GitHub Pages. It was fast, but every word change needed someone who could edit HTML and push to git |

## The outcome

- **The owner edits on his own.** All 6 pages are made of reorderable sections, and any text, image or list item can be changed in a visual editor. Saving commits to git and publishes in about 5 minutes.
- **No SEO loss in the migration.** The 6 old `.html` addresses send permanent (301) redirects to the new ones, a new sitemap was submitted, and Search Console is verified.
- **Zero ops.** Every push to `main` builds and deploys on its own, and every branch gets a full-site preview address. There's nothing to patch, scale or monitor.
- **Conversions are measured.** GA4 custom events track Contact clicks, LinkedIn clicks and form leads, including which service the visitor picked. All were tested in Realtime.
- **A low-risk switch-over.** It followed a phased cutover plan with a tested rollback path, and handed ownership of the domain, hosting, CMS and analytics to the client.

---

## Architecture

```mermaid
flowchart LR
    V["Visitor"] --> E["Cloudflare edge<br/>powercapital.cloud"]
    E --> S["Prerendered pages<br/>HTML / CSS / JS"]
    O["Owner in /admin"] -->|"edits"| T["TinaCloud"]
    T -->|"commits JSON"| G["GitHub: main"]
    G -->|"push"| B["Workers Builds"]
    B -->|"deploy"| S
    O -.->|"live preview while typing"| I["/tina-island route<br/>(editor only)"]
    I -.-> E
```

**How a page is put together**

```
content/pages/<page>.json  →  tina/config.ts (schema)  →  src/components/blocks/*  →  static HTML
      what it says               what can be edited            how it looks
```

- **Content** is plain JSON, one file per page: SEO fields plus an ordered list of section blocks.
- **The schema** (`tina/config.ts`) defines the 15 section types and every field an editor sees, with labels, hints and limits.
- **Display**: one Astro component per section type. Editable elements carry `data-tina-field`, which makes them clickable in the editor.
- **Integrations** (SEO tags, analytics, the contact form, fonts) live in code in `BaseLayout.astro`, so they can't be broken from the CMS.

---

## Key decisions

| Decision | Options considered | Why | Trade-off |
|---|---|---|---|
| **Static-first:** prerender every page | Server-render on request · static | Fastest load, nothing to attack or run, works on any CDN | Content changes need a rebuild (about 5 minutes) |
| **Cloudflare Workers, not Cloudflare Pages** | GitHub Pages · Cloudflare Pages · Workers | Live editing needs one small on-demand route. Pages only serves fixed files and returned 405, so the editor showed "nothing to edit". Workers runs that one route and serves everything else as static files | Slightly more setup (`wrangler.jsonc`, build variables) |
| **`@tinacms/astro` live editing, no React** | Tina's React islands · `@tinacms/astro` | The current, framework-native approach. No React is sent to visitors | Newer package: needed a small fix to copy its editor bridge script into place |
| **Sections defined by a schema** | Fixed page templates · free-form rich text | The owner can reorder, add and remove sections, but only within designed components, so the design can't drift | Each new kind of section needs a code change |
| **Lists of objects, not plain text lists** | `string[]` · `{text}[]` | Every list item gets its own click-to-edit target and updates live | Slightly more verbose content files |
| **Guardrails in the editor** | Open fields · constrained fields | Menu names capped at 14 characters, inline hints, and a hide toggle on certificates: the owner can't break the layout | Less freedom, on purpose |
| **Integrations locked in code** | Make everything editable | Analytics, spam protection and form field names must not change by accident | A developer is needed for those changes |
| **Client owns the infrastructure** | Agency-owned accounts | The domain, Cloudflare, TinaCloud and GA4 sit in the client's accounts, so there's no lock-in | The developer keeps admin access for maintenance |

---

## Product details worth a look

- **Automatic breadcrumbs** come from each page's menu name, so there's no second field to keep in sync.
- **Lead tracking:** `generate_lead` fires only after the form is actually sent, and it records which service the visitor chose (`form_service`). That makes leads countable by service, not just page views.
- **Certificates section:** the owner uploads a certificate image, adds the verification link, and drags items to choose which certificates show first. A full-size view is built in, with nothing loaded from outside the site.
- **Editor safety:** the page's own scroll animations switch off inside the editor, so sections never look blank while editing.

---

## Run it locally

Requires **Node 22** (see `.nvmrc`).

```bash
npm install
npm run dev
```

- Site: `http://localhost:4321`
- Visual editor: `http://localhost:4321/admin`. Local mode needs no credentials, and saving writes straight to `content/pages/*.json`.

Production build without cloud access (this is what CI runs):

```bash
npx tinacms build --local --skip-cloud-checks -c "astro build"
```

## Project structure

```
├── content/            page content (JSON) + site settings
├── tina/config.ts      editing schema: collections, 15 section types, field rules
├── tina/tina-lock.json generated schema lock (must be committed when it changes)
├── src/
│   ├── components/blocks/   one component per section type
│   ├── components/          header, footer, PageBlocks (section → component)
│   ├── layouts/BaseLayout   <head>, SEO, Open Graph, JSON-LD, GA4
│   ├── lib/                 Tina data loaders, editable regions, nav, helpers
│   ├── pages/               one route per page + the editor-only island route
│   └── styles/global.css    design system (tokens, components, responsive)
├── public/             images, main.js, _redirects (301s), sitemap, robots
├── scripts/            dev helper that copies Tina's editor bridge script
└── .github/workflows/  CI build check
```

## Deployment

Cloudflare **Workers Builds** is connected to this repo:

- `main` → **powercapital.cloud** (Worker Custom Domains). Every other branch gets its own preview address.
- Build `npm run build` · Deploy `npx wrangler deploy`
- Build variables: `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (secret). These are never committed; see `.env.example` for the names.

Maintaining it (rules, workflow, settings, troubleshooting): **[AGENTS.md](AGENTS.md)**.

## What I'd do next

- Combine the six page files into one `[slug].astro` route
- Visual regression tests on branch previews
- An editable form placeholder for every contact field

---

Designed and built by **[Kala Roberts](https://kalaroberts.github.io/)**.
