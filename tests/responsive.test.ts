import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { RESPONSIVE, webpSrcset } from "../src/lib/responsive.ts";

test("webpSrcset: listed image gets its WebP copies", () => {
  assert.equal(
    webpSrcset("/assets/img/john-roberts.jpg"),
    "/assets/img/john-roberts-400.webp 400w, /assets/img/john-roberts-600.webp 600w, /assets/img/john-roberts-760.webp 760w",
  );
});

test("webpSrcset: unlisted or empty image falls back to the original", () => {
  assert.equal(webpSrcset("/assets/img/new-photo.jpg"), undefined);
  assert.equal(webpSrcset(""), undefined);
  assert.equal(webpSrcset(null), undefined);
});

test("every listed WebP copy exists in public/", () => {
  for (const [src, widths] of Object.entries(RESPONSIVE)) {
    assert.ok(existsSync(new URL(`../public${src}`, import.meta.url)), `missing original public${src}`);
    for (const w of widths) {
      const p = src.replace(/\.[a-z]+$/i, `-${w}.webp`);
      assert.ok(existsSync(new URL(`../public${p}`, import.meta.url)), `missing public${p}`);
    }
  }
});
