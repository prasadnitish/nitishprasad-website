import { retrieve } from "./twin-retrieval.mjs";

const panel = document.querySelector("#twin-panel");
const launcher = document.querySelector(".launcher");

if (panel && launcher) {
  const input = panel.querySelector("input");
  const reply = panel.querySelector(".reply");
  let corpus;
  let previousId;

  launcher.hidden = false;

  function closeChat() {
    panel.close();
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus({ preventScroll: true });
  }

  launcher.addEventListener("click", () => {
    if (panel.open) return closeChat();
    panel.show();
    launcher.setAttribute("aria-expanded", "true");
    if (matchMedia("(pointer:fine)").matches) input.focus({ preventScroll: true });
    else panel.querySelector(".dismiss").focus({ preventScroll: true });
  });

  panel.querySelector(".dismiss").addEventListener("click", closeChat);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && panel.open) closeChat();
  });

  panel.querySelectorAll("[data-question]").forEach((button) =>
    button.addEventListener("click", () => {
      input.value = button.textContent;
      const details = button.closest("details");
      if (details) details.open = false;
      previousId = undefined;
      panel.querySelector(".composer button").focus({ preventScroll: true });
      panel.querySelector("form").requestSubmit();
    }),
  );

  let submission = 0;
  panel.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) {
      input.focus();
      return;
    }
    const id = ++submission;
    reply.textContent = "Retrieving verified evidence…";
    try {
      corpus ??= fetch(new URL("./assets/editorial/twin-facts.json", import.meta.url), { credentials: "omit" })
        .then((response) => {
          if (!response.ok) throw new Error("Portfolio unavailable");
          return response.json();
        })
        .catch((error) => {
          corpus = undefined;
          throw error;
        });
      const facts = await corpus;
      let selected;
      let mode = "index";
      try {
        const response = await fetch("/api/portfolio-twin", {
          method: "POST",
          headers: { "content-type": "application/json" },
          credentials: "omit",
          body: JSON.stringify({ question, previousId }),
          signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error("Use the public index");
        const result = await response.json();
        selected = facts.find((fact) => fact.id === result.id);
        mode = result.mode;
      } catch {
        selected = retrieve(question, previousId, facts)[0];
      }
      // If a stale edge deployment returned null on an older index, check the freshly built local contextual index too.
      if (!selected) {
        const localFallback = retrieve(question, previousId, facts)[0];
        if (localFallback) {
          selected = localFallback;
          mode = "index";
        }
      }
      const matches = selected ? [selected] : [];
      if (id !== submission) return;
      previousId = selected?.id;
      reply.replaceChildren();
      if (!matches.length) {
        reply.textContent = "That question goes beyond my published evidence (for example private compensation, unannounced roadmaps, or non-public benchmarks). Try asking about Amplify, Seller Incentives, SproutRoute, SproutCrew, or Principal PM fit—or email Nitish below.";
        return;
      }
      for (const match of matches) {
        const attribution = document.createElement("small");
        attribution.textContent = mode === "model" ? "Contextual RAG · Model-verified excerpt" : "Contextual RAG · Verified index excerpt";
        const passage = document.createElement("p");
        passage.textContent = match.text;
        const source = document.createElement("a");
        source.href = new URL(match.href, import.meta.url);
        source.textContent = `${match.label} →`;
        reply.append(attribution, passage, source);
      }
    } catch {
      if (id === submission) {
        reply.textContent = "The source index didn’t load. Ask again to retry, or open the résumé below.";
      }
    }
  });

  for (const button of document.querySelectorAll("[data-open-twin]")) {
    button.hidden = false;
    button.addEventListener("click", () => (panel.open ? input.focus() : launcher.click()));
  }
}
