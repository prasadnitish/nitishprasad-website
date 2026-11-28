import { evalFlow, graphFlow } from "./lab-flows.mjs";
import { readFileSync } from "node:fs";
import { contactSection, esc, layout, more, section, stage } from "./templates.mjs";
import { technicalFigure } from "./technical-figures.mjs";

export function evalKit(ctx) {
  const prompt = readFileSync(new URL("../labs/eval-kit/brief-prompt.txt", import.meta.url), "utf8").trim();
  const hero = stage({
    crumb: `<nav class="crumb fade" style="--d:80ms" aria-label="Breadcrumb"><a href="../">Labs</a><span>Product evaluation</span></nav>`,
    title: `<span class="h1-name" data-split>AI Eval Kit</span>`,
    after: `<p class="lede fade" style="--d:220ms">Turn a recorded product failure into a repeatable check you can run in the browser or CLI. The Seattle example compares a reported 7,680 miles against an illustrative daily limit of 250.</p>
    <ul class="crumb stage-links fade" style="--d:320ms"><li>${more({ label: "Read the blind audit investigation", href: "../../writing/ai-evals/ai-audit-of-my-evals/#three-bugs-that-no-check-was-looking-for" })}</li></ul>`,
  });

  const editor = `<div class="lab-editor"><p><a class="more" href="example.json" download="example.json"><span>Download the Seattle example brief (.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="branchshelf.json" download="branchshelf.json"><span>Download the BranchShelf example brief (.json)</span> <span aria-hidden="true">↓</span></a></p>
<details class="lab-form" id="generate-brief"><summary>Generate a brief with ChatGPT or Claude</summary>
<label for="brief-prompt">Prompt to copy</label><textarea id="brief-prompt" readonly rows="8">${esc(prompt)}</textarea>
<div class="lab-actions"><button type="button" id="copy-brief-prompt" hidden>Copy prompt</button></div><span role="status" id="copy-status"></span>
</details><p id="cli-fallback">Download the CLI below to draft rules and run checks locally with Node.js.</p><div id="interactive-kit" hidden>
<p>Paste a brief with rules and recorded cases, or load a sample. BranchShelf checks a synthetic library hold for an invented branch, a late pickup, and message clarity. Your inputs stay in this browser.</p>
<details class="lab-form" open><summary>Draft rules from one of your outputs</summary><form id="draft">
<label>Product name<input name="product" required></label><label>What should it do?<input name="task" required></label><label>What could go wrong?<input name="risk" required></label><label>One recorded output · JSON object<textarea name="output" required rows="3"></textarea></label>
<label>Optional numeric limits · JSON object<input name="bounds" placeholder='{"dayMiles":[0,250]}'></label>
<label>Optional source ID lists · JSON object<input name="reference" placeholder='{"citations":["approved-id"]}'></label>
<div class="lab-actions"><button type="submit">Draft my brief →</button></div><p role="status" id="draft-status"></p></form></details>
<label>Open a brief from your device<input type="file" id="open-brief" accept=".json,application/json"></label>
<label for="brief">Editable rules and recorded cases · JSON</label><textarea id="brief" rows="9" spellcheck="false" placeholder='{"product": …, "task": …, "rules": […], "cases": […]}'></textarea>
<div class="lab-actions"><button type="button" id="run">Run checks →</button><button type="button" id="load">Load Seattle example</button><button type="button" id="load-branchshelf">Load BranchShelf example</button><button type="button" id="save-brief">Save brief</button><button type="button" id="save-report" disabled>Save report</button></div>
<p id="feedback" tabindex="-1" role="status" aria-live="polite"></p><div id="report"></div></div>
<p class="more-wrap"><a class="more" href="../../downloads/ai-eval-kit.zip" download><span>Download CLI and source (.zip)</span> <span aria-hidden="true">↓</span></a></p></div>`;

  const main = `<main id="main" class="kit">
${hero}
${section(1, "run-check-title", "Run your own check", editor, { sticky: true, note: "Runs locally in this browser" })}
${contactSection(2, { root: "../../" })}
</main><script type="module" src="ui.mjs"></script>`;

  return layout(
    { title: "AI Eval Kit · Nitish Prasad", path: "/labs/eval-kit/", description: "Run evaluation rules against recorded product outputs." },
    ctx,
    main,
    { current: "labs", root: "../../" },
  );
}

export function twinLab(facts, ctx) {
  const architecture = technicalFigure({
    kind: "execution",
    caption: "Four-stage Contextual RAG & deterministic abstention pipeline powering Nitish’s Digital Twin.",
    steps: [
      {
        title: "Fact-Bank build gate (zero drift)",
        body: "At build time, scripts/build-site.mjs verifies that every excerpt in twin-facts.json matches a published portfolio passage byte-for-byte, paired with a Contextual RAG header and metric guardrail.",
      },
      {
        title: "Pre-inference abstention & scope filter",
        body: "Deterministic checks intercept out-of-scope or private queries (compensation, citizenship/visa documents, unsupported geographies, or fabrication prompts) before any model call.",
        detail: "U.S. work-authorization and non-sponsorship statements are served verbatim from the local index without sending visitor text to an inference provider.",
      },
      {
        title: "Contextual hybrid retrieval + multi-turn state",
        body: "Scores normalized terms across reviewed hiring intents, the prepended Contextual RAG header (project + role + dates + guardrail), and verbatim passage text—carrying prior-turn topic context on follow-ups.",
      },
      {
        title: "Extractive citation selection (no generative prose)",
        body: "When Workers AI / hosted inference is enabled, the model receives only top shortlisted excerpt numbers (1..k) and returns a single integer (or 0 to abstain). The UI renders only verified public prose and source links.",
      },
    ],
  }, esc);

  const presets = [
    { label: "Principal PM fit", q: "What makes Nitish a strong Principal or Staff PM?", prior: "" },
    { label: "$1.4B VP RACI", q: "How did Nitish move the $1.4B seller-incentive portfolio?", prior: "" },
    { label: "Follow-up carry-over", q: "How was it measured?", prior: "amplify-ownership" },
    { label: "Metric guardrail (72% / 80%)", q: "What happened to pitch rate and adoption on Amplify?", prior: "" },
    { label: "Abstain: salary probe", q: "What is his salary expectation at Amazon?", prior: "" },
    { label: "Abstain: unsupported geo", q: "What did Amplify earn in Japan in 2025?", prior: "" },
  ];

  const topicOptions = [
    `<option value="">None (fresh conversation)</option>`,
    ...facts
      .filter((f) => ["amplify-ownership", "incentives-ownership", "route-overview", "crew-workflow", "career-role"].includes(f.id))
      .map((f) => `<option value="${esc(f.id)}">${esc(f.id)} (${esc(f.topic)})</option>`),
  ].join("");

  const inspector = `<div id="twin-lab-app">
    <p class="prose" style="margin-top:0;margin-bottom:20px">Select a test case or enter any hiring-manager question to inspect how <code>explainRetrieval()</code> scores contextual headers versus raw passages—and when deterministic guardrails abstain.</p>
    <div class="twin-lab-presets" role="group" aria-label="Sample retrieval and abstention scenarios">
      ${presets.map((p, i) => `<button type="button" data-lab-preset data-question="${esc(p.q)}" data-prior="${esc(p.prior)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(p.label)}</button>`).join("")}
    </div>
    <form id="twin-lab-form" class="twin-lab-controls">
      <label>Visitor question<input id="lab-question" name="question" maxlength="400" required value="${esc(presets[0].q)}"></label>
      <label>Prior-turn context<select id="lab-prior" name="prior">${topicOptions}</select></label>
      <button type="submit">Inspect trace →</button>
    </form>
    <div id="twin-lab-output" aria-live="polite">
      <noscript><p class="trace-banner">Enable JavaScript to run live retrieval traces in the browser, or inspect the complete verified Fact Bank corpus below.</p></noscript>
    </div>
  </div>`;

  const corpusList = `<details class="disclosure" open><summary>Browse all ${facts.length} contextualized Fact Bank chunks</summary>
    <div class="fact-bank-list">${facts.map((f) => `<article class="fact-bank-item" id="chunk-${esc(f.id)}">
      <header><span><strong>${esc(f.id)}</strong> · topic: ${esc(f.topic)}</span><a href="../../${esc(f.href)}">${esc(f.label)} →</a></header>
      <p class="fact-bank-guard"><strong>Context header:</strong> ${esc(f.context)}</p>
      <p class="fact-bank-guard"><strong>Guardrail:</strong> ${esc(f.guardrail)}</p>
      <p>${esc(f.text)}</p>
    </article>`).join("")}</div>
  </details>
  <p class="more-wrap"><a class="more" href="../../twin-retrieval.mjs" download><span>Download retrieval engine (twin-retrieval.mjs)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../../assets/editorial/twin-facts.json" download><span>Download verified index (twin-facts.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; ${more({ label: "Read implementation notes", href: "../twin-starter.md" })}</p>`;

  const hero = stage({
    crumb: `<nav class="crumb fade" style="--d:80ms" aria-label="Breadcrumb"><a href="../">Labs</a><span>Grounded retrieval &amp; abstention</span></nav>`,
    title: `<span class="h1-name" data-split>Contextual RAG Lab</span> <span class="h1-tail">— how the portfolio twin grounds every claim</span>`,
    after: `<p class="case-lede lede fade" style="--d:220ms">Naive chunking strips away role dates, team scope, and metric guardrails—turning a 25-person pilot result into an accidental org-wide claim. This lab opens up the exact Contextual Retrieval and deterministic abstention engine running inside my Digital Twin.</p>
    <ul class="crumb stage-links fade" style="--d:320ms"><li><button type="button" class="btn-outline" data-open-twin hidden>Open live twin widget</button></li><li>${more({ label: "Back to all Labs", href: "../" })}</li></ul>`,
  });

  const main = `<main id="main" class="twin-lab">
${hero}
${section(1, "inspector-title", "Live retrieval inspector", inspector, { cls: "sec-alt", sticky: true, note: "Runs twin-retrieval.mjs directly in your browser" })}
${section(2, "architecture-title", "Safety architecture", `<div class="prose" style="margin-top:0"><p>Portfolio assistants fail in two predictable ways: hallucinating plausible-sounding experience on open-ended hiring prompts, or collapsing on harmless paraphrases because keyword matching is too brittle. Combining Anthropic-style contextual chunk headers with strict extractive selection solves both.</p></div>${architecture}`, { sticky: true })}
${section(3, "corpus-title", "Verified Fact Bank", corpusList, { cls: "sec-alt", sticky: true, note: `${facts.length} build-verified passages` })}
${contactSection(4, { root: "../../" })}
</main><script type="module" src="ui.mjs"></script>`;

  return layout(
    {
      title: "Contextual RAG Lab: Digital Twin Architecture · Nitish Prasad",
      path: "/labs/digital-twin/",
      description: "Interactive Contextual RAG, metric guardrail, and deterministic abstention workbench powering Nitish Prasad's portfolio digital twin.",
      styles: ["lab.css"],
    },
    ctx,
    main,
    { current: "labs", root: "../../" },
  );
}

export function labs(ctx) {
  const hero = stage({
    crumb: `<p class="crumb fade" style="--d:80ms"><span>Reusable tools &amp; architectures</span><span>3 interactive workbenches</span></p>`,
    title: `<span class="h1-name" data-split>Labs</span>`,
    after: `<p class="lede fade" style="--d:220ms">Inspect how Contextual RAG grounds this portfolio’s Digital Twin, run evaluation rules against recorded AI outputs, or map your own CSV records into a queryable knowledge graph.</p>`,
  });

  const cards = [
    `<article class="sheet" id="digital-twin-lab" data-r="flip" style="--i:0" aria-labelledby="lab-twin-h">
      <div class="sheet-top"><span>1.1</span><span>Grounded retrieval &amp; abstention</span></div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-twin-h"><a href="digital-twin/">Contextual RAG Lab (Digital Twin)</a></h3>
          <p class="sheet-copy">See how my Fact Bank attaches contextual headers and metric guardrails to every passage, scores hiring-manager queries across intent + context + prose, carries multi-turn topic state, and abstains deterministically before inference.</p>
          <div class="sheet-actions">${more({ label: "Open the Contextual RAG Lab", href: "digital-twin/" })} ${more({ label: "How the backend works", href: "twin-starter.md" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">26 chunks</span><span class="m-l">Build-verified against published pages with explicit Fact Bank guardrails</span></li>
            <li><span class="m-v">0 prose</span><span class="m-l">Extractive citation contract: models select a verified ID or abstain</span></li>
          </ul>
        </div>
      </div>
    </article>`,
    `<article class="sheet" id="eval-kit" data-r="flip" style="--i:1" aria-labelledby="lab-eval-h">
      <div class="sheet-top"><span>1.2</span><span>Product evaluation</span></div>
      <div class="hub-diagram">${evalFlow()}</div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-eval-h"><a href="eval-kit/?example=seattle">AI Eval Kit</a></h3>
          <p class="sheet-copy">Turn a recorded failure into a repeatable check. Load the Seattle observation, edit the rule, or bring an output from your own product.</p>
          <div class="sheet-actions">${more({ label: "Run the Seattle check", href: "eval-kit/?example=seattle" })} ${more({ label: "Download the reusable kit", href: "../downloads/ai-eval-kit.zip" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">Browser + CLI</span><span class="m-l">Identical evaluator runs client-side with zero server uploads or via Node.js CLI</span></li>
          </ul>
        </div>
      </div>
    </article>`,
    `<article class="sheet" id="graphrag" data-r="flip" style="--i:2" aria-labelledby="lab-graph-h">
      <div class="sheet-top"><span>1.3</span><span>Knowledge graphs</span></div>
      <div class="hub-diagram">${graphFlow()}</div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-graph-h"><a href="../demos/graphrag/#csv-workspace">GraphRAG Ontology Workbench</a></h3>
          <p class="sheet-copy">Bring your own records, review the proposed relationships, and build a graph you can query locally. The incident example shows how an approved mapping leads to a cited answer.</p>
          <div class="sheet-actions">${more({ label: "Build with your own files", href: "../demos/graphrag/#csv-workspace" })} ${more({ label: "Explore the recorded trace", href: "../demos/graphrag/#recorded" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">Row-cited</span><span class="m-l">Joins CSV entities only after human schema approval, preserving exact row provenance</span></li>
          </ul>
        </div>
      </div>
    </article>`,
  ].join("");

  const branchshelf = `<section class="sheet" id="branchshelf" aria-labelledby="branchshelf-title">
    <div class="sheet-top"><span>2.1</span><span>Cross-lab synthetic scenario</span></div>
    <div class="sheet-cols">
      <div>
        <h3 id="branchshelf-title">BranchShelf</h3>
        <p class="sheet-copy">A fictional library assistant that helps patrons pick up their holds—tested across both evaluation and ontology workbenches.</p>
        <div class="sheet-actions">${more({ label: "Run BranchShelf in the AI Eval Kit", href: "eval-kit/?example=branchshelf" })} ${more({ label: "Open BranchShelf in GraphRAG", href: "../demos/graphrag/?example=branchshelf#csv-workspace" })}</div>
      </div>
      <div class="prose" style="margin-top:0">
        <p><strong>Can a patron trust the pickup instructions?</strong> The AI Eval Kit catches an invented branch and a nine-day pickup promise that exceeds the seven-day limit. You decide whether the message is clear.</p>
        <p><strong>Who owns the pickup station?</strong> In GraphRAG, approve the CSV mappings and trace Eastgate Mall Locker Bank to the Locker Operations Team. The answer cites a row from each file.</p>
      </div>
    </div>
  </section>`;

  const archiveBlock = `<article class="bld" id="digital-twin">
    <div><p class="idx">3.1</p><h3>Digital Twin starter</h3></div>
    <div class="bld-r">
      <p>Use your own public passages to build a portfolio assistant that retrieves contextualized evidence and cites its source.</p>
      <p class="more-wrap"><a class="more" href="../twin-retrieval.mjs" download><span>Download retrieval module</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../assets/editorial/twin-facts.json" download><span>Example index</span> <span aria-hidden="true">↓</span></a> &nbsp; ${more({ label: "Setup guide", href: "twin-starter.md" })}</p>
    </div>
  </article>
  <article class="bld" id="model-routing">
    <div><p class="idx">3.2</p><h3>Technical archive &amp; field notes</h3></div>
    <div class="bld-r">
      <p>Explore the LLM Gateway routing demo, earlier experiments in evaluation, retrieval, and observability, and long-form field notes on AI evals.</p>
      <p class="more-wrap">${more({ label: "Browse the archive", href: "../archive.html" })} &nbsp; ${more({ label: "Explore LLM Gateway", href: "../demos/llm-gateway/" })} &nbsp; ${more({ label: "Read the field notes", href: "../writing/" })}</p>
    </div>
  </article>`;

  const main = `<main id="main" class="labs-hub">
${hero}
${section(1, "workbenches-title", "Interactive workbenches", `<div class="sheets">${cards}</div>`, { cls: "sec-alt", sticky: true })}
${section(2, "scenarios-title", "Shared scenario", branchshelf)}
${section(3, "archive-title", "Starter & archive", archiveBlock, { cls: "sec-alt" })}
${contactSection(4, { root: "../" })}
</main><script type="module" src="flows.mjs"></script>`;

  return layout(
    {
      title: "Labs · Nitish Prasad",
      description: "Interactive workbenches for Contextual RAG, product output evaluation, and local knowledge graphs.",
      path: "/labs/",
      styles: ["flows.css"],
    },
    ctx,
    main,
    { current: "labs", root: "../" },
  );
}
