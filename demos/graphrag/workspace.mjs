import {parseCsv, buildOwnership, askOwnership} from "./ownership.mjs";

const get = id => document.getElementById(id);
const mappingForm = get("mapping-form");
const questionForm = get("ownership-question");
const status = get("csv-status");
const answer = get("ownership-answer");
const inputs = [get("items-file"), get("owners-file")];
const editors = [get("items-text"), get("owners-text")];
const saves = [get("save-items"), get("save-owners")];
let rawSources = ["", ""];
let filenames = ["items.csv", "owners.csv"];
let items, owners, graph, revision = 0;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function invalidate() {
  graph = null;
  questionForm.hidden = true;
  answer.replaceChildren();
}

function mapping() {
  return Object.fromEntries(new FormData(mappingForm));
}

function preview() {
  invalidate();
  const m = mapping();
  const sample = (table, field) => table.records[0].values[table.headers.indexOf(field)];
  const row = (label, table, id, name) => element("p",
    label + " · " + table.name + " · " + table.records.length + " records. First record: " +
    id + " = " + sample(table, id) + ", " + name + " = " + sample(table, name) + ".");
  get("mapping-preview").replaceChildren(row("Items", items, m.itemId, m.itemName),
    row("Owners", owners, m.ownerId, m.ownerName),
    element("p", "Join items." + m.link + " (first value: " + sample(items, m.link) + ") to owners." + m.ownerId + "."));
  status.textContent = "Review the columns and join before approving the build.";
}

function addColumn(label, key, table, preferred, fallback) {
  const select = document.createElement("select");
  select.name = key;
  for (const header of table.headers) select.add(new Option(header, header));
  const suggestion = table.headers.find(header => preferred.test(header));
  select.value = suggestion ?? table.headers[Math.min(fallback, table.headers.length - 1)];
  const wrapper = element("label", label);
  wrapper.append(select);
  get("mapping-fields").append(wrapper);
}

async function readFile(file) {
  if (file.size > 2 * 1024 * 1024) throw Error(file.name + " exceeds 2 MiB.");
  const buffer = await file.arrayBuffer();
  let source;
  try { source = new TextDecoder("utf-8", {fatal:true}).decode(buffer); }
  catch { throw Error(file.name + " must use UTF-8 encoding."); }
  return {name:file.name, source};
}

const tidalAtlas = {folder:"", files:["collections.csv", "groups.csv"]};
const branchShelf = {folder:"branchshelf/", files:["items.csv", "owners.csv"]};
let loadedSample;
async function readSample(folder, name) {
  const response = await fetch(new URL("samples/" + folder + name, import.meta.url));
  if (!response.ok) throw Error("Could not load " + name + ". Try again or choose your files.");
  return readFile(new File([await response.blob()], name));
}

async function loadFiles(sample = null) {
  const version = ++revision;
  invalidate();
  mappingForm.hidden = true;
  items = owners = undefined;
  loadedSample = null;
  if (sample) inputs.forEach(input => { input.value = ""; });
  get("csv-editor").hidden = true;
  const files = inputs.map(input => input.files[0]);
  if (!sample && !files.every(Boolean)) {
    get("csv-editor").hidden = false;
    status.textContent = "Choose both CSV files to review their columns.";
    return;
  }
  status.textContent = "Reading files…";
  try {
    const parsed = sample
      ? await Promise.all(sample.files.map(name => readSample(sample.folder, name)))
      : await Promise.all(files.map(readFile));
    if (version !== revision) return;
    rawSources = parsed.map(file => file.source);
    filenames = parsed.map(file => file.name);
    parsed.forEach((file, i) => {
      editors[i].value = file.source;
      saves[i].disabled = !file.source;
    });
    get("csv-editor").hidden = false;
    reviewSources(false);
    loadedSample = sample;
    if (sample) {
      status.textContent = "Sample CSVs loaded. Review the columns and join before approving the build.";
      mappingForm.elements.itemId.focus();
    }
  } catch (error) {
    if (version === revision) {
      get("csv-editor").hidden = false;
      status.textContent = error.message;
    }
  }
}

function reviewSources(keepMapping) {
  const previous = keepMapping ? mapping() : {};
  const parsed = rawSources.map((source, i) => {
    if (new Blob([source]).size > 2 * 1024 * 1024) throw Error(filenames[i] + " exceeds 2 MiB.");
    return parseCsv(filenames[i], source);
  });
  [items, owners] = parsed;
  get("mapping-fields").replaceChildren();
  addColumn("Item ID", "itemId", items, /^(id|item_id|asset_id|service_id|collection_id)$/i, 0);
  addColumn("Item name", "itemName", items, /^(name|title|label|item_name)$/i, 1);
  addColumn("Owner ID on each item", "link", items, /^(owner|owner_id|owner_team|team_id|group_id)$/i, 2);
  addColumn("Owner ID in owners file", "ownerId", owners, /^(id|owner_id|team_id|group_id)$/i, 0);
  addColumn("Owner name", "ownerName", owners, /^(name|owner_name|team_name|label)$/i, 1);
  for (const select of mappingForm.querySelectorAll("select")) {
    if ([...select.options].some(option => option.value === previous[select.name])) select.value = previous[select.name];
  }
  mappingForm.hidden = false;
  preview();
}

editors.forEach((editor, i) => {
  editor.addEventListener("input", () => {
    ++revision;
    loadedSample = null;
    rawSources[i] = editor.value;
    invalidate();
    mappingForm.hidden = true;
    saves[i].disabled = !editor.value;
    status.textContent = "Review the edited CSVs to update the mappings.";
  });
  saves[i].addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([rawSources[i]], {type:"text/csv;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url;
    link.download = filenames[i].toLowerCase().endsWith(".csv") ? filenames[i] : filenames[i] + ".csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
});
get("review-edits").addEventListener("click", () => {
  ++revision;
  invalidate();
  mappingForm.hidden = true;
  try {
    reviewSources(true);
    mappingForm.elements.itemId.focus();
  } catch (error) { status.textContent = error.message; }
});

get("copy-prompt").hidden = false;
get("copy-prompt").addEventListener("click", async () => {
  const prompt = get("csv-prompt");
  try {
    await navigator.clipboard.writeText(prompt.value);
    get("copy-status").textContent = " Prompt copied.";
  } catch {
    prompt.select();
    get("copy-status").textContent = " Prompt selected. Use your device’s Copy command.";
  }
});

for (const input of inputs) input.addEventListener("change", () => loadFiles());
get("try-samples").addEventListener("click", () => loadFiles(tidalAtlas));
get("try-branchshelf").addEventListener("click", () => loadFiles(branchShelf));
mappingForm.addEventListener("change", preview);
mappingForm.addEventListener("submit", event => {
  event.preventDefault();
  invalidate();
  try {
    graph = buildOwnership(items, owners, mapping());
    status.textContent = "Built " + graph.entities.size + " ownership links across " + graph.ownerCount + " owner records.";
    questionForm.hidden = false;
    const station = loadedSample === branchShelf && graph.entities.get("ST-005");
    get("own-question").value = station ? "Who owns " + station.name + "?"
      : "Who owns ID " + graph.entities.keys().next().value + "?";
    get("own-question").focus();
  } catch (error) { status.textContent = error.message; }
});

function citation(role, table, row) {
  const section = document.createElement("section");
  const location = row.start === row.end ? "line " + row.start : "lines " + row.start + "–" + row.end;
  section.append(element("h4", role + " · " + table.name + " · " + location),
    element("pre", JSON.stringify(Object.fromEntries(table.headers.map((header, i) => [header, row.values[i]])), null, 2)));
  return section;
}

get("own-question").addEventListener("input", () => answer.replaceChildren());
questionForm.addEventListener("submit", event => {
  event.preventDefault();
  if (!graph) return;
  try {
    const item = askOwnership(graph, get("own-question").value);
    answer.replaceChildren(element("h3", item.owner.name + " owns " + item.name + "."),
      citation("Item", items, item.row), citation("Owner", owners, item.owner.row));
  } catch (error) { answer.replaceChildren(element("p", error.message)); }
});
get("csv-controls").hidden = false;
get("csv-fallback").hidden = true;

if (new URLSearchParams(location.search).get("example") === "branchshelf") loadFiles(branchShelf);
