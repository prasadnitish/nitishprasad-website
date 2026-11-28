# Build a Contextual RAG portfolio twin

Download the retrieval module (`twin-retrieval.mjs`) and verified Fact Bank index (`twin-facts.json`) from [Labs](/labs/digital-twin/).

Each entry in `twin-facts.json` pairs:
- `id` & `topic`: stable identifiers used for multi-turn follow-up resolution
- `context`: an Anthropic-style Contextual Retrieval header situating the passage within its project, role, dates, and scope
- `guardrail`: explicit factual boundaries (for example distinguishing `80% account adoption` on a 25-person pilot team from org-wide pitch rate)
- `questions`: reviewed canonical visitor prompts
- `text`, `href`, `label`: an exact, build-verified excerpt and citation from a published portfolio page

```js
import { explainRetrieval, retrieve } from "./twin-retrieval.mjs";
const response = await fetch("./twin-facts.json");
if (!response.ok) throw new Error("Source index unavailable");
const facts = await response.json();

const [answer] = retrieve("What makes Nitish a strong Principal or Staff PM?", null, facts);
const [followUp] = retrieve("How was Amplify measured?", "amplify-ownership", facts);
const trace = explainRetrieval("What is his salary at Amazon?", null, facts); // abstains before inference
```

## Four-stage safety contract

1. **Build-time source check (`scripts/build-site.mjs`):** Fails the build if any `text`, `href`, or `label` in `twin-facts.json` drifts from published pages.
2. **Pre-inference abstention (`checkAbstention`):** Blocks private compensation, citizenship/visa-document probes, fabrication requests, and unsupported geographies before any model call. Employment-authorization statements are served verbatim locally.
3. **Contextual hybrid retrieval (`explainRetrieval`):** Scores reviewed question similarity, contextual header terms (`context + guardrail`), and verbatim passage terms while carrying prior-turn topic context.
4. **Extractive model selection (`/api/portfolio-twin`):** When a hosted model is configured, it receives only shortlisted candidate numbers (`1..k`) and returns a single integer (`0` to abstain). Model prose is never rendered as an answer.
