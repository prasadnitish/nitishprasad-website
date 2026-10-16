// HTML templates for the pages generated from content/*.json. Plain template literals; every
// content string goes through esc(). Media renders only when its file exists (ctx.exists).

const SITE = "https://www.nitishprasad.com";
const EMAIL = "hello@nitishprasad.com";
const LINKEDIN = "https://www.linkedin.com/in/nitishprasad/";

const certBadge = (c, ctx) => `<li class="cert">${ctx.exists(c.logo) ? `<img src="${esc(c.logo)}" alt="${esc(c.alt)}" width="56" height="56" loading="lazy">` : ""}<span><strong>${esc(c.name)}</strong><br>${esc(c.issuer)}</span></li>`;

export const esc = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const join = (items, fn) => (items || []).map(fn).join("");
const paras = (body) => join(body, (p) => `<p>${esc(p)}</p>`);

export function link({ label, href, external }, cls = "") {
  const attrs = external ? ' target="_blank" rel="noopener"' : "";
  const arrow = external ? ' <span aria-hidden="true">↗</span>' : "";
  return `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}"${attrs}>${esc(label)}${arrow}</a>`;
}

function media(item, ctx) {
  if (!item || !ctx.exists(item.src)) return "";
  const [w, h] = item.aspect.split("/").map(Number);
  const portrait = w < h ? ' data-shape="portrait"' : "";
  const box = item.type === "video"
    ? `<video controls preload="none" playsinline${ctx.exists(item.poster) ? ` poster="${esc(item.poster)}"` : ""} aria-label="${esc(item.alt)}"><source src="${esc(item.src)}" type="video/mp4"></video>`
    : `<img src="${esc(item.src)}" alt="${esc(item.alt)}" loading="lazy" decoding="async"${item.position ? ` style="object-position:${esc(item.position)}"` : ""}>`;
  const caption = item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : "";
  return `<figure class="media-fig"${portrait}><div class="media" style="--ar:${esc(item.aspect)}">${box}</div>${caption}</figure>`;
}

function layout(page, ctx, main, { current = "", scripts = "", jsonld = "" } = {}) {
  const url = `${SITE}${page.path === "/" ? "/" : page.path}`;
  const og = `${SITE}/${page.ogImage || "og-default.png"}`;
  const nav = [["index.html#work", "Work", "work"], ["about.html", "About", "about"], ["resume.html", "Resume", "resume"]];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ""}<link rel="canonical" href="${url}">
<meta name="theme-color" content="#faf9f6" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0f0f0e" media="(prefers-color-scheme: dark)">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nitish Prasad">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="preload" href="assets/fonts/Geist-Variable.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css?v=${ctx.cssVersion}">
${jsonld}</head>
<body class="founder-site site">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="index.html">Nitish Prasad</a>
    <nav class="primary-nav" aria-label="Primary">${join(nav, ([href, label, key]) =>
      `<a${key === "resume" ? ' class="nav-cta"' : ""} href="${href}"${current === key ? ' aria-current="page"' : ""}>${label}</a>`)}</nav>
  </div>
</header>
${main}
<footer class="site-footer">
  <div class="wrap footer-inner">
    <p>© 2026 Nitish Prasad</p>
    <nav aria-label="Footer"><a href="mailto:${EMAIL}">Email</a><a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a><a href="archive.html">Labs</a><a href="portfolio-privacy.html">Privacy</a><a href="terms.html">Terms</a></nav>
  </div>
</footer>
${scripts}</body>
</html>
`;
}

function specRow(row) {
  const bar = row.bar
    ? `<dd class="bar" role="img" aria-label="Before: ${row.bar.before} ${row.bar.unit}. After: ${row.bar.after} ${row.bar.unit}.">
        <span class="bar-row"><span>Before</span><span class="bar-track"><span class="bar-fill" style="--w:100%"></span></span><span>${row.bar.before}</span></span>
        <span class="bar-row bar-after"><span>After</span><span class="bar-track"><span class="bar-fill" style="--w:${((row.bar.after / row.bar.before) * 100).toFixed(1)}%"></span></span><span>${row.bar.after}</span></span>
      </dd>`
    : "";
  return `<div class="spec-row"><dt>${esc(row.label)}</dt><dd class="spec-value">${esc(row.value)}</dd><dd class="spec-caption">${esc(row.caption)}</dd>${bar}</div>`;
}

function appTile(study, ctx) {
  const links = [...study.tile.links.map((l) => link(l, "text-link")), `<a class="text-link" href="${study.slug}.html">Case study <span aria-hidden="true">→</span></a>`];
  return `<article class="tile tile-app">
        ${media(study.tile.image, ctx)}
        <p class="meta-line">${esc(study.tile.meta)}</p>
        <h3><a href="${study.slug}.html">${esc(study.name)}</a></h3>
        <p>${esc(study.tile.line)}</p>
        <p class="links">${links.join("")}</p>
      </article>`;
}

export function home(c, ctx) {
  const { home: h, resume: r, amplify: a, sproutroute, sproutmath } = c;
  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: r.name, jobTitle: "Senior Product Manager",
    worksFor: { "@type": "Organization", name: "Amazon" }, url: SITE, email: `mailto:${EMAIL}`,
    address: { "@type": "PostalAddress", addressLocality: "Bellevue", addressRegion: "WA" }, sameAs: [LINKEDIN, r.github],
  })}</script>\n`;
  const main = `<main id="main">
  <section class="hero wrap" aria-labelledby="hero-title">
    <div class="hero-head">
      <p class="meta-line">${esc(h.meta)}</p>
      <h1 id="hero-title">${esc(h.headline)}</h1>
    </div>
    <dl class="spec">${join(h.spec, specRow)}</dl>
    <div class="hero-foot">
      <p class="lede">${esc(h.sub)}</p>
      <p class="actions"><a class="button" href="#work">See the work <span aria-hidden="true">↓</span></a><a class="text-link" href="resume.html">Resume</a><a class="text-link" href="mailto:${EMAIL}">${EMAIL}</a></p>
    </div>
  </section>

  <section class="section" aria-labelledby="experience-title">
    <div class="wrap">
      <div class="section-head"><h2 id="experience-title">Experience</h2><p class="links"><a class="text-link" href="resume.html">Full resume <span aria-hidden="true">→</span></a><a class="text-link" href="${esc(r.pdf)}">Download PDF</a></p></div>
      <div class="ledger-head" aria-hidden="true"><span>Years</span><span>Role</span><span>Result</span></div>
      <ol class="ledger">${join(r.roles, (role) => `
        <li><span class="ledger-years">${esc(role.years)}</span><span class="ledger-role"><strong>${esc(role.ledgerRole)}</strong> <span class="ledger-org">${esc(role.org)}</span></span><span class="ledger-result">${esc(role.ledgerResult)}</span></li>`)}
      </ol>
    </div>
  </section>

  <section class="section" id="work" aria-labelledby="work-title">
    <div class="wrap">
      <div class="section-head"><h2 id="work-title">Work</h2></div>
      <div class="work-grid">
      <article class="tile tile-feature">
        <div>
          <p class="meta-line">${esc(a.tile.meta)}</p>
          <h3><a href="${a.slug}.html">${esc(a.name)}</a></h3>
          <p>${esc(a.tile.line)}</p>
          <p class="links"><a class="text-link" href="${a.slug}.html">Read the case study <span aria-hidden="true">→</span></a></p>
        </div>
        <ul class="metric-list">${join(a.tile.metrics, (m) => `<li>${esc(m)}</li>`)}</ul>
      </article>
      <article class="tile" id="seller-programs">
        <p class="meta-line">Amazon · 2025– · Seller fees &amp; incentives</p>
        <h3>Seller incentive programs</h3>
        <p>${esc(h.programs.intro)}</p>
        <ul class="program-list">${join(h.programs.items, (p) => `<li><strong>${esc(p.name)}</strong><span>${esc(p.line)}</span></li>`)}</ul>
      </article>
      <div class="tile-pair">
      ${appTile(sproutroute, ctx)}
      ${appTile(sproutmath, ctx)}
      </div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="focus-title">
    <div class="wrap focus">
      <h2 id="focus-title">Focus</h2>
      <div>
        <p class="domains">${h.domains.map(esc).join('<span class="sep" aria-hidden="true"> · </span>')}</p>
        <p class="muted">${esc(h.buildsWith)}</p>
        ${c.resume.certifications?.length ? `<ul class="certs">${join(c.resume.certifications, (x) => certBadge(x, ctx))}</ul>` : ""}
      </div>
    </div>
  </section>

  <section class="section contact" id="contact" aria-labelledby="contact-title">
    <div class="wrap">
      <h2 id="contact-title">${esc(h.contact)}</h2>
      <p class="contact-email"><a href="mailto:${EMAIL}">${EMAIL}</a></p>
      <p class="links"><a class="text-link" href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">↗</span></a><a class="text-link" href="${esc(r.pdf)}">Resume PDF</a></p>
    </div>
  </section>
</main>`;
  return layout(h, ctx, main, { current: "", jsonld });
}

function caseSection(section, id) {
  const list = section.list ? `<ul>${join(section.list, (li) => `<li>${esc(li)}</li>`)}</ul>` : "";
  const details = section.details
    ? `<details class="disclosure"><summary>${esc(section.details.summary)}</summary>${paras(section.details.body)}</details>`
    : "";
  return caseBlock(section.heading, id, `${list}${paras(section.body)}${details}`);
}

const caseBlock = (heading, id, body, cls = "") =>
  `<section class="case-section${cls}" aria-labelledby="${id}"><div class="wrap case-grid"><h2 id="${id}">${esc(heading)}</h2><div class="case-body">${body}</div></div></section>`;

function proofBlock(proof, ctx) {
  const metrics = proof.metrics.length
    ? `<dl class="proof-grid">${join(proof.metrics, (m) => `<div><dt>${esc(m.label)}</dt><dd class="proof-value">${esc(m.value)}</dd><dd class="proof-basis">${esc(m.basis)}</dd></div>`)}</dl>`
    : "";
  const figures = join(proof.media, (m) => media(m, ctx));
  if (!metrics && !figures) return "";
  return caseBlock("Proof", "proof", `${metrics}${figures ? `<div class="media-list">${figures}</div>` : ""}`);
}

function storyboardBlock(sb, ctx) {
  if (!sb) return "";
  const beats = sb.beats
    .map((beat) => ({ ...beat, figures: join(beat.media, (m) => media(m, ctx)) }))
    .filter((beat) => beat.body || beat.figures);
  const video = media(sb.video, ctx);
  return caseBlock(sb.heading, "tour", `${video}<ol class="beats">${join(beats, (b) =>
    `<li><h3>${esc(b.title)}</h3>${b.body ? `<p>${esc(b.body)}</p>` : ""}${b.figures ? `<div class="media-grid">${b.figures}</div>` : ""}</li>`)}</ol>`);
}

function buildNotesBlock(notes) {
  if (!notes) return "";
  const blocks = join(notes.blocks, (b) => `<div class="notes-block"><h3>${esc(b.heading)}</h3>${
    b.list ? `<ul>${join(b.list, (li) => `<li>${esc(li)}</li>`)}</ul>` : ""}${paras(b.body)}${
    b.links ? `<p class="links">${b.links.map((l) => link(l, "text-link")).join("")}</p>` : ""}</div>`);
  return `<section class="case-section" aria-label="Build notes"><div class="wrap case-grid"><div class="case-body case-body-full"><details class="disclosure build-notes"><summary>${esc(notes.summary)}</summary>${blocks}</details></div></div></section>`;
}

export function caseStudy(s, ctx) {
  const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const sections = join(s.sections, (section) => caseSection(section, slugify(section.heading)));
  const proof = proofBlock(s.proof, ctx);
  const story = storyboardBlock(s.storyboard, ctx);
  const innovation = s.innovation ? caseBlock(s.innovation.heading, "innovation", paras(s.innovation.body), " case-highlight") : "";
  const main = `<main id="main" class="case">
  <header class="case-head wrap">
    <p class="meta-line"><a href="index.html#work">Work</a> <span aria-hidden="true">/</span> ${esc(s.context)}</p>
    <h1>${esc(s.name)}</h1>
    <p class="case-lede">${esc(s.headline)}</p>
    <dl class="meta-row">${join(s.meta, (m) => `<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`)}</dl>
    ${s.links.length ? `<p class="links">${s.links.map((l, i) => link(l, i === 0 ? "button" : "text-link")).join("")}</p>` : ""}
  </header>
  ${s.proofFirst ? story + proof : ""}${sections}${s.proofFirst ? "" : story + proof}${innovation}${buildNotesBlock(s.buildNotes)}
  <nav class="wrap case-foot" aria-label="Case study">${[`<a class="text-link" href="index.html#work"><span aria-hidden="true">←</span> Back to work</a>`, ...(s.footerLinks || []).map((l) => link(l, "text-link"))].join("")}</nav>
</main>`;
  return layout(s, ctx, main, { current: "work" });
}

export function resume(r, ctx) {
  const main = `<main id="main" class="resume">
  <header class="resume-head wrap">
    <div>
      <h1>${esc(r.name)}</h1>
      <p class="meta-line">${esc(r.role)} · ${esc(r.location)}</p>
    </div>
    <p class="links no-print"><a class="button" href="${esc(r.pdf)}" download>Download PDF</a><a class="text-link" href="#contact">Contact form</a></p>
  </header>
  <div class="resume-grid wrap">
    <aside class="resume-side" aria-label="Summary details">
      <section><h2>Contact</h2><ul>
        <li><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></li>
        <li><a href="${esc(r.linkedin)}">linkedin.com/in/nitishprasad</a></li>
        <li><a href="${esc(r.github)}">github.com/prasadnitish</a></li>
        <li>${esc(r.location)}</li>
      </ul></section>
      <section><h2>Focus</h2><ul>${join(r.focus, (f) => `<li>${esc(f)}</li>`)}</ul></section>
      <section><h2>Builds with</h2><p>${esc(r.buildsWith)}</p></section>
      ${r.certifications?.length ? `<section><h2>Certification</h2><ul class="certs">${join(r.certifications, (c) => certBadge(c, ctx))}</ul></section>` : ""}
      <section><h2>Independent products</h2><ul>${join(r.independent, (p) => `<li><a href="${esc(p.href)}"><strong>${esc(p.name)}</strong></a><br>${esc(p.line)}</li>`)}</ul></section>
    </aside>
    <div class="resume-main">
      <p class="resume-summary">${esc(r.summary)}</p>
      <section aria-labelledby="experience-title">
        <h2 id="experience-title">Experience</h2>
        ${join(r.roles, (role) => `<article class="role">
          <h3>${esc(role.title)}</h3>
          <p class="role-meta">${esc(role.org)} · ${esc(role.dates)}</p>
          <p>${esc(role.intro)}</p>
          ${role.bullets.length ? `<ul>${join(role.bullets, (b) => `<li>${esc(b)}</li>`)}</ul>` : ""}
        </article>`)}
      </section>
    </div>
  </div>
  <section class="section no-print" id="contact" aria-labelledby="contact-title">
    <div class="wrap contact-grid">
      <div>
        <h2 id="contact-title">Get in touch</h2>
        <p class="muted">Or email <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>.</p>
      </div>
      <form class="contact-form" data-contact-form hidden>
        <label>Name<input name="name" autocomplete="name" required maxlength="100"></label>
        <label>Email<input name="email" type="email" autocomplete="email" required maxlength="254"></label>
        <label>Company<input name="company" autocomplete="organization" required maxlength="140"></label>
        <label>Message<textarea name="message" required maxlength="3000" rows="5"></textarea></label>
        <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <label class="check"><input type="checkbox" name="consent" required> <span>OK to store this message so I can reply. <a href="portfolio-privacy.html">Privacy</a></span></label>
        <p><button class="button" type="submit">Send</button></p>
        <p class="form-status" role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>
</main>`;
  return layout(r, ctx, main, { current: "resume", scripts: `<script src="site.js?v=${ctx.jsVersion}" defer></script>\n` });
}

export function about(p, ctx) {
  const sections = join(p.sections.filter((s) => s.body.length), (s) => `<section><h2>${esc(s.heading)}</h2>${paras(s.body)}</section>`);
  const main = `<main id="main" class="about">
  <div class="wrap about-grid">
    ${ctx.exists(p.photo.src) ? `<figure class="about-photo"><img src="${esc(p.photo.src)}" alt="${esc(p.photo.alt)}" width="400" height="500"></figure>` : ""}
    <div class="about-body">
      <h1>${esc(p.headline)}</h1>
      <p class="case-lede">${esc(p.intro)}</p>
      ${sections}
      <p class="links"><a class="text-link" href="mailto:${EMAIL}">${EMAIL}</a><a class="text-link" href="resume.html">Resume <span aria-hidden="true">→</span></a></p>
    </div>
  </div>
</main>`;
  return layout(p, ctx, main, { current: "about" });
}

export function stub(p, ctx) {
  const main = `<main id="main" class="stub wrap">
  <h1>${esc(p.headline)}</h1>
  <p class="case-lede">${esc(p.body)}</p>
  <p class="links"><a class="text-link" href="index.html"><span aria-hidden="true">←</span> Home</a></p>
</main>`;
  return layout(p, ctx, main);
}
