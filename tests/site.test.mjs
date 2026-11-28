import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (path) => readFileSync(join(root, path), "utf8");
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const topHtml = readdirSync(root).filter((name) => name.endsWith(".html"));
const built = ["index.html", "project-amplify.html", "project-sproutroute.html", "project-sproutmath.html", "project-seller-incentives.html", "project-customer-insights.html", "resume.html", "about.html", "enterprise-ai-platform.html"];

test("committed pages match content/*.json", () => {
  const result = spawnSync(process.execPath, [join(root, "scripts/build-site.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("home answers who, what, and proof, and drops the old sections", () => {
  const home = read("index.html");
  assert.equal(text(home.match(/<h1[^>]*>(.*?)<\/h1>/s)[1]), "I own the strategy and build 0→1 products");
  assert.ok(home.includes("$40M"));
  assert.ok(home.includes("45 → 5"));
  assert.ok(home.includes('id="seller-programs"'));
  assert.ok(home.includes('id="work"'));
  assert.match(home, /class="stage stage-home"/);
  assert.match(home, /id="twin-panel"/);
  assert.doesNotMatch(home, /How I operate|A good place to start|2 builds/);
});

test("claims use the agreed wording everywhere", () => {
  for (const path of [...built, "archive.html", "llms.txt"]) {
    assert.doesNotMatch(read(path), /associated with|fee-incentive portfolio|annualized|targeted ASIN/i, path);
  }
  const sellerCase = read("project-seller-incentives.html");
  assert.ok(sellerCase.includes("171% higher"));
  assert.ok(sellerCase.includes("product-level sales"));
  for (const path of [...built, "llms.txt", "recruiter-assistant.js"]) {
    assert.doesNotMatch(read(path), /\$16B|more products|free cash flow|Jun 2025 –|June 2025–|seven launched programs|80% pitch rate|10\+ years/i, path);
  }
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

test("project pages identify themselves in one H1 and the opening sentence", () => {
  const projects = new Map([
    ["project-amplify.html", "Amplify"],
    ["project-sproutroute.html", "SproutRoute"],
    ["project-sproutmath.html", "Sprout Math"],
    ["project-seller-incentives.html", "Seller Incentives"],
    ["project-customer-insights.html", "Customer and Competitive Insights"],
    ["project-llm-gateway.html", "LLM Gateway"],
    ["project-graphrag.html", "GraphRAG Ontology Workbench"],
    ["project-agent-observability.html", "Agent Runtime Observability"],
    ["project-redteam-harness.html", "Automated Red-Team Release Gate"],
    ["project-multi-agent-orchestrator.html", "Multi-Agent Orchestrator"],
    ["ai-eval-control-tower.html", "AI Eval Control Tower"],
    ["project-rag-pipeline.html", "RAG Pipeline with Guardrails"],
    ["project-ai-safety.html", "AI Safety Audit Tool"],
  ]);
  for (const [path, name] of projects) {
    const page = read(path);
    const h1 = [...page.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
    assert.equal(h1.length, 1, path);
    assert.ok(text(h1[0][1]).startsWith(`${name} — `), path);
    const lead = page.match(/<p class="(?:case-lede|case-summary)(?: [^"]*)?"[^>]*>([^<]+)<\/p>/);
    assert.ok(lead?.[1].startsWith(`${name} is a `) || lead?.[1].startsWith(`${name} is an `), path);
  }
});

test("home and about publish the same Person identity", () => {
  for (const path of ["index.html", "about.html"]) {
    const page = read(path);
    const json = page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    assert.ok(json, path);
    const person = JSON.parse(json);
    assert.equal(person["@type"], "Person");
    assert.equal(person.name, "Nitish Prasad");
    assert.equal(person.jobTitle, "Senior Product Manager");
    assert.equal(person.worksFor.name, "Amazon");
    assert.deepEqual(person.sameAs, ["https://www.linkedin.com/in/nitishprasad/", "https://github.com/prasadnitish", "https://www.nitishprasad.com"]);
  }
});

test("llms.txt covers every indexable sitemap URL", () => {
  const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const lines = read("llms.txt").split("\n");
  assert.ok(lines.length < 100);
  for (const url of urls) {
    assert.ok(lines.some((line) => line.startsWith(`- ${url} — `)), url);
    const pathname = new URL(url).pathname;
    const file = pathname === "/" ? "index.html" : pathname.endsWith("/") ? `${pathname.slice(1)}index.html` : `${pathname.slice(1)}.html`;
    assert.ok(existsSync(join(root, file)), url);
    const page = read(file);
    assert.match(page, /<title>[^<]+<\/title>/, file);
    assert.equal([...page.matchAll(/<h1\b/g)].length, 1, file);
    assert.ok(page.includes(`<link rel="canonical" href="${url}"`), file);
  }
  assert.doesNotMatch(read("llms.txt"), /enterprise-ai-platform/);
});

test("seller incentives has its own page and no Worker redirect", () => {
  const page = read("project-seller-incentives.html");
  assert.equal(text(page.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1]), "Seller Incentives — Amazon seller fee programs");
  assert.match(page, /Value-Based Incentive Program delivered 171% higher product-level sales/);
  assert.match(page, /\$40M in incremental sales/);
  assert.match(read("index.html"), /href="project-seller-incentives.html"/);
  const worker = read("../worker.js");
  assert.doesNotMatch(worker, /url\.pathname === "\/project-seller-incentives"/);
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /project-seller-incentives/);
  assert.doesNotMatch(sitemap, /enterprise-ai-platform/);
  for (const path of topHtml) {
    assert.doesNotMatch(read(path), />\s*(?:AI Platform|All work)\s*</, path);
  }
});
