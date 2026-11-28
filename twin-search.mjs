// Extractive retrieval over public portfolio passages. No network or model dependencies.
const noise = new Set("a an the i my me his him he she you your nitish nitishs prasad what whats who how is are was were on at to did does do of in from for it its tell about can has have had that and with give please much many".split(" "));
function terms(text) {
  return [...new Set(text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
    .replace(/sprout\s+(route|crew)/g,"sprout$1").match(/[a-z0-9]+/g) || [])].filter(t => !noise.has(t));
}

export function findPassages(question, passages) {
  const query = terms(question);
  if (!query.length) return [];
  const ranked = passages.map(passage => {
    const subject = terms(passage.context);
    const body = terms(passage.text);
    let score = 0;
    let matched = 0;
    for (const token of query) {
      const weight = (subject.includes(token) ? 3 : 0) + (body.includes(token) ? 1 : 0);
      if (weight) { score += weight; matched++; }
    }
    return { passage, score, matched };
  }).filter(row => row.matched >= Math.ceil(query.length * .6) && row.score >= 2);
  ranked.sort((a,b) => b.matched-a.matched || b.score-a.score);
  return ranked.slice(0,2).map(row=>row.passage);
}
