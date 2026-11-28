// Builds the verified public search corpus from content/*.json.
// Every entry in content/twin-facts.json must match an exact {text, href, label} tuple here.
export function twinCorpus(content) {
  const rows = [];
  function add(context, text, href, label) {
    if (typeof text === "string" && text.trim()) rows.push({ context, text, href, label });
  }

  const about = content.about;
  add("profile experience career held title role target targeting principal staff background years", about.intro, "about.html", "About Nitish");
  for (const part of about.sections) {
    for (const p of part.body) add(part.heading, p, "about.html", part.heading);
  }

  add(
    "independent apps products projects built builds portfolio",
    content.collections.find((g) => g.title === "Build").entries.map((e) => `${e.name}: ${e.body}`).join(" "),
    "index.html#builder",
    "Independent products",
  );
  add(
    "writing articles essays written published",
    content.collections.find((g) => g.title === "Writing").entries.map((e) => e.name).join(". "),
    "writing/index.html",
    "Writing",
  );
  add("writing evals series audit", "What AI evals are, and why my trip planner needed them", "writing/ai-evals/what-ai-evals-are/", "AI evals · Part 1");
  add("writing evals blind audit models", "An eval score is only as good as where it came from. I had two AI models audit mine.", "writing/ai-evals/ai-audit-of-my-evals/", "AI evals · Part 2");

  add("resume summary principal staff fit experience", content.resume.summary, "resume.html", "Résumé · Summary");
  add(
    "certifications credentials certified anthropic architect",
    content.resume.certifications.map((c) => `${c.name} · ${c.issuer}`).join(". "),
    "resume.html",
    "Certifications",
  );
  for (const role of content.resume.roles) {
    add(`${role.title} ${role.org}`, `${role.dates} · ${role.title} · ${role.org}. ${role.ledgerResult}`, "resume.html", role.title);
    for (const bullet of role.bullets || []) {
      add(`${role.title} ${role.org} impact`, bullet, "resume.html", role.title);
    }
  }
  for (const indep of content.resume.independent || []) {
    for (const bullet of indep.bullets || []) {
      add(`${indep.name} independent product`, bullet, indep.caseStudy || "resume.html", `${indep.name} · Résumé`);
    }
  }
  add("education degrees university studied", content.resume.education.map((e) => `${e.degree}, ${e.school}`).join(". "), "resume.html", "Education");
  add("technical skills technology languages stack", content.resume.buildsWith, "resume.html", "Technical skills");

  for (const group of content.collections) {
    for (const entry of group.entries) {
      const source = entry.links?.[0]?.href || "labs/index.html";
      add(`${group.title} ${entry.name} ${entry.context}`, [entry.body, entry.metric, entry.basis].filter(Boolean).join(" "), source, entry.name);
    }
  }

  for (const project of Object.values(content).filter((value) => value.slug && value.sections)) {
    const href = `${project.slug}.html`;
    add(`${project.name} overview built product metrics`, project.headline, href, project.name);
    for (const item of project.meta || []) add(`${project.name} ${item.label}`, item.value, href, `${project.name} · ${item.label}`);
    for (const metric of project.proof?.metrics || []) {
      add(`${project.name} proof metric ${metric.label}`, `${metric.value} — ${metric.label}. ${metric.basis}`, href, `${project.name} · Proof`);
    }
    for (const chapter of project.sections) {
      const context = `${project.name} ${chapter.heading}`;
      if (chapter.heading === "What I did" && chapter.body?.length) {
        add(`${project.name} ownership owned own personally built contribution responsibilities`, chapter.body[0], href, `${project.name} · Ownership`);
      }
      for (const line of [...(chapter.body || []), ...(chapter.list || [])]) {
        add(context, line, href, `${project.name} · ${chapter.heading}`);
      }
    }
  }

  for (const stat of content.home.stats.items) {
    add(
      `${stat.label} ${stat.basis}`,
      `${stat.value} · ${stat.label}. ${stat.basis}`,
      `project-${(stat.label + " " + stat.basis).toLowerCase().includes("amplify") ? "amplify" : "seller-incentives"}.html`,
      stat.label,
    );
  }
  return rows;
}
