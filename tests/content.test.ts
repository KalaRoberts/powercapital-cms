import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { NAV, NAV_MAX } from "../src/lib/nav.ts";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const exists = (p: string) => existsSync(new URL(`../${p}`, import.meta.url));

const pageFiles = readdirSync(new URL("../content/pages/", import.meta.url)).filter((f) => f.endsWith(".json"));
const pages = pageFiles.map((f) => ({ file: f, slug: f.replace(/\.json$/, ""), data: JSON.parse(read(`content/pages/${f}`)) }));

// Section types the site can display, read from PageBlocks.astro
const blocksSrc = read("src/components/PageBlocks.astro");
const known = new Set([...blocksSrc.matchAll(/^\s{2}(\w+):\s*\w+,$/gm)].map((m) => m[1]));

test("every page has the SEO fields it needs", () => {
  for (const { file, data } of pages) {
    for (const k of ["title", "description"]) {
      assert.ok(typeof data[k] === "string" && data[k].trim(), `${file}: missing ${k}`);
    }
    assert.ok(Array.isArray(data.blocks) && data.blocks.length > 0, `${file}: has no sections`);
  }
});

test("menu labels fit the menu", () => {
  for (const { file, data } of pages) {
    if (data.menuLabel) assert.ok(data.menuLabel.trim().length <= NAV_MAX, `${file}: menuLabel "${data.menuLabel}" is over ${NAV_MAX} characters`);
  }
});

test("every section type is one the site knows how to display", () => {
  assert.ok(known.size >= 15, "could not read section types from PageBlocks.astro");
  for (const { file, data } of pages) {
    for (const b of data.blocks) assert.ok(known.has(b._template), `${file}: unknown section type "${b._template}"`);
  }
});

test("menu limit in the editor matches NAV_MAX", () => {
  const m = read("tina/config.ts").match(/const navLabelLimit[\s\S]*?length\s*>\s*(\d+)/);
  assert.ok(m, "could not find navLabelLimit in tina/config.ts");
  assert.equal(Number(m[1]), NAV_MAX);
});

test("every menu page has a content file, a route and a sitemap entry", () => {
  const sitemap = read("public/sitemap.xml");
  for (const n of NAV) {
    const slug = n.key === "home" ? "home" : n.key;
    assert.ok(exists(`content/pages/${slug}.json`), `no content/pages/${slug}.json`);
    assert.ok(exists(`src/pages/${n.key === "home" ? "index" : n.key}.astro`), `no route for ${n.href}`);
    assert.ok(sitemap.includes(`<loc>https://powercapital.cloud${n.href}</loc>`), `${n.href} missing from sitemap.xml`);
  }
});

test("every image used in content exists in public/", () => {
  const all = [read("content/settings/site.json"), ...pages.map((p) => JSON.stringify(p.data))].join("\n");
  for (const [, path] of all.matchAll(/"(\/assets\/[^"]+\.(?:png|jpe?g|webp|gif|svg))"/gi)) {
    assert.ok(exists(`public${path}`), `missing image: public${path}`);
  }
});

test("redirects point at real pages", () => {
  const hrefs = new Set<string>(NAV.map((n) => n.href));
  const lines = read("public/_redirects").split("\n").filter((l) => l.trim() && !l.startsWith("#"));
  assert.ok(lines.length > 0);
  for (const l of lines) {
    const [, to] = l.trim().split(/\s+/);
    assert.ok(hrefs.has(to), `redirect target ${to} is not a page`);
  }
});

test("main.js cache version was bumped when main.js changed", () => {
  const lock = JSON.parse(read("tests/main-js.lock.json"));
  const hash = createHash("sha256").update(readFileSync(new URL("../public/assets/js/main.js", import.meta.url))).digest("hex");
  const v = read("src/layouts/BaseLayout.astro").match(/main\.js\?v=([^"]+)"/)?.[1];
  assert.ok(v, "no ?v= on main.js in BaseLayout.astro");
  if (hash !== lock.sha256) {
    assert.notEqual(v, lock.version, "main.js changed: bump ?v= in BaseLayout.astro, then update tests/main-js.lock.json");
    assert.fail(`main.js changed and ?v= is now ${v}. Update tests/main-js.lock.json to {"version":"${v}","sha256":"${hash}"}`);
  }
  assert.equal(v, lock.version, "?v= changed: update the version in tests/main-js.lock.json");
});
