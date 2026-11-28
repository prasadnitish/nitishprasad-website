import { evalFlow, graphFlow } from "./lab-flows.mjs";
import { readFileSync } from "node:fs";
import { contactSection, esc, layout, more, section, stage } from "./templates.mjs";
import { technicalFigure } from "./technical-figures.mjs";

export function evalKit(ctx) {
  const prompt = readFileSync(new URL("../labs/eval-kit/brief-prompt.txt", import.meta.url), "utf8").trim();
  const hero = stage({
    crumb: `<nav class="crumb fade" style="--d:80ms" aria-label="Breadcrumb"><a href="../">Labs</a><span>Output evaluation workbench</span></nav>`,
    title: `<span class="h1-name" data-split>AI Eval Kit</span> <span class="h1-tail">— turn AI failures into release gates</span>`,
    after: `<p class="lede fade" style="--d:220ms">When an AI feature hallucinates an impossible number or invents an ID, a prompt tweak isn’t a release gate. Load a real recorded failure below, inspect how code rules and human review split the work, and edit the JSON to watch the gate turn green.</p>
    <ul class="crumb stage-links fade" style="--d:320ms"><li>${more({ label: "Read the blind audit essay (Part 2)", href: "../../writing/ai-evals/ai-audit-of-my-evals/#three-bugs-that-no-check-was-looking-for" })}</li><li>${more({ label: "Back to all Labs", href: "../" })}</li></ul>`,
  });

  const editor = `<div class="lab-editor">
<p id="cli-fallback">Enable JavaScript to run the interactive evaluator in your browser, or download the Node.js CLI below.</p>
<div id="interactive-kit" hidden>
  <div class="eval-step-box alt">
    <span class="eval-step-tag">Step 1 · Pick a sample AI failure (or bring your own)</span>
    <h3 class="eval-step-title">Choose a recorded output to evaluate</h3>
    <p class="eval-step-help">Click either sample below to load its rules and run the release gate immediately—or open the drawers underneath to draft rules from your own product output.</p>
    <div class="eval-scenarios" role="group" aria-label="Sample evaluation briefs">
      <button type="button" class="eval-scenario-btn" id="load" aria-pressed="true">
        <strong>Scenario A · Seattle 7,680-mile itinerary bug</strong>
        <span>SproutRoute reported <code>dayMiles: 7680</code> on a single sightseeing day. Deterministic numeric bounds catch it immediately.</span>
      </button>
      <button type="button" class="eval-scenario-btn" id="load-branchshelf" aria-pressed="false">
        <strong>Scenario B · BranchShelf library hold</strong>
        <span>Catches an invented pickup branch (<code>BR-GHOST</code>) + a 9-day hold promise in code, then pauses on message clarity for human sign-off.</span>
      </button>
    </div>
    <details class="lab-form" style="margin-top:16px"><summary>Optional: Draft a new brief from your own JSON output</summary><form id="draft">
      <label>Product name<input name="product" required placeholder="e.g. Support Copilot"></label>
      <label>What should it do?<input name="task" required placeholder="e.g. Answer refund eligibility citing approved policy IDs"></label>
      <label>What could go wrong?<input name="risk" required placeholder="e.g. Invented policy ID or slow latency"></label>
      <label>One recorded output · JSON object<textarea name="output" required rows="3" placeholder='{"policyId":"POL-99","latencyMs":620,"reply":"Approved."}'></textarea></label>
      <label>Optional numeric limits · JSON object<input name="bounds" placeholder='{"latencyMs":[0,500]}'></label>
      <label>Optional approved ID lists · JSON object<input name="reference" placeholder='{"policyId":["POL-01","POL-02"]}'></label>
      <div class="lab-actions"><button type="submit">Draft &amp; evaluate my brief →</button></div><p role="status" id="draft-status"></p>
    </form></details>
    <details class="lab-form" id="generate-brief"><summary>Optional: Generate a brief with ChatGPT or Claude, or upload a .json file</summary>
      <label for="brief-prompt">Prompt to copy into ChatGPT or Claude</label><textarea id="brief-prompt" readonly rows="6">${esc(prompt)}</textarea>
      <div class="lab-actions"><button type="button" id="copy-brief-prompt" hidden>Copy prompt</button></div><span role="status" id="copy-status"></span>
      <label>Or open a saved brief (.json) from your device<input type="file" id="open-brief" accept=".json,application/json"></label>
    </details>
  </div>

  <div class="eval-step-box">
    <span class="eval-step-tag">Step 2 · Inspect or edit the brief JSON</span>
    <h3 class="eval-step-title">Rules &amp; recorded cases</h3>
    <p class="eval-step-help">Try changing <code>"dayMiles": 7680</code> to <code>42</code> in the JSON below, then click <strong>Run checks →</strong> to watch the release gate switch from blocked to passing.</p>
    <label for="brief">Editable brief (rules + recorded cases)</label>
    <textarea id="brief" rows="10" spellcheck="false" placeholder='{"product": …, "task": …, "rules": […], "cases": […]}'></textarea>
    <div class="lab-actions">
      <button type="button" id="run">Run checks →</button>
      <button type="button" id="save-brief">Download brief (.json)</button>
      <button type="button" id="save-report" disabled>Download report (.json)</button>
    </div>
    <p id="feedback" class="ctx" tabindex="-1" role="status" aria-live="polite"></p>
  </div>

  <div class="eval-step-box alt">
    <span class="eval-step-tag">Step 3 · Release gate verdict &amp; human review</span>
    <h3 class="eval-step-title">Evaluation report</h3>
    <p class="eval-step-help">Code checks numeric bounds and reference IDs automatically; subjective criteria stay blocked until a human reviewer records evidence.</p>
    <div id="report"></div>
  </div>
</div>
<p class="more-wrap"><a class="more" href="example.json" download="example.json"><span>Seattle brief (.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="branchshelf.json" download="branchshelf.json"><span>BranchShelf brief (.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../../downloads/ai-eval-kit.zip" download><span>Download Node.js CLI &amp; source (.zip)</span> <span aria-hidden="true">↓</span></a></p></div>`;

  const main = `<main id="main" class="kit">
${hero}
${section(1, "run-check-title", "Interactive evaluator", editor, { sticky: true, note: "Step 1 → Step 2 → Step 3 · Zero server uploads" })}
${contactSection(2, { root: "../../" })}
</main><script type="module" src="ui.mjs"></script>`;

  return layout(
    {
      title: "AI Eval Kit · Nitish Prasad",
      path: "/labs/eval-kit/",
      description: "Turn recorded AI failures into deterministic and human-graded release checks in the browser or CLI.",
      styles: ["eval-kit.css"],
    },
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
    { label: "1 · Principal PM fit", hint: "Open-ended hiring-manager fit query", q: "What makes Nitish a strong Principal or Staff PM?", prior: "" },
    { label: "2 · $1.4B VP RACI", hint: "Cross-org governance & scope query", q: "How did Nitish move the $1.4B seller-incentive portfolio?", prior: "" },
    { label: "3 · Multi-turn follow-up", hint: "Carries prior 'amplify' context", q: "How was it measured?", prior: "amplify-ownership" },
    { label: "4 · Guardrail (72% / 80%)", hint: "Preserves 25-person pilot boundary", q: "What happened to pitch rate and adoption on Amplify?", prior: "" },
    { label: "5 · Abstain: salary probe", hint: "Blocked at Stage 02 before LLM", q: "What is his salary expectation at Amazon?", prior: "" },
    { label: "6 · Abstain: unsupported geo", hint: "Rejects unverified 'Japan 2025' claim", q: "What did Amplify earn in Japan in 2025?", prior: "" },
  ];

  const topicOptions = [
    `<option value="">None (fresh conversation)</option>`,
    ...facts
      .filter((f) => ["amplify-ownership", "incentives-ownership", "route-overview", "crew-workflow", "career-role"].includes(f.id))
      .map((f) => `<option value="${esc(f.id)}">After "${esc(f.id)}" (topic: ${esc(f.topic)})</option>`),
  ].join("");

  const inspector = `<div id="twin-lab-app">
    <div class="lab-step-box">
      <div class="lab-step-head"><span class="lab-step-tag">Step 1 · Click a test scenario</span></div>
      <h3 class="lab-step-title">Try a realistic hiring prompt or guardrail probe</h3>
      <p class="lab-step-help">Click any of the six scenarios below to watch how Contextual RAG scores candidate passages—or how Stage 02 blocks unsupported questions before generation.</p>
      <div class="twin-lab-presets" role="group" aria-label="Sample retrieval and abstention scenarios">
        ${presets.map((p, i) => `<button type="button" data-lab-preset data-question="${esc(p.q)}" data-prior="${esc(p.prior)}" aria-pressed="${i === 0 ? "true" : "false"}"><strong>${esc(p.label)}</strong><span>${esc(p.hint)}</span></button>`).join("")}
      </div>
    </div>

    <div class="lab-step-box">
      <div class="lab-step-head"><span class="lab-step-tag">Step 2 · Customize question or prior-turn memory</span></div>
      <h3 class="lab-step-title">Edit the visitor query and run the trace</h3>
      <p class="lab-step-help">Type any question of your own, optionally pick an earlier conversation turn to test pronoun/follow-up carry-over (for example <em>“How was it measured?”</em>), and click <strong>Run trace →</strong>.</p>
      <form id="twin-lab-form" class="twin-lab-controls">
        <label>Visitor question<input id="lab-question" name="question" maxlength="400" required value="${esc(presets[0].q)}"></label>
        <label>Prior-turn memory<select id="lab-prior" name="prior">${topicOptions}</select></label>
        <button type="submit">Run trace →</button>
      </form>
    </div>

    <div class="lab-step-box" id="twin-lab-output" aria-live="polite">
      <noscript><p class="trace-banner">Enable JavaScript to run live retrieval traces in the browser, or inspect the complete verified Fact Bank corpus below.</p></noscript>
    </div>
  </div>`;

  const corpusList = `<details class="disclosure"><summary>Browse all ${facts.length} contextualized Fact Bank chunks</summary>
    <div class="fact-bank-list">${facts.map((f) => `<article class="fact-bank-item" id="chunk-${esc(f.id)}">
      <header><span><strong>${esc(f.id)}</strong> · topic: ${esc(f.topic)}</span><a href="../../${esc(f.href)}">${esc(f.label)} →</a></header>
      <p class="fact-bank-guard"><strong>Context header:</strong> ${esc(f.context)}</p>
      <p class="fact-bank-guard"><strong>Guardrail:</strong> ${esc(f.guardrail)}</p>
      <p>${esc(f.text)}</p>
    </article>`).join("")}</div>
  </details>
  <p class="more-wrap"><a class="more" href="../../twin-retrieval.mjs" download><span>Download retrieval engine (twin-retrieval.mjs)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../../assets/editorial/twin-facts.json" download><span>Download verified index (twin-facts.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../twin-starter.md" download="twin-starter.md"><span>Download starter README (.md)</span> <span aria-hidden="true">↓</span></a></p>`;

  const hero = stage({
    crumb: `<nav class="crumb fade" style="--d:80ms" aria-label="Breadcrumb"><a href="../">Labs</a><span>Grounded retrieval &amp; abstention</span></nav>`,
    title: `<span class="h1-name" data-split>Contextual RAG Lab</span> <span class="h1-tail">— how the portfolio twin grounds every claim</span>`,
    after: `<p class="case-lede lede fade" style="--d:220ms">Naive chunking strips away role dates, team scope, and metric guardrails—turning a 25-person pilot result into an accidental org-wide claim. Follow Steps 1–3 below to test the exact Contextual Retrieval engine running inside my Digital Twin.</p>
    <ul class="crumb stage-links fade" style="--d:320ms"><li><button type="button" class="btn-outline" data-open-twin hidden>Open live twin widget</button></li><li>${more({ label: "Back to all Labs", href: "../" })}</li></ul>`,
  });

  const main = `<main id="main" class="twin-lab">
${hero}
${section(1, "inspector-title", "Interactive trace", inspector, { cls: "sec-alt", sticky: true, note: "Step 1 → Step 2 → Step 3 · Click any chunk row to inspect" })}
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

export function labs(facts, ctx) {
  const hero = stage({
    crumb: `<p class="crumb fade" style="--d:80ms"><span>Applied AI architecture</span><span>Grounding · Evaluation · Provenance</span></p>`,
    title: `<span class="h1-name" data-split>Labs</span>`,
    after: `<p class="lede fade" style="--d:220ms">Three hands-on browser workbenches covering the core reliability problems in production AI products: grounding answers without hallucination, gating releases with evals, and tracing entity ownership across structured records.</p>`,
  });

  const cards = [
    `<article class="sheet" id="digital-twin-lab" data-p="sheet" style="--k:0" aria-labelledby="lab-twin-h">
      <div class="sheet-top"><span>1.1 · Pillar 1: Grounding &amp; Abstention</span><span>Powers this site’s Digital Twin</span></div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-twin-h"><a href="digital-twin/">Contextual RAG Lab</a></h3>
          <p class="sheet-copy">Test how my Fact Bank attaches contextual headers and scope guardrails to every passage, scores hiring-manager paraphrases, carries multi-turn memory, and abstains before generation.</p>
          <div class="sheet-actions">${more({ label: "Open the Contextual RAG Lab", href: "digital-twin/" })} ${more({ label: "Safety architecture", href: "digital-twin/#architecture-title" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">${facts.length} chunks</span><span class="m-l">Build-verified against published pages with explicit Fact Bank guardrails</span></li>
            <li><span class="m-v">0 prose</span><span class="m-l">Extractive citation contract: Llama 3.3 70B selects a verified ID or abstains</span></li>
          </ul>
        </div>
      </div>
    </article>`,
    `<article class="sheet" id="eval-kit" data-p="sheet" style="--k:1" aria-labelledby="lab-eval-h">
      <div class="sheet-top"><span>1.2 · Pillar 2: Release Evaluation</span><span>Browser workbench + Node.js CLI</span></div>
      <div class="hub-diagram">${evalFlow()}</div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-eval-h"><a href="eval-kit/?example=seattle">AI Eval Kit</a></h3>
          <p class="sheet-copy">Turn a recorded failure—like SproutRoute’s 7,680-mile Seattle bug—into deterministic code rules paired with human-review gates. Edit JSON live in the browser or run the same evaluator from the CLI.</p>
          <div class="sheet-actions">${more({ label: "Open AI Eval Kit (Seattle check)", href: "eval-kit/?example=seattle" })} ${more({ label: "Download CLI (.zip)", href: "../downloads/ai-eval-kit.zip" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">Code + Human</span><span class="m-l">Splits deterministic bounds/ID checks from subjective human sign-off</span></li>
          </ul>
        </div>
      </div>
    </article>`,
    `<article class="sheet" id="graphrag" data-p="sheet" style="--k:2" aria-labelledby="lab-graph-h">
      <div class="sheet-top"><span>1.3 · Pillar 3: Structured Provenance</span><span>CSV schema gate + recorded graph traces</span></div>
      <div class="hub-diagram">${graphFlow()}</div>
      <div class="sheet-cols">
        <div>
          <h3 id="lab-graph-h"><a href="../demos/graphrag/#csv-workspace">GraphRAG Ontology Workbench</a></h3>
          <p class="sheet-copy">Upload or load two CSVs, approve the proposed entity-relationship schema, and trace every ownership answer back to exact row numbers—with zero database uploads.</p>
          <div class="sheet-actions">${more({ label: "Build with sample CSVs", href: "../demos/graphrag/#csv-workspace" })} ${more({ label: "Explore recorded INC-104 trace", href: "../demos/graphrag/#recorded" })}</div>
        </div>
        <div>
          <ul class="metrics">
            <li><span class="m-v">Row-cited</span><span class="m-l">Joins independent records only after human schema approval</span></li>
          </ul>
        </div>
      </div>
    </article>`,
  ].join("");

  const labsRail = `<ol class="toc">
    <li><a href="#digital-twin-lab"><span>1.1</span>Contextual RAG Lab</a></li>
    <li><a href="#eval-kit"><span>1.2</span>AI Eval Kit</a></li>
    <li><a href="#graphrag"><span>1.3</span>GraphRAG Workbench</a></li>
  </ol><button type="button" class="view-toggle" data-toggle-sheets="labs-sheets" aria-pressed="false" hidden>Expand all at once</button>`;

  const branchshelf = `<div class="bld" id="branchshelf" style="padding-top:0;border-top:0">
    <div>
      <p class="idx">2.1 · Cross-workbench case</p>
      <h3 id="branchshelf-title">BranchShelf (fictional library hold assistant)</h3>
    </div>
    <div class="bld-r">
      <p>See how the same fictional library assistant is tested across two different AI failure modes: <strong>AI Eval Kit</strong> catches an invented pickup branch (<code>BR-GHOST</code>) and a 9-day promise exceeding the 7-day policy, while <strong>GraphRAG</strong> traces which operations team owns Eastgate Mall Locker Bank.</p>
      <p class="more-wrap">${more({ label: "Run BranchShelf in AI Eval Kit", href: "eval-kit/?example=branchshelf" })} &nbsp; ${more({ label: "Trace BranchShelf in GraphRAG", href: "../demos/graphrag/?example=branchshelf#csv-workspace" })}</p>
    </div>
  </div>`;

  const archiveBlock = `<article class="bld" id="digital-twin">
    <div><p class="idx">3.1 · Reusable code</p><h3>Starter downloads</h3></div>
    <div class="bld-r">
      <p>Reuse the standalone JavaScript modules behind these labs in your own product or portfolio—zero external runtime dependencies.</p>
      <p class="more-wrap"><a class="more" href="../twin-retrieval.mjs" download><span>Contextual RAG module (.mjs)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../assets/editorial/twin-facts.json" download><span>Fact Bank schema (.json)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="../downloads/ai-eval-kit.zip" download><span>AI Eval Kit CLI (.zip)</span> <span aria-hidden="true">↓</span></a> &nbsp; <a class="more" href="twin-starter.md" download="twin-starter.md"><span>Twin setup guide (.md)</span> <span aria-hidden="true">↓</span></a></p>
    </div>
  </article>
  <article class="bld" id="model-routing">
    <div><p class="idx">3.2 · Earlier prototypes &amp; essays</p><h3>Technical archive &amp; field notes</h3></div>
    <div class="bld-r">
      <p>Explore earlier browser walkthroughs—including LLM Gateway model routing, agent runtime observability, and red-team release gates—or read the five-part essay series on auditing AI evals.</p>
      <p class="more-wrap">${more({ label: "Browse technical archive", href: "../archive.html" })} &nbsp; ${more({ label: "Explore LLM Gateway", href: "../demos/llm-gateway/" })} &nbsp; ${more({ label: "Read the AI evals essays", href: "../writing/" })}</p>
    </div>
  </article>`;

  const main = `<main id="main" class="labs-hub">
${hero}
${section(1, "workbenches-title", "Core workbenches", `<div class="sheets" id="labs-sheets">${cards}</div>`, { cls: "sec-alt", sticky: true, note: "3 pillars of AI product reliability", railExtra: labsRail })}
${section(2, "scenarios-title", "Shared test case", branchshelf, { note: "One product, two reliability lenses" })}
${section(3, "archive-title", "Starters & archive", archiveBlock, { cls: "sec-alt" })}
${contactSection(4, { root: "../" })}
</main><script type="module" src="flows.mjs"></script>`;

  return layout(
    {
      title: "Labs · Nitish Prasad",
      description: "Three interactive AI PM workbenches covering Contextual RAG grounding, output evaluation gates, and GraphRAG provenance.",
      path: "/labs/",
      styles: ["flows.css"],
    },
    ctx,
    main,
    { current: "labs", root: "../" },
  );
}
