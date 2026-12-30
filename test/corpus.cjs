// Every score of the repository: [name, text].
const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(dir, f), "utf8");
const table = (f, name, codes) => read(f).trim().split("\n").slice(1).map(l => l.split("\t"))
  .map(c => [c[name], c[codes].trim().split(/\s+/).map(h => String.fromCodePoint(parseInt(h, 16))).join("")]);
module.exports = [
  ...table("spec/tests-tordus-v1.0.tsv", 1, 4),
  ...table("spec/exemples-v1.0.tsv", 0, 2),
  ...fs.readdirSync(path.join(dir, "examples")).filter(f => f.endsWith(".txt")).map(f => [f, read("examples/" + f)]),
];
