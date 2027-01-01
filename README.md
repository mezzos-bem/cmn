# cmn

Plain-text encoding of Common Music Notation: specification, parser, renderer and MusicXML conversion.

A score is a string of Unicode characters: the existing musical symbols, plus private-use characters (U+10D000–U+10D1FF) that say where each symbol goes. It can be copied, pasted and searched like any other text.

**Status:** version 0.10.1. The codes and the syntax are frozen; the API is not.

## Contents

| Folder | Contents |
| --- | --- |
| `spec/` | The specification (in French): [base rules, v0.5](spec/specification-v0.5.md), [complete rules, v1.0](spec/specification-v1.0.md), [codes](spec/codes-v1.0.tsv), examples, 15 difficult cases, and an independent checker in Python |
| `examples/` | Complete scores, among them Chopin's Nocturne op. 9 no. 2 |
| `src/` | The engine: no dependency, no build step |
| `fonts/` | The music font used by the renderer |
| `tools/` | Scripts that rebuild the font and the outlines from Bravura |

## Use

In a page:

```html
<link rel="stylesheet" href="fonts/cmn-musique.css">
<script src="src/cmn.js"></script>
<script src="src/musicxml.js"></script>
<script src="src/render.js"></script>
<script src="src/glyphs.js"></script>
<div id="score"></div>
<script>
  // "text" is a score, such as the content of examples/nocturne-op9-2.txt
  document.fonts.load("40px Musique", "\uE050").then(() => Cmn.dessine(document.getElementById("score"), text));
</script>
```

In Node, `require("./src/cmn.js").Cmn` and `require("./src/musicxml.js").CmnMusicXML`. Drawing needs a browser.

| Function | Role |
| --- | --- |
| `Cmn.lit(text)` | Reads a score: `l`, the elements to draw, and `err`, the errors found |
| `Cmn.dessine(element, text, options)` | Draws a score as SVG, at the width of the element; see the options below |
| `Cmn.releve(elements, text)` | Turns what `lit` read into an editable score, or `null` if something does not fit |
| `Cmn.texte(score)` | Writes an editable score as text |
| `CmnMusicXML.lire(xml)` | MusicXML to `texte` and `l` (editable score); `avis` lists what was left out, `erreur` a failure |
| `CmnMusicXML.ecrire(score)` | Editable score to `xml`, with the same `avis` |
| `CmnMusicXML.fichier(buffer)` | Extracts the MusicXML of a `.musicxml`, `.xml` or `.mxl` file |

Options of `Cmn.dessine`:

| Option | Default | Role |
| --- | --- | --- |
| `taille` | `0.8` | Zoom. At 1, a staff is 40 pixels high. A smaller size puts more measures on each line. A measure wider than the element is reduced to fit, never cut |
| `justifie` | `true` | Stretches the lines to the right margin, following the durations. The last line keeps the spacing of the others |
| `numeros` | `true` | Measure number at the start of each line, except measure 1 on the first one. If `false`, only the numbers the text asks for are drawn |

Call it again when the zoom or the width changes. A pickup measure is numbered 0 in the text; 0 is never drawn.

Function names and comments in the code are in French.

## Tests

```
npm test               # reading, writing, MusicXML; Node 22 or later
npm run test:render    # draws every score in Chromium; needs "npm ci" and "npx playwright install chromium"
python3 spec/controleur-v1.0.py examples/*.txt
```

Tests marked `TODO` are known gaps: seven examples that the parser reads and draws but cannot edit.

## Licenses

The code, the specification and the examples are under the [MIT license](LICENSE).

`fonts/cmn-musique.woff` and `src/glyphs.js` are modified versions of [Bravura](https://github.com/steinbergmedia/bravura), © Steinberg Media Technologies GmbH, under the [SIL Open Font License 1.1](fonts/OFL.txt).
