import { explainRetrieval } from "../../twin-retrieval.mjs";

const root = document.querySelector("#twin-lab-app");
if (root) {
  const form = root.querySelector("#twin-lab-form");
  const queryInput = root.querySelector("#lab-question");
  const priorSelect = root.querySelector("#lab-prior");
  const output = root.querySelector("#twin-lab-output");
  const presetButtons = [...root.querySelectorAll("[data-lab-preset]")];

  let factsCache;
  async function loadFacts() {
    if (!factsCache) {
      const res = await fetch("../../assets/editorial/twin-facts.json", { credentials: "omit" });
      if (!res.ok) throw new Error("Unable to load verified Fact Bank index.");
      factsCache = await res.json();
    }
    return factsCache;
  }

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

  async function runInspector(question, previousId = "") {
    output.replaceChildren(el("p", { className: "trace-tokens" }, "Running Contextual RAG trace…"));
    try {
      const facts = await loadFacts();
      const trace = explainRetrieval(question, previousId || null, facts);
      output.replaceChildren();

      const answered = trace.candidates.length > 0 && !trace.abstentionReason;
      const top = trace.candidates[0];

      const banner = el(
        "div",
        { className: "trace-banner", dataset: { verdict: answered ? "answered" : "abstained" } },
        el(
          "div",
          {},
          el("span", { className: "trace-badge" }, answered ? `Selected · ${top.fact.id}` : "Abstained before generation"),
          el(
            "p",
            { style: "margin-top:8px;font-weight:600" },
            answered
              ? `Matched "${top.fact.label}" (total score ${top.totalScore.toFixed(2)}) — ready for extractive citation.`
              : trace.abstentionReason,
          ),
        ),
        el(
          "div",
          { className: "trace-tokens" },
          `Normalized terms: [${trace.tokens.join(", ") || "none"}]`,
          trace.followUpTopic ? ` · Prior-turn topic carried: ${trace.followUpTopic}` : "",
        ),
      );
      output.append(banner);

      if (answered) {
        const naiveCard = el(
          "article",
          { className: "chunk-card" },
          el("p", { className: "chunk-kicker" }, "Without Contextual RAG (raw isolated chunk)"),
          el("p", { className: "chunk-excerpt" }, top.fact.text),
          el(
            "p",
            { className: "chunk-guardrail" },
            `Passage-only lexical score: ${top.passageScore.toFixed(2)}. Isolated sentences often omit role dates, project names, or scope boundaries.`,
          ),
        );

        const contextualCard = el(
          "article",
          { className: "chunk-card contextual" },
          el("p", { className: "chunk-kicker" }, "With Contextual RAG + Fact Bank Guardrail"),
          el("div", { className: "chunk-header-tag" }, `Context: ${top.fact.context}`),
          el("div", { className: "chunk-guardrail" }, `Guardrail: ${top.fact.guardrail}`),
          el("p", { className: "chunk-excerpt" }, top.fact.text),
          el("a", { className: "more", href: `../../${top.fact.href}` }, el("span", {}, `Source: ${top.fact.label}`), el("span", { "aria-hidden": "true" }, "→")),
        );

        output.append(el("div", { className: "chunk-compare" }, naiveCard, contextualCard));

        const tbody = el("tbody");
        trace.candidates.forEach((row, index) => {
          const tr = el(
            "tr",
            { className: index === 0 ? "winner" : "" },
            el("td", { className: "num" }, String(index + 1)),
            el("td", {}, el("strong", {}, row.fact.id), el("div", { className: "trace-tokens" }, `${row.fact.topic} · ${row.fact.label}`)),
            el("td", { className: "num" }, row.questionScore.toFixed(2)),
            el("td", { className: "num" }, row.contextScore.toFixed(2)),
            el("td", { className: "num" }, row.passageScore.toFixed(2)),
            el("td", { className: "num" }, row.totalScore.toFixed(2)),
          );
          tbody.append(tr);
        });

        const table = el(
          "div",
          { className: "score-wrap", role: "region", tabindex: "0", "aria-label": "Candidate chunk scores" },
          el(
            "table",
            { className: "score-table" },
            el(
              "thead",
              {},
              el(
                "tr",
                {},
                el("th", { scope: "col", className: "num" }, "#"),
                el("th", { scope: "col" }, "Chunk ID & source"),
                el("th", { scope: "col", className: "num" }, "Intent"),
                el("th", { scope: "col", className: "num" }, "Context hdr"),
                el("th", { scope: "col", className: "num" }, "Passage"),
                el("th", { scope: "col", className: "num" }, "Total"),
              ),
            ),
            tbody,
          ),
        );
        output.append(table);
      }
    } catch (err) {
      output.replaceChildren(el("p", {}, err.message || "Could not run trace."));
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    presetButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    runInspector(queryInput.value, priorSelect.value);
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      queryInput.value = btn.dataset.question || "";
      priorSelect.value = btn.dataset.prior || "";
      runInspector(queryInput.value, priorSelect.value);
    });
  });

  // Auto-run the first preset on load so visitors immediately see a live trace.
  if (presetButtons[0]) presetButtons[0].click();
}
