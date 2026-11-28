import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("primary navigation reaches all unified sections including Contact and Digital Twin across hubs, cases, and articles", () => {
  for (const file of [
    "index.html",
    "about.html",
    "resume.html",
    "project-amplify.html",
    "project-seller-incentives.html",
    "work/index.html",
    "build/index.html",
    "labs/index.html",
    "labs/digital-twin/index.html",
    "writing/index.html",
    "writing/ai-evals/ai-audit-of-my-evals/index.html",
  ]) {
    const html = read(file);
    assert.match(html, /site\.css\?v=/, `${file} should use unified Swiss Motion site.css`);
    assert.doesNotMatch(html, /editorial\.css/, `${file} should not load retired editorial.css`);
    assert.match(html, /id="twin-panel"/, `${file} should include the Digital Twin`);
    const nav = html.match(/<nav aria-label="Primary">(.*?)<\/nav>/s)[1];
    for (const label of ["Work", "Build", "Labs", "Writing"]) {
      const href = nav.match(new RegExp('href="([^"]+)"[^>]*>' + label + "</a>"))[1];
      const url = new URL(href, new URL(file, root));
      assert.equal(url.href, new URL(label.toLowerCase() + "/", root).href);
    }
    assert.match(nav, />Contact<\/a>/, `${file} nav should include Contact`);
  }
});

test("every Build product is visible vertically with static detail links, captions, and valid media", () => {
  const page = read("build/index.html");
  const sheets = [...page.matchAll(/<article class="sheet"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(sheets.length, 3);
  for (const slug of ["sproutroute", "sproutcrew", "sproutmath"]) {
    assert.ok(page.includes('href="../project-' + slug + '.html"'), slug);
  }
  for (const [, asset] of page.matchAll(/(?:poster|src)="(\.\.\/assets\/[^"]+)"/g)) {
    assert.ok(existsSync(new URL(asset, new URL("build/", root))), asset);
  }
  assert.match(page, /kind="captions"/);
  assert.doesNotMatch(page, /\bautoplay\b/);
  assert.match(page, /TestFlight/);
});

test("Work hub presents all four Amazon initiatives with Fact-Bank-verified metrics", () => {
  const page = read("work/index.html");
  const sheets = [...page.matchAll(/<article class="sheet"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(sheets.length, 4);
  for (const value of ["45 min → 5 min", "14% → 72%", "$3,000 → $250", "$1.4B", "$250M", "$40M", "$200M cut", "$4.8M", "30% → under 5%", "24 hr → 2 hr"]) {
    assert.ok(page.includes(value), value);
  }
  assert.doesNotMatch(page, /seven launched programs|80% pitch rate/i);
  assert.match(read("resume.html"), /id="amazon-pay"/);
});

test("Labs leads with Contextual RAG Lab, runnable Seattle check, and GraphRAG trace, followed by BranchShelf and archive", () => {
  const labs = read("labs/index.html");
  const sheets = [...labs.matchAll(/<article class="sheet"[^>]*>([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  assert.equal(sheets.length, 3);
  assert.match(sheets[0], /href="digital-twin\/"/);
  assert.match(sheets[1], /7,680 miles exceeds the example limit of 250/);
  assert.match(sheets[1], /href="eval-kit\/\?example=seattle"/);
  assert.match(sheets[2], /INC-104.*Authentication Service.*Identity Foundations/s);
  for (const anchor of ["csv-workspace", "recorded"]) {
    assert.ok(sheets[2].includes('href="../demos/graphrag/#' + anchor + '"'));
  }
  assert.match(labs, /id="branchshelf"/);
  assert.match(labs, /twin-starter\.md.*archive\.html/s);

  const twinLabPage = read("labs/digital-twin/index.html");
  assert.match(twinLabPage, /Contextual RAG Lab/);
  assert.match(twinLabPage, /id="twin-lab-app"/);
  assert.match(twinLabPage, /data-technical-diagram="execution"/);
});
