/*
 * Erzeugt den einseitigen LBL-Spickzettel als HTML; Chrome macht daraus das PDF.
 * Würfelbilder und Züge kommen aus alg-guide.js und data/lbl.js, hier stehen nur Kurztexte.
 *
 *   node assets/alg-guide/werkzeuge/lbl-pdf.js /tmp/lbl.html
 *   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer \
 *     --print-to-pdf=assets/pdf/layer-by-layer-spickzettel.pdf file:///tmp/lbl.html
 */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = global;
global.THREE = { Vector3: class { fromArray() { return this; } } };
(0, eval)(fs.readFileSync(path.join(root, "alg-guide.js"), "utf8"));
(0, eval)(fs.readFileSync(path.join(root, "data/lbl.js"), "utf8"));
const G = global.AlgGuide, guide = G.library.lbl;

const SUNE = "R U R' U R U2 R'", KREUZ = "F R U R' U' F'";
const KANTEN = "R' U R' U' R' U' R' U R U R2", ECKEN = "R U' R D2 R' U R D2 R2";
// Schritt: Kurztext und Haltung. Fall: [Titel, Hinweis, Züge als Blöcke (Standard: Teilschritte)]
const TEXT = {
  kreuz: { halten: "Weiß oben",
    text: "Vier weiße Kanten nach oben. Auch die Seitenfarbe muss zum Mittelstein passen.",
    "kreuz-unten": ["Kante liegt unten", "Weiß zeigt nach unten. Vorher D drehen, bis sie unter ihrem Mittelstein steht."],
    "kreuz-verdreht": ["Kante sitzt verdreht", "Weiß zeigt nach vorne."] },
  ecken: { halten: "Weiß oben",
    text: "D drehen, bis die Ecke unter ihrem Platz steht. Steckt sie oben falsch, zuerst mit R' D' R herausholen.",
    "ecke-vorne": ["Weiß nach vorne", ""],
    "ecke-rechts": ["Weiß nach rechts", ""],
    "ecke-unten": ["Weiß nach unten", "Erst drehen, dann wie „Weiß nach vorne“."] },
  mitte: { halten: "Würfel umdrehen: Gelb oben",
    text: "Oben eine Kante ohne Gelb suchen. U drehen, bis ihre Vorderfarbe zum Mittelstein passt.",
    "kante-links": ["Kante muss nach links", ""],
    "kante-rechts": ["Kante muss nach rechts", ""],
    "kante-verdreht": ["Kante steckt verdreht", "Herausholen, U2, neu einsetzen."],
    "kanten-tausch": ["Zwei Kanten vertauscht", "Abkürzung für zwei vordere Kanten."] },
  "gelbes-kreuz": { halten: "Gelb oben",
    text: "Nur das Gelb der Kanten zählt. Es ist immer dieselbe Zugfolge.",
    "kreuz-linie": ["Linie", "Waagerecht halten.", [KREUZ]],
    "kreuz-l": ["L", "Nach hinten und links halten.", ["2×", KREUZ]],
    "kreuz-punkt": ["Punkt", "Wird zum L, dann weiter wie oben.", [KREUZ, "U2", "2×", KREUZ]] },
  "gelbe-flaeche": { halten: "Gelb oben",
    text: "Zugfolge „Sune“. Zwei Ecken gelb? So halten, dass vorne links Gelb nach vorne zeigt, einmal Sune, dann neu schauen.",
    "flaeche-fisch": ["Eine Ecke gelb", "Vorne links halten. Zeigt vorne rechts kein Gelb nach vorne: nach dem Sune neu schauen.", [SUNE]],
    "flaeche-keine": ["Keine Ecke gelb", "Vorne links zeigt Gelb nach links.", [SUNE, "U", SUNE]] },
  "kanten-oben": { halten: "Gelb oben",
    text: "U drehen, bis eine Kante passt, und sie nach vorne halten. Passt keine: Zugfolge einmal ausführen, dann neu schauen.",
    "kanten-im-uhrzeigersinn": ["Im Uhrzeigersinn", "Die anderen drei wandern im Kreis.", [KANTEN]],
    "kanten-gegen-uhrzeigersinn": ["Gegen den Uhrzeigersinn", "Richtung unklar? Einmal ausführen. Passt es noch nicht: dieselbe Kante vorne lassen und wiederholen.", ["2×", KANTEN]] },
  "ecken-oben": { halten: "Umgreifen: Gelb vorne",
    text: "Eine richtige Ecke nach oben links halten. Sitzt keine richtig: Zugfolge einmal ausführen, dann neu schauen.",
    "ecken-einmal": ["Drei Ecken tauschen", "", [ECKEN]],
    "ecken-zweimal": ["Andere Richtung", "Richtung unklar? Einmal ausführen und bei Bedarf wiederholen, ohne umzugreifen.", ["2×", ECKEN]] },
};

const FARBE = { W: "#ffffff", Y: "#ffd21f", R: "#d11f36", O: "#ff7a1a", G: "#12a150", B: "#1c6be0" };
const mul = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const moves = (c) => c.phases.flatMap((p) => G.parseAlg(p.moves));

function wuerfel(s, c) {
  const m = new G.CubeModel(G.resolveScheme(c.orientation || s.orientation));
  const focus = c.focus ? [["focus", c.focus].concat(c.focusColors ? [c.focusColors] : [])] : [];
  G.applyMask(m, [].concat(s.mask || [], c.mask || [], focus));
  m.applyAll(G.invertAlg(moves(c)));
  const xy = ([x, y, z]) => ((x - z) * 0.866).toFixed(2) + "," + ((x + z) * 0.5 - y).toFixed(2);
  const r = 0.45, flaechen = [], laschen = [];
  const poly = (pts, f) => `<polygon points="${pts.map(xy).join(" ")}" fill="${f}"/>`;
  for (const q of m.cubies) for (const st of q.stickers) {
    const n = mul(q.rot, st.normal), [x, y, z] = q.pos, an = st.role !== "hidden";
    const farbe = an ? FARBE[st.color] : "#c3c9d1";
    if (n[1] === 1) flaechen.push(poly([[x - r, 1.5, z - r], [x + r, 1.5, z - r], [x + r, 1.5, z + r], [x - r, 1.5, z + r]], farbe));
    if (n[2] === 1) flaechen.push(poly([[x - r, y - r, 1.5], [x + r, y - r, 1.5], [x + r, y + r, 1.5], [x - r, y + r, 1.5]], farbe));
    if (n[0] === 1) flaechen.push(poly([[1.5, y - r, z - r], [1.5, y + r, z - r], [1.5, y + r, z + r], [1.5, y - r, z + r]], farbe));
    if (!an || q.type === "center") continue;
    // Laschen: wichtige Farben auf den Seiten, die man von vorne nicht sieht
    const a = 1.62, b = 2.08, unten = s.id === "kreuz" || s.id === "ecken", vorne = s.id === "ecken-oben";
    const oben = !unten && !vorne && s.id !== "mitte";
    if (oben && y === 1 && n[0] === -1) laschen.push(poly([[-a, 1.5, z - r], [-b, 1.5, z - r], [-b, 1.5, z + r], [-a, 1.5, z + r]], farbe));
    if (oben && y === 1 && n[2] === -1) laschen.push(poly([[x - r, 1.5, -a], [x - r, 1.5, -b], [x + r, 1.5, -b], [x + r, 1.5, -a]], farbe));
    if ((unten || vorne) && z === 1 && n[1] === -1) laschen.push(poly([[x - r, -a, 1.5], [x - r, -b, 1.5], [x + r, -b, 1.5], [x + r, -a, 1.5]], farbe));
    if (vorne && z === 1 && n[0] === -1) laschen.push(poly([[-a, y - r, 1.5], [-b, y - r, 1.5], [-b, y + r, 1.5], [-a, y + r, 1.5]], farbe));
  }
  const koerper = [[-1.5, 1.5, 1.5], [-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5]];
  return `<svg viewBox="-3.2 -3.45 6.1 7.0"><polygon points="${koerper.map(xy).join(" ")}" fill="#1b1f2b"/>` +
    `<g>${flaechen.join("")}</g><g class="lasche">${laschen.join("")}</g></svg>`;
}

const schoen = (t) => t.replace(/'/g, "′");
const block = (b) => (b === "2×" ? `<i>2×</i>` : `<span>${schoen(b)}</span>`);

function fall(s, c) {
  const [titel, hinweis, bloecke] = TEXT[s.id][c.id];
  const teile = bloecke || c.phases.map((p) => p.moves);
  // Prüfung: Was im PDF steht, muss genau die Zugfolge der Website sein
  const voll = teile.flatMap((b, i) => (b === "2×" ? [] : teile[i - 1] === "2×" ? [b, b] : [b])).join(" ");
  const soll = moves(c).map((m) => m.label).join(" ");
  if (G.parseAlg(voll).map((m) => m.label).join(" ") !== soll) throw new Error(`${c.id}: ${voll} ≠ ${soll}`);
  return `<div class="fall">${wuerfel(s, c)}<div><b>${titel}</b><div class="alg">${teile.map(block).join(" ")}</div>` +
    (hinweis ? `<p>${schoen(hinweis)}</p>` : "") + `</div></div>`;
}
const schritt = (s) => `<section><header><em>${s.number}</em><h2>${s.short}</h2><small>${TEXT[s.id].halten}</small></header>` +
  `<p class="ziel">${schoen(TEXT[s.id].text)}</p>${s.cases.map((c) => fall(s, c)).join("")}</section>`;

const spalte = (a, b) => `<div class="spalte">${guide.sections.slice(a, b).map(schritt).join("")}</div>`;
const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Layer-by-Layer-Methode – Spickzettel | GodsNumber.de</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { width: 210mm; height: 296.5mm; padding: 9mm 10mm 6mm; font: 8.6pt/1.28 "Helvetica Neue", Arial, sans-serif; color: #1b1f2b;
  display: flex; flex-direction: column; overflow: hidden; -webkit-print-color-adjust: exact }
.kopf { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2.5mm }
h1 { font-size: 19pt; line-height: 1.1; letter-spacing: -.02em }
.kopf p { color: #545c6e; font-size: 9pt }
.kopf a { color: #c4006b; font-weight: 700; text-decoration: none; font-size: 10pt }
.notation { background: #f2f4f8; border-radius: 2mm; padding: 2mm 3mm; margin-bottom: 3mm; display: grid; grid-template-columns: auto 1fr; gap: .4mm 3mm }
.notation b { white-space: nowrap }
.spalten { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; min-height: 0 }
.spalte { display: flex; flex-direction: column; justify-content: space-between }
header { display: flex; align-items: center; gap: 2mm; border-bottom: .4mm solid #1b1f2b; padding-bottom: .8mm }
header em { font-style: normal; font-weight: 700; background: #c4006b; color: #fff; width: 5mm; height: 5mm; border-radius: 1.2mm; text-align: center; line-height: 5mm; font-size: 9pt }
h2 { font-size: 11pt; flex: 1 } small { font-size: 8pt; font-weight: 700; color: #545c6e }
.ziel { margin: 1mm 0 .6mm; color: #3c4454 }
.fall { display: grid; grid-template-columns: 15.5mm 1fr; gap: 2.5mm; align-items: center; padding: .5mm 0 }
svg { width: 15.5mm; display: block } svg polygon { stroke: #1b1f2b; stroke-width: .05; stroke-linejoin: round }
.fall b { font-size: 9.2pt } .fall p { color: #545c6e; font-size: 8.1pt }
.alg { margin: .5mm 0; line-height: 1.5 }
.alg span { font: 700 9pt/1.3 Menlo, monospace; background: #eceff4; border-radius: .8mm; padding: .25mm 1mm; white-space: nowrap; letter-spacing: -.03em }
.alg i { font-style: normal; font-weight: 700; color: #c4006b }
footer { margin-top: 2.5mm; border-top: .2mm solid #c3c9d1; padding-top: 1.2mm; color: #545c6e; font-size: 7.8pt; display: flex; justify-content: space-between }
</style></head><body>
<div class="kopf"><div><h1>Layer-by-Layer-Methode</h1><p>Den Zauberwürfel lösen in sieben Schritten – alles auf einer Seite</p></div><a href="https://www.godsnumber.de/algs_01.html">GodsNumber.de</a></div>
<div class="notation">
<b>Züge</b><div><b>R</b> rechts, <b>L</b> links, <b>U</b> oben, <b>D</b> unten, <b>F</b> vorne, <b>B</b> hinten: Seite eine Vierteldrehung im Uhrzeigersinn, mit Blick direkt auf diese Seite. <b>′</b>&nbsp;heißt gegen den Uhrzeigersinn, <b>2</b> heißt halbe Drehung, <b>2×</b> heißt Zugfolge zweimal ausführen.</div>
<b>Bilder</b><div>Sie zeigen die Ausgangslage. Grau ist in diesem Schritt egal. Streifen am Rand zeigen Farben auf verdeckten Seiten.</div></div>
<div class="spalten">${spalte(0, 3)}${spalte(3, 7)}</div>
<footer><span>Beispiele mit Grün vorne (Schritt 7: Grün oben). Sonst den ganzen Würfel drehen.</span><span>Zug für Zug animiert: www.godsnumber.de/algs_01.html</span></footer>
<script>
  // Prüfung: Passt alles auf die Seite? Ergebnis mit Chrome --dump-dom lesen (data-passt)
  const rahmen = document.querySelector(".spalten").getBoundingClientRect().bottom;
  const rest = [...document.querySelectorAll(".spalte")].map((s) => Math.round(rahmen - s.lastElementChild.getBoundingClientRect().bottom));
  const luft = [...document.querySelectorAll(".spalte")].map((s) => Math.round(s.clientHeight - [...s.children].reduce((h, c) => h + c.offsetHeight, 0)));
  document.body.dataset.passt = Math.min(...rest, ...luft) >= 0 && document.body.scrollHeight <= document.body.clientHeight ? "ja" : "nein";
  document.body.dataset.luft = luft.join(",");
</script>
</body></html>`;
fs.writeFileSync(process.argv[2] || "lbl.html", html);
console.log("Fälle:", guide.sections.reduce((n, s) => n + s.cases.length, 0), "– alle Zugfolgen stimmen mit der Website überein.");
