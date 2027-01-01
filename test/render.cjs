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
    // Layout of the Nocturne: numbers, justification, zoom.
    const check = (what, ok) => { if (!ok) { failed++; console.log("✗", what); } };
    const layout = (text, width, options) => p.evaluate(([text, width, options]) => {
      const box = document.getElementById("score"); box.style.width = width + "px"; Cmn.dessine(box, text, options);
      const left = box.getBoundingClientRect().left, lines = [...box.querySelectorAll("svg > g")].map(g => {
        const staff = [...g.children].filter(e => e.tagName === "line" && e.getAttribute("y1") === e.getAttribute("y2") && e.getAttribute("stroke-width") === "1").map(e => e.getBoundingClientRect());
        const ink = [...g.children].filter(e => e.tagName !== "text").map(e => e.getBoundingClientRect());
        return { end: Math.max(...staff.map(r => r.right)) - left, ink: Math.max(...ink.map(r => r.right)) - left, top: Math.min(...staff.map(r => r.top)), bottom: Math.max(...staff.map(r => r.bottom)),
          number: [...g.querySelectorAll("text")].find(e => e.getAttribute("font-size") === "13" && /^\d+$/.test(e.textContent))?.textContent };
      });
      return lines;
    }, [text, width, options]);
    const nocturne = corpus.find(([n]) => n === "nocturne-op9-2.txt")[1], numbers = L => L.map(l => l.number).filter(Boolean).map(Number);
    for (const [width, taille] of [[340, .8], [900, .8], [1400, 1], [1400, .4]]) {
      const L = await layout(nocturne, width, { taille }), at = `at ${width}, size ${taille}`, N = numbers(L), margin = width - 8 * taille;
      check("nothing past the edge " + at, L.every(l => l.ink <= width + 1));
      check("justified lines " + at, L.slice(1, -1).every(l => Math.abs(l.end - margin) < 8));
      check("lines apart " + at, L.every((l, i) => !i || l.top > L[i - 1].bottom));
      check("increasing numbers " + at, N.length > 1 && !L[0].number && N.every((n, i) => n <= 34 && (!i || n > N[i - 1])));
    }
    // A hairpin leaves room for the dynamics at its ends; a volta stays level over several measures.
    {
      const hairpin = "\u{10D112}\u{10D081}\u{1D114}\u{10D149}\u{10D113}\u{10D082}\u{10D110}\u{10D081}\u{1D11A}\u{1D11E}\u{10D111}\u{10D110}\u{10D082}\u{1D11A}\u{1D122}\u{10D111}3\u{2044}4\u{1D177}\u{10D002}\u{10D0E1}\u{1D194}\u{10D002}\u{10D0E1}\u{1D15F}\u{10D0E2}\u{1D178}\u{1D15F}\u{10D0E0}\u{1D177}\u{10D004}\u{10D0E1}\u{10D122}\u{1D173}\u{266F}\u{10D004}\u{10D0E1}\u{1D161}\u{10D108}\u{10D004}\u{10D0E1}\u{1D161}\u{10D108}\u{10D004}\u{10D0E2}\u{1D174}\u{10D123}\u{1D15F}\u{10D0E3}\u{1D178}3\u{2044}4\u{10D082}\u{1D15E}\u{1D16D}\u{10D0DE}\u{1D100}\u{200B}\u{10D120}\u{10D000}\u{10D101}\u{1D18F}\u{10D121}\u{10D11A}\u{10D101}\u{1D192}\u{10D141}\u{10D11B}\u{1D15F}\u{10D0E0}\u{1D15F}\u{10D0E1}\u{1D15F}\u{10D0E2}\u{1D15F}\u{10D082}\u{10D0DE}\u{1D15F}\u{10D0DF}\u{1D15F}\u{10D0DE}\u{1D100}\u{200B}\u{10D11A}\u{10D141}\u{10D101}\u{1D192}\u{10D141}\u{10D11B}\u{1D15F}\u{10D0E1}\u{1D15F}\u{10D0E2}\u{1D15F}\u{10D0E3}\u{1D15F}\u{10D082}\u{10D0DC}\u{1D15F}\u{10D0DE}\u{1D15F}\u{10D0DC}\u{1D100}\u{200B}\u{10D11A}\u{10D141}\u{10D101}\u{1D192}\u{10D11B}\u{10D001}\u{1D15E}\u{1D16D}\u{10D0E4}\u{10D120}\u{10D101}\u{1D191}\u{10D121}\u{1D173}\u{1D160}\u{10D108}\u{10D082}\u{10D0DF}\u{1D160}\u{10D108}\u{10D0E3}\u{1D160}\u{10D109}\u{10D081}\u{10D003}\u{10D0DA}\u{1D160}\u{10D109}\u{10D0DE}\u{1D174}\u{1D15F}\u{10D082}\u{10D005}\u{10D0DF}\u{1D100}\u{200B}\u{10D11A}\u{10D0E3}\u{1D183}\u{10D11B}\u{10D082}\u{10D0DE}\u{1D15E}\u{1D16D}\u{10D0E0}\u{200D}\u{1D15E}\u{1D16D}\u{10D0E2}\u{200D}\u{1D15E}\u{1D16D}\u{10D0E3}\u{1D15E}\u{1D16D}\u{10D082}\u{10D0DE}\u{200D}\u{1D15E}\u{1D16D}\u{10D0E0}\u{200D}\u{1D15E}\u{1D16D}\u{10D0E2}\u{1D102}\u{10D140}", volta = "\u{10D110}\u{10D081}\u{1D11A}\u{1D11E}\u{10D147}\u{10D111}4\u{2044}4\u{1D106}\u{1D15F}\u{10D0E0}\u{1D15F}\u{10D0E1}\u{1D15F}\u{10D0E2}\u{1D15F}\u{10D0E3}\u{1D100}\u{200B}\u{10D11A}\u{10D000}\u{10D100}\u{10D184}\u{10D141}\u{10D11B}\u{1D15E}\u{10D0E2}\u{1D15E}\u{10D0E1}\u{1D100}\u{200B}\u{10D11A}\u{10D141}\u{10D000}\u{10D100}\u{10D184}\u{10D11B}\u{10D07F}\u{1D15D}\u{10D0E0}\u{1D107}\u{200B}\u{10D11A}\u{10D000}\u{10D100}\u{10D186}\u{10D11B}\u{10D07F}\u{1D15E}\u{10D0E2}\u{1D15E}\u{10D0E3}\u{1D100}\u{200B}\u{1D175}\u{1D15D}\u{10D0E6}\u{10D141}\u{1D176}\u{1D100}\u{200B}\u{10D11A}\u{10D100}\u{1D136}\u{10D189}\u{10D18C}\u{10D11B}\u{10D004}\u{1D175}\u{10D141}\u{1D15F}\u{10D0E4}\u{1D176}\u{1D15F}\u{10D0E5}\u{1D15F}\u{10D0E6}\u{1D15F}\u{10D0E7}\u{1D100}\u{200B}\u{10D11A}\u{10D0E0}\u{1D1B1}\u{10D11B}\u{10D002}\u{10D0E4}\u{1D15E}\u{10D0E0}\u{1D15E}\u{10D0E4}\u{1D100}\u{200B}\u{1D15D}\u{1D169}\u{10D0DF}\u{1D100}\u{200B}\u{10D11A}\u{10D0DA}\u{1D16C}\u{10D11B}\u{10D002}\u{10D0E0}\u{1D15E}\u{10D0DA}\u{1D15E}\u{10D0E0}\u{10D11A}\u{10D0DB}\u{1D16C}\u{10D11B}\u{10D004}\u{10D0DD}\u{1D15E}\u{10D0DB}\u{1D15E}\u{10D0DD}\u{1D100}\u{200B}\u{10D128}\u{1D160}\u{10D0E0}\u{1D160}\u{10D0E1}\u{1D161}\u{10D0E2}\u{1D161}\u{10D0E3}\u{1D162}\u{10D0E4}\u{1D162}\u{10D0E5}\u{1D162}\u{10D0E6}\u{1D162}\u{10D0E7}\u{10D129}\u{10D11A}\u{10D100}rit.\u{10D188}\u{10D141}\u{10D11B}\u{1D15E}\u{10D0E0}\u{1D100}\u{200B}\u{10D11A}\u{10D141}\u{10D100}rit.\u{10D188}\u{10D11B}\u{10D002}\u{1D15E}\u{10D0E3}\u{1D15E}\u{10D0E2}\u{1D100}\u{200B}\u{1D15D}\u{10D0E0}\u{10D120}\u{10D101}\u{1D18F}\u{10D121}\u{10D120}\u{10D081}\u{10D002}\u{10D101}\u{1D191}\u{10D121}\u{1D102}\u{10D140}";
      const draw = (text, width) => p.evaluate(([text, width]) => {
        const box = document.getElementById("score"); box.style.width = width + "px"; Cmn.dessine(box, text);
        const n = (e, a) => +e.getAttribute(a), L = [...box.querySelectorAll("line")];
        return {
          hairpins: L.filter(e => n(e, "stroke-width") === 1.2 && n(e, "x2") - n(e, "x1") > 30 && n(e, "y1") !== n(e, "y2")).map(e => [n(e, "x1"), n(e, "x2")]),
          dynamics: [...box.querySelectorAll("text")].filter(e => /^[\u{1D18C}-\u{1D191}\uE520-\uE54F]+$/u.test(e.textContent)).map(e => { const b = e.getBBox(); return [b.x, b.x + b.width]; }),
          voltas: [...new Set(L.filter(e => n(e, "stroke-width") === 1.2 && !e.hasAttribute("stroke-dasharray") && n(e, "y1") === n(e, "y2")).map(e => n(e, "y1")))],
        };
      }, [text, width]);
      const h = await draw(hairpin, 800), v = await draw(volta, 800);
      check("a hairpin does not run through a dynamic", h.hairpins.length === 2 && h.dynamics.length === 2 && h.hairpins.every(([a, b]) => h.dynamics.every(([c, d]) => a >= d || b <= c)));
      check("a volta stays level", v.voltas.length === 1);
      if (failed) console.log(h, v);
    }
    // Fresh pages, so that the browser's optimiser starts over: Chromium 159 used to misread a few characters while warming up.
    {
      const expected = JSON.stringify(require("../src/cmn.js").Cmn.lit(nocturne)); let wrong = 0;
      for (let k = 0; k < 8; k++) {
        const q = await browser.newPage(); await q.goto(`http://127.0.0.1:${server.address().port}/`);
        wrong += await q.evaluate(([text, expected]) => {
          let n = 0;
          for (let i = 0; i < 6; i++) {
            for (let k = 1; k < 30; k++) try { Cmn.lit(text.slice(0, k * 37)); } catch {}
            try { if (JSON.stringify(Cmn.lit(text)) !== expected) n++; } catch { n++; }
          }
          return n;
        }, [nocturne, expected]); await q.close();
      }
      check(`the Nocturne reads the same every time (${wrong} wrong)`, !wrong);
    }
    const count = async taille => (await layout(nocturne, 1000, { taille })).length;
    check("a smaller size gives fewer lines", await count(.5) < await count(1));
    check("numbers can be turned off", !numbers(await layout(nocturne, 900, { numeros: false })).length);
    // Details of the Nocturne that were once wrong.
    {
      const d = await p.evaluate(text => {
        const box = document.getElementById("score"); box.style.width = "1200px"; Cmn.dessine(box, text);
        const T = [...box.querySelectorAll("text")], has = t => T.filter(e => e.textContent === t).length, y = t => T.filter(e => e.textContent === t).map(e => +e.getAttribute("y"));
        const flats = []; for (const g of box.querySelectorAll("svg > g")) { const G = [...g.querySelectorAll('text[font-size="40"]')], at = e => [+e.getAttribute("x"), +e.getAttribute("y")], heads = G.filter(e => /^[\uE0A2-\uE0A4]$/.test(e.textContent)).map(at);
          for (const e of G.filter(e => /^[\uE260-\uE262]$/.test(e.textContent))) { const [x, y] = at(e); if (heads.some(([u, v]) => Math.abs(v - y) < 3 && u < x + 8 && u + 11 > x)) flats.push(x); } }
        return { volta: has("2."), tempo: has("a\u00a0tempo"), octave: T.filter(e => e.textContent.includes("\u{1D136}")).length, pedals: new Set(y("\u{1D1AE}").slice(0, 4)).size, trill: has("\uE56C"), flats: flats.length };
      }, nocturne);
      check("no phantom volta", d.volta === 0); check("every « a tempo » is drawn", d.tempo === 4);
      check("8va on each line it covers", d.octave === 3); check("pedal signs aligned", d.pedals === 1);
      check("short trills", d.trill > 0); check("no accidental printed over a head", d.flats === 0);
      if (failed) console.log(d);
    }
    // Slurs of the Nocturne go around noteheads and beams.
    for (const width of [500, 1000]) {
      const crossed = await p.evaluate(([text, width]) => {
        const box = document.getElementById("score"); box.style.width = width + "px"; Cmn.dessine(box, text); let n = 0, slurs = 0, beamed = 0;
        for (const g of box.querySelectorAll("svg > g")) {
          const heads = [...g.querySelectorAll('text[font-size="40"]')].filter(e => /^[\uE0A2-\uE0A4]$/.test(e.textContent)).map(e => [+e.getAttribute("x") + 1, +e.getAttribute("x") + 11, +e.getAttribute("y") - 4, +e.getAttribute("y") + 4]);
          const beams = [...g.querySelectorAll('line[stroke-width="5"]')].filter(e => e.getAttribute("y1") === e.getAttribute("y2")).map(e => [+e.getAttribute("x1"), +e.getAttribute("x2"), +e.getAttribute("y1") - 2, +e.getAttribute("y1") + 2]);
          const slanted = [...g.querySelectorAll("path")].map(e => e.getAttribute("d").match(/^M(\S+) (\S+)L(\S+) (\S+)L\S+ (\S+)L/)).filter(Boolean).map(m => m.slice(1).map(Number)); beamed += slanted.length;
          for (const e of g.querySelectorAll("path")) {
            const m = e.getAttribute("d").match(/^M(\S+) (\S+)Q\S+ (\S+) (\S+) (\S+)Q/); if (!m) continue; slurs++;
            const [x0, a, c, x1, b] = m.slice(1).map(Number); let hit = false;
            for (let t = .1; t <= .9; t += .02) { const x = x0 + (x1 - x0) * t, y = (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b; hit ||= [...heads, ...beams].some(r => x > r[0] && x < r[1] && y > r[2] && y < r[3]) || slanted.some(([u, p, v, q, r]) => x > u && x < v && Math.abs(y - (p + (q - p) * (x - u) / (v - u)) - (r - q) / 2) < 2); }
            if (hit) n++;
          }
        }
        return slurs > 50 && beamed > 50 ? n : `too few slurs or slanted beams: ${slurs}, ${beamed}`;
      }, [nocturne, width]);
      check(`slurs crossing notes at ${width}: ${crossed}`, crossed === 0);
    }
    // Text, fingerings and dynamics of the Nocturne never touch each other.
    for (const width of [500, 1000]) {
      const hits = await p.evaluate(([text, width]) => {
        const box = document.getElementById("score"), cx = document.createElement("canvas").getContext("2d"); box.style.width = width + "px"; Cmn.dessine(box, text);
        return [...box.querySelectorAll("svg > g")].flatMap(g => {
          const T = [...g.querySelectorAll("text")].filter(e => e.getAttribute("font-family") !== "Musique" || e.getAttribute("font-size") === "30").map(e => {
            const c = getComputedStyle(e), q = e.getBBox(), y = +e.getAttribute("y"); cx.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
            const m = cx.measureText(e.textContent); return { t: e.textContent, x: q.x, r: q.x + q.width, y: y - m.actualBoundingBoxAscent, b: y + m.actualBoundingBoxDescent };
          });
          return T.flatMap((a, i) => T.slice(i + 1).filter(b => a.x < b.r - .5 && a.r > b.x + .5 && a.y < b.b && a.b > b.y).map(b => a.t + " / " + b.t));
        });
      }, [nocturne, width]);
      check(`no overlapping text at ${width}: ${hits.join(", ")}`, !hits.length);
    }
    console.log(corpus.length, "scores,", failed, "failures");
  } finally { await browser.close(); server.close(); }
  process.exitCode = failed ? 1 : 0;
});
