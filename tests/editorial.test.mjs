import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {findPassages} from "../twin-search.mjs";

const passages=JSON.parse(readFileSync(new URL("../assets/editorial/passages.json",import.meta.url)));
test("answers the launcher's example with ownership and attribution",()=>{
  const [answer]=findPassages("What did Nitish own on Amplify?",passages);
  assert.match(answer.text,/North American data engineering/);
  assert.equal(answer.href,"project-amplify.html");
});
test("distinguishes the target role from the held title",()=>{
  assert.match(findPassages("What role is he targeting?",passages)[0].text,/Senior Product Manager.*looking for Principal PM/s);
});
test("retrieval abstains on empty and unsupported questions",()=>{
  for(const question of ["","Tell me about","What is his salary at Amazon?","Favorite dessert?"]) assert.deepEqual(findPassages(question,passages),[]);
});
test("published index contains only portfolio sources and both essays",()=>{
  assert.ok(passages.some(p=>p.href.includes("ai-audit-of-my-evals")));
  assert.ok(passages.some(p=>p.href.includes("what-ai-evals-are")));
  for(const passage of passages) assert.match(passage.href,/^(?:[a-z0-9-]+\.html|writing\/|demos\/|labs\/(?:eval-kit|digital-twin)\/)/);
});
