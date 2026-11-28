import {readFile} from "node:fs/promises";
import {draftBrief, evaluate, recordReview} from "./kit.mjs";

try {
  const args = process.argv.slice(2);
  const draft = args.length === 2 && args[0] === "--draft";
  const review = args.length === 6 && args[0] === "--review";
  if (!draft && !review && args.length !== 1)
    throw Error("Usage: node cli.mjs [--draft | --review CASE RULE pass|fail NOTE] file.json");
  const input = JSON.parse(await readFile(args.at(-1), "utf8"));
  const result = draft ? draftBrief(input) : review ? recordReview(input, ...args.slice(1, 5)) : evaluate(input);
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = draft || review || result.results.every(row => row.status === "pass") ? 0 : 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
