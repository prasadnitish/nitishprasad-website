import { readFileSync } from "node:fs";
import { evaluate } from "../labs/eval-kit/kit.mjs";
import { esc } from "./templates.mjs";

function flow(title, diagram, conclusion) {
  return `<section class="lab-flow" aria-label="${esc(title)}">
    <h3>${esc(title)}</h3>${diagram}<div class="flow-foot"><p data-flow-result>${conclusion}</p><button type="button" hidden data-flow-control>Pause flow</button></div></section>`;
}

export function evalFlow() {
  const brief = JSON.parse(readFileSync(new URL("../labs/eval-kit/example.json", import.meta.url), "utf8"));
  const rule = brief.rules[0];
  const observed = brief.cases[0].output[rule.field];
  const {status} = evaluate(brief).results[0];
  const ceiling = Math.ceil(observed / 1000) * 1000;
  const miles = observed.toLocaleString("en-US");
  return flow("A sightseeing day in Seattle",
    `<div class="eval-record"><span class="label">SproutRoute · recorded output</span><p><code>${esc(rule.field)}</code> <strong>${miles}</strong> miles</p></div>
    <div class="distance-scale" style="--limit:${100*rule.max/ceiling}%;--observed:${100*observed/ceiling}%">
      <span class="limit-mark"><b>${rule.max} mi</b>Example limit</span><span class="distance-line" data-flow-line></span>
      <span class="observed-mark" data-flow-marker><b>${miles} mi</b>Observed</span>
    </div>`,
    `<strong>${status === "fail" ? "Fail" : esc(status)}</strong> · ${miles} miles exceeds the example limit of ${rule.max}.`);
}

export function graphFlow() {
  const nodes = [["Incident","INC-104"],["Service","Authentication Service"],["Team","Identity Foundations"]];
  const edges = ["impacts","owned by"];
  const diagram = nodes.map(([label,name],index) => `<div class="graph-record"><span class="label">${label}</span><strong>${name}</strong></div>${edges[index] ? `<div class="graph-edge"><span>${edges[index]}</span><i data-flow-edge></i></div>` : ""}`).join("");
  return flow("Who owns the service affected by INC-104?",
    `<div class="mapping-step"><span class="label">Mapping review</span><span class="approval-state"><span data-flow-proposed aria-hidden="true">Proposed links</span><b data-flow-approved>Mapping approved</b></span></div>
    <div class="graph-path" aria-label="Recorded ownership path">${diagram}</div>`,
    "<strong>Identity Foundations</strong> owns Authentication Service in the recorded example.");
}
