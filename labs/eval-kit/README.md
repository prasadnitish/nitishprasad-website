# AI Eval Kit
Generate a draft rubric and evaluation strategy from a structured product brief, then score recorded outputs locally. The kit uses explicit rules and requires no model, credentials, or dependencies. Node 20+.

    node cli.mjs example.json > report.json

The example transcribes one published observation from the SproutRoute audit linked in the JSON. Its 250-mile ceiling is an illustrative local-day policy. It is not a production threshold or a before/after benchmark. This example intentionally exits 1.

## Bring your product
Copy example.json. Set product and task. Give each case a stable ID and an output object from your own application. Supply separate reference data when you have a source of truth. Each rule needs its own ID, a risk to catch, an output field (a top-level key), and a type.

| Type | Additional inputs | Decision |
| --- | --- | --- |
| range | min, max | Is the observed number within the inclusive bounds? |
| allowed | reference (key of an array in each case's reference object) | Is every returned string ID in the independent reference set? Empty output needs review. |
| review | question | Sends the observed field to a person for judgment. |

For a retrieval product, use a case like the following illustrative schema:

    {"id":"your-trace-id","reference":{"approved":["source-A"]},"output":{"citations":["source-B"]}}

Use an allowed rule with field set to citations and reference set to approved. This checks source membership. Whether a source supports a claim requires a separate review rule. Record the reviewer's decision alongside the report.

Run the CLI against your file. Each row carries the case ID, rule ID, observed evidence, and status. Exit 0 means every check passed, 1 means failures or open review, 2 means invalid input. Save the original brief and report, change your product, then replace outputs using the same case IDs and frozen references to rerun.

## Draft rules from one observation
Pass an input spec containing product, task, risk and output to the planner. You can also supply bounds (a map of field names to [min,max]) and reference (a map of field names to independent allowed ID lists). The planner makes a rubric rule for each field, using review questions wherever the brief does not specify an objective check. Review its draft and add cases before running.

    node cli.mjs --draft observation.json > brief.json
    node cli.mjs brief.json > report.json

## Resolve a judgment call
In the browser, run the checks, enter the evidence under a review question, and choose **Record pass** or **Record failure**. Save the brief to rerun it locally or save the report to share the results. The CLI accepts the same decision and emits an updated brief:

    node cli.mjs --review first-observation check-1 pass "The response quotes the approved policy." brief.json > reviewed.json
    node cli.mjs reviewed.json > report.json

Replace the case and rule IDs with the ones from your report. Save to a different filename to preserve the input. A decision applies to the exact product, task, rule and recorded case. Changing any of them reopens review. Automated failures and missing inputs require corrected output or evidence and a rerun.

Run `node cli.mjs branchshelf.json` for the synthetic BranchShelf library hold.
The supplied answer names an unapproved branch and promises pickup in nine days.
The third rule leaves the clarity of the patron message for a reviewer.
