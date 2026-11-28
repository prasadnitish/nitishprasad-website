import { explainRetrieval } from "../../twin-retrieval.mjs";

const root = document.querySelector("#twin-lab-app");
if (root) {
  const form = root.querySelector("#twin-lab-form");
  const queryInput = root.querySelector("#lab-question");
  const priorSelect = root.querySelector("#lab-prior");
  const output = root.querySelector("#twin-lab-output");
  const presetButtons = [...root.querySelectorAll("[data-lab-preset]")];
  let runCount = 0;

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
      else if (k === "onclick") node.addEventListener("click", v);
      else node.setAttribute(k, v);
    }
    for (const child of children) {
      if (child == null) continue;
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
  }

  function renderComparison(row, rankIndex) {
    const chips = row.matchedTerms?.length
      ? el(
          "div",
          { className: "matched-chips", "aria-label": "Matched terms in this chunk" },
          ...row.matchedTerms.map((t) => el("span", { className: "matched-chip" }, `matched: ${t}`)),
        )
      : el("p", { className: "trace-tokens" }, "Matched via reviewed intent phrasing.");

    const naiveCard = el(
      "article",
      { className: "chunk-card" },
      el("p", { className: "chunk-kicker" }, `Inspecting Rank #${rankIndex + 1} · Without Contextual RAG`),
      el("p", { style: "font-weight:700" }, `${row.fact.id} (raw isolated excerpt)`),
      el("p", { className: "chunk-excerpt" }, row.fact.text),
      el(
        "p",
        { className: "chunk-guardrail" },
        `Passage-only score: ${row.passageScore.toFixed(2)} / 2.40. Without a context header, isolated prose can lose project names, dates, or cohort boundaries.`,
      ),
    );

    const contextualCard = el(
      "article",
      { className: "chunk-card contextual" },
      el("p", { className: "chunk-kicker" }, `Inspecting Rank #${rankIndex + 1} · With Contextual RAG + Guardrail`),
      el("div", { className: "chunk-header-tag" }, `Context header (+${row.contextScore.toFixed(2)}): ${row.fact.context}`),
      el("div", { className: "chunk-guardrail" }, `Fact Bank guardrail: ${row.fact.guardrail}`),
      el("p", { className: "chunk-excerpt" }, row.fact.text),
      chips,
      el(
        "div",
        { style: "display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:4px" },
        el(
          "a",
          { className: "more", href: `../../${row.fact.href}` },
          el("span", {}, `Open published source: ${row.fact.label}`),
          el("span", { "aria-hidden": "true" }, "→"),
        ),
        el("a", { className: "chunk-source-link", href: `#chunk-${row.fact.id}` }, "Jump to full Fact Bank entry ↓"),
      ),
    );

    return el("div", { className: "chunk-compare", id: "active-chunk-comparison" }, naiveCard, contextualCard);
  }

  async function runInspector(question, previousId = "") {
    const currentRun = ++runCount;
    output.replaceChildren(el("p", { className: "trace-tokens" }, "Running Contextual RAG trace…"));
    try {
      const t0 = performance.now();
      const facts = await loadFacts();
      const trace = explainRetrieval(question, previousId || null, facts);
      const elapsed = Math.max(0.1, performance.now() - t0).toFixed(1);
      output.replaceChildren();

      const answered = trace.candidates.length > 0 && !trace.abstentionReason;
      let activeIndex = 0;

      const stepHead = el(
        "div",
        { className: "lab-step-head" },
        el("span", { className: "lab-step-tag" }, `Step 3 · Trace #${currentRun} result (${elapsed} ms)`),
        el("span", { className: "trace-tokens" }, `${facts.length} verified Fact Bank passages evaluated`),
      );
      output.append(stepHead);

      const top = trace.candidates[0];
      const banner = el(
        "div",
        { className: "trace-banner", dataset: { verdict: answered ? "answered" : "abstained" } },
        el(
          "div",
          {},
          el("span", { className: "trace-badge" }, answered ? `Winner · ${top.fact.id}` : "Abstained before generation"),
          el(
            "p",
            { style: "margin-top:8px;font-weight:700;font-size:16px" },
            answered
              ? `Top match: "${top.fact.label}" (total score ${top.totalScore.toFixed(2)}) — passed to extractive citation.`
              : trace.abstentionReason,
          ),
        ),
        el(
          "div",
          { className: "trace-tokens" },
          `Normalized query terms: [${trace.tokens.join(", ") || "none"}]`,
          trace.followUpTopic ? ` · Inherited prior topic: "${trace.followUpTopic}"` : "",
        ),
      );
      output.append(banner);

      if (answered) {
        const compareMount = el("div", {});
        compareMount.append(renderComparison(trace.candidates[0], 0));
        output.append(compareMount);

        const helper = el(
          "div",
          { className: "score-helper" },
          el("h3", {}, `Candidate chunk scores (${trace.candidates.length} shortlisted)`),
          el("p", {}, "Click any row or Chunk ID button below to inspect that chunk’s Context Header & Guardrail above."),
        );
        output.append(helper);

        const tbody = el("tbody");
        const updateSelection = (newIndex) => {
          activeIndex = newIndex;
          compareMount.replaceChildren(renderComparison(trace.candidates[activeIndex], activeIndex));
          [...tbody.querySelectorAll("tr")].forEach((rowEl, idx) => {
            const isSelected = idx === activeIndex;
            rowEl.classList.toggle("inspected", isSelected);
            const btn = rowEl.querySelector(".chunk-select-btn");
            if (btn) {
              btn.setAttribute("aria-pressed", String(isSelected));
              btn.textContent = isSelected ? `✓ Inspecting: ${trace.candidates[idx].fact.id}` : `Inspect: ${trace.candidates[idx].fact.id}`;
            }
          });
        };

        trace.candidates.forEach((row, index) => {
          const isFirst = index === 0;
          const selectBtn = el(
            "button",
            {
              type: "button",
              className: "chunk-select-btn",
              "aria-pressed": String(isFirst),
              onclick: (e) => {
                e.stopPropagation();
                updateSelection(index);
              },
            },
            isFirst ? `✓ Inspecting: ${row.fact.id}` : `Inspect: ${row.fact.id}`,
          );

          const sourceLink = el(
            "a",
            {
              className: "chunk-source-link",
              href: `../../${row.fact.href}`,
              onclick: (e) => e.stopPropagation(),
            },
            `Source: ${row.fact.label} (${row.fact.href}) ↗`,
          );

          const tr = el(
            "tr",
            {
              className: isFirst ? "inspected" : "",
              onclick: () => updateSelection(index),
            },
            el("td", { className: "num" }, index === 0 ? "1 ★" : String(index + 1)),
            el("td", {}, el("div", {}, selectBtn), sourceLink),
            el("td", { className: "num" }, row.questionScore.toFixed(2)),
            el("td", { className: "num" }, row.contextScore.toFixed(2)),
            el("td", { className: "num" }, row.passageScore.toFixed(2)),
            el("td", { className: "num" }, el("strong", {}, row.totalScore.toFixed(2))),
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
                el("th", { scope: "col", className: "num" }, "Rank"),
                el("th", { scope: "col" }, "Chunk ID & source (click to inspect)"),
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

  if (presetButtons[0]) presetButtons[0].click();
}
