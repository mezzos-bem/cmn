// Draws every score in a browser, at three widths. Needs Playwright and its Chromium. Usage: node test/render.cjs [folder for screenshots]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), corpus = require("./corpus.cjs");
const root = path.join(__dirname, ".."), out = process.argv[2];
const page = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/fonts/cmn-musique.css"><body style="margin:0;font-family:sans-serif"><div id="score"></div>${["cmn", "render", "glyphs"].map(s => `<script src="/src/${s}.js"></script>`).join("")}`;
const types = { ".js": "text/javascript", ".css": "text/css", ".woff": "font/woff" };
const server = http.createServer((q, r) => {
  if (q.url === "/") return r.setHeader("content-type", "text/html"), r.end(page);
  if (!/^\/(src|fonts)\/[\w-]+\.\w+$/.test(q.url)) return r.writeHead(404).end();
  r.setHeader("content-type", types[path.extname(q.url)] || "text/plain"); r.end(fs.readFileSync(path.join(root, q.url)));
}).listen(0, "127.0.0.1", async () => {
  const browser = await chromium.launch(); let failed = 0;
  try {
    const p = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    await p.goto(`http://127.0.0.1:${server.address().port}/`);
    if (!await p.evaluate(async () => (await document.fonts.load("40px Musique", "\uE050")).length)) throw Error("font not loaded");
    for (const [i, [name, text]] of corpus.entries()) for (const width of [340, 900, 1400]) {
      const error = await p.evaluate(([text, width]) => {
        const box = document.getElementById("score"); box.style.width = width + "px";
        try { Cmn.dessine(box, text); } catch (e) { return e.message; }
        return !box.querySelector("svg > *") ? "nothing drawn" : /NaN|undefined|Infinity/.test(box.innerHTML) ? "invalid number" : null;
      }, [text, width]);
      if (error) { failed++; console.log("✗", name, width, error); }
      if (out && width === 900) { fs.mkdirSync(out, { recursive: true }); await p.locator("svg").screenshot({ path: path.join(out, i + 1 + ".png") }); }
    }
    console.log(corpus.length, "scores,", failed, "failures");
  } finally { await browser.close(); server.close(); }
  process.exitCode = failed ? 1 : 0;
});
