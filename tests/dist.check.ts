// Checks the finished site in dist/ (run after a build: npm run test:dist).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { NAV } from "../src/lib/nav.ts";

// The Cloudflare adapter writes static pages to dist/client/; plain static builds use dist/.
const root = existsSync(new URL("../dist/client/index.html", import.meta.url)) ? "../dist/client" : "../dist";
const file = (href: string) => new URL(`${root}${href === "/" ? "/index.html" : `${href}/index.html`}`, import.meta.url);
const alt = (href: string) => new URL(`${root}${href}.html`, import.meta.url);

for (const n of NAV) {
  test(`built page ${n.href}`, () => {
    const f = existsSync(file(n.href)) ? file(n.href) : alt(n.href);
    assert.ok(existsSync(f), `no built page for ${n.href} (run the build first)`);
    const html = readFileSync(f, "utf8");

    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, "should have exactly one <h1>");
    assert.match(html, /<main id="main"/, 'missing <main id="main">');
    assert.match(html, /<title>[^<]+<\/title>/, "missing <title>");
    assert.match(html, /<meta name="description" content="[^"]+"/, "missing meta description");
    assert.match(html, new RegExp(`<link rel="canonical" href="https://powercapital\\.cloud${n.href === "/" ? "/" : n.href}"`), "wrong or missing canonical");

    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(json), "JSON-LD is not valid JSON");
    }
    for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(img, /\balt="/, `image without alt: ${img.slice(0, 80)}`);
    }
  });
}
