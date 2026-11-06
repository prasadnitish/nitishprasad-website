# Portfolio SEO and citation audit fixes — 2026-09-27

Status: deployed and verified on 2026-09-27 (America/Los_Angeles), Cloudflare Worker version `77f3d556-f4a1-40f6-bc5a-0f55bc079b4e`. “Before” is the repository baseline, except the deleted seller page, whose before state comes from the archived `dcf287a` version.

## Fixes 1–2: project pages

Every current project page had one H1 already. The labels “The problem”, “Why it mattered”, “What I did”, “What went wrong”, “Stack”, and “Proof” were already H2s in the shared case template, so no heading demotion was needed. The H1s below now name the project and type; the opening case paragraph now begins with a direct definition and outcome. Existing titles were retained where they already identified the project.

### Title tags

| Page | Before | After |
|---|---|---|
| `project-llm-gateway.html` | Governed LLM Gateway — Nitish Prasad | Governed LLM Gateway — Nitish Prasad |
| `project-graphrag.html` | GraphRAG Ontology Workbench \| Nitish Prasad | GraphRAG Ontology Workbench \| Nitish Prasad |
| `project-agent-observability.html` | Agent Runtime Observability — Nitish Prasad | Agent Runtime Observability — Nitish Prasad |
| `project-redteam-harness.html` | Automated Red-Team Release Gate — Nitish Prasad | Automated Red-Team Release Gate — Nitish Prasad |
| `project-multi-agent-orchestrator.html` | Multi-Agent Orchestrator and Hosted MCP Server — Nitish Prasad | Multi-Agent Orchestrator and Hosted MCP Server — Nitish Prasad |
| `ai-eval-control-tower.html` | AI Eval Control Tower - Release Readiness for AI Products | AI Eval Control Tower - Release Readiness for AI Products |
| `project-rag-pipeline.html` | RAG Pipeline with Guardrails - Nitish Prasad | RAG Pipeline with Guardrails - Nitish Prasad |
| `project-ai-safety.html` | AI Safety Audit Tool - Nitish Prasad | AI Safety Audit Tool - Nitish Prasad |
| `project-sproutmath.html` | Sprout Math: offline math practice for kids \| Nitish Prasad | Sprout Math: offline math practice for kids \| Nitish Prasad |
| `project-seller-incentives.html` | Seller fees & incentives: commercial product ownership \| Nitish Prasad | Seller Incentives: Amazon seller fee programs \| Nitish Prasad |
| `project-amplify.html` | Amplify: seller-call prep for Amazon account managers \| Nitish Prasad | Amplify: seller-call prep for Amazon account managers \| Nitish Prasad |
| `project-sproutroute.html` | SproutRoute: family trip planner \| Nitish Prasad | SproutRoute: family trip planner \| Nitish Prasad |

### H1 headings

| Page | Before | After |
|---|---|---|
| `project-llm-gateway.html` | Control model cost, privacy, and fallback. | LLM Gateway — unified model routing layer |
| `project-graphrag.html` | Make GraphRAG prove it deserves the graph. | GraphRAG Ontology Workbench — governed knowledge graph toolkit |
| `project-agent-observability.html` | Find the step that failed. | Agent Runtime Observability — agent trace console |
| `project-redteam-harness.html` | A safety suite that is allowed to fail. | Automated Red-Team Release Gate — adversarial test harness |
| `project-multi-agent-orchestrator.html` | Add agents without replacing the product. | Multi-Agent Orchestrator — LangGraph.js and MCP integration |
| `ai-eval-control-tower.html` | AI Eval Control Tower | AI Eval Control Tower — model evaluation and release decisions |
| `project-rag-pipeline.html` | RAG Pipeline with Guardrails | RAG Pipeline with Guardrails — grounded-answer workflow |
| `project-ai-safety.html` | AI Safety Audit Tool | AI Safety Audit Tool — AI release review workflow |
| `project-sproutmath.html` | Sprout Math | Sprout Math — offline math practice for kids |
| `project-seller-incentives.html` | Seller fees & incentives. | Seller Incentives — Amazon seller fee programs |
| `project-amplify.html` | Amplify | Amplify — AI seller-insights tool |
| `project-sproutroute.html` | SproutRoute | SproutRoute — family trip planner |

### Opening case sentences

| Page | Before | After |
|---|---|---|
| `project-llm-gateway.html` | An OpenAI-compatible gateway moves provider choice, data protection, semantic reuse, fallback, quota, and cost attribution out of product code. | LLM Gateway is a unified model routing layer that centralizes privacy controls, quotas, fallbacks, and cost attribution. |
| `project-graphrag.html` | I built a local-first conversion workbench that profiles source data, gives coding agents a schema-backed ontology task, requires human approval, compiles deterministic graph IR, routes questions through safe recipes, and publishes case-level evaluation evidence. | GraphRAG Ontology Workbench is a local-first toolkit that turns mixed source data into approved graph structures and inspectable query evidence. |
| `project-agent-observability.html` | The Eval Control Tower accepts span-level traces from evaluation runs and agent workflows, rendering sequence, status, relative offsets, fallback, cost, and privacy-safe detail in one operator workflow. | Agent Runtime Observability is a trace console that helps operators find failed steps, fallbacks, latency, and cost in evaluation runs and agent workflows. |
| `project-redteam-harness.html` | Microsoft PyRIT mutates and sends prompt-injection, jailbreak, data-exfiltration, and tool-abuse probes. | Automated Red-Team Release Gate is an adversarial test harness that turns prompt-injection and tool-abuse probes into a reviewable PASS, WARN, or BLOCK decision. |
| `project-multi-agent-orchestrator.html` | A separate LangGraph.js path wraps SproutRoute's stable services with four specialist agents and exposes two authenticated MCP tools. | Multi-Agent Orchestrator is a LangGraph.js and MCP integration that adds four specialist agents to SproutRoute without replacing its production web route. |
| `ai-eval-control-tower.html` | A cloneable model-evaluation system that turns quality, safety, cost, latency, and score provenance into a PM-readable launch decision. | AI Eval Control Tower is a model-evaluation system that turns quality, safety, cost, latency, and score provenance into a reviewable launch decision. |
| `project-rag-pipeline.html` | The vector baseline for the enterprise knowledge layer: grounded answers, safety checks, benchmark traces, and release gates connected in one production-minded system. | RAG Pipeline with Guardrails is a grounded-answer workflow that combines retrieval, safety checks, citations, and release gates. |
| `project-ai-safety.html` | The platform's release-integrity baseline now connects fairness metrics and scenario benchmarks to an implemented PyRIT adversarial gate: PASS, WARN, or BLOCK with redacted evidence, a control, and an owner. | AI Safety Audit Tool is a release-review workflow that connects fairness metrics and adversarial probes to a documented PASS, WARN, or BLOCK decision. |
| `project-sproutmath.html` | Short, offline math practice for kids. | Sprout Math is an offline iOS practice app that gives kids short math sessions without accounts, ads, or analytics. |
| `project-seller-incentives.html` | Third-party sellers make decisions about selection and growth. | Seller Incentives is a set of Amazon seller fee programs that helps sellers add products and test regional launches. |
| `project-amplify.html` | Seller-call prep for ~1,600 Amazon account managers. | Amplify is a seller-insights tool that reduced average seller-call prep from 45 to 5 minutes in a 10-account-manager study. |
| `project-sproutroute.html` | A family trip planner with a day-by-day itinerary, route maps, packing, and safety guidance in one place. | SproutRoute is a family trip planner that brings day-by-day itineraries, route maps, packing, and safety guidance into one plan. |

## Fix 3: About

| Element | Before | After |
|---|---|---|
| Title | About \| Nitish Prasad | About Nitish Prasad — Senior Product Manager, Amazon |
| H1 | Hi, I'm Nitish. | About Nitish Prasad |
| First sentence | I'm a Senior Product Manager at Amazon, based in Bellevue, Washington. | Nitish Prasad is a Senior Product Manager at Amazon with 10+ years of experience across marketplaces, payments, and seller systems. |
| Meta description | Nitish Prasad is a Senior Product Manager at Amazon, based in Bellevue, Washington. | Nitish Prasad is a Senior Product Manager at Amazon (10+ years, marketplaces, payments, seller systems) who builds AI agent infrastructure — LLM gateways, model benchmarks, and agent tooling. |

## Fix 4: Seller-incentives route

- Before: `../worker.js` returned a 301 redirect from `/project-seller-incentives` to `/#seller-programs`; the current build had deleted `project-seller-incentives.html`, and the sitemap omitted the route.
- After: removed that redirect, restored the archived case study on the current page template, linked it from the homepage, and added its canonical URL to `sitemap.xml` and `llms.txt`.
- Claim correction: the archived page attributed “171% targeted ASINs / 41% GMS” to three launches. The restored page ties “171% more products / 41% higher sales” specifically to the Value-Based Incentive A/B test, matching the current resume. It keeps the $16B+ annual sales scope separate.
- Local and live Worker checks: `/project-seller-incentives` returns HTTP 200 with the seller page. Locally, `/project-seller-incentives.html` redirects to the clean URL and then returns that page.

## Fix 5: Enterprise AI Platform

- Before and after: `/enterprise-ai-platform` remains an unlinked HTTP 200 placeholder with `<meta name="robots" content="noindex, nofollow">`; it is absent from the sitemap and `llms.txt`. The existing noindex already satisfies option (c). Live output confirms the tag. No page copy was published.

## Fix 6: Resume

- `resume.html` has no diff; the page and its generated source content were left unchanged.

## Fix 7: structured data and crawler inventory

- Homepage Person JSON-LD already had `name`, `jobTitle`, `worksFor`, LinkedIn, and GitHub. Added `https://www.nitishprasad.com` to `sameAs`.
- About now has the same Person JSON-LD, generated from the shared template and resume identity.
- Replaced the existing `llms.txt` with a short summary and one URL plus description for every indexable sitemap page. Added the seller page, `/evals/`, and `/ai-safety/` to the sitemap; updated `lastmod` for edited pages. The file remains under 100 lines.

## Additional indexed-page repairs

The same self-identification rule also exposed generic headings on the public labs, archive, and legal pages. Titles on these pages already named the topic and were retained; demo pages now have canonical links.

### Labs: H1 and first description

| Page | H1 before | H1 after | First description before | First description after |
|---|---|---|---|---|
| `demos/llm-gateway/index.html` | Inspect the policy decision. | LLM Gateway — model routing demo | Try a routing decision. Change the request, region, or data class to see which model the policy selects or why it blocks the request. The lab runs in your browser with a simulated provider. | LLM Gateway Policy Workbench is a browser lab that shows how request, region, and data-class rules select or block a model. It runs with a simulated provider. |
| `demos/rag-guardrails/index.html` | Retrieve it—or abstain. | RAG Guardrails — grounded-answer demo | Find the supporting passage. Ask a question of the sample corpus and inspect the ranked passages, extracted answer, and citations. | RAG Guardrails Workbench is a browser lab that retrieves sample passages, extracts an answer, shows citations, or abstains when support is missing. |
| `demos/graphrag/index.html` | Follow a question through the graph. | GraphRAG — graph traversal demo | Explore two sample knowledge graphs. Choose a question to inspect its query route, relationships, and source passages. This walkthrough uses recorded results; hosted database testing is planned. | GraphRAG Ontology Workbench is a recorded-results demo that shows query routes, relationships, and source passages in two sample knowledge graphs. |
| `demos/agent-observability/index.html` | Follow the failure. | Agent Trace Explorer — observability demo | Find where a workflow failed. Explore a recorded failure trace and a simulated 150,000-span load test. You can also open your own trace file; it stays in your browser. | Agent Trace Evidence Explorer is a recorded-results demo that shows failed steps and timing in an agent trace. Local trace files stay in the browser. |
| `demos/redteam/index.html` | Inspect why the gate failed. | Red-Team Campaign — release-gate demo | Explore a recorded red-team campaign. Review 40 probes against a deliberately vulnerable test target. Filter the results to see which attacks succeeded and why the release was blocked. | Red-Team Campaign Evidence is a recorded-results demo that explains why a 40-probe campaign blocked a deliberately vulnerable test target. |
| `evals/index.html` | Compare models for a release decision. | Evaluation Evidence Explorer — model comparison | Quality, safety, latency, and cost in one view. Select a recorded evaluation or open a results file to compare models and understand the release recommendation. | Evaluation Evidence Explorer is a recorded-results demo that compares model quality, safety, latency, and cost for release decisions. |
| `ai-safety/index.html` | See where a decision process needs review. | AI Safety Audit — fairness and safety demo | Explore fairness and model performance. Audit sample decisions or your own CSV in the browser. The model tab shows recorded results from a 540-case-per-model benchmark. | AI Safety Audit Workbench is a browser lab that helps review sample fairness decisions and recorded model-safety benchmarks. |

### Archive and legal H1s

| Page | Before | After |
|---|---|---|
| `archive.html` | Labs | Nitish Prasad — technical labs |
| `privacy-policy.html` | Privacy Policy | SproutRoute Privacy Policy |
| `terms.html` | Terms of Service | SproutRoute Terms of Service |
| `sproutmath-legal.html` | Privacy Policy & Terms of Use | Sprout Math Privacy Policy & Terms of Use |
| `portfolio-privacy.html` | Privacy, in plain language. | Nitish Prasad Portfolio Privacy |

- Archive opening sentence: “Technical side projects I use to learn.” → “Nitish Prasad’s technical labs are independent case studies and browser demos for model routing, grounded answers, evaluation, and agent tooling.”
- Portfolio privacy opening sentence: “The portfolio guide displays answers in your browser.” → “Nitish Prasad’s portfolio privacy notice explains how the portfolio guide handles visitor interactions.”
- SproutRoute and Sprout Math legal body content was otherwise left intact.

## Verification and remaining action

- `npm test`: 29 Node tests, 4 Python tests, GraphRAG claim validation, and 7 evidence-manifest validations passed.
- `git diff --check` passed; `resume.html` has no diff.
- Local Wrangler served the seller page, About, enterprise noindex placeholder, sitemap, and `llms.txt` as expected.
- Narrow-screen browser review showed readable headings and paragraphs on the homepage, About, seller case study, red-team case study, and routing lab. Added `kiara/` to `.assetsignore` so the unrelated retired files are excluded from the eventual asset upload.
- `wrangler deploy --dry-run` completed before publication. The approved deployment then uploaded 30 changed assets and produced version `77f3d556-f4a1-40f6-bc5a-0f55bc079b4e`.
- All 27 live sitemap URLs return HTTP 200 with the expected title, one H1, and canonical URL. Live checks also confirmed the seller page, About title, Person JSON-LD on Home and About, 33-line `llms.txt`, enterprise `noindex`, unchanged Resume title/H1, and `/kiara/` HTTP 410.
- The Worker source is `/Users/nitish/VS Code Projects/tpm-portfolio/worker.js`, outside this website Git repository; preserve the edited file for future deployments.
- Owner follow-up: review and edit seller-programs copy after this structural fix; confirm any claim refinements before publication.
