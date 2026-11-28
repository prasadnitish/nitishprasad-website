// Renders the recruiter-facing pages from content/*.json.
//   node scripts/build-site.mjs          write the pages
//   node scripts/build-site.mjs --check  fail if committed pages differ from content
import { createHash } from "node:crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { about, caseStudy, home, resume, stub } from "./templates.mjs";

import { twinCorpus } from "./twin-corpus.mjs";
import { hub } from "./collection-hubs.mjs";
import { labs, evalKit, twinLab } from "./labs.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const load = (name) => JSON.parse(readFileSync(join(root, "content", `${name}.json`), "utf8"));
const version = (file) => createHash("sha256").update(readFileSync(join(root, file))).digest("hex").slice(0, 10);

const content = Object.fromEntries(
  ["collections", "home", "resume", "amplify", "seller-incentives", "customer-insights", "sproutroute", "sproutmath", "sproutcrew", "about", "ai-os"].map((name) => [name, load(name)]),
);
const ctx = {
  exists: (src) => Boolean(src) && existsSync(join(root, src)),
  editorialVersion: version("editorial.css"),
  editorialJsVersion: version("editorial.js"),
  cssVersion: version("site.css"),
  jsVersion: version("site.js"),
  // Case-study order for "Case study X of Y" and the next-case panel.
  caseOrder: ["amplify", "seller-incentives", "customer-insights", "sproutroute", "sproutmath", "sproutcrew"].map((key) => ({
    slug: content[key].slug, name: content[key].name, line: content[key].tile?.line || content[key].headline,
  })),
};

const passages = twinCorpus(content);
const facts = load("twin-facts");
const ids = new Set();
for (const fact of facts) {
  if (!fact.questions?.length || ids.has(fact.id) ||
      !passages.some(row => row.text === fact.text && row.href === fact.href && row.label === fact.label)) {
    throw new Error("Review the twin fact and its public source: " + fact.id);
  }
  ids.add(fact.id);
}

const pages = {
  "assets/editorial/twin-facts.json": JSON.stringify(facts) + "\n",
  "work/index.html": hub(content.collections.find(g => g.title === "Work"), ctx),
  "build/index.html": hub(content.collections.find(g => g.title === "Build"), ctx),
  "assets/editorial/passages.json": JSON.stringify(passages) + "\n",
  "labs/index.html": labs(facts, ctx),
  "labs/eval-kit/index.html": evalKit(ctx),
  "labs/digital-twin/index.html": twinLab(facts, ctx),
  "index.html": home(content, ctx),
  "project-amplify.html": caseStudy(content.amplify, ctx),
  "project-sproutroute.html": caseStudy(content.sproutroute, ctx),
  "project-sproutmath.html": caseStudy(content.sproutmath, ctx),
  "project-sproutcrew.html": caseStudy(content.sproutcrew, ctx),
  "project-seller-incentives.html": caseStudy(content["seller-incentives"], ctx),
  "project-customer-insights.html": caseStudy(content["customer-insights"], ctx),
  "resume.html": resume(content.resume, ctx),
  "about.html": about(content.about, content.resume, ctx),
  "enterprise-ai-platform.html": stub(content["ai-os"], ctx),
};

if (process.argv.includes("--check")) {
  const stale = Object.entries(pages).filter(([file, html]) =>
    !existsSync(join(root, file)) || readFileSync(join(root, file), "utf8") !== html);
  if (stale.length) {
    console.error(`Out of date: ${stale.map(([file]) => file).join(", ")}. Run npm run build.`);
    process.exit(1);
  }
  console.log(`${Object.keys(pages).length} generated pages match content.`);
} else {
  for (const [file, html] of Object.entries(pages)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), html);
  }
  console.log(`Wrote ${Object.keys(pages).join(", ")}`);
}
