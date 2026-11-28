// Builds /writing/ from the Markdown in ../writing/<series>/ (sources live outside the served folder).
//   node scripts/build-writing.mjs                 pages for published parts; updates sitemap.xml and llms.txt
//   node scripts/build-writing.mjs --drafts        every part, with a Draft banner and noindex (local preview only)
//   node scripts/build-writing.mjs --export        pages, then writing/<series>/export/<slug>.docx and <slug>.paste.html
//        [--base-url https://www.nitishprasad.com] absolute image URLs in the paste file (for pasting after deploy)
//   node scripts/build-writing.mjs --plain <slug|pressmaster id>  print the body as plain text, figures as [Figure 1.1: caption.]
//   --src <dir> --out <dir>                        other source and output folders (tests); skips sitemap and llms.txt
// Needs pandoc. --export also needs Google Chrome (tables become PNGs) and zip/unzip (first reference.docx).
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { contactSection, esc, layout, more, section, stage } from "./templates.mjs";

const SITE = "https://www.nitishprasad.com";
const PANDOC = existsSync("/opt/homebrew/bin/pandoc") ? "/opt/homebrew/bin/pandoc" : "pandoc";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FONTS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500&display=swap";

const site = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const SRC = resolve(opt("--src") || join(site, "../writing"));
const OUT = resolve(opt("--out") || join(site, "writing"));
const DRAFTS = args.includes("--drafts");
const BASE = opt("--base-url")?.replace(/\/+$/, "");
if (BASE && !/^https:\/\/[^/]+$/.test(BASE)) throw new Error("--base-url must look like https://www.nitishprasad.com");

const hash = (file) => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 10);
const ctx = { editorialJsVersion: hash(join(site, "editorial.js")), cssVersion: hash(join(site, "site.css")), jsVersion: hash(join(site, "site.js")) };
const writingCss = `writing.css?v=${hash(join(site, "writing.css"))}`;
const pandoc = (input, flags) => execFileSync(PANDOC, flags, { input, encoding: "utf8", maxBuffer: 64 << 20 });
const warn = (msg) => console.warn(`warning: ${msg}`);
const fmtDate = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) : "");
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const textOf = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/* ---------------- sources ---------------- */

// Minimal front matter: one `key: value` per line, optional quotes, optional trailing # comment.
function parseArticle(file) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${file}: no front matter`);
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([\w-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith('"')) v = JSON.parse(v.slice(0, v.lastIndexOf('"') + 1));
    else if (v.startsWith("'")) v = v.slice(1, v.lastIndexOf("'")).replace(/''/g, "'");
    else v = v.replace(/\s+#.*$/, "");
    meta[kv[1]] = v;
  }
  return { meta, body: m[2] };
}

function loadSeries(dir) {
  const series = JSON.parse(readFileSync(join(dir, "series.json"), "utf8"));
  const altFile = join(dir, "figures/alt-text.json");
  const alt = existsSync(altFile) ? JSON.parse(readFileSync(altFile, "utf8")) : {};
  const parts = series.parts.map((p) => {
    const file = join(dir, p.file);
    if (!existsSync(file)) return { ...p, title: p.title || `Part ${p.part}`, status: "planned" };
    const { meta, body } = parseArticle(file);
    if (meta.slug && meta.slug !== p.slug) throw new Error(`${p.file}: slug "${meta.slug}" does not match series.json "${p.slug}"`);
    const part = { ...meta, ...p, body };
    if (part.status === "published") {
      for (const key of ["title", "description", "date"]) if (!part[key]) throw new Error(`${p.file}: published parts need ${key}`);
    }
    return part;
  }).sort((a, b) => a.part - b.part);
  return { ...series, dir, alt, parts };
}

const allSeries = existsSync(SRC)
  ? readdirSync(SRC, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(SRC, d.name, "series.json"))).map((d) => loadSeries(join(SRC, d.name)))
  : [];
const isLive = (p) => p.status === "published" || (DRAFTS && Boolean(p.body));
const liveSeries = allSeries.filter((s) => s.parts.some(isLive));

/* ---------------- figures and tables ---------------- */

const FIGURE = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;

function figureInfo(series, caption, src) {
  const id = basename(src).replace(/\.\w+$/, "");
  const label = caption.match(/^(Figure\s+[\d.]*\d)\.?\s*([\s\S]*)$/);
  const alt = series.alt[id] ?? series.alt[id.match(/^fig-\d+-\d+/)?.[0]];
  return {
    id, src, caption,
    label: label ? label[1] : "", text: label ? label[2] : caption,
    alt: typeof alt === "string" ? alt : alt?.alt || "",
    svg: join(series.dir, src),
    pngName: `${id}@2x.png`,
    png: join(series.dir, src.replace(/(^|\/)svg\//, "$1png/").replace(/\.svg$/, "@2x.png")),
  };
}

// Swap each figure line for a placeholder paragraph; pandoc renders the rest.
function markdownToHtml(series, body) {
  const figures = [];
  const md = body.split("\n").map((line) => {
    const m = line.match(FIGURE);
    if (!m) return line;
    figures.push(figureInfo(series, m[1], m[2]));
    return `FIGUREPLACEHOLDER${figures.length - 1}`;
  }).join("\n");
  const html = pandoc(md, ["-f", "markdown-implicit_figures", "-t", "html5", "--wrap=none"]);
  return { html, figures };
}

// Inline an SVG so it uses the page fonts: ids get a per-figure prefix, <style> is nested under the figure,
// and the root gets role="img", a name from the caption and a <desc> from alt-text.json.
function inlineSvg(f) {
  const p = `${f.id}-`;
  let svg = readFileSync(f.svg, "utf8").replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, "").trim();
  const pre = (id) => (id.startsWith(p) ? id : p + id);
  svg = svg.replace(/\bid="([^"]+)"/g, (_, id) => `id="${pre(id)}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${pre(id)})`)
    .replace(/((?:xlink:)?href)="#([^"]+)"/g, (_, attr, id) => `${attr}="#${pre(id)}"`)
    .replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_, attrs, css) => {
      const rules = css.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/@import[^;]*;/g, "").replace(/@font-face\s*{[^}]*}/g, "");
      return `<style${attrs}>#${f.id} svg{${rules}}</style>`;
    });
  return svg.replace(/<svg\b([^>]*)>/, (_, attrs) => {
    let a = attrs.replace(/\s(?:role|aria-[\w-]+|focusable)="[^"]*"/g, "");
    if (!/viewBox=/.test(a)) {
      const w = a.match(/\swidth="([\d.]+)/)?.[1], h = a.match(/\sheight="([\d.]+)/)?.[1];
      if (w && h) a += ` viewBox="0 0 ${w} ${h}"`;
    }
    a = a.replace(/\s(?:width|height)="[^"]*"/g, "");
    // Reuse the SVG's own <desc> when it has one; otherwise add one from alt-text.json.
    const own = svg.match(/<desc\b[^>]*\bid="([^"]+)"/)?.[1];
    const desc = !own && f.alt ? `<desc id="${p}desc">${esc(f.alt)}</desc>` : "";
    const describedBy = own || (desc ? `${p}desc` : "");
    return `<svg${a} role="img" focusable="false" aria-labelledby="${f.id}-cap"${describedBy ? ` aria-describedby="${describedBy}"` : ""}>${desc}`;
  });
}

function figureHtml(f) {
  // On a phone the 1200px figure renders about 340px wide, so link the 2x PNG for zooming.
  const zoom = existsSync(f.png) ? ` <a class="fig-zoom" href="img/${esc(f.pngName)}">Open full size</a>` : "";
  const cap = `<figcaption id="${f.id}-cap">${f.label ? `<span class="fig-no">${esc(f.label)}</span> ` : ""}${esc(f.text)}${zoom}</figcaption>`;
  if (existsSync(f.svg)) return `<figure class="fig" id="${f.id}">${inlineSvg(f)}${cap}</figure>`;
  if (!DRAFTS) throw new Error(`Missing figure ${f.svg}`);
  warn(`figure not generated yet: ${f.src}`);
  return `<figure class="fig" id="${f.id}"><p class="fig-pending">Figure not generated yet: ${esc(f.src)}</p>${cap}</figure>`;
}

// pandoc's tables, read back as rows of cells. A column whose body cells are all numbers is "num".
function parseTable(inner) {
  const rows = [...inner.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<(t[hd])\b([^>]*)>([\s\S]*?)<\/\1>/g)].map((c) => ({ head: c[1] === "th", html: c[3].trim(), right: /text-align:\s*right/.test(c[2]) })));
  const head = rows[0]?.every((c) => c.head) ? rows.shift() : [];
  const num = (head.length ? head : rows[0] || []).map((_, i) =>
    rows.every((r) => /^[-+−]?[$£€]?[\d.,]+(%|x| ?mi)?$/.test(textOf(r[i]?.html || ""))) || rows.some((r) => r[i]?.right));
  return { head, rows, num };
}

const tableHtml = ({ head, rows, num }) => `<table>${head.length ? `<thead><tr>${head.map((c, i) => `<th scope="col"${num[i] ? ' class="num"' : ""}>${c.html}</th>`).join("")}</tr></thead>` : ""}<tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${num[i] ? ' class="num"' : ""}>${c.html}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

// "Group: Outcome; Lines: 17. Group: Trajectory; ..." so a table image still reads as data.
const tableAlt = ({ head, rows }) => `Table. ${rows.map((r) => r.map((c, i) => (head[i] ? `${textOf(head[i].html)}: ` : "") + textOf(c.html).replace(/\.$/, "")).join("; ")).join(". ")}.`;

function tables(html) {
  const found = [];
  const out = html.replace(/<table\b[^>]*>([\s\S]*?)<\/table>/g, (_, inner) => {
    const t = parseTable(inner);
    found.push(t);
    return `TABLEPLACEHOLDER${found.length - 1}`;
  });
  return { html: out, tables: found };
}

/* ---------------- pages ---------------- */

const seriesUrl = (s) => `/writing/${s.slug}/`;
const partUrl = (s, p) => `/writing/${s.slug}/${p.slug}/`;
const kicker = (s, p) => `Part ${p.part} of ${s.parts.length} · ${s.title}`;
const words = (md) => md.split("\n").filter((l) => !FIGURE.test(l)).join(" ").replace(/[|#*_>`[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
const draftBanner = () => (DRAFTS ? `<p class="draft-banner" role="note">Draft preview built with --drafts. Not for deploy.</p>` : "");
const minutesOf = (p) => Math.max(1, Math.round(words(p.body) / 230));
const when = (p) => (p.status === "published" ? `<time datetime="${esc(p.date)}">${fmtDate(p.date)}</time>` : p.date ? `Coming ${fmtDate(p.date)}` : "Coming soon");

function writePage(path, html) {
  mkdirSync(join(OUT, path), { recursive: true });
  writeFileSync(join(OUT, path, "index.html"), html);
}

function pageMeta(title, description, path, extra = {}) {
  return { title, description, path, noindex: DRAFTS, styles: [`${"../".repeat(path.split("/").length - 2)}${writingCss}`], ...extra };
}

// One row per part. Only live parts link; the current part is marked. `long` adds the summary and reading time.
function partsList(s, { current, base, long = false }) {
  return `<ol class="parts">${s.parts.map((p) => {
    const name = isLive(p)
      ? `<a href="${base}${p.slug}/"${p === current ? ' aria-current="page"' : ""}>${esc(p.title)}</a>`
      : `<span>${esc(p.title)}</span>`;
    const time = long && isLive(p) ? `<span class="pr">${minutesOf(p)} min read</span>` : "";
    return `<li${p === current ? " data-current" : ""}><p class="pn">Part ${p.part}</p><div><p class="pt">${name}</p>${long && p.description ? `<p class="pd">${esc(p.description)}</p>` : ""}</div><p class="pw">${when(p)}${time}</p></li>`;
  }).join("")}</ol>`;
}

const latestDate = (s) => s.parts.filter(isLive).map((p) => p.date || "").sort().at(-1) || "";

// "2 of 5 parts out · Part 3 on November 23, 2026"
function seriesStatus(s) {
  const out = s.parts.filter(isLive).length;
  const next = s.parts.find((p) => !isLive(p));
  const upcoming = next ? ` · Part ${next.part} ${next.date ? `on ${fmtDate(next.date)}` : "coming soon"}` : " · complete";
  return `${out} of ${s.parts.length} parts out${upcoming}`;
}

function articlePage(s, p) {
  const { html: raw, figures } = markdownToHtml(s, p.body);
  const { html, tables: found } = tables(raw);
  const body = html
    .replace(/<p>FIGUREPLACEHOLDER(\d+)<\/p>/g, (_, i) => figureHtml(figures[i]))
    .replace(/TABLEPLACEHOLDER(\d+)/g, (_, i) => `<div class="table-wrap" role="region" tabindex="0" aria-label="Table ${Number(i) + 1}">${tableHtml(found[i])}</div>`);

  const live = s.parts.filter(isLive);
  const idx = live.indexOf(p);
  const [prev, next] = [live[idx - 1], live[idx + 1]];
  const turn = (q, rel) => `<a class="turn" rel="${rel}" href="../${q.slug}/"><span class="k">${rel === "prev" ? "Previous" : "Next"}, part ${q.part}</span><span class="t">${esc(q.title)}</span></a>`;
  const pager = prev || next ? `<div class="pager">${prev ? turn(prev, "prev") : ""}${next ? turn(next, "next") : ""}</div>` : "";

  const url = `${SITE}${partUrl(s, p)}`;
  const social = p.social_image && existsSync(join(s.dir, p.social_image)) ? basename(p.social_image) : "";
  if (!social && !DRAFTS) throw new Error(`${p.file}: social_image ${p.social_image || "(unset)"} not found`);
  const image = social ? `${SITE}${partUrl(s, p)}${social}` : `${SITE}/og-default.png`;
  const minutes = minutesOf(p);
  const page = pageMeta(`${p.title} | Nitish Prasad`, p.description || "", partUrl(s, p), { ogType: "article", ogImage: image.slice(SITE.length + 1) });
  const head = `<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description || "")}">
<meta name="twitter:image" content="${esc(image)}">
${p.status === "published" ? `<meta property="article:published_time" content="${esc(p.date)}">\n` : ""}`;
  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.description,
    datePublished: p.date, image, url, mainEntityOfPage: url,
    author: { "@type": "Person", name: "Nitish Prasad", url: SITE },
    isPartOf: { "@type": "CreativeWorkSeries", name: s.title, url: `${SITE}${seriesUrl(s)}` }, position: p.part,
  }).replace(/</g, "\\u003c")}</script>\n`;

  const hero = stage({
    crumb: `${draftBanner()}<nav class="crumb fade" style="--d:100ms" aria-label="Breadcrumb"><a href="../../">Writing</a><a href="../">${esc(kicker(s, p))}</a></nav>`,
    title: `<span class="h1-name" data-split>${esc(p.title)}</span>`,
    after: `${p.description ? `<p class="lede fade" style="--d:600ms">${esc(p.description)}</p>` : ""}
    <dl class="meta fade" style="--d:800ms"><div><dt>${p.status === "published" ? "Published" : "Planned"}</dt><dd>${when(p)}</dd></div><div><dt>Reading time</dt><dd>${minutes} min</dd></div><div><dt>Series</dt><dd><a href="../">Part ${p.part} of ${s.parts.length}</a></dd></div></dl>`,
  });
  const main = `<main id="main" class="writing">
<article aria-labelledby="hero-title">
${hero}
<div class="sec article-sec">
  <div class="wrap article-body">
${body}
  </div>
</div>
</article>
<section class="sec sec-alt" aria-labelledby="series-title">
  <div class="wrap sec-grid">
    <div class="rail"><div class="sec-head"><p class="sec-no">The series</p><h2 id="series-title">${esc(s.title)}</h2></div></div>
    <nav class="sec-body" aria-labelledby="series-title">${partsList(s, { current: p, base: "../" })}${pager}</nav>
  </div>
</section>
</main>`;
  writePage(join(s.slug, p.slug), layout(page, ctx, main, { current: "writing", root: "../../../", head, jsonld }));
  copyAssets(s, p, figures, social);
  return { figures, tables: found };
}

function copyAssets(s, p, figures, social) {
  const dir = join(OUT, s.slug, p.slug);
  if (social) copyFileSync(join(s.dir, p.social_image), join(dir, social));
  mkdirSync(join(dir, "img"), { recursive: true });
  for (const f of figures) if (existsSync(f.png)) copyFileSync(f.png, join(dir, "img", f.pngName));
  const exported = join(s.dir, "export/img", p.slug);
  if (existsSync(exported)) for (const t of readdirSync(exported).filter((n) => /^table-\d+\.png$/.test(n))) copyFileSync(join(exported, t), join(dir, "img", t));
}

function seriesPage(s) {
  const page = pageMeta(`${s.title} | Writing | Nitish Prasad`, s.description, seriesUrl(s));
  const first = s.parts.find(isLive);
  const hero = stage({
    crumb: `${draftBanner()}<nav class="crumb fade" style="--d:100ms" aria-label="Breadcrumb"><a href="../">Writing</a><span>A series in ${s.parts.length} parts</span></nav>`,
    title: `<span class="h1-name" data-split>${esc(s.title)}</span>`,
    after: `<p class="lede fade" style="--d:600ms">${esc(s.description)}</p>`,
  });
  const main = `<main id="main" class="writing">
${hero}
${section(1, "parts-title", "Parts", `${partsList(s, { base: "", long: true })}${first ? `<p class="more-wrap">${more({ label: `Start with part ${first.part}`, href: `${first.slug}/` })}</p>` : ""}`)}
</main>`;
  writePage(s.slug, layout(page, ctx, main, { current: "writing", root: "../../" }));
}

function indexPage() {
  const page = pageMeta("Writing | Nitish Prasad", "Long-form articles on building and evaluating AI products, with the evidence behind each claim.", "/writing/");
  const hero = stage({
    crumb: draftBanner(),
    title: `<span class="h1-name" data-split>Writing</span>`,
    after: `<p class="lede fade" style="--d:600ms">${esc(page.description)}</p>`,
  });
  // Start here: the newest published part, and part 1 of its series for readers who are new to it.
  const live = liveSeries.flatMap((s) => s.parts.filter(isLive).map((p) => [s, p]));
  const [ls, lp] = live.reduce((a, b) => ((b[1].date || "") > (a[1].date || "") || ((b[1].date || "") === (a[1].date || "") && b[1].part > a[1].part) ? b : a));
  const first = ls.parts.find(isLive);
  const illustration = lp.body?.split("\n").map(line => line.match(FIGURE)).find(Boolean);
  const figure = illustration && figureInfo(ls, illustration[1], illustration[2]);
  const leadImage = figure && existsSync(figure.png) ? `<img class="essay-figure" src="${ls.slug}/${lp.slug}/img/${esc(figure.pngName)}" alt="${esc(figure.alt || figure.text)}" loading="lazy">` : "";
  const start = `<article class="latest">${leadImage}
  <header><p class="latest-k">Latest · Part ${lp.part} of ${ls.parts.length} · ${esc(ls.title)}</p><h3><a href="${ls.slug}/${lp.slug}/">${esc(lp.title)}</a></h3></header>
  ${lp.description ? `<p>${esc(lp.description)}</p>` : ""}
  <p class="latest-m">${when(lp)} · ${minutesOf(lp)} min read</p>
  ${more({label:"Read the article",href:`${ls.slug}/${lp.slug}/`})}
</article>${first !== lp ? `<p class="more-wrap">${more({ label: `New to the series? Start with part ${first.part}`, href: `${ls.slug}/${first.slug}/` })}</p>` : ""}`;

  // Contents: one group per series, newest series first, every part in order.
  const ordered = liveSeries.toSorted((a, b) => latestDate(b).localeCompare(latestDate(a)));
  const jump = ordered.length > 1 ? `<nav class="toc-jump" aria-label="Series"><ul>${ordered.map((s) => `<li><a href="#series-${s.slug}">${esc(s.title)}</a></li>`).join("")}</ul></nav>` : "";
  const groups = ordered.map((s) => `<section class="toc-series" aria-labelledby="series-${s.slug}">
  <header><h3 id="series-${s.slug}"><a href="${s.slug}/">${esc(s.title)}</a></h3><p class="toc-status">${seriesStatus(s)}</p></header>
  <p class="series-d">${esc(s.description)}</p>
  ${partsList(s, { base: `${s.slug}/`, long: true })}
</section>`).join("\n");

  const main = `<main id="main" class="writing">
${hero}
${section(1, "start-title", "Start here", start)}
${section(2, "contents-title", "Contents", `${jump}${groups}`, { cls: "sec-alt" })}
${contactSection(3, { root: "../" })}
</main>`;
  writePage("", layout(page, ctx, main, { current: "writing", root: "../" }));
}

// The writing block in sitemap.xml and llms.txt is generated; everything else in those files is hand-kept.
function updateIndexes(entries) {
  const sitemapFile = join(site, "sitemap.xml");
  const block = entries.length
    ? `  <!-- writing:start (generated by scripts/build-writing.mjs) -->\n${entries.map((e) => `  <url><loc>${SITE}${e.path}</loc><lastmod>${e.date}</lastmod><changefreq>monthly</changefreq><priority>${e.priority}</priority></url>`).join("\n")}\n  <!-- writing:end -->\n`
    : "";
  const sitemap = readFileSync(sitemapFile, "utf8").replace(/ {2}<!-- writing:start[\s\S]*?<!-- writing:end -->\n/, "");
  writeFileSync(sitemapFile, sitemap.replace("</urlset>", `${block}</urlset>`));
  const llmsFile = join(site, "llms.txt");
  const llms = readFileSync(llmsFile, "utf8").replace(/\n## Writing\n[\s\S]*?(?=\n## |$)/, "").replace(/\n*$/, "\n");
  writeFileSync(llmsFile, entries.length ? `${llms}\n## Writing\n\n${entries.map((e) => `- ${SITE}${e.path} — ${e.line}`).join("\n")}\n` : llms);
}

/* ---------------- exports ---------------- */

const REFERENCE = join(SRC, "reference.docx");

// Arial, black bold headings, a gray header band and light row rules on tables, plain gray captions.
function makeReferenceDocx() {
  const dir = mkdtempSync(join(tmpdir(), "refdocx-"));
  execFileSync(PANDOC, ["-o", join(dir, "default.docx"), "--print-default-data-file", "reference.docx"]);
  execFileSync("unzip", ["-q", "default.docx", "-d", "x"], { cwd: dir });
  const edit = (file, fn) => writeFileSync(join(dir, "x", file), fn(readFileSync(join(dir, "x", file), "utf8")));
  edit("word/theme/theme1.xml", (s) => s.replace(/<a:latin typeface="[^"]*"[^>]*\/>/g, '<a:latin typeface="Arial" panose="020B0604020202020204"/>'));
  edit("word/styles.xml", (s) => s
    .replace(/<w:rFonts [^>]*Theme="[^"]*"[^>]*\/>/g, '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial" />')
    .replace(/(w:styleId="Normal">\s*<w:name w:val="Normal" \/>\s*<w:qFormat \/>)/, '$1<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial" /><w:sz w:val="22" /><w:szCs w:val="22" /></w:rPr>')
    .replace(/(<w:docDefaults>[\s\S]*?)<w:sz w:val="24" \/>\s*<w:szCs w:val="24" \/>/, '$1<w:sz w:val="22" /><w:szCs w:val="22" />')
    .replace(/<w:color w:val="0F4761" w:themeColor="accent1"\s+w:themeShade="BF" \/>/g, '<w:b /><w:color w:val="0A0A0A" />')
    .replace(/<w:color w:val="4F81BD" w:themeColor="accent1" \/>/g, '<w:color w:val="0A0A0A" /><w:u w:val="single" />')
    .replace(/(w:styleId="Title">[\s\S]*?)<w:jc w:val="center" \/>/, "$1")
    .replace(/(w:styleId="Caption">[\s\S]*?)<w:rPr>\s*<w:i \/>\s*<\/w:rPr>/, '$1<w:rPr><w:color w:val="595959" /><w:sz w:val="18" /><w:szCs w:val="18" /></w:rPr>')
    .replace(/<w:style w:type="table" w:default="1" w:styleId="Table">[\s\S]*?<\/w:style>/, `<w:style w:type="table" w:default="1" w:styleId="Table">
    <w:name w:val="Table" /><w:basedOn w:val="TableNormal" /><w:qFormat />
    <w:pPr><w:spacing w:before="60" w:after="60" /></w:pPr>
    <w:rPr><w:sz w:val="20" /><w:szCs w:val="20" /></w:rPr>
    <w:tblPr>
      <w:tblInd w:w="0" w:type="dxa" />
      <w:tblBorders><w:bottom w:val="single" w:sz="4" w:space="0" w:color="D2D2D0" /><w:insideH w:val="single" w:sz="4" w:space="0" w:color="D2D2D0" /></w:tblBorders>
      <w:tblCellMar><w:top w:w="60" w:type="dxa" /><w:left w:w="108" w:type="dxa" /><w:bottom w:w="60" w:type="dxa" /><w:right w:w="108" w:type="dxa" /></w:tblCellMar>
    </w:tblPr>
    <w:tblStylePr w:type="firstRow">
      <w:rPr><w:b /></w:rPr>
      <w:tcPr><w:tcBorders><w:bottom w:val="single" w:sz="8" w:space="0" w:color="0A0A0A" /></w:tcBorders><w:shd w:val="clear" w:color="auto" w:fill="F3F3F1" /><w:vAlign w:val="bottom" /></w:tcPr>
    </w:tblStylePr>
  </w:style>`));
  rmSync(REFERENCE, { force: true });
  execFileSync("zip", ["-q", "-X", "-r", REFERENCE, "."], { cwd: join(dir, "x") });
  rmSync(dir, { recursive: true, force: true });
  console.log(`Wrote ${REFERENCE}`);
}

function exportDocx(s, p, file) {
  const md = p.body.split("\n").map((line) => {
    const m = line.match(FIGURE);
    if (!m) return line;
    const f = figureInfo(s, m[1], m[2]);
    if (!existsSync(f.png)) warn(`no PNG for ${f.id} in the .docx`);
    return `![${m[1]}](${f.png.slice(s.dir.length + 1)}){width=100%}`;
  }).join("\n");
  pandoc(md, ["-f", "markdown", "-t", "docx", "-o", file, "--reference-doc", REFERENCE, "--resource-path", s.dir,
    "-M", `title=${p.title}`, "-M", `subtitle=${kicker(s, p)}`, "-M", "author=Nitish Prasad", "-M", `date=${fmtDate(p.date)}`]);
}

// Tables in the figure style, 1200 CSS px wide at 2x. Chrome runs twice: once to measure, once to shoot.
function tablePng(t, file) {
  const dir = mkdtempSync(join(tmpdir(), "tablepng-"));
  const page = join(dir, "table.html");
  writeFileSync(page, `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}">
<style>
html,body{margin:0;background:#fff}
body{width:1200px;box-sizing:border-box;padding:48px 64px;font-family:Archivo,Arial,sans-serif;color:#0a0a0a;-webkit-font-smoothing:antialiased}
table{width:100%;border-collapse:collapse;font-size:24px;line-height:1.35}
th{background:#f3f3f1;font:500 22px/1.3 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.06em;text-align:left;padding:16px;vertical-align:bottom}
td{padding:16px;border-bottom:1px solid #d2d2d0;vertical-align:top}
.num{font-family:'IBM Plex Mono',monospace;text-align:right;white-space:nowrap}
code{font-family:'IBM Plex Mono',monospace}a{color:inherit}
</style>${tableHtml(t)}
<script>document.fonts.ready.then(function(){document.body.setAttribute("data-h",Math.ceil(document.body.getBoundingClientRect().height))})</script></html>`);
  // Chrome can exit non-zero after doing the work, so judge it by its output.
  const run = (extra) => spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check",
    "--force-device-scale-factor=2", "--virtual-time-budget=8000", `--user-data-dir=${join(dir, "profile")}`, ...extra, pathToFileURL(page).href],
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 60_000 }).stdout || "";
  const height = Number(run(["--window-size=1200,3000", "--dump-dom"]).match(/data-h="(\d+)"/)?.[1]);
  if (!height) throw new Error(`Could not measure table for ${file}`);
  run([`--window-size=1200,${height}`, `--screenshot=${file}`]);
  if (!existsSync(file)) throw new Error(`Chrome did not write ${file}`);
  rmSync(dir, { recursive: true, force: true });
}

function exportPaste(s, p, file) {
  const imgDir = join(s.dir, "export/img", p.slug);
  rmSync(imgDir, { recursive: true, force: true });
  mkdirSync(imgDir, { recursive: true });
  const src = (name) => (BASE ? `${BASE}${partUrl(s, p)}img/${name}` : `img/${p.slug}/${name}`);
  const { html: raw, figures } = markdownToHtml(s, p.body);
  const { html, tables: found } = tables(raw);
  found.forEach((t, i) => tablePng(t, join(imgDir, `table-${i + 1}.png`)));
  for (const f of figures) if (existsSync(f.png)) copyFileSync(f.png, join(imgDir, f.pngName));
  // The site copy, so --base-url links resolve once the site is deployed.
  const siteImg = join(OUT, s.slug, p.slug, "img");
  if (existsSync(siteImg)) found.forEach((_, i) => copyFileSync(join(imgDir, `table-${i + 1}.png`), join(siteImg, `table-${i + 1}.png`)));
  const body = html
    .replace(/<p>FIGUREPLACEHOLDER(\d+)<\/p>/g, (_, i) => {
      const f = figures[i];
      return `<figure><img src="${esc(src(f.pngName))}" alt="${esc(f.alt || f.caption)}" width="1200"><figcaption>${esc(f.caption)}</figcaption></figure>`;
    })
    .replace(/TABLEPLACEHOLDER(\d+)/g, (_, i) => `<figure><img src="${esc(src(`table-${Number(i) + 1}.png`))}" alt="${esc(tableAlt(found[i]))}" width="1200"></figure>`)
    .replace(/<h(\d) id="[^"]*">/g, "<h$1>");
  const canonical = `${SITE}${partUrl(s, p)}`;
  writeFileSync(file, `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<style>body{max-width:680px;margin:48px auto;padding:0 16px;font:18px/1.6 Georgia,serif;color:#0a0a0a}img{max-width:100%;height:auto}figure{margin:32px 0}figcaption{font:14px/1.4 Arial,sans-serif;color:#595959}.note{font:14px/1.4 Arial,sans-serif;color:#595959;border:1px dashed #d2d2d0;padding:8px 16px}</style>
</head>
<body>
<p class="note">Paste file for Medium and Substack. Copy from the title down. Images: ${BASE ? `absolute (${esc(BASE)})` : "relative (local preview only; rebuild with --base-url after deploy)"}.</p>
<h1>${esc(p.title)}</h1>
<p><em>${esc(p.description || "")}</em></p>
<p>${esc(kicker(s, p))}</p>
${body}
<p><em>Originally published at <a href="${canonical}">${canonical.replace(/^https:\/\//, "")}</a>.</em></p>
</body>
</html>
`);
}

/* ---------------- main ---------------- */

if (args.includes("--plain")) {
  const slug = opt("--plain");
  const found = allSeries.flatMap((s) => s.parts.map((p) => [s, p])).find(([, p]) => p.slug === slug || p.pressmaster_article_id === slug);
  if (!found?.[1].body) throw new Error(`No article with slug or Pressmaster id ${slug}`);
  const [, p] = found;
  const md = p.body.split("\n").map((line) => {
    const m = line.match(FIGURE);
    const label = m?.[1].match(/^(Figure\s+[\d.]*\d)\.?\s*([\s\S]*)$/);
    return m ? `\\[${label ? `${label[1]}: ${label[2]}` : m[1]}\\]` : line;
  }).join("\n");
  process.stdout.write(pandoc(md, ["-f", "markdown", "-t", "plain", "--wrap=none"]));
  process.exit(0);
}

rmSync(OUT, { recursive: true, force: true });
const built = [];
for (const s of liveSeries) {
  seriesPage(s);
  for (const p of s.parts.filter(isLive)) built.push([s, p, articlePage(s, p)]);
}
if (liveSeries.length) indexPage();
console.log(liveSeries.length ? `Wrote ${OUT}: ${built.map(([s, p]) => `${s.slug}/${p.slug}${p.status === "published" ? "" : " (draft)"}`).join(", ")}` : `No ${DRAFTS ? "" : "published "}parts; removed ${OUT}`);

if (!DRAFTS && !opt("--out") && !opt("--src")) {
  const published = built.filter(([, p]) => p.status === "published").map(([s, p]) => [s, p]);
  const latest = (list) => list.map(([, p]) => p.date).sort().at(-1);
  updateIndexes(published.length ? [
    { path: "/writing/", date: latest(published), priority: "0.7", line: "Long-form articles on building and evaluating AI products." },
    ...liveSeries.map((s) => ({ path: seriesUrl(s), date: latest(published.filter(([x]) => x === s)), priority: "0.7", line: `${s.title}: ${s.description}` })),
    ...published.map(([s, p]) => ({ path: partUrl(s, p), date: p.date, priority: "0.8", line: `${kicker(s, p)}. ${p.description}` })),
  ] : []);
}

if (args.includes("--export")) {
  if (!existsSync(REFERENCE)) makeReferenceDocx();
  for (const [s, p] of built) {
    const dir = join(s.dir, "export");
    mkdirSync(dir, { recursive: true });
    exportDocx(s, p, join(dir, `${p.slug}.docx`));
    exportPaste(s, p, join(dir, `${p.slug}.paste.html`));
    console.log(`Exported ${dir}/${p.slug}.docx and ${p.slug}.paste.html`);
  }
}
