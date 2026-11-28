// Source locators count physical lines, including the header and embedded newlines.
export function parseCsv(name, source) {
  const text = source.replace(/^\uFEFF/, "");
  let headers, row = [], field = "", quoted = false, closed = false;
  let line = 1, start = 1, cells = 0;
  const records = [];
  function finish() {
    row.push(field);
    if (row.length !== 1 || row[0] !== "" || closed) {
      cells += row.length;
      if (cells > 200_000) throw Error(name + " exceeds the limit of 200,000 cells.");
      if (!headers) {
        headers = row.map(column => column.trim());
        if (headers.some(column => !column) || new Set(headers).size !== headers.length)
          throw Error(name + " needs distinct, nonempty column headers.");
      } else {
        if (row.length !== headers.length) throw Error(name + ", line " + start + ": column count differs from the header.");
        records.push({values:row, start, end:line});
      }
    }
    row = []; field = ""; closed = false;
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '\r' || char === '\n') {
      let newline = char;
      if (char === "\r" && text[i + 1] === "\n") {
        newline = "\r\n";
        i++;
      }
      if (quoted) field += newline;
      else finish();
      line++;
      if (!quoted) start = line;
    } else if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; }
      else if (quoted) { quoted = false; closed = true; }
      else if (!field && !closed) quoted = true;
      else throw Error(name + ", line " + line + ": unexpected quote.");
    } else if (char === "," && !quoted) {
      if (row.length >= 255) throw Error(name + " exceeds the limit of 256 columns.");
      row.push(field); field = ""; closed = false;
    } else {
      if (closed) throw Error(name + ", line " + line + ": unexpected text after closing quote.");
      field += char;
    }
  }
  if (quoted) throw Error(name + ", line " + start + ": unclosed quoted field.");
  finish();
  if (!records.length) throw Error(name + " needs a header and at least one data row.");
  return {name, headers, records};
}

function valueAt(table, row, column) {
  const i = table.headers.indexOf(column);
  if (i < 0) throw Error("Choose a column from " + table.name + ".");
  const value = row.values[i].trim();
  if (!value) throw Error(table.name + ", line " + row.start + ": missing " + column + ".");
  return value;
}

export function buildOwnership(items, owners, mapping) {
  const ownerIndex = new Map();
  for (const row of owners.records) {
    const id = valueAt(owners, row, mapping.ownerId);
    if (ownerIndex.has(id)) throw Error(owners.name + ", line " + row.start + ": duplicate owner ID " + id + ".");
    ownerIndex.set(id, {name:valueAt(owners, row, mapping.ownerName), row});
  }
  const entities = new Map();
  for (const row of items.records) {
    const id = valueAt(items, row, mapping.itemId);
    if (entities.has(id)) throw Error(items.name + ", line " + row.start + ": duplicate item ID " + id + ".");
    const ownerId = valueAt(items, row, mapping.link);
    const owner = ownerIndex.get(ownerId);
    if (!owner) throw Error(items.name + ", line " + row.start + ": no matching owner for " + ownerId + ".");
    entities.set(id, {id, name:valueAt(items, row, mapping.itemName), row, owner});
  }
  return {entities, ownerCount:ownerIndex.size};
}

export function askOwnership(graph, question) {
  const match = /^who owns\s+(.+)$/iu.exec(question.trim().replace(/\?$/, "").trim());
  if (!match) throw Error("Ask “Who owns <item name>?” or “Who owns ID <item ID>?”");
  const term = match[1].trim();
  const byId = /^ID\s+(.+)$/iu.exec(term);
  const matches = byId ? [graph.entities.get(byId[1])].filter(Boolean)
    : [...graph.entities.values()].filter(item => item.name.toLowerCase() === term.toLowerCase());
  if (!matches.length) throw Error("No matching item. Use its full mapped name or ask by ID.");
  if (matches.length > 1) throw Error("Several items have this name. Ask by ID: " + matches.map(item => item.id).slice(0,10).join(", "));
  return matches[0];
}
