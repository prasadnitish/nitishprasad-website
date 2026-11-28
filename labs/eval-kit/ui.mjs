import {draftBrief, evaluate, recordReview} from "./kit.mjs";
const input = document.querySelector("#brief");
const feedback = document.querySelector("#feedback");
const report = document.querySelector("#report");
const saveReport = document.querySelector("#save-report");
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
input.oninput = () => {
  revision++;
  report.replaceChildren();
  feedback.textContent = "";
  lastReport = null;
  saveReport.disabled = true;
};
function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + "\n"], {type:"application/json"}));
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
  } catch (error) { feedback.textContent = "Check your brief. " + error.message; }
};
saveReport.onclick = () => { if (lastReport) download("report.json", lastReport); };

function paragraph(text) {
  const p = document.createElement("p");
  p.textContent = text;
  return p;
}

function reviewForm(row) {
  const form = document.createElement("form");
  form.innerHTML = '<label>Reviewer evidence<textarea name="note" required rows="2"></textarea></label><button value="pass">Record pass</button> <button value="fail">Record failure</button>';
  form.onsubmit = event => {
    event.preventDefault();
    try {
      const updated = recordReview(JSON.parse(input.value), row.case, row.rule, event.submitter.value, form.elements.note.value);
      input.value = JSON.stringify(updated, null, 2);
      run();
      feedback.textContent += " Review recorded for " + row.case + " / " + row.rule + ".";
      feedback.focus();
    } catch (error) { feedback.textContent = error.message; }
  };
  return form;
}

document.querySelector("#open-brief").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  const version = ++revision;
  try {
    const text = (await file.text()).replace(/^\uFEFF/, "");
    if (version !== revision) return;
    evaluate(JSON.parse(text));
    input.value = text;
    input.oninput();
    feedback.textContent = file.name + " opened. Edit the brief or run its checks.";
    input.focus();
  } catch (error) {
    if (version === revision) feedback.textContent = "Could not open this brief. " + error.message;
  }
};

const sampleFiles = new Map([["seattle", "./example.json"], ["branchshelf", "./branchshelf.json"]]);
async function loadExample(sample, autoRun = false) {
  const version = ++revision;
  try {
    const response = await fetch(new URL(sampleFiles.get(sample), import.meta.url));
    if (!response.ok) throw Error("Could not load the example.");
    const example = await response.text();
    if (version !== revision) return;
    input.value = example;
    input.oninput();
    if (autoRun) run();
    else feedback.textContent = "Example loaded. Edit it or run the checks.";
  } catch (error) { if (version === revision) feedback.textContent = error.message; }
}
document.querySelector("#load").onclick = () => loadExample("seattle");
document.querySelector("#load-branchshelf").onclick = () => loadExample("branchshelf");
function run() {
  input.oninput();
  try {
    lastReport = evaluate(JSON.parse(input.value));
    const {criteria, strategy, results} = lastReport;
    saveReport.disabled = false;
    feedback.textContent = results.length + " checks completed.";
    for (const row of results) {
      const section = document.createElement("section");
      const title = document.createElement("h3");
      title.textContent = [row.status.toUpperCase(), row.case, row.rule].join(" · ");
      section.append(title, paragraph("Risk: " + row.risk), paragraph("Observed " + row.field + ": " + JSON.stringify(row.observed)),
        paragraph("Expected: " + JSON.stringify(row.expected)), paragraph((row.reviewedByHuman ? "Reviewer evidence: " : "") + row.evidence));
      if (row.nextStep) section.append(paragraph(row.nextStep));
      if (row.status === "review" || row.reviewedByHuman) section.append(reviewForm(row));
      report.append(section);
    }
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Generated rubric and evaluation strategy";
    const body = document.createElement("pre");
    body.textContent = [...criteria.map(row => row.id + " — " + row.criterion), "", ...strategy].join("\n\n");
    details.append(summary, body);
    report.append(details);
  } catch (error) { feedback.textContent = "Check your brief. " + error.message; }
}
document.querySelector("#run").onclick = run;

document.querySelector("#draft").onsubmit = event => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(event.currentTarget));
  const status = document.querySelector("#draft-status");
  try {
    for (const key of ["output", "bounds", "reference"]) fields[key] = JSON.parse(fields[key] || "{}");
    input.value = JSON.stringify(draftBrief(fields), null, 2);
    input.oninput();
    status.textContent = "Draft ready below. Review the rules before running them.";
    input.focus();
  } catch (error) { status.textContent = error.message; }
};

const requestedSample = new URLSearchParams(location.search).get("example");
if (sampleFiles.has(requestedSample)) loadExample(requestedSample, true);
