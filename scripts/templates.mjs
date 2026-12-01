import { renderTwin } from "./editorial.mjs";
// HTML templates for all portfolio pages generated from content/*.json.
// Unified design system: "Swiss Motion" (12-column grid, Archivo + IBM Plex Mono, Signal palette).
// Every page is complete without JavaScript and under prefers-reduced-motion.

import { technicalFigure } from "./technical-figures.mjs";

const SITE = "https://www.nitishprasad.com";
const EMAIL = "hello@nitishprasad.com";
const LINKEDIN = "https://www.linkedin.com/in/nitishprasad/";
const GITHUB = "https://github.com/prasadnitish";
const PDF = "downloads/Nitish_Prasad_Resume.pdf";
const CONTACT = { heading: "Hiring for a product area?", body: "I am looking for Principal / Staff IC ownership of a product area." };

function personJsonLd(resume) {
  return `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: resume.name,
    jobTitle: "Senior Product Manager", worksFor: { "@type": "Organization", name: "Amazon" },
    url: SITE, email: `mailto:${EMAIL}`,
    address: { "@type": "PostalAddress", addressLocality: "Bellevue", addressRegion: "WA" },
    sameAs: [LINKEDIN, resume.github, SITE],
    hasCredential: (resume.certifications || []).map((c) => ({
      "@type": "EducationalOccupationalCredential", name: c.name, credentialCategory: "certification",
      recognizedBy: { "@type": "Organization", name: c.issuer },
    })),
  }).replace(/</g, "\\u003c")}</script>\n`;
}

export const esc = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const join = (items, fn) => (items || []).map(fn).join("");
const paras = (body) => join(body, (p) => `<p>${esc(p)}</p>`);

// Relative links, fragments and http(s)/mailto/tel only; anything else fails the build.
function safeHref(href) {
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^(https?|mailto|tel):/i.test(href)) {
    throw new Error(`Unsafe link scheme: ${href}`);
  }
  return href;
}

export function link({ label, href, external }, cls = "") {
  const attrs = external ? ' target="_blank" rel="noopener"' : "";
  const arrow = external ? ' <span aria-hidden="true">↗</span>' : "";
  return `<a${cls ? ` class="${cls}"` : ""} href="${esc(safeHref(href))}"${attrs}>${esc(label)}${arrow}</a>`;
}

// Secondary action: underlined label + static arrow, 44px tall.
export const more = ({ label, href, external }) =>
  `<a class="more" href="${esc(safeHref(href))}"${external ? ' target="_blank" rel="noopener"' : ""}><span>${esc(label)}</span> <span aria-hidden="true">${external ? "↗" : "→"}</span></a>`;

// The one filled control on a page: 48px pill, verb + object.
const resumeCta = (root = "") =>
  `<a class="cta" href="${esc(root + PDF)}" download data-done="Résumé downloading"><span data-label aria-live="polite">Download résumé</span></a>`;

function media(item, ctx) {
  if (!item || !ctx.exists(item.src)) return "";
  const [w, h] = item.aspect.split("/").map(Number);
  const portrait = w < h ? ' data-shape="portrait"' : "";
  const box = item.type === "video"
    ? `<video controls preload="none" playsinline${ctx.exists(item.poster) ? ` poster="${esc(item.poster)}"` : ""} aria-label="${esc(item.alt)}"><source src="${esc(item.src)}" type="video/mp4">${ctx.exists(item.captions) ? `<track default kind="captions" srclang="en" label="English" src="${esc(item.captions)}">` : ""}</video>`
    : `<img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy" decoding="async"${item.position ? ` style="object-position:${esc(item.position)}"` : ""}>`;
  const caption = item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : "";
  return `<figure class="media-fig plane-wrap"${portrait}><div class="media plane" data-p="plane" style="--ar:${esc(item.aspect)}">${box}</div>${caption}</figure>`;
}

const secHead = (no, id, title, note = "") =>
  `<div class="sec-head"><p class="sec-no">${no}</p><h2 id="${id}">${esc(title)}</h2>${note ? `<p class="rail-note">${esc(note)}</p>` : ""}</div>`;

// A numbered section: left rail with number + title (+ optional railExtra jump list / toggle), content in columns 4-12.
export const section = (no, id, title, body, { cls = "", sticky = false, note = "", attrs = "", railExtra = "" } = {}) =>
  `<section class="sec${cls ? ` ${cls}` : ""}"${attrs} aria-labelledby="${id}">
  <div class="wrap sec-grid">
    <div class="rail">${sticky ? `<div class="sticky">${secHead(no, id, title, note)}${railExtra}</div>` : `${secHead(no, id, title, note)}${railExtra}`}</div>
    <div class="sec-body">${body}</div>
  </div>
</section>`;

export function contactSection(no, { cta = true, root = "" } = {}) {
  return section(no, "contact-title", "Contact", `
      <p class="contact-h" data-r="flip">${esc(CONTACT.heading)}</p>
      <p class="contact-p" data-r="rise">${esc(CONTACT.body)}</p>
      ${cta ? `<p class="cta-row" data-r="rise">${resumeCta(root)}</p>` : ""}
      <p class="more-wrap">${more({ label: EMAIL, href: `mailto:${EMAIL}` })}</p>`, { cls: "contact", attrs: ' id="contact"' });
}

// Hero stage shared by every page. `title` is the H1 inner HTML; its first word group carries data-split.
export function stage({ crumb = "", title, after = "", home = false, inner = "" }) {
  return `<section class="stage${home ? " stage-home" : " stage-sub"}" data-p="hero" data-tilt="${home ? 7 : 5}" data-tilt-target=".slab" aria-labelledby="hero-title">
  <div class="wrap stage-inner${home ? " stage-home-inner" : ""}">
    ${inner || `${crumb}
    <div class="slab-wrap"><div class="slab"><h1 id="hero-title">${title}</h1></div></div>
    ${after}`}
  </div>
</section>`;
}

function titleParts(heading, name) {
  const tail = heading.startsWith(`${name} — `) ? heading.slice(name.length + 3) : "";
  return `<span class="h1-name" data-split>${esc(name)}</span>${tail ? ` <span class="h1-tail">— ${esc(tail)}</span>` : ""}`;
}

const metaList = (meta) => `<dl class="meta fade" style="--d:320ms">${join(meta, (m) => `<div><dt>${esc(m.label)}</dt><dd>${m.html || esc(m.value)}</dd></div>`)}</dl>`;

// Unified Swiss Motion page layout across Home, Work, Build, Labs, Writing, About, Case Studies, and Résumé.
export function layout(page, ctx, main, { current = "", jsonld = "", root = "", head = "", includeTwin = !page.noindex } = {}) {
  const url = `${SITE}${page.path === "/" ? "/" : page.path}`;
  const og = `${SITE}/${page.ogImage || "og-default.png"}`;
  const hasContactAnchor = /id="contact"/.test(main);
  const nav = [
    ["work/", "Work", "work"],
    ["build/", "Build", "builder"],
    ["labs/", "Labs", "labs"],
    ["writing/", "Writing", "writing"],
    ["about.html", "About", "about"],
    ["resume.html", "Résumé", "resume"],
    [hasContactAnchor ? "#contact" : `${root}index.html#contact`, "Contact", "contact"],
  ];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ""}<link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#0a0a0a">
<meta property="og:type" content="${page.ogType || "website"}">
<meta property="og:site_name" content="Nitish Prasad">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${root}favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&amp;family=IBM+Plex+Mono:wght@400;500&amp;display=swap">
<link rel="stylesheet" href="${root}site.css?v=${ctx.cssVersion}">
${join(page.styles, (src) => `<link rel="stylesheet" href="${esc(safeHref(src))}">\n`)}${head}${jsonld}</head>
<body class="founder-site site">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="top">
  <div class="wrap bar">
    <a class="brand" href="${root}index.html">Nitish Prasad</a>
    <nav aria-label="Primary"><ul class="nav">${join(nav, ([href, label, key]) =>
      `<li><a href="${href.startsWith("#") ? href : root + href}"${current === key ? ' aria-current="page"' : ""}>${label}</a></li>`)}</ul></nav>
  </div>
  <div class="progress" aria-hidden="true"></div>
</header>
${main}
<footer class="foot"${hasContactAnchor ? "" : ' id="contact"'}>
  <div class="wrap foot-in">
    <p>© 2026 Nitish Prasad, Bellevue, WA</p>
    <ul><li><a href="mailto:${EMAIL}">Email</a></li><li><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a></li><li><a href="${root}labs/index.html">Labs</a></li><li><a href="${root}portfolio-privacy.html">Privacy</a></li><li><a href="${root}terms.html">Terms</a></li></ul>
  </div>
</footer>
${includeTwin ? `${renderTwin(root)}<script type="module" src="${root}editorial.js?v=${ctx.editorialJsVersion}"></script>` : ""}<script src="${root}site.js?v=${ctx.jsVersion}"></script>
</body>
</html>
`;
}

/* ---------------- home ---------------- */

export function home(c, ctx) {
  const { home: h, resume: r } = c;
  const cert = (r.certifications || [])[0];
  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const stats = join(h.stats.items, (s, i) =>
    `<li class="stat" data-r="flip" style="--i:${i}"><p class="stat-v" data-odo>${esc(s.value)}</p><div class="stat-d"><p class="stat-l">${esc(s.label)}</p><p class="stat-b">${esc(s.basis)}</p></div></li>`);
  const sheets = join(h.work, (w, i) => `<article class="sheet" id="${esc(w.id)}" data-p="sheet" style="--k:${i}" aria-labelledby="case-${esc(w.id)}">
        <div class="sheet-top"><span>2.${i + 1}</span><span>${esc(w.context)}</span></div>
        <div class="sheet-cols">
          <div>
            <h3 id="case-${esc(w.id)}"><a href="${esc(safeHref(w.href))}">${esc(w.title)}</a></h3>
            <p class="tension">${esc(w.tension)}</p>
            <p class="more-wrap">${more({ label: w.link, href: w.href })}</p>
          </div>
          <div>
            <ul class="metrics">${join(w.metrics, (m) => `<li><span class="m-v" data-odo>${esc(m.value)}</span><span class="m-l">${esc(m.label)}</span></li>`)}</ul>
            ${w.note ? `<p class="note">${esc(w.note)}</p>` : ""}
          </div>
        </div>
      </article>`);
  const workRail = `<ol class="toc">${join(h.work, (w, i) => `<li><a href="#${esc(w.id)}"><span>2.${i + 1}</span>${esc(w.title)}</a></li>`)}</ol><button type="button" class="view-toggle" data-toggle-sheets="home-work-sheets" aria-pressed="false" hidden>Expand all at once</button>`;

  const builderSheets = join(h.builder.items, (b, i) => {
    const bid = `build-${slugify(b.name)}`;
    return `<article class="sheet" id="${esc(bid)}" data-p="sheet" style="--k:${i}" aria-labelledby="bld-${esc(bid)}">
        <div class="sheet-top"><span>3.${i + 1}</span><span>${esc(b.status || "Independent software")}</span></div>
        <div class="sheet-cols">
          <div>
            <h3 id="bld-${esc(bid)}">${b.link ? `<a href="${esc(safeHref(b.link.href))}">${esc(b.name)}</a>` : esc(b.name)}</h3>
            <p class="sheet-copy">${esc(b.line)}</p>
            ${b.link ? `<p class="more-wrap">${more(b.link)}</p>` : ""}
          </div>
          <div>
            <p class="note">${esc(b.status || "")}</p>
          </div>
        </div>
      </article>`;
  });
  const certBlock = cert
    ? `<article class="bld" style="margin-top:40px;border-top:1px solid var(--rule);padding-top:32px" data-r="flip">
        <div>
          <p class="idx">3.${h.builder.items.length + 1} · Credential</p>
          <h3>${esc(cert.name)}</h3>${ctx.exists(cert.logo) ? `\n          <img src="${esc(cert.logo)}" alt="${esc(cert.alt)}" width="120" height="120" data-r="coin">` : ""}
        </div>
        <div class="bld-r"><p>Issued by ${esc(cert.issuer)}.</p></div>
      </article>`
    : "";
  const builderRail = `<ol class="toc">${join(h.builder.items, (b, i) => `<li><a href="#build-${esc(slugify(b.name))}"><span>3.${i + 1}</span>${esc(b.name)}</a></li>`)}</ol><button type="button" class="view-toggle" data-toggle-sheets="home-builder-sheets" aria-pressed="false" hidden>Expand all at once</button>`;

  const xp = join(r.roles, (role, i) =>
    `<li class="tl-row" data-r="flip" style="--i:${i % 3}"><p class="tl-dt">${esc(role.dates)}</p><div><p class="tl-role">${esc(role.ledgerRole)}</p><p class="tl-org">${esc(role.org)}</p></div><p>${esc(role.ledgerResult)}</p></li>`);

  const hero = stage({
    home: true,
    title: `<span data-split>${esc(h.headline)}</span>`,
    crumb: `<ul class="poster grid">${join(h.poster, (p, i) => `<li class="fade" style="--d:${120 + i * 60}ms"><span>${esc(p.label)}</span>${esc(p.value)}</li>`)}</ul>`,
    after: `<div class="hero-row grid">
      <div class="proof fade" style="--d:260ms"><p class="proof-v" data-odo>${esc(h.proof.value)}</p><p class="proof-l">${esc(h.proof.label)}</p></div>
      <div class="hero-sub fade" style="--d:340ms"><p>${esc(h.sub)}</p><p class="cta-row"><a class="cta" href="#work"><span data-label>See the work</span></a></p></div>
    </div>`,
  });

  const main = `<main id="main">
${hero}
${section(1, "stats-title", h.stats.heading, `<ul>${stats}</ul>`)}
${section(2, "work-title", "Case studies", `<div class="sheets" id="home-work-sheets">${sheets}</div>`, { cls: "sec-alt", sticky: true, note: `${h.work.length} Amazon case studies`, attrs: ' id="work"', railExtra: workRail })}
${section(3, "builder-title", "Builder", `<div class="sheets" id="home-builder-sheets">${builderSheets}</div>${certBlock}`, { sticky: true, note: h.builder.intro, attrs: ' id="builder"', railExtra: builderRail })}
${section(4, "experience-title", "Experience", `<ol class="tl" data-p="tl">${xp}</ol>
      <p class="more-wrap">${more({ label: "Read the full résumé", href: "resume.html" })}</p>`, { cls: "sec-dark", attrs: ' id="experience"' })}
${contactSection(5)}
</main>`;
  return layout(h, ctx, main, { jsonld: personJsonLd(r), includeTwin: true });
}

/* ---------------- case studies ---------------- */

function chapter(s, id, no, first) {
  let body = s.body || [];
  let pull = "";
  if (s.pull && body.some((p) => p.includes(s.pull))) {
    body = body.map((p) => p.replace(s.pull, "").trim()).filter(Boolean);
    pull = `<p class="pull" data-r="flip">${esc(s.pull)}</p>`;
  }
  const list = s.list ? `<ul class="steps">${join(s.list, (li, j) => `<li data-r="flip" style="--i:${j}"><span aria-hidden="true">—</span><p>${esc(li)}</p></li>`)}</ul>` : "";
  const prose = body.length ? `<div class="prose">${join(body, (p, j) => `<p${first && !s.list && j === 0 ? ' class="big"' : ""}>${esc(p)}</p>`)}</div>` : "";
  const details = s.details ? `<details class="disclosure"><summary>${esc(s.details.summary)}</summary><div class="prose">${paras(s.details.body)}</div></details>` : "";
  return `<section class="chapter" id="${id}" aria-labelledby="${id}-h">
        <div class="sec-head"><p class="sec-no">${no}</p><h2 id="${id}-h">${esc(s.heading)}</h2></div>
        ${s.proseFirst ? prose + list : list + prose}${technicalFigure(s.diagram, esc)}${pull}${details}
      </section>`;
}

function buildNotes(notes) {
  if (!notes) return "";
  return `<details class="disclosure build-notes"><summary>${esc(notes.summary)}</summary><div class="prose">${join(notes.blocks, (b) =>
    `<h3>${esc(b.heading)}</h3>${paras(b.body)}${b.list ? `<ul class="steps">${join(b.list, (li) => `<li><span aria-hidden="true">—</span><p>${esc(li)}</p></li>`)}</ul>` : ""}${join(b.links, (l) => `<p>${more(l)}</p>`)}`)}</div></details>`;
}

export function caseStudy(s, ctx) {
  const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const builderApp = s.slug.startsWith("project-sprout");
  const order = (ctx.caseOrder || []).filter(item => item.slug.startsWith("project-sprout") === builderApp);
  const idx = order.findIndex((o) => o.slug === s.slug);
  const next = order.length ? order[(idx + 1) % order.length] : null;

  const proofMetrics = s.proof.metrics.length
    ? `<ul>${join(s.proof.metrics, (m, j) => `<li class="stat" data-r="flip" style="--i:${j}"><p class="stat-v" data-odo>${esc(m.value)}</p><div class="stat-d"><p class="stat-l">${esc(m.label)}</p><p class="stat-b">${esc(m.basis)}</p></div></li>`)}</ul>`
    : "";
  const figures = join(s.proof.media, (m) => media(m, ctx));
  let no = 1;
  const proof = proofMetrics || figures ? section(no++, "proof", "Proof", `${proofMetrics}${figures ? `<div class="media-list">${figures}</div>` : ""}`) : "";

  let tour = "";
  if (s.storyboard) {
    const beats = s.storyboard.beats
      .map((beat) => ({ ...beat, figures: join(beat.media, (m) => media(m, ctx)) }))
      .filter((beat) => beat.body || beat.figures);
    tour = section(no++, "tour", s.storyboard.heading, `${media(s.storyboard.video, ctx)}<ol class="beats">${join(beats, (b) =>
      `<li data-r="flip"><h3>${esc(b.title)}</h3>${b.body ? `<p>${esc(b.body)}</p>` : ""}${b.figures ? `<div class="media-grid">${b.figures}</div>` : ""}</li>`)}</ol>`, { cls: "sec-alt" });
  }

  const chapters = [...s.sections, ...(s.innovation ? [s.innovation] : [])];
  const storyNo = no++;
  const toc = join(chapters, (c, j) => `<li><a href="#${slugify(c.heading)}"><span>${j + 1}</span>${esc(c.heading)}</a></li>`);
  const story = `<section class="sec" aria-labelledby="story-title">
  <div class="wrap sec-grid">
    <div class="rail"><div class="sticky">
      ${secHead(storyNo, "story-title", "The work")}
      <p class="toc-count" data-toc-count aria-live="polite">${chapters.length} chapters</p>
      <ol class="toc" data-toc>${toc}</ol>
    </div></div>
    <div class="sec-body">${join(chapters, (c, j) => chapter(c, slugify(c.heading), `${storyNo}.${j + 1}`, j === 0))}${buildNotes(s.buildNotes)}
      <ul class="case-foot">${join([{ label: builderApp ? "Back to Build" : "Back to work", href: builderApp ? "build/" : "work/" }, ...(s.footerLinks || [])], (l) => `<li>${more(l)}</li>`)}</ul>
    </div>
  </div>
</section>`;

  const nextPanel = next && next.slug !== s.slug
    ? `<section class="sec sec-alt" aria-label="Next case study"><div class="wrap">
    <a class="next" href="${esc(next.slug)}.html" data-tilt="4" data-tilt-target=".next-in" data-r="flip">
      <div class="next-in"><p class="k">Next case study, ${order.indexOf(next) + 1} of ${order.length}</p><p class="t">${esc(next.name)}</p><p class="s">${esc(next.line)}</p></div>
    </a>
  </div></section>`
    : "";

  const hero = stage({
    crumb: `<nav class="crumb fade" style="--d:80ms" aria-label="Breadcrumb"><a href="${builderApp ? "build/" : "work/"}">${builderApp ? "Build" : "Work"}</a>${idx >= 0 ? `<span>Case study ${idx + 1} of ${order.length}</span>` : ""}<span>${esc(s.context)}</span></nav>`,
    title: titleParts(s.heading, s.name),
    after: `<p class="case-lede lede fade" style="--d:220ms">${esc(s.headline)}</p>
    ${metaList(s.meta)}
    ${s.links.length ? `<ul class="crumb stage-links fade" style="--d:360ms">${join(s.links, (l) => `<li>${more(l)}</li>`)}</ul>` : ""}`,
  });

  const main = `<main id="main" class="case${s.technical ? " technical-case" : ""}">
${hero}
${proof}
${tour}
${story}
${nextPanel}
${contactSection(no)}
</main>`;
  return layout(s, ctx, main, { current: builderApp ? "builder" : "work" });
}

/* ---------------- résumé ---------------- */

export function resume(r, ctx) {
  const xpRow = (role, i, links = []) => `<li class="tl-row xp-row"${role.org === "Amazon Pay" ? ' id="amazon-pay"' : ""} data-r="flip" style="--i:${i % 2}">
        <div><p class="tl-dt">${esc(role.dates)}</p><p class="tl-org">${esc(role.org)}</p>${role.location ? `<p class="tl-org">${esc(role.location)}</p>` : ""}</div>
        <article>
          <h3 class="xp-t">${esc(role.title)}</h3>
          ${role.intro ? `<p class="xp-i">${esc(role.intro)}</p>` : ""}
          ${role.bullets?.length ? `<ul class="dash">${join(role.bullets, (b) => `<li>${esc(b)}</li>`)}</ul>` : ""}
          ${links.length ? `<ul class="case-foot no-print">${join(links, (l) => `<li>${more(l)}</li>`)}</ul>` : ""}
        </article>
      </li>`;
  const roles = join(r.roles, (role, i) => xpRow(role, i, role.caseStudies || []));
  const indep = join(r.independent, (p, i) => xpRow({ ...p, org: "Independent · AI family trip planner" }, i, [
    { label: p.href.replace(/^https?:\/\//, ""), href: p.href, external: true },
    ...(p.caseStudy ? [{ label: `${p.name} case study`, href: p.caseStudy }] : []),
  ]));
  const certs = join(r.certifications, (c) => `<article class="bld" data-r="flip"><div><h3>${esc(c.name)}</h3>${ctx.exists(c.logo) ? `<img src="${esc(c.logo)}" alt="${esc(c.alt)}" width="120" height="120" data-r="coin">` : ""}</div><div class="bld-r"><p>Issued by ${esc(c.issuer)}.</p></div></article>`);
  const awards = r.awards?.length ? `<article class="bld" data-r="flip"><div><h3>Awards</h3></div><div class="bld-r">${paras(r.awards)}</div></article>` : "";
  const education = join(r.education, (e) => `<article class="bld" data-r="flip"><div><h3>${esc(e.school)}</h3></div><div class="bld-r"><p>${esc(e.degree)}</p></div></article>`);
  const additional = r.additional ? `<article class="bld" data-r="flip"><div><h3>Additional experience</h3></div><div class="bld-r"><p>${esc(r.additional)}</p></div></article>` : "";

  const hero = stage({
    crumb: `<p class="crumb fade" style="--d:80ms"><span>Résumé</span><span>${esc(r.location)}</span></p>`,
    title: `<span class="h1-name" data-split>${esc(r.name)}</span>`,
    after: `<p class="resume-summary lede fade" style="--d:220ms">${esc(r.summary)}</p>
    ${metaList([
      { label: "Role", value: r.role },
      { label: "Location", value: r.location },
      { label: "Contact", html: `<a href="mailto:${esc(r.email)}">${esc(r.email)}</a><br><a href="${esc(r.linkedin)}">LinkedIn</a> · <a href="${esc(r.github)}">GitHub</a>` },
      { label: "Builds with", value: r.buildsWith },
    ])}
    <p class="cta-row fade no-print" style="--d:360ms">${resumeCta()}</p>`,
  });

  const form = `<form class="contact-form" data-contact-form hidden>
        <label>Name<input name="name" autocomplete="name" required maxlength="100"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label>Company<input name="company" autocomplete="organization" required maxlength="140"></label>
        <label>Message<textarea name="message" required maxlength="3000" rows="5"></textarea></label>
        <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <label class="check"><input type="checkbox" name="consent" required> <span>OK to store this message so I can reply. <a href="portfolio-privacy.html">Privacy</a></span></label>
        <p><button class="cta" type="submit"><span data-label>Send message</span></button></p>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>`;

  const main = `<main id="main" class="resume">
${hero}
${section(1, "experience-title", "Experience", `<ol class="tl" data-p="tl">${roles}</ol>`, { sticky: true, note: r.tenure })}
${section(2, "independent-title", "Independent product development", `<ol class="tl" data-p="tl">${indep}</ol>`, { sticky: true })}
${section(3, "credentials-title", "Certification, awards, and education", `${certs}${awards}${education}${additional}`, { cls: "sec-alt" })}
${section(4, "skills-title", "Core skills", `<ul class="chips" data-r="rise">${join(r.skills, (f) => `<li>${esc(f)}</li>`)}</ul>`)}
${section(5, "contact-title", "Get in touch", `<p class="contact-p">Email <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>, or send a message here.</p>
      ${form}`, { cls: "contact no-print", attrs: ' id="contact"' })}
</main>`;
  return layout(r, ctx, main, { current: "resume" });
}

/* ---------------- about + stub ---------------- */

export function about(p, resume, ctx) {
  const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const hero = stage({
    inner: `<div class="about-stage-grid">
      <div>
        <p class="crumb fade" style="--d:80ms"><span>About</span><span>Bellevue, WA</span></p>
        <div class="slab-wrap"><div class="slab"><h1 id="hero-title"><span class="h1-name" data-split>${esc(p.headline)}</span></h1></div></div>
        <p class="lede fade" style="--d:220ms">${esc(p.intro)}</p>
      </div>
      <figure class="about-portrait fade" style="--d:300ms"><img width="550" height="550" src="assets/editorial/portrait.webp" alt="Nitish Prasad in a dark blazer"></figure>
    </div>`,
  });
  const toc = join(p.sections, (s, i) => `<li><a href="#${slugify(s.heading)}"><span>${i + 1}</span>${esc(s.heading)}</a></li>`);
  const chapters = join(p.sections, (s, i) => `<section class="chapter" id="${slugify(s.heading)}" aria-labelledby="${slugify(s.heading)}-h">
        <div class="sec-head"><p class="sec-no">1.${i + 1}</p><h2 id="${slugify(s.heading)}-h">${esc(s.heading)}</h2></div>
        <div class="prose">${paras(s.body)}</div>
        ${s.link ? `<p class="more-wrap">${more(s.link)}</p>` : ""}
      </section>`);
  const main = `<main id="main" class="about">
${hero}
<section class="sec" aria-labelledby="profile-story-title">
  <div class="wrap sec-grid">
    <div class="rail"><div class="sticky">
      ${secHead(1, "profile-story-title", "Profile", "14.5 years total · 8 years in PM")}
      <ol class="toc" data-toc>${toc}</ol>
    </div></div>
    <div class="sec-body">${chapters}</div>
  </div>
</section>
${contactSection(2)}
</main>`;
  return layout(p, ctx, main, { current: "about", jsonld: personJsonLd(resume) });
}

export function stub(p, ctx) {
  const main = `<main id="main" class="stub">
${stage({ title: `<span class="h1-name">${esc(p.headline)}</span>`, after: `<p class="case-lede lede">${esc(p.body)}</p><p class="more-wrap">${more({ label: "Home", href: "index.html" })}</p>` })}
${contactSection(1)}
</main>`;
  return layout(p, ctx, main);
}
