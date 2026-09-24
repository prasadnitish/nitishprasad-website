import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const topHtml = readdirSync(root).filter((name) => name.endsWith(".html"));
const built = ["index.html", "project-amplify.html", "project-sproutroute.html", "project-sproutmath.html", "resume.html", "about.html", "enterprise-ai-platform.html"];

test("committed pages match content/*.json", () => {
  const result = spawnSync(process.execPath, [join(root, "scripts/build-site.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("home answers who, what, and proof, and drops the old sections", () => {
  const home = read("index.html");
  assert.ok(home.includes("I own seller fee and incentive programs at Amazon"));
  assert.ok(home.includes("$16B+"));
  assert.ok(home.includes("45 → 5"));
  assert.ok(home.includes('id="seller-programs"'));
  assert.ok(home.includes('id="work"'));
  assert.doesNotMatch(home, /href="demos\//);
  assert.doesNotMatch(home, /How I operate|A good place to start|2 builds/);
});

test("claims use the agreed wording everywhere", () => {
  for (const path of [...built, "archive.html", "llms.txt"]) {
    assert.doesNotMatch(read(path), /associated with|fee-incentive portfolio|annualized|targeted ASIN/i, path);
  }
  const home = read("index.html");
  assert.ok(home.includes("171% more products"));
  assert.ok(home.includes("41% higher sales"));
});

test("the recruiter assistant is not loaded or injected", () => {
  for (const path of topHtml) assert.doesNotMatch(read(path), /recruiter-assistant\.(?:js|css)/, path);
  const worker = join(root, "../worker.js");
  if (existsSync(worker)) {
    const fetchHandler = readFileSync(worker, "utf8").split("export default")[1];
    assert.doesNotMatch(fetchHandler, /injectRecruiterAssistant\(/);
  }
});

test("the downloadable resume was generated from the current resume content", () => {
  const expected = createHash("sha256").update(read("content/resume.json")).digest("hex");
  assert.equal(read("downloads/resume.sha256").trim(), expected, "Run npm run resume:pdf");
  assert.ok(existsSync(join(root, "downloads/Nitish_Prasad_Resume.pdf")));
});

test("AI OS is an unlinked, noindex stub", () => {
  assert.match(read("enterprise-ai-platform.html"), /<meta name="robots" content="noindex/);
  for (const path of topHtml.filter((p) => p !== "enterprise-ai-platform.html")) {
    assert.doesNotMatch(read(path), /href="[^"]*enterprise-ai-platform/, path);
  }
});

test("Amplify uses the case template with no reconstructed media", () => {
  const page = read("project-amplify.html");
  assert.doesNotMatch(page, /amplify-workflow\.svg|Illustrative reconstruction|>0\d \//);
  for (const heading of ["The problem", "Why it mattered", "What I did", "What went wrong", "Proof"]) {
    assert.ok(page.includes(`>${heading}</h2>`), heading);
  }
});

test("seller fees folds into home and the old footer links are gone", () => {
  assert.ok(!existsSync(join(root, "project-seller-incentives.html")));
  const sitemap = read("sitemap.xml");
  assert.doesNotMatch(sitemap, /project-seller-incentives|enterprise-ai-platform/);
  for (const path of topHtml) {
    assert.doesNotMatch(read(path), />\s*(?:AI Platform|All work)\s*</, path);
    assert.doesNotMatch(read(path), /href="[^"#]*project-seller-incentives/, path);
  }
});
