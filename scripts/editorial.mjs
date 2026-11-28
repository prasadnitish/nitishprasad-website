// Shared Digital Twin markup. Rendered across all indexable portfolio pages.
import { esc } from "./templates.mjs";

export function renderTwin(root = "") {
  return `<aside class="twin no-print" aria-label="Portfolio digital twin">
  <button class="launcher" type="button" aria-label="Ask Nitish’s digital twin" aria-controls="twin-panel" aria-expanded="false" hidden><span>Ask twin</span></button>
  <dialog id="twin-panel" aria-labelledby="twin-heading"><header><h2 id="twin-heading">Nitish’s digital twin</h2><button class="dismiss" type="button" aria-label="Close chat">×</button></header>
  <p class="twin-intro">Grounded in my verified Fact Bank. Answers quote approved public evidence only and abstain when unsupported. <a href="${esc(root)}labs/digital-twin/">How Contextual RAG works</a> · <a href="${esc(root)}portfolio-privacy.html">Privacy</a></p>
  <details class="twin-prompts"><summary>Suggested hiring questions</summary><div class="twin-prompts-list"><button type="button" data-question>What makes Nitish a strong Principal or Staff PM?</button><button type="button" data-question>Tell me about Amplify’s impact and metrics.</button><button type="button" data-question>How did Nitish move the $1.4B seller-incentive portfolio?</button><button type="button" data-question>What did the SproutRoute evals find?</button></div></details>
  <form><label for="question">Ask a question</label><div class="composer"><input id="question" name="question" maxlength="400" required autocomplete="off" placeholder="e.g. What makes Nitish a fit for Principal PM?"><button type="submit">Ask</button></div></form>
  <div class="reply" role="status" aria-live="polite"></div><p class="sources"><a href="${esc(root)}about.html">About</a> · <a href="${esc(root)}resume.html">Résumé</a> · <a href="${esc(root)}labs/digital-twin/">Twin Lab</a> · <a href="mailto:hello@nitishprasad.com">Email Nitish</a></p></dialog></aside>`;
}
