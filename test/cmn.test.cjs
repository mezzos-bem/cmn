const test = require("node:test"), assert = require("node:assert/strict");
const { Cmn } = require("../src/cmn.js"), { CmnMusicXML } = require("../src/musicxml.js"), corpus = require("./corpus.cjs");

// Read and drawn, but not yet turned into an editable score.
const FROZEN = ["Portée supplémentaire affichée plus tard (ossia)", "Tempo, nuance, soufflet", "Phrasé à trois points, d’une portée à l’autre", "Phrasé sinueux, par-dessus la barre", "Trémolo entre deux notes, par têtes invisibles", "Deux barres entre deux groupes de triples croches", "nocturne-op9-2.txt"];

const clean = t => t.replace(/\s+$/, "").normalize("NFC");
const editable = t => Cmn.releve([...Cmn.lit(t).l], clean(t));
const notes = l => l.filter(e => e.k === "note" && !e.neume && !e.pet).map(e => [e.p, e.v || 0, e.notes[0].f ?? e.d, e.pt || 0, e.notes.map(n => n.h).join()].join(":")).join(" ");

for (const [name, text] of corpus) {
  const frozen = FROZEN.includes(name);
  test("read: " + name, () => {
    for (const form of ["NFC", "NFD"]) assert.deepEqual(Cmn.lit(text.normalize(form)).err, []);
  });
  test("text → score → text: " + name, { todo: frozen }, () => {
    const score = editable(text); assert.ok(score, "not editable");
    assert.equal(Cmn.sensDe(Cmn.texte(score)), Cmn.sensDe(clean(text)));
  });
  if (frozen) continue;
  test("score → MusicXML → score: " + name, () => {
    const score = editable(text), out = CmnMusicXML.ecrire(score); assert.ok(!out.erreur, out.erreur);
    assert.ok(CmnMusicXML.est(out.xml));
    const back = CmnMusicXML.lire(out.xml); assert.ok(!back.erreur, back.erreur);
    assert.equal(notes(back.l), notes(score));
    assert.deepEqual(Cmn.lit(back.texte).err, []);
  });
}

test("the Nocturne has all its notes", () => {
  const { l } = Cmn.lit(corpus.find(([n]) => n === "nocturne-op9-2.txt")[1]);
  assert.equal(l.filter(e => e.k === "barre" && !["debut", "vide"].includes(e.t) && !e.milieu).length, 35);
  assert.equal(l.reduce((n, e) => n + (e.k === "note" ? e.notes.length : 0) + (e.petites?.ns.length || 0), 0), 1251 + 2); // 1251 notes, and two ready-made grace notes (U+1D194)
});

const X = s => s.trim().split(/\s+/).map(h => String.fromCodePoint(parseInt(h, 16))).join("");
const STAFF = "10D110 10D081 1D11A 1D11E 10D111 ", END = " 1D102 10D140", N = h => "1D15F " + h + " ";
const same = (a, b) => {
  const [x, y] = [a, b].map(s => Cmn.lit(X(s))); assert.deepEqual(x.err, []); assert.deepEqual(y.err, []);
  assert.equal(Cmn.sensDe(X(a)), Cmn.sensDe(X(b)));
};
test("a slur written before its notes equals one written around them", () => {
  const notes = [N("10D0E0"), N("10D0E1"), N("10D0E2")];
  same(STAFF + "1D177 1D178 10D003 " + notes.join("") + END, STAFF + "1D177 " + notes.join("") + "1D178" + END);
  same(STAFF + "1D177 10D002 10D0E1 1D178 10D003 10D0E2 " + notes.join("") + END, STAFF + notes[0] + "1D177 " + notes[1] + notes[2] + "1D178" + END);
  same(STAFF + "1D177 1D178 10D002 1D177 10D152 10D002 1D178 10D152 10D003 " + notes.join("") + END, STAFF + "1D177 " + notes[0] + "1D177 10D152 " + notes[1] + "1D178 " + notes[2] + "1D178 10D152" + END);
});
test("a slur over a bar line can be written before its notes", () => same(
  STAFF + "1D177 10D001 10D141 1D178 " + N("10D0E0") + "1D100 200B 1D177 10D141 1D178 10D001 " + N("10D0E1") + END,
  STAFF + "1D177 " + N("10D0E0") + "10D141 1D178 1D100 200B 1D177 10D141 " + N("10D0E1") + "1D178" + END));
test("a slur before its notes must reach them", () => {
  for (const s of ["1D177 1D178 10D005 " + N("10D0E0") + N("10D0E1"), "1D177 10D004 1D178 10D005 " + N("10D0E0") + N("10D0E1"), "1D177 1D178 10D001 " + N("10D0E0"), "1D177 10D141 1D178 " + N("10D0E0"), "1D177 1D178 "])
    assert.ok(Cmn.lit(X(STAFF + s + END)).err.length, s);
});

test("MusicXML measure numbers: pickup, jump, second half of a split measure", () => {
  const note = "<note><pitch><step>C</step><octave>5</octave></pitch><duration>1</duration><type>quarter</type></note>";
  const xml = a => `<score-partwise><part-list><score-part id="P1"><part-name/></score-part></part-list><part id="P1">${a.map((x, i) => `<measure ${x}>${i ? "" : "<attributes><divisions>1</divisions><clef><sign>G</sign><line>2</line></clef></attributes>"}${note}</measure>`).join("")}</part></score-partwise>`;
  const numbers = a => { const r = CmnMusicXML.lire(xml(a)); assert.ok(!r.erreur, r.erreur); assert.deepEqual(Cmn.lit(r.texte).err, []); return r.l.filter(e => e.k === "num").map(e => e.n); };
  assert.deepEqual(numbers(['number="1"', 'number="2"', 'number="3"']), []);
  assert.deepEqual(numbers(['number="0" implicit="yes"', 'number="1"', 'number="2"']), ["0"]);
  assert.deepEqual(numbers(['number="X1" implicit="yes"', 'number="1"']), ["0"]);
  assert.deepEqual(numbers(['number="5"', 'number="6"', 'number="9"']), ["5", "9"]);
  assert.deepEqual(numbers(['number="1"', 'number="X1" implicit="yes"', 'number="2"']), ["2"]);
});

test("errors are reported", () => {
  const staff = "\u{10D110}\u{10D081}\u{1D11A}\u{1D11E}\u{10D111}";
  assert.ok(Cmn.lit(staff + "\u{1D15F}").err.length, "note without a height");
  assert.ok(Cmn.lit(staff + "\u{1D15F}\u{10D082}\u{10D0E0}").err.length, "undeclared staff");
  assert.ok(CmnMusicXML.lire("<score-partwise").erreur);
});

test("nested beams: each note knows its groups", () => {
  const measures = corpus.find(([n]) => n === "nocturne-op9-2.txt")[1].split("\u200b"), head = measures[0] + "\u200b";
  // Between two groups: as many bars as beams that hold both notes.
  const groups = i => { const N = Cmn.lit(head + measures[i]).l.filter(e => e.gr).map(e => e.gr);
    return N.slice(1).map((b, j) => { const a = N[j]; let k = 0; while (k < a.length && a[k] === b[k]) k++; return k === a.length && k === b.length ? "-" : k + 1; }).join(""); };
  assert.equal(groups(16), "---1---1-2--");
  assert.equal(groups(24), "-----1-2--");
});

test("a fingering after a small note belongs to it", () => {
  const measures = corpus.find(([n]) => n === "nocturne-op9-2.txt")[1].split("\u200b");
  for (const [i, t] of [[8, "4"], [22, "2"]]) assert.deepEqual(Cmn.lit(measures[0] + "\u200b" + measures[i]).l.filter(e => e.app).map(e => e.t), [t]);
});

test("small notes keep their fanned beam", () => {
  const [, text] = corpus.find(([n]) => n === "Double appoggiature altérée"), fan = text.replace("\u{1D173}", "\u{10D128}").replace("\u{1D174}", "\u{10D129}");
  assert.notEqual(fan, text); assert.deepEqual(Cmn.lit(fan).err, []);
  // With or without its direction, crescendo or decrescendo.
  for (const way of ["", "\u{1D192}", "\u{1D193}"]) {
    const t = fan.replace("\u{10D128}", "\u{10D128}" + way); assert.deepEqual(Cmn.lit(t).err, []);
    assert.equal(Cmn.sensDe(Cmn.texte(editable(t))), Cmn.sensDe(clean(t)));
  }
});

// Rules added on 30 December 2026.
const PIANO = STAFF + "10D110 10D082 1D11A 1D122 10D111 ", errors = s => Cmn.lit(X(s)).err;
test("a slur keeps the side written after its start", () => {
  for (const side of ["10D108", "10D109"]) {
    const t = X(STAFF + "1D177 " + side + " " + N("10D0E0") + N("10D0E1") + "1D178" + END), l = Cmn.lit(t).l; assert.deepEqual(Cmn.lit(t).err, []);
    assert.equal(l.find(e => e.k === "ouvre").cote, side === "10D108" ? 1 : -1);
    assert.equal(Cmn.sensDe(Cmn.texte(editable(t))), Cmn.sensDe(t));
    assert.equal(CmnMusicXML.lire(CmnMusicXML.ecrire(editable(t)).xml).l.find(e => e.k === "ouvre").cote, side === "10D108" ? 1 : -1);
  }
});
test("a slur from one staff to another needs a note at both ends", () => {
  const s = (a, b) => PIANO + `1D177 10D082 ${a} 1D178 10D081 ${b} ` + N("10D0E0") + N("10D0E1") + "1D15F 10D082 10D0E0 " + END;
  assert.deepEqual(errors(s("10D001 10D0E0", "10D002 10D0E1")), []);
  assert.ok(errors(s("10D001 10D0E0", "10D005 10D0E1")).length); assert.ok(errors(s("10D003 10D0E0", "10D002 10D0E1")).length);
});
test("an accidental that opens a staff gives its place to its note", () => {
  same(PIANO + N("10D0E0") + "266F 10D082 10D0E1 1D15F 10D0E1 " + END, PIANO + N("10D0E0") + "266F 10D082 10D0E1 1D15F 10D082 10D0E1 " + END);
  same(PIANO + N("10D0E0") + "266F 10D082 10D003 10D0E1 1D15F 10D0E1 " + END, PIANO + N("10D0E0") + "266F 10D082 10D003 10D0E1 1D15F 10D082 10D003 10D0E1 " + END);
  assert.ok(errors(PIANO + N("10D0E0") + "266F 10D0E1 1D15F 10D082 10D0E1 " + END).length);
});
test("numbered verses: any order, but all numbered or none", () => {
  const V = "10D114 10D152 10D081 0062 10D115 10D114 10D151 10D081 0061 10D115 " + STAFF;
  const read = s => Cmn.lit(X(V + "1D15F 10D0E0 " + s + END));
  assert.deepEqual(read("10D142 10D152 10D142 10D151").err, []); assert.deepEqual(read("10D142 10D152 10D142 10D151").l.find(e => e.syl).syl.map(q => q.t), ["a", "b"]);
  assert.ok(read("10D142 10D142 10D152").err.length); assert.ok(read("10D142 10D151 10D142 10D151").err.length); assert.ok(read("10D142 10D153").err.length);
});
test("new lines: allowed in closed lyrics, otherwise they stop the lyrics or the score", () => {
  const closed = Cmn.lit(X("10D114 0061 000A 0062 10D115 " + STAFF + "1D15F 10D0E0 10D142 1D15F 10D0E1 10D142" + END));
  assert.deepEqual(closed.err, []); assert.deepEqual(closed.l.filter(e => e.syl).map(e => e.syl[0].t), ["a", "b"]);
  const open = Cmn.lit(X("10D114 0061 000A 0062 0063")); assert.ok(open.err.length); assert.equal(open.l.map(e => e.c).join("").trim(), "bc");
  for (const end of ["", "1D100 200B "]) { const r = Cmn.lit(X(STAFF + N("10D0E0") + end) + "\nA text"); assert.deepEqual(r.err, []); assert.equal(r.fin, false); assert.equal(r.l.filter(e => e.k === "txt").map(e => e.c).join(""), "A text"); assert.ok(r.l.find(e => e.k === "barre").fin); }
});
test("at most 125 pairs open together", () => {
  const nest = n => STAFF + "1D173 ".repeat(n) + "1D160 10D0E0 1D160 10D0E1 " + "1D174 ".repeat(n) + END;
  assert.deepEqual(errors(nest(125)), []); assert.equal(errors(nest(126)).length, 1); assert.equal(errors(nest(20000)).length, 1);
});
test("a fanned beam cannot contradict its flags", () => {
  const fan = (way, a, b) => errors(STAFF + "10D128 " + way + ` ${a} 10D0E0 ${b} 10D0E1 10D129` + END), [E, S] = ["1D160", "1D161"];
  for (const [way, a, b] of [["1D192", E, S], ["1D193", S, E], ["1D192", S, S], ["1D193", S, S], ["", S, E]]) assert.deepEqual(fan(way, a, b), []);
  for (const [way, a, b] of [["1D192", S, E], ["1D193", E, S]]) assert.equal(fan(way, a, b).length, 1);
});

test("phrase marks read like slurs, and can be joined into one curve", () => {
  const N3 = N("10D0E0") + N("10D0E1") + N("10D0E2");
  same(STAFF + "1D179 1D17A 10D003 " + N3 + END, STAFF + "1D179 " + N3 + "1D17A" + END);
  const j = (a, b, z = "200D") => STAFF + `1D179 10D108 10D001 10D0E0 1D17A ${a} ${z} 1D179 10D109 ${b} 1D17A 10D003 10D0E2 ` + N3 + END, P = "10D002 10D0E8";
  const { l, err } = Cmn.lit(X(j(P, P))); assert.deepEqual(err, []); assert.deepEqual(l.filter(e => e.k === "phrase").map(e => [e.pts.length, e.cotes.join()]), [[3, "1,-1"]]);
  assert.ok(errors(j(P, "10D002 10D0E7")).length); assert.ok(errors(j("10D009 10D0E8", "10D009 10D0E8")).length); assert.ok(errors(STAFF + "1D179 " + N3 + "1D17A 200D" + END).length);
});

test("a direction still in force can be recalled at the start of a measure", () => {
  const D = (text, place = "", bis = "") => `10D120 ${bis} ${place} 10D101 ${text} 10D121 `, two = second => STAFF + N("10D0E0") + D("1D1AE") + "1D100 200B " + second + N("10D0E1") + END;
  const t = X(two(D("1D1AE", "10D081 10D000", "10D141"))), { l, err } = Cmn.lit(t); assert.deepEqual(err, []);
  assert.deepEqual(l.filter(e => e.k === "dir").map(e => [e.c, !!e.suite]), [[1, false], [0, true]]);
  assert.equal(Cmn.sensDe(Cmn.texte(editable(t))), Cmn.sensDe(t));
  assert.ok(!CmnMusicXML.ecrire(editable(t)).avis.length);
  assert.ok(errors(two(D("1D1AE", "10D081 10D001", "10D141"))).length); assert.ok(errors(two("10D12A 10D141 10D081 10D000 0031 10D12B ")).length);
});
