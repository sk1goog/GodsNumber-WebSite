/*
 * Erzeugt die Spickzettel (LBL: eine Seite, CFOP: zwei Seiten) als HTML; Chrome macht daraus das PDF.
 * Würfelbilder und Züge kommen aus alg-guide.js und data/*.js, hier stehen nur Kurztexte.
 *
 *   node assets/alg-guide/werkzeuge/spickzettel.js lbl  /tmp/lbl.html
 *   node assets/alg-guide/werkzeuge/spickzettel.js cfop /tmp/cfop.html
 *   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer \
 *     --print-to-pdf=assets/pdf/layer-by-layer-spickzettel.pdf file:///tmp/lbl.html
 *   (CFOP entsprechend nach assets/pdf/cfop-spickzettel.pdf)
 */
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
global.window = global;
global.THREE = { Vector3: class { fromArray() { return this; } } };
(0, eval)(fs.readFileSync(path.join(root, "alg-guide.js"), "utf8"));
const ART = process.argv[2], ZIEL = process.argv[3];
if (!["lbl", "cfop"].includes(ART) || !ZIEL) throw new Error("Aufruf: spickzettel.js lbl|cfop ziel.html");
(0, eval)(fs.readFileSync(path.join(root, `data/${ART}.js`), "utf8"));
const G = global.AlgGuide, guide = G.library[ART];

const SUNE = "R U R' U R U2 R'", KREUZ = "F R U R' U' F'";
const KANTEN = "R' U R' U' R' U' R' U R U R2", ECKEN = "R U' R D2 R' U R D2 R2";
// Schritt: Kurztext, Haltung und rand (welche verdeckten Seiten als Streifen erscheinen). Fall: [Titel, Hinweis, Züge als Blöcke (Standard: Teilschritte)]
const LBL = {
  kreuz: { halten: "Weiß oben", rand: "unten",
    text: "Vier weiße Kanten nach oben. Auch die Seitenfarbe muss zum Mittelstein passen.",
    "kreuz-unten": ["Kante liegt unten", "Weiß zeigt nach unten. Vorher D drehen, bis sie unter ihrem Mittelstein steht."],
    "kreuz-verdreht": ["Kante sitzt verdreht", "Weiß zeigt nach vorne."] },
  ecken: { halten: "Weiß oben", rand: "unten",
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
  "gelbes-kreuz": { halten: "Gelb oben", rand: "oben",
    text: "Nur das Gelb der Kanten zählt. Es ist immer dieselbe Zugfolge.",
    "kreuz-linie": ["Linie", "Waagerecht halten.", [KREUZ]],
    "kreuz-l": ["L", "Nach hinten und links halten.", ["2×", KREUZ]],
    "kreuz-punkt": ["Punkt", "Wird zum L, dann weiter wie oben.", [KREUZ, "U2", "2×", KREUZ]] },
  "gelbe-flaeche": { halten: "Gelb oben", rand: "oben",
    text: "Zugfolge „Sune“. Zwei Ecken gelb? So halten, dass vorne links Gelb nach vorne zeigt, einmal Sune, dann neu schauen.",
    "flaeche-fisch": ["Eine Ecke gelb", "Vorne links halten. Zeigt vorne rechts kein Gelb nach vorne: nach dem Sune neu schauen.", [SUNE]],
    "flaeche-keine": ["Keine Ecke gelb", "Vorne links zeigt Gelb nach links.", [SUNE, "U", SUNE]] },
  "kanten-oben": { halten: "Gelb oben", rand: "oben",
    text: "U drehen, bis eine Kante passt, und sie nach vorne halten. Passt keine: Zugfolge einmal ausführen, dann neu schauen.",
    "kanten-im-uhrzeigersinn": ["Im Uhrzeigersinn", "Die anderen drei wandern im Kreis.", [KANTEN]],
    "kanten-gegen-uhrzeigersinn": ["Gegen den Uhrzeigersinn", "Richtung unklar? Einmal ausführen. Passt es noch nicht: dieselbe Kante vorne lassen und wiederholen.", ["2×", KANTEN]] },
  "ecken-oben": { halten: "Umgreifen: Gelb vorne", rand: "vorne",
    text: "Eine richtige Ecke nach oben links halten. Sitzt keine richtig: Zugfolge einmal ausführen, dann neu schauen.",
    "ecken-einmal": ["Drei Ecken tauschen", "", [ECKEN]],
    "ecken-zweimal": ["Andere Richtung", "Richtung unklar? Einmal ausführen und bei Bedarf wiederholen, ohne umzugreifen.", ["2×", ECKEN]] },
};

const CFOP = {
  einsetzen: { halten: "Gelb oben", rand: "oben",
    text: "Oben eine weiße Ecke und die Kante mit denselben Seitenfarben suchen. Ihren Platz nach vorne rechts halten, U drehen, bis die Ecke darüber steht. Dann vergleichen, welche Farbe beide nach oben zeigen.",
    "paar-rechts": ["Gleiche Farbe oben, Weiß nach vorne", "Fertiges Paar, Kante rechts."],
    "paar-vorne": ["Gleiche Farbe oben, Weiß nach rechts", "Fertiges Paar, Kante vorne."],
    "getrennt-rechts": ["Verschiedene Farben, Weiß nach rechts", "Getrennt, Kante hinten."],
    "getrennt-vorne": ["Verschiedene Farben, Weiß nach vorne", "Getrennt, Kante links."] },
  bilden: { halten: "Gelb oben", rand: "oben", lagen: true,
    text: "Die Ecke steht schon über ihrem Platz, aber die Kante liegt ungünstig. Das Bild zeigt die erste Zeile, darunter stehen die anderen Lagen der Kante.",
    "gleich-vorne": ["Gleiche Farbe oben, Weiß nach vorne", ""],
    "gleich-rechts": ["Gleiche Farbe oben, Weiß nach rechts", ""],
    "verschieden-rechts": ["Verschiedene Farben, Weiß nach rechts", ""],
    "verschieden-vorne": ["Verschiedene Farben, Weiß nach vorne", ""],
    "weiss-oben-rechts": ["Weiß nach oben, Kante zeigt Grün", ""],
    "weiss-oben-vorne": ["Weiß nach oben, Kante zeigt Orange", ""] },
  "steckt-fest": { halten: "Gelb oben", rand: "oben unten",
    text: "Steckt ein Stein im falschen Platz oder erkennst du den Fall nicht: diesen Platz nach vorne rechts halten, mit R U' R' herausholen, neu schauen.",
    "ecke-steckt": ["Ecke steckt verdreht", "Weiß zeigt nach vorne. Kante rechts, zeigt Grün."],
    "kante-steckt": ["Kante sitzt schon", "Ecke darüber, Weiß zeigt nach rechts."],
    "kante-verdreht": ["Beide im Platz, Kante verdreht", ""] },
  "oll-kanten": { halten: "Gelb oben", rand: "oben",
    text: "Nur das Gelb der Kanten zählt.",
    "oll-linie": ["Linie", "Waagerecht halten."],
    "oll-l": ["L", "Nach hinten und links halten."],
    "oll-punkt": ["Punkt", "Haltung egal."] },
  "oll-ecken": { halten: "Gelb oben", rand: "oben",
    text: "Gelbe Ecken oben zählen. U drehen, bis der Würfel aussieht wie im Bild.",
    "oll-sune": ["Eine Ecke: Sune", "Gelbe Ecke vorne links. Vorne rechts zeigt Gelb nach vorne."],
    "oll-antisune": ["Eine Ecke: Antisune", "Gelbe Ecke hinten rechts. Vorne links zeigt Gelb nach vorne."],
    "oll-scheinwerfer": ["Zwei Ecken: Scheinwerfer", "Zweimal Gelb auf derselben Seite: nach vorne halten."],
    "oll-t": ["Zwei Ecken: T", "Gelbe Ecken rechts. Links zeigt Gelb nach vorne und hinten."],
    "oll-schleife": ["Zwei Ecken schräg gegenüber", "Vorne links und hinten rechts. Vorne rechts zeigt Gelb nach vorne."],
    "oll-h": ["Keine Ecke: zwei Paare", "Paare nach links und rechts halten."],
    "oll-pi": ["Keine Ecke: ein Paar", "Paar nach links halten."] },
  "pll-ecken": { halten: "Gelb oben", rand: "oben",
    text: "„Scheinwerfer“ suchen: eine Seite, auf der beide oberen Ecken dieselbe Farbe zeigen. Gibt es sie auf allen vier Seiten, weiter mit Schritt 7.",
    "pll-ecken-nachbarn": ["Scheinwerfer auf einer Seite", "Diese Seite nach links halten."],
    "pll-ecken-diagonal": ["Keine Scheinwerfer", "Haltung egal. Zu lang? Fall 6.1 ausführen, Scheinwerfer wieder nach links, noch einmal 6.1."] },
  "pll-kanten": { halten: "Gelb oben", rand: "oben",
    text: "U drehen, bis die Ecken zu den Mittelsteinen passen. Dann zählen, wie viele Seiten ganz fertig sind.",
    "pll-kanten-links-herum": ["Eine Seite fertig, Kante nach rechts", "Fertige Seite nach hinten. Die vordere Kante hat die Farbe der rechten Seite."],
    "pll-kanten-rechts-herum": ["Eine Seite fertig, Kante nach links", "Fertige Seite nach hinten. Die vordere Kante hat die Farbe der linken Seite. Ersatz: zweimal 7.1."],
    "pll-kanten-gegenueber": ["Keine Seite fertig, Kanten gegenüber", "Die vordere Kante gehört nach hinten. Haltung egal."],
    "pll-kanten-nachbarn": ["Keine Seite fertig, Kanten benachbart", "So halten, dass die vordere Kante nach rechts gehört und die rechte nach vorne."] },
};
const TEXT = { lbl: LBL, cfop: CFOP }[ART];

const FARBE = { W: "#ffffff", Y: "#ffd21f", R: "#d11f36", O: "#ff7a1a", G: "#12a150", B: "#1c6be0" };
const mul = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const moves = (c) => c.phases.flatMap((p) => G.parseAlg(p.moves));

function startlage(s, c) {
  const m = new G.CubeModel(G.resolveScheme(c.orientation || s.orientation));
  const focus = c.focus ? [["focus", c.focus].concat(c.focusColors ? [c.focusColors] : [])] : [];
  G.applyMask(m, [].concat(s.mask || [], c.mask || [], focus));
  m.applyAll(G.invertAlg(moves(c)));
  return m;
}

function wuerfel(s, c) {
  const m = startlage(s, c);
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
    const a = 1.62, b = 2.08, rand = TEXT[s.id].rand || "";
    const oben = rand.includes("oben"), vorne = rand === "vorne";
    // Unten nur die gesuchten Steine, wenn dort sonst schon alles fertig ist
    const unten = rand === "unten" || (rand.includes("unten") && st.role === "focus");
    if (oben && y === 1 && n[0] === -1) laschen.push(poly([[-a, 1.5, z - r], [-b, 1.5, z - r], [-b, 1.5, z + r], [-a, 1.5, z + r]], farbe));
    if (oben && y === 1 && n[2] === -1) laschen.push(poly([[x - r, 1.5, -a], [x - r, 1.5, -b], [x + r, 1.5, -b], [x + r, 1.5, -a]], farbe));
    if ((unten || vorne) && z === 1 && n[1] === -1) laschen.push(poly([[x - r, -a, 1.5], [x - r, -b, 1.5], [x + r, -b, 1.5], [x + r, -a, 1.5]], farbe));
    if (vorne && z === 1 && n[0] === -1) laschen.push(poly([[-a, y - r, 1.5], [-b, y - r, 1.5], [-b, y + r, 1.5], [-a, y + r, 1.5]], farbe));
  }
  const koerper = [[-1.5, 1.5, 1.5], [-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5]];
  return `<svg viewBox="-3.2 -3.45 6.4 7.0"><polygon points="${koerper.map(xy).join(" ")}" fill="#1b1f2b"/>` +
    `<g>${flaechen.join("")}</g><g class="lasche">${laschen.join("")}</g></svg>`;
}

const schoen = (t) => t.replace(/'/g, "′");
const block = (b) => (b === "2×" ? `<i>2×</i>` : `<span>${schoen(b)}</span>`);

// Lagen der Kante bei F2L: Hauptfall aus dem Modell, die übrigen aus dem Tipp der Website
function lagen(s, c) {
  const kante = startlage(s, c).cubies.find((q) => q.type === "edge" && q.stickers.some((st) => st.role === "focus"));
  const [x, , z] = kante.pos, ort = x ? (x > 0 ? "rechts" : "links") : z > 0 ? "vorne" : "hinten";
  const zeilen = [[ort, c.phases.map((p) => p.moves).join(" ")]];
  for (const [, davor, zuege] of c.tip.matchAll(/([^<]*)<em>([^<]+)<\/em>/g))
    zeilen.push([davor.match(/links|rechts|vorne|hinten/g).pop(), zuege.replace(/′/g, "'")]);
  if (new Set(zeilen.map((l) => l[0])).size !== zeilen.length) throw new Error(`${c.id}: Lage doppelt`);
  anzahlLagen += zeilen.length;
  return `<div class="lagen">${zeilen.map(([o, z]) => `<small>${o}</small><div class="alg">${block(z)}</div>`).join("")}</div>`;
}
let anzahlLagen = 0;

function fall(s, c, i) {
  const [titel, hinweis, bloecke] = TEXT[s.id][c.id];
  const teile = bloecke || c.phases.map((p) => p.moves);
  // Prüfung: Was im PDF steht, muss genau die Zugfolge der Website sein
  const voll = teile.flatMap((b, i) => (b === "2×" ? [] : teile[i - 1] === "2×" ? [b, b] : [b])).join(" ");
  const soll = moves(c).map((m) => m.label).join(" ");
  if (G.parseAlg(voll).map((m) => m.label).join(" ") !== soll) throw new Error(`${c.id}: ${voll} ≠ ${soll}`);
  const nr = ART === "cfop" ? `<u>${s.number}.${i + 1}</u> ` : "";
  return `<div class="fall">${wuerfel(s, c)}<div><b>${nr}${titel}</b>` +
    (TEXT[s.id].lagen ? lagen(s, c) : `<div class="alg">${teile.map(block).join(" ")}</div>`) +
    (hinweis ? `<p>${schoen(hinweis)}</p>` : "") + `</div></div>`;
}
const schritt = (s) => `<section><header><em>${s.number}</em><h2>${s.short}</h2><small>${TEXT[s.id].halten}</small></header>` +
  `<p class="ziel">${schoen(TEXT[s.id].text)}</p>${s.cases.map((c, i) => fall(s, c, i)).join("")}</section>`;

const spalte = (nummern, breite) => `<div class="spalte" style="--w:${breite}">${nummern.map((n) => schritt(guide.sections[n - 1])).join("")}</div>`;
const ZUEGE = `<b>R</b> rechts, <b>L</b> links, <b>U</b> oben, <b>D</b> unten, <b>F</b> vorne, <b>B</b> hinten: Seite eine Vierteldrehung im Uhrzeigersinn, mit Blick direkt auf diese Seite. <b>′</b>&nbsp;heißt gegen den Uhrzeigersinn, <b>2</b> heißt halbe Drehung`;
const BILDER = "Sie zeigen die Ausgangslage. Grau ist in diesem Schritt egal. Streifen am Rand zeigen Farben auf verdeckten Seiten.";
const DOKUMENT = {
  lbl: { titel: "Layer-by-Layer-Methode", url: "algs_01.html", seiten: [
    { titel: "Layer-by-Layer-Methode", unter: "Den Zauberwürfel lösen in sieben Schritten – alles auf einer Seite",
      notation: [["Züge", ZUEGE + ", <b>2×</b> heißt Zugfolge zweimal ausführen."], ["Bilder", BILDER]],
      spalten: [[1, 2, 3], [4, 5, 6, 7]], wuerfel: ["16mm", "16mm"], fuss: "Beispiele mit Grün vorne (Schritt 7: Grün oben). Sonst den ganzen Würfel drehen." }] },
  cfop: { titel: "CFOP für Einsteiger", url: "algs_02.html", seiten: [
    { titel: "CFOP für Einsteiger: F2L", unter: "Seite 1 von 2 – die unteren zwei Ebenen, Paar für Paar",
      notation: [["Züge", ZUEGE + "."], ["Bilder", BILDER],
        ["Vorher", "Das weiße Kreuz ist fertig und liegt unten, wie bei Layer-by-Layer. Jetzt kommen vier Paare aus Ecke und Kante."]],
      spalten: [[1, 3], [2]], wuerfel: ["21mm", "21mm"], fuss: "Beispiele für das grün-orange Paar, Grün vorne. Sonst den ganzen Würfel drehen." },
    { titel: "CFOP für Einsteiger: OLL und PLL", unter: "Seite 2 von 2 – die letzte Ebene: erst alles gelb, dann alles an seinen Platz",
      notation: [["Züge", "Wie auf Seite 1, dazu zwei neue: <b>r</b> dreht die rechte Seite und die mittlere Scheibe zusammen, in dieselbe Richtung wie R. <b>M</b> dreht nur die mittlere Scheibe zwischen links und rechts, in dieselbe Richtung wie L."]],
      spalten: [[4, 5], [6, 7]], wuerfel: ["18mm", "18mm"], fuss: "OLL: Schritte 4 und 5. PLL: Schritte 6 und 7. Am Ende U drehen, bis alles passt." }] },
}[ART];
const seite = (p) => `<div class="seite">
<div class="kopf"><div><h1>${p.titel}</h1><p>${p.unter}</p></div><a href="https://www.godsnumber.de/${DOKUMENT.url}">GodsNumber.de</a></div>
<div class="notation">${p.notation.map(([a, b]) => `<b>${a}</b><div>${b}</div>`).join("")}</div>
<div class="spalten">${p.spalten.map((n, i) => spalte(n, p.wuerfel[i])).join("")}</div>
<footer><span>${p.fuss}</span><span>Zug für Zug animiert: www.godsnumber.de/${DOKUMENT.url}</span></footer>
</div>`;
const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${DOKUMENT.titel} – Spickzettel | GodsNumber.de</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; padding: 0 }
body { font: 8.6pt/1.28 "Helvetica Neue", Arial, sans-serif; color: #1b1f2b; -webkit-print-color-adjust: exact }
.seite + .seite { break-before: page }
.seite { width: 210mm; height: 296.5mm; padding: 9mm 10mm 6mm;
  display: flex; flex-direction: column; overflow: hidden }
.kopf { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2.5mm }
h1 { font-size: 19pt; line-height: 1.1; letter-spacing: -.02em }
.kopf p { color: #545c6e; font-size: 9pt }
.kopf a { color: #c4006b; font-weight: 700; text-decoration: none; font-size: 10pt }
.notation { background: #f2f4f8; border-radius: 2mm; padding: 2mm 3mm; margin-bottom: 3mm; display: grid; grid-template-columns: auto 1fr; gap: .4mm 3mm }
.notation b { white-space: nowrap }
.spalten { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; min-height: 0 }
.spalte { display: flex; flex-direction: column; justify-content: space-between }
/* CFOP: freier Platz verteilt sich zwischen den Fällen statt nur zwischen den Schritten */
.cfop section { display: flex; flex-direction: column; flex: 1 1 auto }
.cfop .fall { flex: 1 1 auto }
.cfop section + section { margin-top: 4mm }
header { display: flex; align-items: center; gap: 2mm; border-bottom: .4mm solid #1b1f2b; padding-bottom: .8mm }
header em { font-style: normal; font-weight: 700; background: #c4006b; color: #fff; width: 5mm; height: 5mm; border-radius: 1.2mm; text-align: center; line-height: 5mm; font-size: 9pt }
h2 { font-size: 11pt; flex: 1 } small { font-size: 8pt; font-weight: 700; color: #545c6e }
.ziel { margin: 1mm 0 .6mm; color: #3c4454 }
.fall { display: grid; grid-template-columns: var(--w) 1fr; gap: 2.5mm; align-items: center; padding: .5mm 0 }
svg { width: var(--w); display: block } svg polygon { stroke: #1b1f2b; stroke-width: .05; stroke-linejoin: round }
.fall b { font-size: 9.2pt } .fall p { color: #545c6e; font-size: 8.1pt }
.alg { margin: .5mm 0; line-height: 1.5 }
.alg span { font: 700 9pt/1.3 Menlo, monospace; background: #eceff4; border-radius: .8mm; padding: .25mm 1mm; white-space: nowrap; letter-spacing: -.03em }
.alg i { font-style: normal; font-weight: 700; color: #c4006b }
.fall u { text-decoration: none; color: #c4006b }
.lagen { display: grid; grid-template-columns: auto 1fr; gap: 0 1.5mm; align-items: center } .lagen small { font-weight: 400 } .lagen .alg { margin: .2mm 0 }
footer { margin-top: 2.5mm; border-top: .2mm solid #c3c9d1; padding-top: 1.2mm; color: #545c6e; font-size: 7.8pt; display: flex; justify-content: space-between }
</style></head><body class="${ART}">${DOKUMENT.seiten.map(seite).join("")}
<script>
  // Prüfung: Passt alles auf die Seite? Ergebnis mit Chrome --dump-dom lesen (data-passt)
  document.body.className = "";
  const luft = [...document.querySelectorAll(".spalte")].map((s) => Math.round(s.clientHeight - [...s.children].reduce((h, c) => h + c.offsetHeight, 0)));
  const breit = [...document.querySelectorAll(".alg span")].filter((e) => e.getBoundingClientRect().right > (e.closest(".spalte") || document.body).getBoundingClientRect().right + 1).length;
  const hoch = [...document.querySelectorAll(".seite")].filter((e) => e.scrollHeight > e.clientHeight).length;
  document.body.dataset.passt = Math.min(...luft) >= 0 && !hoch && !breit ? "ja" : "nein";
  document.body.className = "${ART}";
  document.body.dataset.luft = luft.join(",");
</script>
</body></html>`;
fs.writeFileSync(ZIEL, html);
console.log("Fälle:", guide.sections.reduce((n, s) => n + s.cases.length, 0), "– alle Zugfolgen stimmen mit der Website überein.", anzahlLagen ? `Lagen in Schritt 2: ${anzahlLagen}` : "");
