// Renders the recruiter-facing pages from content/*.json.
//   node scripts/build-site.mjs          write the pages
//   node scripts/build-site.mjs --check  fail if committed pages differ from content
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { about, caseStudy, home, resume, stub } from "./templates.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const load = (name) => JSON.parse(readFileSync(join(root, "content", `${name}.json`), "utf8"));
const version = (file) => createHash("sha256").update(readFileSync(join(root, file))).digest("hex").slice(0, 10);

const content = Object.fromEntries(
  ["home", "resume", "amplify", "sproutroute", "sproutmath", "sproutcrew", "seller-incentives", "about", "ai-os"].map((name) => [name, load(name)]),
);
const ctx = {
  exists: (src) => Boolean(src) && existsSync(join(root, src)),
  cssVersion: version("site.css"),
  jsVersion: version("site.js"),
  // Case-study order for "Case study 2 of 4" and the next-case panel.
  caseOrder: ["amplify", "seller-incentives", "sproutroute", "sproutmath"].map((key) => ({
    slug: content[key].slug, name: content[key].name, line: content[key].tile?.line || content[key].headline,
  })),
};

const pages = {
  "index.html": home(content, ctx),
  "project-amplify.html": caseStudy(content.amplify, ctx),
  "project-sproutroute.html": caseStudy(content.sproutroute, ctx),
  "project-sproutmath.html": caseStudy(content.sproutmath, ctx),
  "project-sproutcrew.html": caseStudy(content.sproutcrew, ctx),
  "project-seller-incentives.html": caseStudy(content["seller-incentives"], ctx),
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
  for (const [file, html] of Object.entries(pages)) writeFileSync(join(root, file), html);
  console.log(`Wrote ${Object.keys(pages).join(", ")}`);
}
