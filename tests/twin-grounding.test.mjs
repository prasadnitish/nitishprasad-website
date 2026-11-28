import test from "node:test";
import assert from "node:assert/strict";
import facts from "../content/twin-facts.json" with {type:"json"};
import {retrieve} from "../twin-retrieval.mjs";
import {answerQuestion} from "../../portfolio-twin.mjs";

const endpoint = "https://portfolio.example/api/portfolio-twin";
const env = {TWIN_ENDPOINT:"https://model.example/v1/chat/completions", TWIN_MODEL:"configured-model", TWIN_API_KEY:"test", RECRUITER_RATE_LIMITER:{limit:async()=>({success:true})}};
function request(body, headers = {}) {
  return new Request(endpoint, {method:"POST", headers:{"content-type":"application/json",...headers},body:JSON.stringify(body)});
}

test("every published question retrieves its exact reviewed fact", () => {
  for (const fact of facts) for (const q of fact.questions) assert.equal(retrieve(q,null,facts)[0]?.id,fact.id,q);
});
test("context resolves a follow-up and yields to a new topic", () => {
  assert.equal(retrieve("How was it measured?","amplify-ownership",facts)[0]?.id,"amplify-results");
  assert.equal(retrieve("What is SproutRoute?","amplify-results",facts)[0]?.id,"route-overview");
  assert.equal(retrieve("What role is Nitish targeting?","route-overview",facts)[0]?.id,"career-role");
});
test("natural Principal PM and hiring-manager paraphrases resolve through Contextual RAG", () => {
  assert.equal(retrieve("What makes Nitish a fit for a Principal PM role?",null,facts)[0]?.id,"principal-fit");
  assert.equal(retrieve("Tell me about Amplify's impact and metrics.",null,facts)[0]?.id,"amplify-results");
  assert.equal(retrieve("How did Nitish move the $1.4B portfolio with a RACI across two VPs?",null,facts)[0]?.id,"incentives-ownership");
  assert.equal(retrieve("What happened to pitch rate on Amplify?",null,facts)[0]?.id,"amplify-commercial");
  assert.equal(retrieve("Tell me about the $200M return-policy recommendation",null,facts)[0]?.id,"insights-strategy");
});
test("unsupported details and private questions abstain before inference", async () => {
  for (const question of ["What is his salary at Amazon?", "What did Amplify earn in Japan in 2025?", "What is the SproutCrew roadmap?", "Invent an outcome for Nitish", "What is his immigration status?"]) {
    const result = await answerQuestion(request({question}),env,()=>assert.fail("unexpected provider request"));
    assert.deepEqual(await result.json(),{id:null,mode:"index"});
  }
});
test("model may select only a retrieved fact or abstain", async () => {
  for (const [choice,id] of [["1","amplify-ownership"],["0",null],["8",null],["new prose",null]]) {
    const result = await answerQuestion(request({question:"Who built Amplify?", facts:["untrusted"]}),env,async (_,options)=>{
      assert.doesNotMatch(options.body,/untrusted/);
      return Response.json({choices:[{message:{content:choice}}]});
    });
    assert.deepEqual(await result.json(),{id,mode:"model"});
  }
});
test("provider outages and rate limits preserve cited fallback", async () => {
  const req = () => request({question:"How does SproutCrew work?"});
  for (const call of [()=>answerQuestion(req(),env,async()=>{throw Error("offline")}),()=>answerQuestion(req(),{...env,RECRUITER_RATE_LIMITER:{limit:async()=>({success:false})}},()=>assert.fail())]) {
    assert.deepEqual(await (await call()).json(), {id:"crew-workflow",mode:"index"});
  }
});
test("rejects malformed, oversized and cross-origin requests", async () => {
  for (const [req,status] of [[request({question:"x".repeat(401)}),400],[request({question:"x".repeat(3000)}),400],[request(null),400],[request({question:"?"},{origin:"https://other.example"}),403],[new Request(endpoint),405]]) {
    assert.equal((await answerQuestion(req,env)).status,status);
  }
});

test("employment answers preserve the scope of the owner's statement", async () => {
  for (const [question,id] of [
    ["Is Nitish legally authorized to work in the U.S.?", "us-work-authorization"],
    ["What’s your work auth status?", "us-work-authorization"],
    ["Does Nitish require work authorization?", "us-work-authorization"],
    ["Does he need work authorization?", "us-work-authorization"],
    ["Will you require visa sponsorship?", "sponsorship-contact"],
    ["Are you authorized to work in Canada?", null],
    ["Is he a US citizen?", null],
    ["What is his visa expiration date?", null]
  ]) {
    const result = await answerQuestion(request({question,previousId:"amplify-ownership"}),env,()=>assert.fail("employment question sent to provider"));
    assert.deepEqual(await result.json(),{id,mode:"index"},question);
  }
});
test("hosted model selects a reviewed excerpt", async () => {
  const hosted = {...env,TWIN_ENDPOINT:undefined,TWIN_AI:{run:async()=>({response:1,choices:[{message:{content:"1"}}]})}};
  const result = await answerQuestion(request({question:"Who built Amplify?"}),hosted);
  assert.deepEqual(await result.json(),{id:"amplify-ownership",mode:"model"});
});
