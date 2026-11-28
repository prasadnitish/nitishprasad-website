import test from "node:test";
import assert from "node:assert/strict";
import {draftBrief, evaluate} from "../labs/eval-kit/kit.mjs";
const spec = {
  product:"Knowledge search", task:"Answer with approved source IDs", risk:"Unsupported references",
  output:{citations:["A","B"], latency:570, answer:"See terms."},
  reference:{citations:["A"]}, bounds:{latency:[0,500]}
};
test("drafts checks from a visitor's fields and surfaces actual evidence", () => {
  const brief = draftBrief(spec);
  assert.deepEqual(evaluate(brief).results.map(row => row.status), ["fail","fail","review"]);
  assert.match(evaluate(brief).results[0].evidence,/Outside reference: B/);
  brief.cases[0].output = {citations:["A"], latency:500};
  assert.deepEqual(evaluate(brief).results.map(row => row.status), ["pass","pass","incomplete"]);
});
test("invalid thresholds and duplicate case IDs cannot produce a green report", () => {
  assert.throws(() => draftBrief({...spec,bounds:{latency:[500,0]}}), /bounds/);
  const brief = draftBrief(spec);
  brief.cases.push(brief.cases[0]);
  assert.throws(() => evaluate(brief), /Duplicate case/);
});

test("download contains the same evaluator that the browser runs", async () => {
  const {execFileSync} = await import("node:child_process");
  const {readFileSync} = await import("node:fs");
  const {fileURLToPath} = await import("node:url");
  const zip = fileURLToPath(new URL("../downloads/ai-eval-kit.zip", import.meta.url));
  for (const name of ["kit.mjs", "cli.mjs", "example.json", "branchshelf.json", "README.md"]) {
    const source = readFileSync(new URL("../labs/eval-kit/" + name, import.meta.url));
    assert.deepEqual(execFileSync("unzip", ["-p", zip, "eval-kit/" + name]),source);
  }
});

test("a human verdict requires evidence and reopens when the reviewed case changes", async () => {
  const {recordReview} = await import("../labs/eval-kit/kit.mjs");
  const brief = draftBrief(spec);
  const args = ["first-observation", "check-3", "pass"];
  assert.throws(() => recordReview(brief, ...args, " "), /evidence/);
  assert.throws(() => recordReview(brief, args[0], "check-1", "pass", "Verified"), /human review/);
  const updated = recordReview(brief, ...args, "Checked the source terms.");
  assert.equal(evaluate(updated).results[2].reviewedByHuman, true);
  assert.equal(evaluate(brief).results[2].status, "review");
  updated.cases[0].reference.citations = ["different"];
  const reopened = evaluate(updated).results[2];
  assert.equal(reopened.status, "review");
  assert.match(reopened.evidence, /changed/);
  assert.throws(() => draftBrief({...spec, bounds:{typo:[1,2]}}), /unknown output field/);
});

test("the distributed CLI drafts, records evidence, and reproduces the evaluated report", async t => {
  const {execFileSync, spawnSync} = await import("node:child_process");
  const {mkdtempSync, writeFileSync, rmSync} = await import("node:fs");
  const {tmpdir} = await import("node:os");
  const {join} = await import("node:path");
  const {fileURLToPath} = await import("node:url");
  const dir = mkdtempSync(join(tmpdir(), "eval-kit-"));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  execFileSync("unzip", ["-q", fileURLToPath(new URL("../downloads/ai-eval-kit.zip", import.meta.url)), "-d", dir]);
  const cli = (...args) => spawnSync(process.execPath, [join(dir, "eval-kit/cli.mjs"), ...args], {cwd:dir, encoding:"utf8"});
  writeFileSync(join(dir, "input.json"), JSON.stringify({...spec, output:{answer:"Verified."}, bounds:{}, reference:{}}));
  const draft = cli("--draft", "input.json");
  assert.equal(draft.status, 0, draft.stderr);
  writeFileSync(join(dir, "brief.json"), draft.stdout);
  assert.equal(cli("brief.json").status, 1);
  const reviewed = cli("--review", "first-observation", "check-1", "pass", "Source inspected.", "brief.json");
  assert.equal(reviewed.status, 0, reviewed.stderr);
  writeFileSync(join(dir, "reviewed.json"), reviewed.stdout);
  const run = cli("reviewed.json");
  assert.equal(run.status, 0, run.stderr);
  assert.deepEqual(JSON.parse(run.stdout), evaluate(JSON.parse(reviewed.stdout)));
  assert.equal(cli("input.json").status, 2);
});

test("the generator prompt includes a runnable example and the page offers the editable Seattle fixture", async () => {
  const {readFile} = await import("node:fs/promises");
  const read = name => readFile(new URL("../labs/eval-kit/" + name, import.meta.url), "utf8");
  const [prompt, page, example] = await Promise.all(["brief-prompt.txt", "index.html", "example.json"].map(read));
  const brief = JSON.parse(prompt.match(/^\{[\s\S]*?^\}/m)[0]);
  const [result] = evaluate(brief).results;
  assert.deepEqual([result.status, result.observed, result.expected.max], ["fail", 65, 50]);
  assert.match(page, /href="example\.json" download/);
  assert.equal(evaluate(JSON.parse(example)).results[0].observed, 7680);
});

test("BranchShelf flags both policy failures and leaves message clarity open", async () => {
  const {readFile} = await import("node:fs/promises");
  const brief = JSON.parse(await readFile(new URL("../labs/eval-kit/branchshelf.json", import.meta.url)));
  const [branch, pickup, message] = evaluate(brief).results;
  assert.deepEqual([branch.status, pickup.status, message.status], ["fail","fail","review"]);
  assert.match(branch.evidence, /BR-GHOST/);
  assert.deepEqual([pickup.observed, pickup.expected.max], [9,7]);
});
