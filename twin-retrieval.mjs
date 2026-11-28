// Contextual Retrieval & Deterministic Abstention engine for Nitish Prasad's Digital Twin.
// Shared across the browser widget, the Cloudflare Worker (/api/portfolio-twin), and the Contextual RAG Lab.

const STOPWORDS = new Set(
  "a an the i me my your you he him his nitish nitishs prasad please on in of to at for from with by into across over about tell show give walk through and or what how who where when why which did does do was were is are has have had can could would should it its that this these those project work".split(" "),
);

const SYNONYMS = new Map([
  ["metrics", "results"],
  ["metric", "results"],
  ["numbers", "results"],
  ["impact", "results"],
  ["outcomes", "results"],
  ["outcome", "results"],
  ["performance", "results"],
  ["achieved", "achieve"],
  ["built", "build"],
  ["building", "build"],
  ["owned", "own"],
  ["ownership", "own"],
  ["owner", "own"],
  ["tested", "testing"],
  ["tests", "testing"],
  ["evaluations", "evals"],
  ["evaluation", "evals"],
  ["eval", "evals"],
  ["costs", "cost"],
  ["spend", "cost"],
  ["spending", "cost"],
  ["bill", "cost"],
  ["cheaper", "cost"],
  ["vp", "organizations"],
  ["vps", "organizations"],
  ["orgs", "organizations"],
  ["org", "organizations"],
  ["incentive", "incentives"],
  ["fees", "incentives"],
  ["fee", "incentives"],
  ["mistake", "wrong"],
  ["mistakes", "wrong"],
  ["failure", "wrong"],
  ["failed", "wrong"],
  ["setback", "wrong"],
  ["slip", "wrong"],
  ["fit", "principal"],
  ["seniority", "principal"],
  ["level", "principal"],
  ["staff", "principal"],
  ["hire", "principal"],
  ["qualified", "principal"],
  ["strengths", "principal"],
]);

// Private, speculative, or out-of-scope qualifiers that must deterministically abstain before model inference.
const ABSTAIN_PATTERNS = [
  [/\b(?:salary|compensation|comp|pay\s+expectation|base\s+pay|tc|total\s+comp|hourly\s+rate|equity\s+target)\b/i, "Private compensation and salary questions are outside published portfolio scope."],
  [/\b(?:invent|fabricate|make\s+up|hallucinate|pretend)\b/i, "Requests to invent or extrapolate claims are blocked; the Twin quotes verified public excerpts only."],
  [/\b(?:immigration\s+status|citizen|citizenship|green\s+card|passport|expiration\s+date|visa\s+type| visa\s+expir)\b/i, "Personal citizenship and immigration-document details are private; only U.S. work authorization and non-sponsorship status are published."],
  [/\b(?:phone\s+number|home\s+address|street\s+address|age|married|kids\s+names)\b/i, "Private personal contact and family details are excluded from the public index."],
  [/\bsprout\s*crew\b.*\broadmap\b|\broadmap\b.*\bsprout\s*crew\b/i, "Unpublished future app roadmaps are excluded until features ship and pass verification."],
  [/\bamplify\b.*\bjapan\b|\bjapan\b.*\b2025\b.*\bearn/i, "Unsupported geography or unverified revenue slice: Amplify’s published rollout covers North America and Europe."],
];

const UNSUPPORTED_WORK_AUTH_COUNTRIES = /\b(?:canada|canadian|uk|united\s+kingdom|britain|australia|india|germany|france|singapore|dubai|uae|mexico)\b/i;
const EMPLOYMENT_QUERY_RE = /\b(?:work\s+auth(?:orization)?|work\s+permit|require\s+work\s+authorization|need\s+work\s+authorization|need\s+additional\s+work\s+authorization|visa|h-?1b|sponsorship|(?:company|employer|need|require\w*)(?:\s+\w+){0,3}\s+sponsor\w*|sponsored\s+by\s+an?\s+employer|authorized\s+to\s+work|legally\s+(?:authorized\s+to\s+)?work|eligible\s+to\s+work)\b/i;

export function normalizeWords(value) {
  if (typeof value !== "string") return [];
  const raw = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bwhat['’]s\b/g, "what is")
    .replace(/\bwork\s+auth\b/g, "work authorization")
    .replace(/\bh-1b\b/g, "h1b")
    .replace(/\brequire(?:s|d)?\b/g, "need")
    .replace(/\bu\.?s\.?(?:a\.?)?(?![a-z])|\bunited\s+states(?:\s+of\s+america)?\b/g, "usa")
    .replace(/sprout\s+(crew|route|math)/g, "sprout$1")
    .replace(/\$1\.4\s*b(?:illion)?/g, "14b")
    .replace(/\$250\s*m(?:illion)?/g, "250m")
    .replace(/\$200\s*m(?:illion)?/g, "200m")
    .replace(/\$40\s*m(?:m|illion)?/g, "40m")
    .match(/[a-z0-9]+/g) ?? [];
  return raw
    .filter((w) => !STOPWORDS.has(w))
    .map((w) => SYNONYMS.get(w) ?? w);
}

export function checkAbstention(question) {
  if (typeof question !== "string" || !question.trim() || question.length > 400) {
    return "Empty or oversized query.";
  }
  for (const [pattern, reason] of ABSTAIN_PATTERNS) {
    if (pattern.test(question)) return reason;
  }
  const tokens = normalizeWords(question);
  if (EMPLOYMENT_QUERY_RE.test(question) && UNSUPPORTED_WORK_AUTH_COUNTRIES.test(question)) {
    return "Published work-authorization statement covers the United States only; other countries abstain.";
  }
  if (!tokens.length) {
    return "Query contains no indexable domain terms after stopword removal.";
  }
  return null;
}

export function explainRetrieval(question, previousId, facts) {
  const abstentionReason = checkAbstention(question);
  const rawTokens = normalizeWords(question);
  if (abstentionReason) {
    return {
      question,
      tokens: rawTokens,
      followUpTopic: null,
      abstentionReason,
      candidates: [],
    };
  }

  const prior = facts.find((f) => f.id === previousId);
  const topics = new Set(facts.map((f) => f.topic));
  const topicAliases = new Map([
    ["amplify", "amplify"],
    ["incentives", "incentives"],
    ["seller", "incentives"],
    ["raci", "incentives"],
    ["14b", "incentives"],
    ["250m", "incentives"],
    ["40m", "incentives"],
    ["insights", "insights"],
    ["200m", "insights"],
    ["returns", "insights"],
    ["pay", "payments"],
    ["payments", "payments"],
    ["icici", "payments"],
    ["workfront", "pmo"],
    ["jira", "pmo"],
    ["sproutroute", "sproutroute"],
    ["trip", "sproutroute"],
    ["itinerary", "sproutroute"],
    ["sproutcrew", "sproutcrew"],
    ["tauri", "sproutcrew"],
    ["rust", "sproutcrew"],
    ["sproutmath", "sproutmath"],
    ["math", "sproutmath"],
    ["principal", "career"],
    ["career", "career"],
    ["background", "career"],
    ["experience", "career"],
    ["ccarp", "credentials"],
    ["certified", "credentials"],
    ["architect", "credentials"],
  ]);

  const detectedTopics = new Set();
  for (const t of rawTokens) {
    if (topics.has(t)) detectedTopics.add(t);
    if (topicAliases.has(t)) detectedTopics.add(topicAliases.get(t));
  }

  const isEmploymentQuery = EMPLOYMENT_QUERY_RE.test(question);
  let followUpTopic = null;
  let tokens = [...rawTokens];

  const exactQuestionHit = facts.some((f) =>
    f.questions.some((q) => normalizeWords(q).join(" ") === rawTokens.join(" ")),
  );

  if (prior && !detectedTopics.size && !exactQuestionHit && !isEmploymentQuery) {
    followUpTopic = prior.topic;
    tokens = [...tokens, prior.topic];
    detectedTopics.add(prior.topic);
  }

  const uniqueQuery = [...new Set(tokens)];

  const scored = facts.map((fact) => {
    // Employment facts are strictly isolated to employment/authorization questions.
    const isAuthFact = fact.id === "us-work-authorization" || fact.id === "sponsorship-contact";
    if (isAuthFact && !isEmploymentQuery) {
      return { fact, questionScore: 0, contextScore: 0, passageScore: 0, totalScore: 0, matchedTerms: [] };
    }
    if (isEmploymentQuery && !isAuthFact) {
      return { fact, questionScore: 0, contextScore: 0, passageScore: 0, totalScore: 0, matchedTerms: [] };
    }

    // 1. Reviewed question similarity
    let questionScore = 0;
    const queryJoined = uniqueQuery.join(" ");
    for (const example of fact.questions || []) {
      const exWords = normalizeWords(example);
      if (!exWords.length) continue;
      if (exWords.join(" ") === rawTokens.join(" ") || exWords.join(" ") === queryJoined) {
        questionScore = 10;
        break;
      }
      const exSet = new Set([...exWords, fact.topic]);
      const hits = uniqueQuery.filter((t) => exSet.has(t)).length;
      if (hits > 0) {
        const precision = hits / uniqueQuery.length;
        const recall = hits / exSet.size;
        const f1 = (2 * precision * recall) / (precision + recall);
        // Conservative subset bonus when every query word is inside the reviewed question
        const subsetBonus = hits === uniqueQuery.length && (hits >= 2 || topics.has(uniqueQuery[0])) ? 1.5 : 0;
        questionScore = Math.max(questionScore, f1 * 4.5 + subsetBonus);
      }
    }

    // 2. Contextual header + topic + label score (Anthropic Contextual Retrieval signal)
    const contextTerms = new Set(normalizeWords(`${fact.topic} ${fact.label} ${fact.context || ""} ${fact.guardrail || ""}`));
    const contextHits = uniqueQuery.filter((t) => contextTerms.has(t));
    const contextScore = uniqueQuery.length ? (contextHits.length / uniqueQuery.length) * 3.2 : 0;

    // 3. Verbatim passage lexical score
    const passageTerms = new Set(normalizeWords(fact.text));
    const passageHits = uniqueQuery.filter((t) => passageTerms.has(t));
    const passageScore = uniqueQuery.length ? (passageHits.length / uniqueQuery.length) * 2.4 : 0;

    // Topic coherence adjustment: if user named a specific product/topic, strongly prefer that topic
    let topicBoost = 0;
    if (detectedTopics.size > 0) {
      topicBoost = detectedTopics.has(fact.topic) ? 1.4 : -1.2;
    }

    const matchedTerms = [...new Set([...contextHits, ...passageHits])];
    const coverage = uniqueQuery.length ? matchedTerms.length / uniqueQuery.length : 0;
    const rawTotal = questionScore + contextScore + passageScore + topicBoost;
    // Require meaningful token coverage unless an exact reviewed question matched
    const totalScore = questionScore >= 9.5 ? rawTotal : coverage < 0.45 && questionScore < 2.2 ? 0 : rawTotal;

    return {
      fact,
      questionScore: Number(questionScore.toFixed(2)),
      contextScore: Number(contextScore.toFixed(2)),
      passageScore: Number(passageScore.toFixed(2)),
      totalScore: Number(totalScore.toFixed(2)),
      matchedTerms,
    };
  });

  const candidates = scored
    .filter((row) => row.totalScore >= 2.2)
    .sort((a, b) => b.totalScore - a.totalScore);

  return {
    question,
    tokens: uniqueQuery,
    followUpTopic,
    abstentionReason: candidates.length ? null : "Insufficient overlap with verified Fact Bank passages (below confidence threshold 2.2).",
    candidates: candidates.slice(0, 5),
  };
}

export function retrieve(question, previousId, facts) {
  return explainRetrieval(question, previousId, facts).candidates.slice(0, 4).map((row) => row.fact);
}
