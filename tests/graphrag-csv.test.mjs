import test from "node:test";
import assert from "node:assert/strict";
import {parseCsv, buildOwnership, askOwnership} from "../demos/graphrag/ownership.mjs";

const items = parseCsv("stations.csv", '\uFEFFcode,site,keeper,notes\r\n\r\nS1,"Port, East",02,"First\r\nvisit"\r\nS2,Ridge,01,"said ""OK"""');
const owners = parseCsv("crews.csv", 'key,title\n01,Inland\n02,Harbor');
const mapping = {itemId:"code",itemName:"site",link:"keeper",ownerId:"key",ownerName:"title"};

test("CSV lookup joins independent records and preserves exact source locations and fields", () => {
  const graph = buildOwnership(items, owners, mapping);
  const found = askOwnership(graph, "Who owns Port, East?");
  assert.equal(found.owner.name, "Harbor");
  assert.deepEqual([found.row.start, found.row.end, found.owner.row.start], [3,4,3]);
  assert.equal(found.row.values[3], "First\r\nvisit");
  assert.equal(askOwnership(graph, "Who owns ID S2?").row.values[3], 'said "OK"');
  assert.throws(() => askOwnership(graph, "Who owns Port?"), /No matching/);
  assert.throws(() => askOwnership(graph, "How many items?"), /Ask/);
});

test("missing, duplicate or inconsistent keys block the graph", () => {
  assert.throws(() => buildOwnership(items, owners, {...mapping,link:"site"}), /line 3: no matching owner/);
  for (const source of ["key,title\n01,First\n01,Other", "key,title\n,Missing"]) {
    assert.throws(() => buildOwnership(items, parseCsv("owners",source), mapping), /duplicate|missing/);
  }
  const duplicates = parseCsv("items","code,site,keeper\n1,Same,01\n2,Same,02");
  const graph = buildOwnership(duplicates, owners, mapping);
  assert.throws(() => askOwnership(graph,"Who owns Same?"), /Several items/);
  assert.equal(askOwnership(graph,"Who owns ID 2?").owner.name,"Harbor");
});

test("malformed CSVs fail with actionable diagnostics", () => {
  for (const [source, error] of [['a,a\n1,2', /headers/], ['a,b\n1', /line 2/],
    ['a,b\n1,"oops', /unclosed/], ['a\n"a"x', /closing quote/], ['a', /data row/]]) {
    assert.throws(() => parseCsv("input.csv",source), error);
  }
});

test("the bundled sample CSVs yield a cited ownership answer with the proposed mapping", async () => {
  const {readFile} = await import("node:fs/promises");
  async function sample(name) {
    const url = new URL("../demos/graphrag/samples/" + name, import.meta.url);
    return parseCsv(name, await readFile(url, "utf8"));
  }
  const [collections, groups] = await Promise.all([sample("collections.csv"), sample("groups.csv")]);
  const graph = buildOwnership(collections, groups, {
    itemId:"collection_id", itemName:"name", link:"owner_id", ownerId:"group_id", ownerName:"name"
  });
  const item = askOwnership(graph, "Who owns Tidal Atlas?");
  assert.equal(item.owner.name, "Coastal Records");
  assert.deepEqual([item.row.start, item.owner.row.start], [2, 3]);
});

test("the generator prompt headers work with a shared owner and all sample download links resolve", async () => {
  const {readFile} = await import("node:fs/promises");
  const page = new URL("../demos/graphrag/index.html", import.meta.url);
  const html = await readFile(page, "utf8");
  const prompt = html.match(/<textarea id="csv-prompt"[^>]*>([\s\S]*?)<\/textarea>/)[1];
  const headers = [...prompt.matchAll(/exact header ([\w,]+)/g)].map(match => match[1]);
  assert.deepEqual(headers, ["item_id,name,owner_id", "owner_id,name"]);
  const graph = buildOwnership(parseCsv("items.csv", headers[0] + "\nI1,Maps,O1\nI2,Atlases,O1"),
    parseCsv("owners.csv", headers[1] + "\nO1,Archives"), {
      itemId:"item_id", itemName:"name", link:"owner_id", ownerId:"owner_id", ownerName:"name"
    });
  assert.equal(askOwnership(graph, "Who owns Atlases?").owner.name, "Archives");
  const links = [...html.matchAll(/href="(samples\/[^"]+\.csv)" download/g)].map(match => match[1]);
  assert.deepEqual(links, ["samples/collections.csv", "samples/groups.csv", "samples/branchshelf/items.csv", "samples/branchshelf/owners.csv"]);
  for (const link of links) assert.ok(parseCsv(link, await readFile(new URL(link, page), "utf8")).records.length);
});

test("BranchShelf builds six ownership links and cites both station and team records", async () => {
  const {readFile} = await import("node:fs/promises");
  const [stations, teams] = await Promise.all(["items.csv","owners.csv"].map(async name => {
    const url = new URL("../demos/graphrag/samples/branchshelf/" + name, import.meta.url);
    return parseCsv(name, await readFile(url, "utf8"));
  }));
  const graph = buildOwnership(stations, teams, {itemId:"item_id",itemName:"name",link:"owner_id",ownerId:"owner_id",ownerName:"name"});
  const station = askOwnership(graph, "Who owns Eastgate Mall Locker Bank?");
  assert.equal(graph.entities.size, 6);
  assert.equal(graph.ownerCount, 3);
  assert.deepEqual([station.owner.name, station.row.start, station.owner.row.start], ["Locker Operations Team", 6, 3]);
});
