import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const names = readdirSync(inDir);
let file = names[0];
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith(".in")) file = names[i];
}
const rowsIn = JSON.parse(readFileSync(inDir + "/" + file, "utf8"));

const colNames = [];
const colId = Object.create(null);
const flatRows = new Array(rowsIn.length);

function quoted(s) {
  if (
    s.indexOf(",") < 0 &&
    s.indexOf('"') < 0 &&
    s.indexOf("\n") < 0 &&
    s.indexOf("\r") < 0
  ) {
    return s;
  }
  return '"' + s.replaceAll('"', '""') + '"';
}

function leaf(name, text, flat) {
  let id = colId[name];
  if (id === undefined) {
    id = colNames.length;
    colId[name] = id;
    colNames.push(name);
  }
  flat.push(id, text);
}

function walk(obj, prefix, flat) {
  for (const key in obj) {
    const v = obj[key];
    if (v !== null && typeof v === "object") {
      if (Array.isArray(v)) {
        const t = JSON.stringify(v);
        leaf(
          prefix + key,
          t.indexOf(",") < 0 && t.indexOf('"') < 0
            ? t
            : '"' + t.replaceAll('"', '""') + '"',
          flat,
        );
      } else {
        walk(v, prefix + key + ".", flat);
      }
    } else if (typeof v === "string") {
      leaf(prefix + key, quoted(v), flat);
    } else if (v === null) {
      leaf(prefix + key, "", flat);
    } else {
      leaf(prefix + key, "" + v, flat);
    }
  }
}

for (let r = 0; r < rowsIn.length; r++) {
  const flat = [];
  walk(rowsIn[r], "", flat);
  flatRows[r] = flat;
}

const sorted = colNames.slice().sort();
const width = sorted.length;
const rank = new Int32Array(width);
for (let i = 0; i < width; i++) rank[colId[sorted[i]]] = i;

const parts = new Array(flatRows.length + 1);
const header = new Array(width);
for (let i = 0; i < width; i++) header[i] = quoted(sorted[i]);
parts[0] = header.join(",");

let totalLeaves = 0;
for (let r = 0; r < flatRows.length; r++) totalLeaves += flatRows[r].length;
const sparse =
  width > 64 && flatRows.length > 0 && totalLeaves < width * flatRows.length * 0.5;
const commaRun = sparse ? new Array(width + 1) : null;
if (sparse) {
  commaRun[0] = "";
  for (let i = 1; i <= width; i++) commaRun[i] = commaRun[i - 1] + ",";
}

for (let r = 0; r < flatRows.length; r++) {
  const flat = flatRows[r];
  if (!sparse) {
    const cells = new Array(width).fill("");
    for (let j = 0; j < flat.length; j += 2) {
      cells[rank[flat[j]]] = flat[j + 1];
    }
    parts[r + 1] = cells.join(",");
  } else if (flat.length === 0) {
    parts[r + 1] = commaRun[width - 1];
  } else {
    const keyed = new Array(flat.length / 2);
    for (let j = 0; j < flat.length; j += 2) {
      keyed[j / 2] = [rank[flat[j]], flat[j + 1]];
    }
    keyed.sort((a, b) => a[0] - b[0]);
    let line = "";
    let cur = 0;
    for (let j = 0; j < keyed.length; j++) {
      line += commaRun[keyed[j][0] - cur + (j === 0 ? 0 : 1)] + keyed[j][1];
      cur = keyed[j][0] + 1;
    }
    parts[r + 1] = line + commaRun[width - cur];
  }
}

writeFileSync(outDir + "/" + file.slice(0, -3) + ".out", parts.join("\n") + "\n");
