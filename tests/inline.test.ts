import { test } from "node:test";
import assert from "node:assert/strict";
import { inline, localImg } from "../src/lib/inline.ts";

test("inline: empty input returns an empty string", () => {
  assert.equal(inline(undefined), "");
  assert.equal(inline(null), "");
  assert.equal(inline(""), "");
});

test("inline: **text** becomes <strong>", () => {
  assert.equal(inline("Graduated **Magna Cum Laude**."), "Graduated <strong>Magna Cum Laude</strong>.");
  assert.equal(inline("**a** and **b**"), "<strong>a</strong> and <strong>b</strong>");
});

test("inline: HTML typed in the editor is escaped, not rendered", () => {
  assert.equal(inline('<script>alert("x")</script>'), "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
  assert.equal(inline("R&D **<b>**"), "R&amp;D <strong>&lt;b&gt;</strong>");
});

test("localImg: TinaCloud CDN paths map back to the repo copy", () => {
  assert.equal(
    localImg("https://assets.tina.io/abc123/__file/john-roberts.jpg"),
    "/assets/img/john-roberts.jpg",
  );
  assert.equal(
    localImg("https://assets.tina.io/abc123/__file/certs/cert.jpg"),
    "/assets/img/certs/cert.jpg",
  );
});

test("localImg: TinaCloud paths without __file also map back", () => {
  assert.equal(
    localImg("https://assets.tina.io/0a2ead54-1e42-49c6-be31-bd39ee5b0cec/john-roberts.jpg"),
    "/assets/img/john-roberts.jpg",
  );
  assert.equal(
    localImg("https://assets.tina.io/0a2ead54-1e42-49c6-be31-bd39ee5b0cec/certs/cert.jpg"),
    "/assets/img/certs/cert.jpg",
  );
});

test("localImg: other paths are left alone; empty is undefined", () => {
  assert.equal(localImg("/assets/img/logo-rich.png"), "/assets/img/logo-rich.png");
  assert.equal(localImg(""), undefined);
  assert.equal(localImg(null), undefined);
});
