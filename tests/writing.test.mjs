import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = join(root, "scripts/build-writing.mjs");
const fixture = join(root, "tests/fixtures/writing");
const hasPandoc = spawnSync(existsSync("/opt/homebrew/bin/pandoc") ? "/opt/homebrew/bin/pandoc" : "pandoc", ["--version"]).status === 0;

function build(...args) {
  const out = mkdtempSync(join(tmpdir(), "writing-test-"));
  const result = spawnSync(process.execPath, [script, "--src", fixture, "--out", out, ...args], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return out;
}

test("no --drafts output is left in the served writing/ folder", () => {
  const dir = join(root, "writing");
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".html"))) {
    assert.doesNotMatch(readFileSync(join(dir, file), "utf8"), /class="draft-banner"|name="robots" content="noindex/,
      `writing/${file} is a draft page. Run node scripts/build-writing.mjs (without --drafts) before deploying.`);
  }
});

test("published parts become article pages; drafts and planned parts do not", { skip: !hasPandoc }, () => {
  const out = build();
  try {
    const page = readFileSync(join(out, "fixture-series/first-part/index.html"), "utf8");
    assert.ok(!existsSync(join(out, "fixture-series/second-part")));
    assert.equal([...page.matchAll(/<h1\b/g)].length, 1);
    assert.ok(page.includes('<link rel="canonical" href="https://www.nitishprasad.com/writing/fixture-series/first-part/">'));
    assert.ok(page.includes('<meta property="og:type" content="article">'));
    assert.ok(page.includes('content="https://www.nitishprasad.com/writing/fixture-series/first-part/p1-linkedin.png"'));
    assert.doesNotMatch(page, /noindex|draft-banner/);
    const ld = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
    assert.equal(ld["@type"], "Article");
    assert.equal(ld.datePublished, "2026-11-16");
    // Figure: inline SVG named by its caption, described by alt-text.json, ids prefixed, styles scoped.
    assert.match(page, /<figure class="fig" id="fig-1-1-steps"><svg[^>]*role="img"[^>]*aria-labelledby="fig-1-1-steps-cap"[^>]*aria-describedby="fig-1-1-steps-desc"/);
    assert.ok(page.includes("<desc id=\"fig-1-1-steps-desc\">Three boxes in a column"));
    assert.ok(page.includes('marker-end="url(#fig-1-1-steps-arrow)"'));
    assert.ok(page.includes("<style>#fig-1-1-steps svg{"));
    assert.ok(page.includes('<figcaption id="fig-1-1-steps-cap"><span class="fig-no">Figure 1.1</span> Three steps, and the last one fails. <a class="fig-zoom" href="img/fig-1-1-steps@2x.png">Open full size</a></figcaption>'));
    // Table: scroll wrapper, header scope, numeric columns.
    assert.match(page, /<div class="table-wrap" role="region" tabindex="0" aria-label="Table 1"><table><thead><tr><th scope="col">Check<\/th><th scope="col" class="num">Before/);
    // Series nav: every part listed, only published ones linked.
    assert.ok(page.includes('<a href="../first-part/" aria-current="page">'));
    assert.ok(page.includes("<span>The second part, still a draft</span>"));
    assert.ok(page.includes("Coming November 23, 2026"));
    assert.ok(existsSync(join(out, "fixture-series/first-part/img/fig-1-1-steps@2x.png")));
    assert.ok(existsSync(join(out, "fixture-series/first-part/p1-linkedin.png")));
    assert.ok(existsSync(join(out, "fixture-series/index.html")) && existsSync(join(out, "index.html")));
    // Index: the latest published part first, then the contents grouped by series with progress and reading time.
    const index = readFileSync(join(out, "index.html"), "utf8");
    assert.match(index, /<article class="latest">[\s\S]*?<a href="fixture-series\/first-part\/">/);
    assert.ok(index.includes('id="contents-title">Contents</h2>'));
    assert.ok(index.includes('<p class="toc-status">1 of 3 parts out · Part 2 on November 23, 2026</p>'));
    assert.match(index, /<span class="pr">\d+ min read<\/span>/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("--drafts builds every written part, marked and noindex", { skip: !hasPandoc }, () => {
  const out = build("--drafts");
  try {
    const page = readFileSync(join(out, "fixture-series/second-part/index.html"), "utf8");
    assert.ok(page.includes('class="draft-banner"'));
    assert.ok(page.includes('<meta name="robots" content="noindex'));
    assert.ok(page.includes('rel="prev" href="../first-part/"'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
