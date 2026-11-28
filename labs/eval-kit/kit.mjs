// Each case contains a recorded output and, optionally, its independent references.
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

function requiredText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw Error("Supply " + label + ".");
}

function uniqueRows(rows, label) {
  if (!Array.isArray(rows) || !rows.length) throw Error("Supply at least one " + label + ".");
  const ids = new Set();
  for (const row of rows) {
    if (!object(row)) throw Error("Invalid " + label + " row.");
    requiredText(row.id, label + " ID");
    if (ids.has(row.id)) throw Error("Duplicate " + label + " ID: " + row.id);
    ids.add(row.id);
  }
}

function rubric(rule) {
  requiredText(rule.field, "an output field for " + rule.id);
  requiredText(rule.risk, "a failure to catch for " + rule.id);
  switch (rule.type) {
    case "allowed":
      requiredText(rule.reference, "a reference field for " + rule.id);
      return "Every ID in " + rule.field + " must occur in reference." + rule.reference + ".";
    case "range":
      if (!Number.isFinite(rule.min) || !Number.isFinite(rule.max) || rule.min > rule.max)
        throw Error("Supply ordered finite bounds for " + rule.id);
      return rule.field + " must be a number between " + rule.min + " and " + rule.max + ", inclusive.";
    case "review":
      requiredText(rule.question, "a reviewer question for " + rule.id);
      return rule.question;
    default: throw Error("Unknown rule type for " + rule.id);
  }
}

function score(rule, item) {
  const value = item.output[rule.field];
  if (!Object.hasOwn(item.output, rule.field) || value === null)
    return ["incomplete", "Missing output field: " + rule.field];
  if (rule.type === "review") return ["review", rule.question + " Observed: " + JSON.stringify(value)];
  if (rule.type === "range") {
    if (!Number.isFinite(value)) return ["incomplete", "Expected a finite number."];
    return [value >= rule.min && value <= rule.max ? "pass" : "fail", "Observed " + value];
  }
  const allowed = item.reference?.[rule.reference];
  const ids = list => Array.isArray(list) && list.every(id => typeof id === "string" && id.trim());
  if (!Object.hasOwn(item.reference ?? {}, rule.reference) || !ids(allowed) || !ids(value) || !value.length)
    return ["incomplete", "Supply reference IDs and at least one output ID."];
  const known = new Set(allowed);
  const outside = value.filter(id => !known.has(id));
  return outside.length ? ["fail", "Outside reference: " + outside.join(", ")] : ["pass", "All output IDs found in the reference."];
}

export function evaluate(brief) {
  if (!object(brief)) throw Error("Supply a JSON object.");
  requiredText(brief.product, "a product name");
  requiredText(brief.task, "the task your product performs");
  uniqueRows(brief.rules, "rule");
  uniqueRows(brief.cases, "case");
  if (brief.reviews !== undefined && !Array.isArray(brief.reviews)) throw Error("Supply reviews as an array.");
  const decisions = new Map();
  for (const entry of brief.reviews ?? []) {
    if (!object(entry) || !["pass", "fail"].includes(entry.verdict)) throw Error("Invalid review verdict.");
    requiredText(entry.note, "review evidence");
    const key = JSON.stringify([entry.case, entry.rule]);
    if (decisions.has(key)) throw Error("Duplicate review decision.");
    decisions.set(key, entry);
  }
  const criteria = brief.rules.map(rule => ({id: rule.id, risk: rule.risk, criterion: rubric(rule)}));
  const results = [];
  for (const item of brief.cases) {
    if (!object(item.output)) throw Error("Supply a recorded output object for " + item.id);
    if (item.reference !== undefined && !object(item.reference)) throw Error("Supply reference data as an object for " + item.id);
    for (const rule of brief.rules) {
      const [status, evidence] = score(rule, item);
      const row = {case: item.id, rule: rule.id, field: rule.field, risk: rule.risk, status, evidence,
        observed: Object.hasOwn(item.output, rule.field) ? item.output[rule.field] : null,
        expected: rule.type === "allowed" ? {allowed: item.reference?.[rule.reference] ?? null}
          : rule.type === "range" ? {min:rule.min, max:rule.max} : rule.question};
      const decision = decisions.get(JSON.stringify([item.id, rule.id]));
      if (status === "review" && decision) {
        if (JSON.stringify(decision.context) === JSON.stringify(reviewContext(brief, item, rule))) {
          row.status = decision.verdict;
          row.evidence = decision.note;
          row.reviewedByHuman = true;
        } else row.evidence = "Review again. The task, rule or case has changed.";
      }
      if (row.status === "incomplete") row.nextStep = "Supply the missing or correctly typed evidence and rerun this case.";
      if (row.status === "review") row.nextStep = "Inspect the recorded output against the question and record evidence for your verdict.";
      if (row.status === "fail") row.nextStep = "Investigate the recorded failure, then rerun the corrected output against the same rule and reference.";
      results.push(row);
    }
  }
  const strategy = [
    "Freeze the case IDs and source references for " + brief.task + " before comparing versions.",
    ...criteria.map(row => "For “" + row.risk + "”, collect a known failure and a nearby acceptable output. Check both against: " + row.criterion),
    "Have a reviewer resolve every review or incomplete result. Rerun the same cases after each change."
  ];
  return {product: brief.product, task: brief.task, criteria, strategy, results};
}

function reviewContext(brief, item, rule) {
  return {product: brief.product, task: brief.task, item, rule};
}

export function recordReview(brief, caseId, ruleId, verdict, note) {
  const item = brief.cases.find(row => row.id === caseId);
  const rule = brief.rules.find(row => row.id === ruleId);
  if (!item || rule?.type !== "review" || score(rule, item)[0] !== "review")
    throw Error("Choose a human review rule with a recorded output.");
  const decision = {case:caseId, rule:ruleId, verdict, note, context:structuredClone(reviewContext(brief, item, rule))};
  const reviews = (brief.reviews ?? []).filter(entry => entry.case !== caseId || entry.rule !== ruleId);
  const updated = {...brief, reviews:[...reviews, decision]};
  evaluate(updated);
  return updated;
}

// Draft review questions directly from observed fields. Only draft an automated
// check when the input explicitly provides a bound or an independent reference.
export function draftBrief(spec) {
  if (!object(spec)) throw Error("Supply a product brief.");
  requiredText(spec.product, "a product name");
  requiredText(spec.task, "the task");
  requiredText(spec.risk, "a failure you want to catch");
  if (!object(spec.output) || !Object.keys(spec.output).length) throw Error("Supply a recorded output object.");
  for (const key of ["bounds", "reference"]) {
    if (spec[key] !== undefined && !object(spec[key])) throw Error("Supply " + key + " as an object.");
    for (const field of Object.keys(spec[key] ?? {})) {
      if (!Object.hasOwn(spec.output, field)) throw Error(key + " names an unknown output field: " + field);
    }
  }
  const rules = Object.keys(spec.output).map((field, i) => {
    const base = {id:"check-" + (i + 1), field, risk:spec.risk};
    if (Object.hasOwn(spec.bounds ?? {}, field)) {
      const bounds = spec.bounds[field];
      if (!Array.isArray(bounds) || bounds.length !== 2) throw Error("Expected [min,max] for " + field);
      return {...base, type:"range", min:bounds[0], max:bounds[1]};
    }
    if (Object.hasOwn(spec.reference ?? {}, field)) {
      return {...base, type:"allowed", reference:field};
    }
    return {...base, type:"review", question:"For the task “" + spec.task + "”, does " + field + " show evidence of this failure: " + spec.risk + "? Record the evidence and a verdict."};
  });
  const brief = {product:spec.product, task:spec.task, rules,
    cases:[{id:spec.caseId || "first-observation", output:spec.output, reference:spec.reference ?? {}}]};
  evaluate(brief);
  return brief;
}
