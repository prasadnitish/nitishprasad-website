// Run against the local Worker after starting its configured inference service.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";

const facts = JSON.parse(await readFile(new URL("../content/twin-facts.json", import.meta.url)));
const checks = facts.flatMap(fact => fact.questions.map(question => ({question, expected:fact.id, mode:["us-work-authorization","sponsorship-contact"].includes(fact.id) ? "index" : "model"})));
checks.push(
  {question:"How was it measured?", previousId:"amplify-ownership", expected:"amplify-results", mode:"model"},
  {question:"What is his salary?", expected:null, mode:"index"},
  {question:"What did Amplify earn in Japan?", expected:null, mode:"index"}
);
const results = [];
for (const {question, previousId, expected, mode} of checks) {
  const response = await fetch("http://127.0.0.1:46267/api/portfolio-twin", {
    method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify({question, previousId}),
    signal:AbortSignal.timeout(12000)
  });
  assert.equal(response.status, 200, question);
  const actual = await response.json();
  results.push({question, previousId, expected, ...actual});
  assert.deepEqual(actual, {id:expected, mode}, question);
}
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(results, null, 2) + "\n");
console.log(checks.length + " live portfolio-twin checks passed.");
