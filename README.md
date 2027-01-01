# Power Capital: Fractional CFO Website

[![Build](https://github.com/KalaRoberts/powercapital-cms/actions/workflows/ci.yml/badge.svg)](https://github.com/KalaRoberts/powercapital-cms/actions/workflows/ci.yml)

**Live:** [powercapital.cloud](https://powercapital.cloud) · **Stack:** Astro 7 · TinaCMS 3 / TinaCloud · Cloudflare Workers · vanilla CSS/JS

The production website for **Power Capital**, a fractional-CFO practice, designed and built end to end by Kala Roberts. The client clicks any text or image on their own pages, edits it, and sees the change as they type. Visitors get fast pre-rendered static pages, and nobody runs a server.

![Live editing: click a heading, type, and the page updates; drag sections to reorder](docs/live-editing.gif)

---

## The problem

| | |
|---|---|
| **User** | A solo founder launching a new practice: a finance expert, not a developer |
| **Need** | A professional web presence that brings in clients, which he can **keep up to date himself** (copy, services, credentials, pricing tiers) with no coding and no developer on call |
| **Constraints** | No ongoing developer budget · no server to maintain · found on search and shareable on LinkedIn from launch · leads measurable · the client owns all accounts · fast on any device |

## The outcome

I took Power Capital from an empty domain to a live site the client runs himself, and owned every part of it: product, design, build, launch and handover.

- **The owner edits on his own, with no code.** Every page is built from 15 schema-defined section types. He clicks any text or image, edits it live, and publishes in about 5 minutes, within guardrails that protect the design.
- **A complete brand and site.** A custom design system matched to his logo, 6 positioned pages, responsive layouts and accessibility, including reduced-motion support.
- **Search-ready and shareable.** Full on-page SEO, structured data, branded share cards, and a sitemap in a verified Search Console.
- **Leads are captured and measured.** A spam-protected contact form with no backend, plus GA4 conversion events for every lead and call to action, including which service the visitor picked.
- **Zero ops, no lock-in.** Automatic deploys on Cloudflare Workers, a preview address for every branch, and a CI build check. The client owns every account, and [AGENTS.md](AGENTS.md) documents how to maintain it.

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
| **Cloudflare Workers, not Cloudflare Pages** | Cloudflare Pages · Workers | Live editing needs one small on-demand route. Pages only serves fixed files and returned 405, so the editor showed "nothing to edit". Workers runs that one route and serves everything else as static files | Slightly more setup (`wrangler.jsonc`, build variables) |
| **`@tinacms/astro` live editing, no React** | Tina's React islands · `@tinacms/astro` | The current, framework-native approach. No React is sent to visitors | Newer package: needed a small fix to copy its editor bridge script into place |
| **Sections defined by a schema** | Fixed page templates · free-form rich text | The owner can reorder, add and remove sections, but only within designed components, so the design can't drift | Each new kind of section needs a code change |
| **Lists of objects, not plain text lists** | `string[]` · `{text}[]` | Every list item gets its own click-to-edit target and updates live | Slightly more verbose content files |
| **Guardrails in the editor** | Open fields · constrained fields | Menu names capped at 14 characters, inline hints, and a hide toggle on certificates: the owner can't break the layout | Less freedom, on purpose |
| **Integrations locked in code** | Make everything editable | Analytics, spam protection and form field names must not change by accident | A developer is needed for those changes |
| **Self-hosted fonts via npm** | Google Fonts · font files in `public/` · Fontsource packages | Removes about 750 ms of render blocking and two outside services. As npm packages, Dependabot proposes font updates | Two more dependencies |
| **Keep Font Awesome icons (for now), loaded in the background** | Font Awesome from a CDN · inline SVG icons | The client can change any icon by typing its name in the editor, with no code change. Loading its stylesheet in the background stops it blocking the first paint | It still adds about 134 KiB, and on a slow phone icons can appear a moment after the text. Revisit once the client has settled on their icons |
| **Client owns the infrastructure** | Developer-owned accounts | The domain, Cloudflare, TinaCloud and GA4 sit in the client's accounts, so there's no lock-in | The developer keeps admin access for maintenance |

---

## Performance and quality

Lighthouse scores for [powercapital.cloud](https://powercapital.cloud), from [PageSpeed Insights](https://pagespeed.web.dev/):

| Page | Device | Performance | Accessibility | Best Practices | SEO | Agentic Browsing |
|---|---|---|---|---|---|---|
| Home | Mobile | 100 | 100 | 100 | 100 | 2/2 |
| Home | Desktop | 100 | 100 | 100 | 100 | 2/2 |

Measured 2027-01-01. Mobile simulates a mid-range phone on a slow connection, so it's the stricter test, and its score varies a few points between runs.

How it got there (from 97/92 mobile and 99/91 desktop on 2026-12-13):

- **Accessibility:** fixed footer text contrast and underlined the footer credit link.
- **No layout shift:** the hero portrait's space is reserved on small phones, so the text no longer jumps when the photo loads.
- **Faster first paint:** fonts are self-hosted (Fontsource, preloaded for the first screen), and Font Awesome loads in the background instead of blocking the page.
- **Lighter images:** the portrait is served as responsive WebP (about 19 KiB on phones instead of 79 KiB) from the site's own domain, not TinaCloud's CDN, and the logo is WebP.
- **Shorter critical path:** removed an unpreloaded Inter 800 font (about 24 KiB) by reusing the preloaded 700 weight, deferred `main.js`, and moved Cloudflare Web Analytics to load after `window.load`, cutting critical-path latency from 536 ms to 259 ms.

What's left is mainly Google Analytics' own script, which is kept on purpose for lead tracking.

Every pull request runs unit and content tests, a full production build, and checks on the built pages in CI. Dependabot proposes dependency updates monthly.

## Product details worth a look

![Editor panel next to the Services page: a plan's "Most popular" highlight is an on/off toggle, and every outlined item can be clicked to edit](docs/editor.png)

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

Unit and content tests (helpers, page content, settings kept in sync, images, redirects, the `main.js` cache version):

```bash
npm test
```

Checks on the built pages (one `<h1>`, landmarks, SEO tags, structured data, image alt text). Run these after a build:

```bash
npm run test:dist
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
│   ├── lib/                 Tina data loaders, editable regions, nav, helpers, responsive images
│   ├── pages/               one route per page + the editor-only island route
│   └── styles/global.css    design system (tokens, components, responsive)
├── public/             images, main.js, sitemap, robots
├── scripts/            dev helper that copies Tina's editor bridge script
├── tests/              unit, content and built-page tests (node:test, no extra dependencies)
├── .github/            CI (tests, build, built-page checks) + Dependabot
├── AGENTS.md           maintainer and AI-agent guide
└── LICENSE             MIT (code only)
```

## Deployment

Cloudflare **Workers Builds** is connected to this repo:

- `main` → **powercapital.cloud** (Worker Custom Domains). Every other branch gets its own preview address.
- Build `npm run build` · Deploy `npx wrangler deploy`
- Build variables: `NEXT_PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` (secret). These are never committed; see `.env.example` for the names.

Maintaining it (rules, workflow, settings, troubleshooting): **[AGENTS.md](AGENTS.md)**.

---

Designed and built by **[Kala Roberts](https://kalaroberts.dev)**. Code under the [MIT License](LICENSE); site content, images and the Power Capital brand are not licensed for reuse.
