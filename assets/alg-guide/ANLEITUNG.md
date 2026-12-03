# AlgGuide – Algorithmen erklären, ohne Code anzufassen

AlgGuide stellt Algorithmen für den 3×3-Würfel Schritt für Schritt dar: als 3D-Würfel, der nur die gerade wichtigen Steine farbig zeigt, mit Teilschritten, Erklärtexten, Drehpfeil und Steuerung.
Alle Inhalte stehen in **Datendateien**. Für einen neuen Algorithmus oder eine neue Methode schreibst du nur Daten, keinen Code.

```
assets/alg-guide/
├── alg-guide.js     Engine (Modell, 3D-Ansicht, Steuerung, Seitenaufbau)
├── alg-guide.css    Aussehen (alle Klassen beginnen mit "ag-")
├── data/lbl.js      Inhalt der LBL-Seite – Vorlage für eigene Seiten
└── ANLEITUNG.md     diese Datei
```

## Eine neue Seite anlegen

1. `algs_01_neu.html` kopieren, zum Beispiel nach `algs_02.html`. Dort Titel und Einleitung anpassen.
2. `data/lbl.js` kopieren, zum Beispiel nach `data/cfop.js`. Die `id` ändern (`"cfop"`) und die Inhalte ersetzen.
3. In der HTML-Datei die Daten-Datei austauschen:

```html
<script src="assets/alg-guide/data/cfop.js"></script>
<script>AlgGuide.mount("#guide", "cfop");</script>
```

## Aufbau einer Daten-Datei

```js
AlgGuide.register({
  id: "lbl",                      // Name für AlgGuide.mount(...)
  title: "Layer-by-Layer-Methode",
  sections: [ /* Abschnitte */ ],

  // optional:
  legend: true,                   // Legende "So liest du die Würfel"
  notationTrainer: true,          // Notations-Trainer am Anfang
  cheatsheet: true,               // Spickzettel am Ende (automatisch erzeugt)
});
```

### Abschnitt

```js
{
  id: "mitte",                    // Anker in der URL (#mitte)
  number: "3",                    // Nummer im Badge
  short: "Mittlere Ebene",        // kurzer Name für Navigation und Spickzettel
  title: "Die mittlere Ebene",
  goal: "Ein Satz: Was ist am Ende erreicht?",
  intro: "<p>HTML-Text vor den Fällen</p>",
  outro: "<p>optional, HTML nach den Fällen</p>",

  orientation: { U: "Y", F: "G" },  // Wie wird der Würfel gehalten? Farbe oben / vorne
  mask: [ /* Fokus-Regeln, gelten für alle Fälle des Abschnitts */ ],
  cases: [ /* Fälle */ ],
}
```

Farben: `W` Weiß, `Y` Gelb, `G` Grün, `B` Blau, `R` Rot, `O` Orange. Die übrigen Seiten ergeben sich aus dem Standard-Farbschema.

### Fall

```js
{
  id: "kante-links",
  title: "Kante muss nach links",
  focus: "FL",                    // Stein(e), um die es geht (Kurzform einer Fokus-Regel)
  situation: "Woran erkenne ich den Fall? Wie halte ich den Würfel?",
  phases: [
    { moves: "U'",      title: "Kante wegdrehen",     text: "Warum dieser Zug?" },
    { moves: "L' U L",  title: "Ecke nach oben holen", text: "…" },
    { moves: "U",       title: "Paar bilden",          text: "…" },
    { moves: "F U' F'", title: "Paar einsetzen",       text: "…" },
  ],
  tip: "optional: Sonderfälle, Merkhilfen",
  done: "optional: Text, wenn alle Züge ausgeführt sind",

  // optional:
  focusColors: "Y",               // nur diese Farbe(n) der Fokus-Steine farbig, Rest grau
  mask: [ … ],                    // zusätzliche Regeln nur für diesen Fall
  orientation: { U: "G", F: "Y" },// abweichende Haltung
  setup: "R U R' …",              // eigene Ausgangsstellung (meist NICHT nötig, s. u.)
  camera: [5.4, 4.6, 7.2],        // Kameraposition
}
```

**Teilschritte (`phases`)** sind das Herz der Erklärung. Teile einen Algorithmus in Abschnitte, die eine eigene Aufgabe haben (zum Beispiel „Platz frei machen“, „Paar bilden“, „Einsetzen“), und erkläre im `text`, *warum* sie nötig sind. Die Beschreibung der einzelnen Züge („Rechte Seite gegen den Uhrzeigersinn …“) erzeugt AlgGuide automatisch. Beim Abspielen gibt es zwischen den Teilschritten eine kleine Pause.

### Ausgangsstellung – wird automatisch berechnet

Ohne `setup` nimmt AlgGuide einen gelösten Würfel und wendet die Lösung **rückwärts** an. Dadurch gilt:

- Die Ausgangsstellung ist immer eine gültige, wirklich erreichbare Stellung.
- Nach dem letzten Zug sind alle farbig gezeigten Steine garantiert gelöst.
- Niemand muss 54 Sticker von Hand eintragen. Genau dort steckten auf der alten Seite die Fehler.

Soll ein Fall mehrfach dasselbe anwenden (zum Beispiel einen Algorithmus zweimal), schreibst du die Wiederholung einfach als weitere Phase.

### Fokus-Regeln (`mask`)

Jede Regel lautet `[rolle, "selektoren", farbfilter?]`. Die Regeln werden der Reihe nach angewendet, spätere überschreiben frühere. Zuerst kommen die Regeln des Abschnitts, dann die des Falls, zuletzt `focus`.

| Rolle | Darstellung | Wofür |
|---|---|---|
| `focus` | farbig | Steine, um die es in diesem Fall geht |
| `context` | farbig | schon gelöste Teile, die am Ende wieder stimmen müssen |
| `hidden` | grau (Standard) | spielt keine Rolle |

`focus` und `context` sehen auf dem Würfel gleich aus. Die Unterscheidung dient nur der Lesbarkeit der Daten und lässt sich später wieder nutzen, ohne die Daten anzupassen.

| Selektor | trifft |
|---|---|
| `all` | alle Steine |
| `centers` · `edges` · `corners` | alle Mittelsteine, Kanten bzw. Ecken |
| `layer:U` (auch `D F B R L`) | alle Steine einer Ebene |
| `layer:E` · `layer:M` · `layer:S` | mittlere Scheibe zwischen U/D, L/R bzw. F/B |
| `edges:U` · `corners:D` · `center:F` | Typ + Ebene kombiniert |
| `UFR`, `FL`, `U` … | ein bestimmter Stein (Reihenfolge der Buchstaben egal) |

Selektoren beziehen sich auf den **Heimatplatz** eines Steins. `FL` meint also immer die Kante, die im gelösten Würfel vorne links sitzt, egal wo sie gerade ist. Die Maske wandert mit den Steinen mit.

Der **Farbfilter** zeigt nur Sticker bestimmter Farben farbig, die anderen bleiben grau. So zeigt das gelbe Kreuz nur, wo das Gelb der Kanten hinzeigt:

```js
mask: [
  ["context", "layer:D layer:E"],         // untere zwei Ebenen farbig
  ["focus",   "edges:U center:U", "Y"],   // oben: nur das Gelb der Kanten farbig
]
```

Typische Muster:

| Situation | Maske |
|---|---|
| Ein Stein wird eingesetzt | Abschnitt: `["context", "layer:U centers"]`, Fall: `focus: "UFR"` |
| Orientierung (nur Gelb zählt) | `["focus", "corners:U", "Y"]` |
| Permutation (Seitenfarben zählen) | `["focus", "edges:U"]`, Ecken mit `["context", "corners:U", "Y"]` |

### Notation

Unterstützt: `R L U D F B`, `M E S`, `x y z`, breite Züge `r` bzw. `Rw`, dazu jeweils `'`, `2` und `2'`. Klammern und Kommas werden ignoriert, typografische Apostrophe (`’`) sind erlaubt.

## Bedienung (für Besucher)

| Aktion | Maus / Touch | Tastatur (Karte angeklickt) |
|---|---|---|
| alles abspielen / Pause | großer Knopf | Leertaste |
| Zug vor / zurück | ▶ / ◀ | → / ← |
| nächsten Teilschritt abspielen | Doppelpfeil | – |
| zum Anfang / Ende | ⏮ | Pos1 / Ende |
| zu einem Zug springen | Zug-Knopf oder Punkt auf der Leiste | – |
| Würfel drehen | ziehen | – |

## Technik

- Three.js r147 (klassischer Build) per CDN. Es gibt keinen Build-Schritt, und die Seite funktioniert auch per `file://` und in Pinegrow.
- Alle Würfel teilen sich **einen** WebGL-Renderer und werden nur neu gezeichnet, wenn sich etwas ändert. Würfel außerhalb des Bildschirms werden erst gebaut, wenn man in ihre Nähe scrollt.
- Das Würfelmodell rechnet mit ganzen Zahlen (Positionen und Rotationsmatrizen). Auch nach vielen Zügen entstehen keine Rundungsfehler.
- Wenn man während einer Animation springt, zurückspult oder pausiert, wird der laufende Zug sauber abgeschlossen. Der Würfel kann dadurch nicht „kaputtgehen“.
