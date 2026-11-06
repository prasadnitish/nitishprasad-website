# Fact bank: question list and conflict register

Started 2026-10-23. This file is the working intake for one source of truth behind LinkedIn, nitishprasad.com, every resume variant, and the Notion Story Bank. `docs/` is excluded from the Cloudflare deploy by `.assetsignore`, but it is not gitignored, so don't commit this file to a public repo.

## Sources compared

| Code | Source | As of |
|---|---|---|
| WEB | `content/resume.json`, `home.json`, `amplify.json`, `seller-incentives.json`, `llms.txt` | live site |
| LI | LinkedIn data export, Positions/Profile/Skills | 2026-09-16 |
| R-STAFF | `Nitish_Prasad_Principal_Staff_PM_Resume.docx` (Downloads) | 2026-07-09 |
| R-MSFT | `Nitish_Prasad_Microsoft_Principal_PM_AI_Integrity_Resume.docx` (Downloads) | 2026-07-09 |
| NOTION | Story Bank database, Project Freedom OS (16 active stories) | 2026-07 to 2026-08 |

## Part 1. Conflict register (ranked by risk)

Risk = the chance an interviewer, recruiter, or reference check catches a contradiction, multiplied by how bad it looks.

| # | Topic | What the sources say | Risk |
|---|---|---|---|
| C1 | Amplify cost savings | WEB: inference $3,000 → $250/month (−92%). LI: $60K/yr → $500/yr (99%), plus "52% infrastructure cost reduction." R-STAFF: inference $60K → $500/yr (~99%) and separately infra $8K → $3.8K/month (52%). R-MSFT: $60K → under $500/yr. $60K/yr is $5K/month, so WEB and LI cannot both describe the same thing. | Critical |
| C2 | Salesforce integration | R-STAFF: "embedded in Salesforce via API … for 1,600 account managers." R-MSFT lists Salesforce in Amplify context. NOTION (owner-confirmed, PF26-08-1035): "Salesforce integration was not launched." | Critical |
| C3 | Amplify build claims | LI: "architected and led development myself," "20K+ lines of production code" with AWS Kiro, Bedrock Knowledge Base + Redshift + DynamoDB, "GDPR-compliant architecture," "1,184 AI recommendations surfaced," "3x increase in quality seller conversations." None of these appear on WEB. NOTION warns against implying measured usage for all 1,600. | High |
| C4 | Fee portfolio scope and the 171% / 41% result | WEB: own three programs; 171% more products and 41% higher sales in the VBI A/B test only. R-STAFF: "managed 8 total programs driving 171% lift in targeted ASINs and 41% GMS lift" (reads as portfolio-wide). R-MSFT: "eight fee incentive programs." NOTION: "VBI Methodology Reform … reported 171% lift." | High |
| C5 | Seller acquisition number | WEB, LI, R-STAFF: "200K+ leads." R-MSFT: "supporting acquisition of 200,000+ sellers." Leads are not sellers. | High |
| C6 | 2020–2022 titles | WEB, R-STAFF, R-MSFT: one role, "Senior Program Manager, PSAS Operations," Apr 2020 – Jun 2022. LI: two roles, "Manager, Program Management – Analytics & PMO" (Apr 2020 – Nov 2021; "built PMO & Analytics team from scratch, setting strategy, hiring") and "Senior Program Manager – Escalations Resolution Team" (Nov 2021 – Jun 2022). A people-manager title is missing from every resume. | High |
| C7 | Years of experience | WEB: "10+ years." R-STAFF, R-MSFT: "14 years." LI: Amazon since Jun 2014 (Onboarding Specialist, absent from WEB and resumes), career since Apr 2012. | Medium |
| C8 | Current role start | WEB, R-STAFF, R-MSFT: May 2025. LI: Jun 2025. | Medium |
| C9 | Earlier dates | Sales Ops end: WEB Oct 2017, LI Sep 2017. Onboarding Specialist Jun 2014 – Oct 2015 appears only on LI. | Low |
| C10 | Location history | WEB: Bellevue. R-STAFF, R-MSFT: Seattle. LI: roles from Apr 2020 to May 2025 listed in Arlington, VA; current in Seattle. | Medium |
| C11 | Headline / identity | WEB: "Senior Product Manager · Amazon." LI headline: "Product Leader \| AI Platforms, Evaluation & Agentic Systems \| Marketplaces & Fintech." R-MSFT: "Principal Product leader," "AI Integrity, Responsible AI, Trust & Safety." | Medium |
| C12 | Named executive | R-STAFF: Seller Returns benchmark "reviewed by SVP Doug Herrington." LI: "reviewed by SVP." Confidentiality call needed. | Medium |
| C13 | Amplify user counts | WEB: ~1,600. R-MSFT: 1,600+. NOTION: NA 600 then EU 1,000; anchor customer 400; pilot 40; time study 10; >85% weekly usage in pilot only. | Medium |
| C14 | Amplify cost/latency on R-STAFF | "<500ms P95" and "infrastructure cost 52% ($8K → $3.8K/month)" — the $8K figure appears nowhere else. | Medium |
| C15 | SproutRoute performance | R-STAFF: "350+ tests and sub-4s path after latency redesign." WEB: 12.2 s first city, 25.0 s full route (one production run). | Medium |
| C16 | Amplify "Amazon's first" | NOTION says remove "Amazon's first." Check every resume, LinkedIn post, and cover letter. | Low |
| C17 | Amazon Pay result | All sources say $4.8M FCF. LI adds "reduced report refresh time by 2.9 hours per week." Attribution and method are undocumented. | Low |

### Resolved so far

| # | Answer (2026-10-23) | Action |
|---|---|---|
| C1 | Unverified. Owner will check the real figures. | Don't use any Amplify cost number in new material until confirmed. |
| C2 | Salesforce integration never launched. | Remove from R-STAFF and R-MSFT; list where those versions were sent. |
| C4 | Manages 8 fee incentive programs, designed 3. 171% / 41% is the VBI A/B test only. | WEB undercounts (says "own three"); R-STAFF overstates the 171% as portfolio-wide. Still open: what $16B covers. |
| C6 | Apr 2020 – Nov 2021 was a people-manager role; 1–3 direct reports he hired. | Add manager title to all resumes. Still open: their roles. |
| C5 | 200K+ leads, not sellers. | Fix R-MSFT. |
| C3 | Site wording is the defensible one: built the app and service with AI-assisted coding; NA data engineering built the pipelines; EU engineering adapted it. | Remove "architected and led development myself," "20K+ lines," and the unverified 1,184 / 3x / 52% figures from LinkedIn. |
| Track | First resume variant: startup / builder. | Build after the remaining Amplify and portfolio questions are settled. |

## Part 2. Exhaustive question bank

Status codes: **[C#]** = resolves a conflict above. **[GAP]** = no source has the answer. **[EVID]** = a claim exists but needs a proof artifact. **[POS]** = affects positioning.

### A. Identity, logistics, and constraints

1. What exact title appears in Amazon's HR system today (Phonetool), and what level is it (L6/L7)? [C11]
2. Which headline do you want as the canonical one: Senior PM, Product Leader, or a domain-led line? [C11][POS]
3. Where do you live and work: Bellevue, Seattle, or both (home vs office)? [C10]
4. Were you physically based in Arlington, VA from 2020 to 2025, remote from Seattle, or did you relocate? When did you move? [C10]
5. Work authorization status in the US (citizen, green card, H-1B)? This changes which startups and consultancies can hire you. [GAP]
6. Are you open to relocation, hybrid, or remote only? Travel percentage you'd accept (consulting often expects 25 to 50%)? [GAP][POS]
7. Compensation floor and target for each track (big tech, consulting, startup, industry)? [GAP]
8. What is your earliest start date and notice obligations? Any non-compete or IP assignment clauses that affect SproutRoute and Sprout Math? [GAP]
9. Your answer to "why are you leaving Amazon now?" What is the truthful one-liner? (Notion has a "departure answer" task; I didn't find the final text.) [GAP]
10. Which public contact details are canonical: hello@nitishprasad.com, the +1-571 number? [GAP]

### B. Career timeline (exact dates)

11. Current role start: May or June 2025? [C8]
12. Onboarding Specialist, IN 3P Business, Jun 2014 – Oct 2015: include it on resumes? It makes your Amazon tenure 12+ years and shows you started on the front line with sellers. [C7][POS]
13. Sales Ops end: September or October 2017? [C9]
14. Was Apr 2020 – Nov 2021 titled "Manager, Program Management"? Was it a people-manager role? How many direct reports, and did you hire them? [C6][POS]
15. Nov 2021 – Jun 2022 Escalations Resolution Team: separate role, or the same job with a scope change? [C6]
16. Pre-Amazon: Finitiatives Learning (Management Trainee 2012–13, Assistant Manager BD 2013–14) and Prime Securities internship. Include on any resume variant? [C7][POS]
17. Total years of experience you want to claim: 12 (Amazon), 14 (since 2012), or "10+"? [C7]
18. Promotions: which moves were promotions, which were lateral, and in which years? (Interviewers at Principal level ask about trajectory.) [GAP]
19. Any gaps, leaves, or part-time periods? [GAP]

### C. Senior PM, Seller Fees & Incentives (2025–present)

Portfolio and programs

20. How many programs do you own today: three, or eight with three you designed? What are the names of all of them? [C4]
21. What exactly does "$16B+ annual sales (GMS)" measure: GMS of participating sellers' enrolled ASINs, total program-attributed GMS, or something else? Which year? [C4][EVID]
22. Is $16B the three programs or the eight? [C4]
23. Does "own" mean you're the single-threaded owner, or one of several PMs? Who else holds decision rights? [GAP]
24. Who do you report to (level), and how many engineers, scientists, or analysts work on your programs? [GAP]

Value-Based Incentives (VBI)

25. What did the A/B test measure: "171% more products added" (selection count) or "171% lift in targeted ASINs"? Same metric? [C4]
26. Was 41% higher sales measured on the same test population and window? [C4]
27. Test design: sample size, duration, randomization unit, significance level, holdout? Who ran the analysis? [EVID]
28. Did you design VBI, redesign its methodology ("VBI Methodology Reform"), or inherit it and run the test? [C4]
29. Did the result lead to a launch, expansion, or budget decision? What was the decision? [GAP]

FBA Jumpstart

30. Launch date and region? Did "Jumpstart Two-Week Launch" mean it went from approval to live in two weeks? [EVID]
31. The "Jumpstart 7%" failure story: 7% of what (adoption vs a target of X)? What did you change, and what was the recovered number? [GAP][EVID]
32. "Multi-tier Jumpstart": shipped, piloted, or proposed? Result? [GAP]
33. Seller count, ASIN count, or GMS for Jumpstart today? [GAP]

High-ASP Incentive

34. Launch date? Result to date? What were the "structural barriers" for sellers of $50+ products? [GAP]

Other fee work

35. "Fee Optimizer — Deterministic First": is this a real shipped tool, a design decision, or a proposal? Who used it? [GAP]
36. "Seasonal Fee Blockers": what was the reform, did it ship, and what's the measured reduction in escalations? [GAP][EVID]
37. "Fee Strategy RACI": what decisions did it govern, who signed off, and what changed afterward (cycle time, escalations)? [EVID]
38. "Kiro Bug — AI Validation": what failed, what did you catch, and what would have happened if you hadn't? [GAP]

Amplify

39. Inference cost: which is true, $3,000 → $250/month or $60K → $500/year? Are they different scopes (Bedrock inference vs total AWS bill), different periods, or different projections? [C1]
40. The 52% infra reduction ($8K → $3.8K/month): real, measured, and for what scope? [C1][C14]
41. Salesforce: launched, piloted, or never shipped? [C2]
42. Code authorship: did you write or AI-generate the production code yourself? Is "20K+ lines" accurate and safe to say? Which parts did NA data engineering build? [C3]
43. Architecture specifics you can name publicly: Bedrock Knowledge Base, Redshift, DynamoDB, Lambda, CDK? Is naming the stack allowed? [C3]
44. "GDPR-compliant architecture": did you design the EU data residency, or did EU engineering? Did it pass a formal privacy review? [C3]
45. "1,184 AI recommendations surfaced": over what period? Is it current? [C3][EVID]
46. "3x increase in quality seller conversations": how was quality measured, by whom, and on how many conversations? [C3][EVID]
47. ~1,600 users: is that seats with access, monthly actives, or the size of the AM population? Any current usage data beyond the 40-person pilot (>85% weekly usage)? [C13]
48. Is "primary seller-insights tool" an official designation, a leadership statement, or your inference? [C13]
49. 10-AM time study: who ran it, and how was prep time measured (self-report vs observed)? [EVID]
50. The ~145,000-hour annual estimate depends on 3 prep-heavy calls per AM per week. Can you confirm the cadence? [EVID]
51. Timeline: idea → PR-FAQ → pilot → NA launch → EU launch. Months for each? [GAP]
52. Who approved the PR-FAQ (level)? [GAP]
53. P95 < 500ms: measured on which endpoint, over what window? [EVID]
54. Has Amplify been publicly approved for external discussion, and which details (name, numbers) are cleared? [EVID]

AI enablement

55. "Trained colleagues to build Python automations": how many people, how many sessions, what did they build afterward? [GAP][POS]
56. The NASS workshop "90% live Python execution": 90% of attendees ran working code live? How many attendees? [EVID]
57. Your role in the org's AI working group: member, lead, founder? [GAP][POS]
58. Any automations colleagues built after your training that saved measurable time? [GAP][POS]

### D. Senior Product & Customer Insights Manager, CXBT (2022–2025)

59. Your exact remit: research lead, PM-adjacent, or both? Did you own any product decisions directly? [GAP]
60. The six domains: which study had the largest product outcome? What shipped because of your research? [EVID]
61. Seller Returns benchmark: can Doug Herrington be named? What decision did the 3-Year Plan make based on it? [C12]
62. Vendor Central cross-geo study (US/DE/IN/JP): what did the information-architecture overhaul change, and did it ship? Any metric afterward? [EVID]
63. Quarterly Aggregator/Accelerator updates to SVPs: how many, and what changed because of them? [GAP]
64. 15+ shadowing sessions: with sellers, vendors, or both? [GAP]
65. Any research method you introduced that the team kept using? [GAP][POS]
66. Why move from insights to a PM role in 2025? [GAP]

### E. PSAS Operations, Analytics & PMO, Escalations (2020–2022)

67. JIRA → Workfront for 29 teams and 6,000+ users: did you lead the whole migration or one workstream? Duration? Budget? Adoption rate afterward? [EVID][POS]
68. What resistance did you face, and how did you handle it? (Strong change-management story for consulting and industry roles.) [GAP][POS]
69. PMO & Analytics team: headcount, roles hired, budget? [C6][POS]
70. OP1 and MBR delivery for a 700-person org with 100% goal attainment: how many goals, and who set them? [EVID]
71. "Standardized data reporting across BIE teams": what was the before/after (hours, errors, refresh time)? [GAP]
72. Escalation Resolution Program: you defined and launched it. Resolution time before and after? Volume? [GAP][EVID]
73. Escalation triage framework: is it still in use? [GAP]

### F. Amazon Pay, Payments CX (2017–2020)

74. $4.8M FCF: annual or one-time? How was it calculated, and who validated it (finance)? [C17][EVID]
75. Contacts-per-unit before and after? [GAP]
76. Which self-service features shipped because of your work? [GAP]
77. Payments contact database: did you design the schema, or specify it for Data Engineering? [GAP]
78. WBR automation: hours saved per week? [GAP]
79. Which of the 30+ products did you spend the most time on (wallet, checkout, merchant)? [GAP][POS]
80. Any fraud, risk, or compliance exposure? (Relevant to fintech and consulting.) [GAP][POS]

### G. Amazon India: Sales Ops and Onboarding (2014–2017)

81. 200K+ leads or 200K+ sellers? How many leads converted to launched sellers? [C5]
82. Salesforce CRM migration: number of users, duration, adoption metric? [EVID]
83. INR 63M invoicing pipeline: what did you manage, and what was the outcome? [GAP]
84. Registration quality from 40% to 80%: how measured? [EVID]
85. Performance-based vendor incentives: what did they change? (A direct precursor to your fee-incentive work.) [GAP][POS]
86. Onboarding Specialist: 350+ sellers trained and launched. Any detail on the consumables lead-assignment logic? [GAP]

### H. Pre-Amazon

87. Finitiatives: products you built (Smart Banker program modules, assessments). Any revenue or learner numbers? [GAP][POS]
88. Pre-sales and proposal writing: deal sizes, win rates? (Consulting firms value this.) [GAP][POS]
89. Prime Securities: distribution research in India and UAE. Worth keeping on a consulting variant? [POS]

### I. Education and credentials

90. IMT Ghaziabad PGDM 2012, finance major, IT minor, Dubai semesters: keep "MBA" in parentheses? Graduation month? [GAP]
91. University of Pune B.E. Electronics 2010: include the major on industry/manufacturing variants? [POS]
92. Claude Certified Architect, Professional: date earned, credential ID, verification URL? [EVID]
93. Any other certifications (AWS, PMP, Six Sigma, Scrum)? Six Sigma or PMP matter for industry roles. [GAP][POS]
94. Internal Amazon awards, patents, or published papers? [GAP]

### J. Independent products

95. SproutRoute: real users, sessions, or retention since launch? Any revenue? [GAP][EVID]
96. SproutRoute iOS: still in TestFlight? Number of testers? App Store launch date? [GAP]
97. SproutRoute performance: which number is current, "sub-4s" or 12.2 s / 25.0 s? Different measurements? [C15]
98. SproutRoute test count today? [EVID]
99. Sprout Math: testers, sessions, feedback? 2,400+ templates and 2,500+ audio clips still accurate? [EVID]
100. LLM Gateway / Jev: −66.41% cost is synthetic. Any real traffic routed through it? [EVID]
101. Of the demos (GraphRAG, red team, agent observability, RAG guardrails, evals, AI safety), which ones would you defend in a 30-minute deep dive today? [POS]
102. How many hours per week do you put into side projects? (Hiring managers ask if it competes with the day job.) [GAP]
103. Has Amazon's outside-activity policy been satisfied for these projects? [GAP]

### K. Leadership and behavioral evidence

104. Largest team you've led without authority (count, functions)? [GAP]
105. A decision you made that a senior leader disagreed with, and how it ended? [GAP]
106. A time you killed or descoped your own idea? [GAP]
107. Your best failure story with a number attached (Jumpstart 7% and the Amplify sponsor withdrawal are candidates). [GAP]
108. People you mentored or helped get promoted? [GAP]
109. Written feedback, recommendations, or Forte quotes you can paraphrase? [EVID]
110. LinkedIn shows 126 endorsements and one recommendation given, none received. Who could write two or three recommendations this quarter? [GAP][POS]

### L. Positioning and targets

111. Ranked order of the four tracks: big tech, consulting, startup, industry/manufacturing AI transformation? [POS]
112. Level you'll accept per track (Principal, Senior, Director, Head of Product)? [POS]
113. People management: do you want it? Consulting and industry roles often expect it. [POS]
114. Industries you'd rule out? [POS]
115. Named target companies per track? [POS]

## Part 3. Positioning read

What the current collateral emphasizes: a Senior PM who builds AI products, plus a large set of AI-infrastructure demos. That works for big tech AI PM roles. It undersells you for the other three tracks.

### Strengths you're leaving out

1. **People management.** LinkedIn says you held "Manager, Program Management," built the PMO & Analytics team, and hired for it. Every resume flattens this to "Senior Program Manager." Consulting and industry roles screen for it.
2. **Enterprise change management.** JIRA → Workfront (29 teams, 6,000+ users) and the Salesforce CRM migration in India are two full system migrations. That's the core of what an industrial or traditional company hires for when it wants AI adoption: getting thousands of people onto a new tool.
3. **AI enablement of non-engineers.** You trained colleagues to build Python automations and sit in an AI working group. For "make a traditional company AI-ready," this is the most relevant thing you've done, and it's one line on the resume.
4. **The full seller lifecycle.** Onboarding sellers (2014), acquiring them (Sales Ops), paying them (Amazon Pay), resolving their escalations, researching them (CXBT), and setting their incentives (Fees). Twelve years across one ecosystem is a strong narrative, and only LinkedIn shows the start of it.
5. **Incentive design is a through-line.** You launched performance-based vendor incentives in India in 2016 and run seller incentives now. Marketplace economics and incentive design is a specialty, not a coincidence.
6. **Consulting-style work.** CXBT was research, benchmarking across four countries, and SVP readouts. Pre-Amazon you did pre-sales, proposals, and distribution research. That reads as consulting experience to Deloitte or Accenture.
7. **Finance and engineering education.** Finance PGDM plus electronics engineering fits fintech, and an engineering degree helps with manufacturing hiring managers.

### Risks in the current positioning

- The number of synthetic AI demos on the site can read as volume over depth to a Principal-level reviewer. For consulting and industry tracks, lead with Amplify, migrations, and enablement instead.
- R-MSFT positions you as "AI Integrity / Trust & Safety." Nothing in your Amazon record is trust-and-safety work. If you use that resume, an interviewer will find the gap.
- Two resumes in circulation contain the Salesforce claim. If either was sent to a company, prepare a correction line before any follow-up interview there.

### Resume variants (draft angles; to be built after the fact bank is settled)

| Variant | Lead story | Second | Supporting | Cut or shrink |
|---|---|---|---|---|
| Big tech / Principal PM | $16B portfolio, VBI A/B test | Amplify 0→1 and scale | Payments $4.8M | Pre-Amazon, demos |
| Consulting (Deloitte, Accenture, McKinsey Digital, internal PM or AI strategy) | CXBT research and SVP readouts; AI enablement | Workfront and Salesforce migrations; PMO built and staffed | Amplify as a transformation case | Code-level detail |
| Startup / builder | Amplify built hands-on; SproutRoute, Sprout Math shipped | Cost engineering ($ inference) | Fees as commercial judgment | Program-management titles |
| Industry / manufacturing AI transformation | AI enablement and internal tooling (Amplify, automations) | Migrations and change management for thousands of users | Ops automation (WBR, contact DB, escalation triage), EE degree | Consumer side projects |
