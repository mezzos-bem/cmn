const test = require("node:test"), assert = require("node:assert/strict");
const { Cmn } = require("../src/cmn.js"), { CmnMusicXML } = require("../src/musicxml.js"), corpus = require("./corpus.cjs");

// Valid for the specification, not read yet by this parser.
const UNREAD = ["Accord tenu par-dessus la barre", "Double appoggiature altérée", "Petite note liée à la note principale", "Neumes sur quatre lignes"];
// Read and drawn, but not yet turned into an editable score.
const FROZEN = ["Portée supplémentaire affichée plus tard (ossia)", "Tempo, nuance, soufflet", "Petite note barrée toute faite", "nocturne-op9-2.txt"];

const clean = t => t.replace(/\s+$/, "").normalize("NFC");
const editable = t => Cmn.releve([...Cmn.lit(t).l], clean(t));
const notes = l => l.filter(e => e.k === "note" && !e.neume && !e.pet).map(e => [e.p, e.v || 0, e.notes[0].f ?? e.d, e.pt || 0, e.notes.map(n => n.h).join()].join(":")).join(" ");

for (const [name, text] of corpus) {
  const unread = UNREAD.includes(name), frozen = FROZEN.includes(name);
  test("read: " + name, { todo: unread }, () => {
    for (const form of ["NFC", "NFD"]) assert.deepEqual(Cmn.lit(text.normalize(form)).err, []);
  });
  if (unread) continue;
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
