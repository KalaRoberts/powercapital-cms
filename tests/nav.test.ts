import { test } from "node:test";
import assert from "node:assert/strict";
import { NAV, NAV_MAX, labelFor, navItems } from "../src/lib/nav.ts";

test("labelFor: uses the editor's label, trimmed", () => {
  assert.equal(labelFor("about", { about: "  Our Story " }), "Our Story");
});

test("labelFor: blank or missing label falls back to the default name", () => {
  assert.equal(labelFor("about", { about: "   " }), "About");
  assert.equal(labelFor("about", {}), "About");
  assert.equal(labelFor("about"), "About");
});

test("labelFor: unknown page returns its key", () => {
  assert.equal(labelFor("blog"), "blog");
});

test("navItems: keeps fixed addresses and order", () => {
  const items = navItems({ home: "Start" });
  assert.deepEqual(items.map((i) => i.href), ["/", "/about", "/credentials", "/services", "/industries", "/contact"]);
  assert.equal(items[0].label, "Start");
  assert.equal(items[1].label, "About");
});

test("default menu names fit the 14-character limit", () => {
  for (const n of NAV) assert.ok(n.fallback.length <= NAV_MAX, `${n.key} is too long`);
});

test("NAV_MAX matches navLabelLimit in tina/config.ts", async () => {
  const { readFile } = await import("node:fs/promises");
  const cfg = await readFile(new URL("../tina/config.ts", import.meta.url), "utf8");
  // navLabelLimit is a validator: "value.trim().length > 14"
  const m = cfg.match(/navLabelLimit[\s\S]*?length\s*>\s*(\d+)/);
  assert.ok(m, "navLabelLimit check not found in tina/config.ts");
  assert.equal(Number(m[1]), NAV_MAX);
});
