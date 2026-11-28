import { draftBrief, evaluate, recordReview } from "./kit.mjs";

const input = document.querySelector("#brief");
const feedback = document.querySelector("#feedback");
const report = document.querySelector("#report");
const saveReport = document.querySelector("#save-report");
const loadSeattleBtn = document.querySelector("#load");
const loadBranchBtn = document.querySelector("#load-branchshelf");

document.querySelector("#interactive-kit").hidden = false;
document.querySelector("#cli-fallback").hidden = true;

const copyPrompt = document.querySelector("#copy-brief-prompt");
copyPrompt.hidden = false;
copyPrompt.onclick = async () => {
  const prompt = document.querySelector("#brief-prompt");
  const message = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText(prompt.value);
    message.textContent = "Prompt copied.";
  } catch {
    prompt.focus();
    prompt.select();
    message.textContent = "Prompt selected. Use your device’s Copy command.";
  }
};

let lastReport;
let revision = 0;

function setActiveSample(sample) {
  if (loadSeattleBtn) loadSeattleBtn.setAttribute("aria-pressed", String(sample === "seattle"));
  if (loadBranchBtn) loadBranchBtn.setAttribute("aria-pressed", String(sample === "branchshelf"));
}

input.oninput = () => {
  revision++;
  report.replaceChildren();
  feedback.textContent = "JSON edited — click “Run checks →” to update the release gate.";
  lastReport = null;
  saveReport.disabled = true;
};

function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector("#save-brief").onclick = () => {
  try {
    const brief = JSON.parse(input.value);
    evaluate(brief);
    download("brief.json", brief);
  } catch (error) {
    feedback.textContent = "Check your brief. " + error.message;
  }
};

saveReport.onclick = () => {
  if (lastReport) download("report.json", lastReport);
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === "className") node.className = v;
    else if (k === "dataset") Object.assign(node.dataset, v);
    else node.setAttribute(k, v);
  }
  for (const child of children) {
    if (child == null) continue;
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

function reviewForm(row) {
  const form = el("form", { className: "eval-review-box" });
  const helper = el(
    "p",
    {},
    "Human judgment gate: deterministic code cannot score subjective clarity. Enter your inspection note below and record Pass or Fail to update the JSON brief.",
  );
  const label = el("label", {}, "Reviewer evidence", el("textarea", { name: "note", required: "required", rows: "2", placeholder: "e.g. Checked pickup message: clear instructions, but pickup window promise is wrong." }));
  const actions = el(
    "div",
    { className: "eval-review-actions" },
    el("button", { type: "submit", value: "pass" }, "Record human pass"),
    el("button", { type: "submit", value: "fail" }, "Record human failure"),
  );
  form.append(helper, label, actions);
  form.onsubmit = (event) => {
    event.preventDefault();
    try {
      const updated = recordReview(JSON.parse(input.value), row.case, row.rule, event.submitter.value, form.elements.note.value);
      input.value = JSON.stringify(updated, null, 2);
      run();
      feedback.textContent += ` Human review recorded for ${row.case} / ${row.rule}.`;
      feedback.focus();
    } catch (error) {
      feedback.textContent = error.message;
    }
  };
  return form;
}

document.querySelector("#open-brief").onchange = async (event) => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  const version = ++revision;
  try {
    const text = (await file.text()).replace(/^\uFEFF/, "");
    if (version !== revision) return;
    evaluate(JSON.parse(text));
    input.value = text;
    setActiveSample("");
    run();
    feedback.textContent = `${file.name} loaded and evaluated.`;
  } catch (error) {
    if (version === revision) feedback.textContent = "Could not open this brief. " + error.message;
  }
};

const sampleFiles = new Map([
  ["seattle", "./example.json"],
  ["branchshelf", "./branchshelf.json"],
]);

async function loadExample(sample, autoRun = true) {
  const version = ++revision;
  try {
    const response = await fetch(new URL(sampleFiles.get(sample), import.meta.url));
    if (!response.ok) throw Error("Could not load the example.");
    const example = await response.text();
    if (version !== revision) return;
    input.value = example;
    setActiveSample(sample);
    if (autoRun) run();
    else feedback.textContent = "Example loaded. Edit it or run the checks.";
  } catch (error) {
    if (version === revision) feedback.textContent = error.message;
  }
}

loadSeattleBtn.onclick = () => loadExample("seattle", true);
loadBranchBtn.onclick = () => loadExample("branchshelf", true);

function run() {
  report.replaceChildren();
  try {
    const parsed = JSON.parse(input.value);
    lastReport = evaluate(parsed);
    const { criteria, strategy, results } = lastReport;
    saveReport.disabled = false;

    const passCount = results.filter((r) => r.status === "pass").length;
    const failCount = results.filter((r) => r.status === "fail").length;
    const reviewCount = results.filter((r) => r.status === "review" || r.status === "incomplete").length;
    const allClear = failCount === 0 && reviewCount === 0 && results.length > 0;

    feedback.textContent = `Evaluated ${results.length} rule${results.length === 1 ? "" : "s"} for "${parsed.product || "Brief"}": ${passCount} passed, ${failCount} failed, ${reviewCount} awaiting review.`;

    const banner = el(
      "div",
      { className: "eval-gate-banner", dataset: { gate: allClear ? "ready" : "blocked" } },
      el(
        "div",
        {},
        el("span", { className: "eval-gate-pill" }, allClear ? "Release gate: PASS" : "Release gate: BLOCKED"),
        el(
          "p",
          { style: "margin-top:8px;font-weight:700" },
          allClear
            ? `All ${results.length} checks passed for ${parsed.product}. Ready to ship.`
            : `${failCount} check${failCount === 1 ? "" : "s"} failed and ${reviewCount} need${reviewCount === 1 ? "s" : ""} human review before ${parsed.product} can ship.`,
        ),
      ),
      el("div", { className: "eval-gate-counts" }, `${passCount} pass · ${failCount} fail · ${reviewCount} human review`),
    );
    report.append(banner);

    const cardsWrap = el("div", { className: "eval-cards" });
    for (const row of results) {
      const badgeLabel =
        row.status === "review"
          ? "Needs human review"
          : row.reviewedByHuman
            ? `${row.status.toUpperCase()} (human verified)`
            : row.status.toUpperCase();

      const card = el(
        "section",
        { className: "eval-card", dataset: { status: row.status } },
        el(
          "div",
          { className: "eval-card-head" },
          el("h3", {}, `${row.rule} · Case "${row.case}"`),
          el("span", { className: "eval-status-badge" }, badgeLabel),
        ),
        el("p", { className: "eval-evidence", style: "font-weight:600" }, `Risk checked: ${row.risk}`),
        el(
          "div",
          { className: "eval-io-grid" },
          el("div", { className: "eval-io-box" }, el("b", {}, `Observed field (${row.field})`), JSON.stringify(row.observed)),
          el("div", { className: "eval-io-box" }, el("b", {}, "Expected rule / policy"), JSON.stringify(row.expected)),
        ),
        el("p", { className: "eval-evidence" }, (row.reviewedByHuman ? "Reviewer evidence: " : "Evaluator finding: ") + row.evidence),
      );
      if (row.nextStep) card.append(el("p", { className: "eval-evidence", style: "color:var(--muted)" }, row.nextStep));
      if (row.status === "review" || row.reviewedByHuman) card.append(reviewForm(row));
      cardsWrap.append(card);
    }
    report.append(cardsWrap);

    const details = el(
      "details",
      { className: "disclosure" },
      el("summary", {}, "View generated rubric criteria & evaluation strategy"),
      el("pre", { className: "mono-block", style: "padding:16px 0" }, [...criteria.map((row) => `${row.id} — ${row.criterion}`), "", ...strategy].join("\n\n")),
    );
    report.append(details);
  } catch (error) {
    feedback.textContent = "Check your brief JSON. " + error.message;
  }
}

document.querySelector("#run").onclick = run;

document.querySelector("#draft").onsubmit = (event) => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget));
  const status = document.querySelector("#draft-status");
  try {
    for (const key of ["output", "bounds", "reference"]) fields[key] = JSON.parse(fields[key] || "{}");
    input.value = JSON.stringify(draftBrief(fields), null, 2);
    setActiveSample("");
    run();
    status.textContent = "Draft created and evaluated in Step 3 below.";
  } catch (error) {
    status.textContent = error.message;
  }
};

const requestedSample = new URLSearchParams(location.search).get("example");
loadExample(sampleFiles.has(requestedSample) ? requestedSample : "seattle", true);
