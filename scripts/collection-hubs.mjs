import { contactSection, esc, layout, more, section, stage } from "./templates.mjs";

function capture(file, alt) {
  return `<img src="../assets/${file}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

function film(name, poster, label, captions = "") {
  return `<video controls playsinline preload="none" poster="../assets/${poster}" aria-label="${esc(label)}"><source src="../assets/${name}" type="video/mp4">${captions ? `<track default kind="captions" srclang="en" label="English" src="../assets/${captions}">` : ""}</video>`;
}

const productMedia = {
  SproutRoute: capture("editorial/route.webp", "SproutRoute’s Tokyo itinerary with the day’s stops mapped in order"),
  SproutCrew: film("video/sproutcrew-2.3-trailer.mp4", "video/sproutcrew-2.3-trailer.jpg", "SproutCrew 2.3.0 product trailer", "video/sproutcrew-2.3-trailer.vtt"),
  "Sprout Math": capture("gallery/math-map.webp", "Sprout Math’s quest map with available practice chapters"),
};

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function hub(group, ctx) {
  const isBuild = group.title === "Build";
  const description = isBuild
    ? "Independent software for family travel, multi-agent writing workflows, and offline K–5 math practice."
    : "How I shaped Amazon marketplace strategy across AI seller workflows, fee and incentive economics, consumer and competitive insights, and Amazon Pay.";

  const cards = group.entries.map((item, i) => {
    const id = item.id || slugify(item.name);
    const links = (item.links || []).map((l) => more({ ...l, href: l.external ? l.href : `../${l.href}` })).join("");
    const primaryHref = item.links?.[0] ? (item.links[0].external ? item.links[0].href : `../${item.links[0].href}`) : "";
    const claims = item.claims?.length
      ? `<ul class="metrics">${item.claims.map((c) => `<li><span class="m-v" data-odo>${esc(c.value)}</span><span class="m-l">${esc(c.label)} — ${esc(c.basis)}</span></li>`).join("")}</ul>`
      : "";
    const mediaBlock = isBuild && productMedia[item.name]
      ? `<div class="hub-media">${productMedia[item.name]}</div>`
      : "";

    return `<article class="sheet" id="${esc(id)}" data-p="sheet" style="--k:${i}" aria-labelledby="hub-${esc(id)}">
      <div class="sheet-top"><span>1.${i + 1}</span><span>${esc(item.context)}</span></div>
      ${mediaBlock}
      <div class="sheet-cols">
        <div>
          <h3 id="hub-${esc(id)}">${primaryHref ? `<a href="${esc(primaryHref)}">${esc(item.name)}</a>` : esc(item.name)}</h3>
          <p class="sheet-copy">${esc(item.body)}</p>
          <div class="sheet-actions">${links}</div>
        </div>
        <div>
          ${claims || (item.metric ? `<ul class="metrics"><li><span class="m-v" data-odo>${esc(item.metric)}</span><span class="m-l">${esc(item.basis || item.context)}</span></li></ul>` : `<p class="note">${esc(item.context)}</p>`)}
        </div>
      </div>
    </article>`;
  }).join("");

  const railNav = `<ol class="toc">${group.entries.map((item, i) => {
    const id = item.id || slugify(item.name);
    return `<li><a href="#${esc(id)}"><span>1.${i + 1}</span>${esc(item.name)}</a></li>`;
  }).join("")}</ol><button type="button" class="view-toggle" data-toggle-sheets="hub-sheets" aria-pressed="false" hidden>Expand all at once</button>`;

  const hero = stage({
    crumb: `<p class="crumb fade" style="--d:80ms"><span>${esc(group.label)}</span><span>${group.entries.length} ${isBuild ? "shipped products" : "initiatives"}</span></p>`,
    title: `<span class="h1-name" data-split>${esc(group.title)}</span>`,
    after: `<p class="lede fade" style="--d:220ms">${esc(description)}</p>`,
  });

  const main = `<main id="main" class="hub">
${hero}
${section(1, "hub-items-title", isBuild ? "Shipped products" : "Selected initiatives", `<div class="sheets" id="hub-sheets">${cards}</div>`, { cls: "sec-alt", sticky: true, note: isBuild ? "Designed, built, and operated independently" : "Amazon · 2014–Present", railExtra: railNav })}
${contactSection(2, { root: "../" })}
</main>`;

  return layout(
    { title: `${group.title} · Nitish Prasad`, description, path: `/${group.title.toLowerCase()}/` },
    ctx,
    main,
    { current: isBuild ? "builder" : group.title.toLowerCase(), root: "../" },
  );
}
