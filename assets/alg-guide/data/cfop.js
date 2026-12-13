/*
 * CFOP für Einsteiger – Inhalte für AlgGuide.
 * Abschnitte 1–3: F2L (Ecke und Kante als Paar einsetzen), 4–5: OLL in zwei Schritten,
 * 6–7: PLL in zwei Schritten.
 *
 * Startzustände berechnet AlgGuide selbst (Lösung rückwärts auf einen gelösten Würfel).
 * Die F2L-Fälle zeigen den Platz vorne rechts, also das grün-orange Paar.
 * Aufbau und alle Felder: siehe ../ANLEITUNG.md
 */
(function () {
  const ORIENTATION = { U: "Y", F: "G" };
  const MASK = [["context", "centers layer:D layer:E"]];
  const PAAR = "DFR FR";

  AlgGuide.register({
    id: "cfop",
    title: "CFOP für Einsteiger",

    sections: [
      /* ---------------------------------------------------------------- */
      {
        id: "einsetzen",
        number: "1",
        short: "Paar einsetzen",
        title: "Das Paar einsetzen",
        goal: "Ecke und Kante stehen günstig und gehen mit drei oder vier Zügen gemeinsam an ihren Platz.",
        orientation: ORIENTATION,
        mask: MASK,
        intro:
          "<p>Das weiße Kreuz ist fertig und liegt <strong>unten</strong>. Suche oben eine weiße Ecke und die Kante mit denselben zwei Seitenfarben. " +
          "Halte den Würfel so, dass ihr gemeinsamer Platz vorne rechts ist, und drehe U, bis die Ecke genau darüber steht.</p>" +
          "<p>Zeigt das Weiß der Ecke zur Seite, vergleichst du die Farben, die bei Ecke und Kante <em>nach oben</em> zeigen:</p>" +
          "<ul><li><strong>Gleiche Farbe oben:</strong> Die beiden gehören direkt nebeneinander und werden als fertiges Paar eingesetzt (1.1 und 1.2).</li>" +
          "<li><strong>Verschiedene Farben oben:</strong> Die beiden müssen getrennt stehen und finden erst beim Einsetzen zusammen (1.3 und 1.4).</li></ul>" +
          "<p>Auf diese vier Fälle läuft alles hinaus. Wenn du sie sicher kannst, ist der Rest nur Vorbereitung.</p>",
        cases: [
          {
            id: "paar-rechts",
            title: "Fertiges Paar, Weiß zeigt nach vorne",
            focus: PAAR,
            situation: "Ecke und Kante liegen oben rechts nebeneinander. Beide zeigen Grün nach oben, das Weiß der Ecke zeigt nach vorne.",
            phases: [
              { moves: "U", title: "Paar zur Seite drehen", text: "Das Paar wandert nach links und macht den Platz über der Lücke frei." },
              { moves: "R U' R'", title: "Öffnen, hineinschieben, schließen", text: "R klappt die Lücke nach oben, U′ schiebt das Paar hinein, R′ bringt alles zusammen nach unten." },
            ],
            done: "Ecke und Kante sitzen, das Kreuz ist unverändert.",
          },
          {
            id: "paar-vorne",
            title: "Fertiges Paar, Weiß zeigt nach rechts",
            focus: PAAR,
            situation: "Das Spiegelbild: Ecke und Kante liegen oben vorne nebeneinander. Beide zeigen Orange nach oben, das Weiß der Ecke zeigt nach rechts.",
            phases: [
              { moves: "U'", title: "Paar zur Seite drehen", text: "Diesmal wandert das Paar nach hinten rechts." },
              { moves: "F' U F", title: "Öffnen, hineinschieben, schließen", text: "F′ klappt die Lücke nach oben, U schiebt das Paar hinein, F schließt wieder." },
            ],
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "getrennt-rechts",
            title: "Getrennt, Weiß zeigt nach rechts",
            focus: PAAR,
            situation: "Die Ecke zeigt Orange nach oben und Weiß nach rechts. Die Kante liegt oben hinten und zeigt Grün nach oben.",
            phases: [
              { moves: "R", title: "Ecke zur Kante bringen", text: "Die rechte Seite bringt die Ecke nach hinten, direkt neben die Kante. Gleichzeitig klappt die Lücke nach oben." },
              { moves: "U R'", title: "Hineinschieben und schließen", text: "U schiebt beide zusammen in die Lücke, R′ bringt sie nach unten." },
            ],
            tip: "Nur drei Züge, mehr braucht ein Paar hier nicht.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "getrennt-vorne",
            title: "Getrennt, Weiß zeigt nach vorne",
            focus: PAAR,
            situation: "Wieder das Spiegelbild: Die Ecke zeigt Grün nach oben und Weiß nach vorne. Die Kante liegt oben links und zeigt Orange nach oben.",
            phases: [
              { moves: "F'", title: "Ecke zur Kante bringen", text: "Die Vorderseite bringt die Ecke nach links, direkt neben die Kante. Die Lücke klappt nach oben." },
              { moves: "U' F", title: "Hineinschieben und schließen", text: "U′ schiebt beide in die Lücke, F schließt." },
            ],
            done: "Ecke und Kante sitzen.",
          },
        ],
      },

      /* ---------------------------------------------------------------- */
      {
        id: "bilden",
        number: "2",
        short: "Paar bilden",
        title: "Das Paar erst bilden",
        goal: "Ecke und Kante liegen beide oben, aber noch nicht günstig. Ein paar Züge machen daraus einen Fall aus Abschnitt 1.",
        orientation: ORIENTATION,
        mask: MASK,
        intro:
          "<p>Der Trick ist immer derselbe: <strong>Du parkst einen der beiden Steine kurz außerhalb der oberen Ebene, drehst den anderen an die richtige Stelle und holst den ersten zurück.</strong> " +
          "Präge dir nicht die Buchstaben ein, sondern schau zu, welcher Stein parkt und welcher sich bewegt.</p>" +
          "<p>Für jede Farbkombination siehst du eine Lage der Kante am Würfel. Die Züge für die übrigen Lagen stehen im Tipp darunter.</p>",
        cases: [
          {
            id: "gleich-vorne",
            title: "Gleiche Farbe oben, Weiß nach vorne",
            focus: PAAR,
            situation: "Ecke und Kante zeigen beide Grün nach oben, liegen aber nicht nebeneinander: Die Kante ist oben links.",
            phases: [
              { moves: "U' R U2 R'", title: "Ecke parken, Kante heranholen", text: "U′ dreht die Ecke nach hinten, R parkt sie unten. U2 bringt die Kante nach hinten, R′ holt die Ecke wieder hoch, genau neben die Kante." },
              { moves: "U2", title: "Paar ausrichten", text: "Das fertige Paar wandert nach vorne links." },
              { moves: "R U' R'", title: "Einsetzen wie in Fall 1.1", text: "Öffnen, hineinschieben, schließen." },
            ],
            tip: "Liegt die Kante oben hinten: <em>U′ R U R′ U2 R U′ R′</em>. Liegt sie oben vorne: <em>F′ U F U2 R U R′</em>.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "gleich-rechts",
            title: "Gleiche Farbe oben, Weiß nach rechts",
            focus: PAAR,
            situation: "Ecke und Kante zeigen beide Orange nach oben. Die Kante liegt oben hinten.",
            phases: [
              { moves: "U F' U2 F", title: "Ecke parken, Kante heranholen", text: "U dreht die Ecke nach links, F′ parkt sie unten. U2 bringt die Kante nach links, F holt die Ecke zurück, genau neben die Kante." },
              { moves: "U2", title: "Paar ausrichten", text: "Das fertige Paar wandert nach hinten rechts." },
              { moves: "F' U F", title: "Einsetzen wie in Fall 1.2", text: "Öffnen, hineinschieben, schließen." },
            ],
            tip: "Liegt die Kante oben links: <em>U F′ U′ F U2 F′ U F</em>. Liegt sie oben rechts: <em>R U′ R′ U2 F′ U′ F</em>.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "verschieden-rechts",
            title: "Verschiedene Farben oben, Weiß nach rechts",
            focus: PAAR,
            situation: "Die Ecke zeigt Orange nach oben, die Kante Grün. Sie liegen direkt nebeneinander, sind aber kein Paar: Die Farben passen nicht zusammen.",
            phases: [
              { moves: "U' R U' R'", title: "Trennen", text: "U′ dreht beide nach hinten, R parkt die Ecke unten. U′ dreht die Kante weiter nach links, R′ holt die Ecke zurück." },
              { moves: "U", title: "Ecke über die Lücke", text: "Jetzt steht die Ecke vorne rechts und die Kante hinten, wie in Fall 1.3." },
              { moves: "R U R'", title: "Einsetzen wie in Fall 1.3", text: "Die Ecke trifft hinten auf die Kante, beide gehen zusammen in die Lücke." },
            ],
            tip: "Liegt die Kante oben links: <em>U′ R U R′ U R U R′</em>. Liegt sie oben vorne: <em>U F′ U2 F U′ R U R′</em>.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "verschieden-vorne",
            title: "Verschiedene Farben oben, Weiß nach vorne",
            focus: PAAR,
            situation: "Das Spiegelbild: Die Ecke zeigt Grün nach oben, die Kante Orange. Die Kante liegt oben vorne, direkt neben der Ecke.",
            phases: [
              { moves: "U F' U F", title: "Trennen", text: "U dreht beide nach links, F′ parkt die Ecke unten. U dreht die Kante weiter nach hinten, F holt die Ecke zurück." },
              { moves: "U'", title: "Ecke über die Lücke", text: "Jetzt steht die Ecke vorne rechts und die Kante links, wie in Fall 1.4." },
              { moves: "F' U' F", title: "Einsetzen wie in Fall 1.4", text: "Die Ecke trifft links auf die Kante, beide gehen zusammen in die Lücke." },
            ],
            tip: "Liegt die Kante oben hinten: <em>U F′ U′ F U′ F′ U′ F</em>. Liegt sie oben rechts: <em>U′ R U2 R′ U F′ U′ F</em>.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "weiss-oben-rechts",
            title: "Weiß zeigt nach oben, Kante rechts",
            focus: PAAR,
            situation: "Das Weiß der Ecke zeigt nach oben. Die Kante liegt oben rechts und zeigt Grün nach oben.",
            phases: [
              { moves: "R U2 R'", title: "Weiß zur Seite kippen", text: "R parkt diesmal die Kante. U2 dreht die Ecke nach vorne links, R′ holt die Kante zurück. Das Weiß der Ecke zeigt jetzt zur Seite." },
              { moves: "U'", title: "Ecke über die Lücke", text: "Die Ecke steht vorne rechts, die Kante hinten, wie in Fall 1.3." },
              { moves: "R U R'", title: "Einsetzen wie in Fall 1.3", text: "Ecke zur Kante, hineinschieben, schließen." },
            ],
            tip: "Zeigt die Kante Grün nach oben, liegt aber hinten: <em>U R U2 R′ U R U′ R′</em>. Liegt sie links: <em>R U′ R′ U2 R U R′</em>. Liegt sie vorne: <em>R U R′ U2 R U R′ U′ R U R′</em>.",
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "weiss-oben-vorne",
            title: "Weiß zeigt nach oben, Kante vorne",
            focus: PAAR,
            situation: "Das Weiß der Ecke zeigt nach oben. Die Kante liegt oben vorne und zeigt Orange nach oben.",
            phases: [
              { moves: "F' U2 F", title: "Weiß zur Seite kippen", text: "F′ parkt die Kante. U2 dreht die Ecke nach hinten rechts, F holt die Kante zurück." },
              { moves: "U", title: "Ecke über die Lücke", text: "Die Ecke steht vorne rechts, die Kante links, wie in Fall 1.4." },
              { moves: "F' U' F", title: "Einsetzen wie in Fall 1.4", text: "Ecke zur Kante, hineinschieben, schließen." },
            ],
            tip: "Zeigt die Kante Orange nach oben, liegt aber links: <em>U′ F′ U2 F U′ F′ U F</em>. Liegt sie hinten: <em>F′ U F U2 F′ U′ F</em>. Liegt sie rechts: <em>F′ U′ F U2 F′ U′ F U F′ U′ F</em>.",
            done: "Ecke und Kante sitzen.",
          },
        ],
      },

      /* ---------------------------------------------------------------- */
      {
        id: "steckt-fest",
        number: "3",
        short: "Steckt fest",
        title: "Ein Stein steckt schon unten",
        goal: "Ecke oder Kante sitzt falsch oder allein im Platz. Du holst sie heraus und machst ein Paar daraus.",
        orientation: ORIENTATION,
        mask: MASK,
        intro:
          "<p>Manchmal ist oben nur einer der beiden Steine zu finden. Dann steckt der andere in einem der vier Plätze. " +
          "Halte diesen Platz nach vorne rechts und hole den Stein mit <strong>R U′ R′</strong> nach oben. Das Kreuz und die anderen drei Plätze bleiben dabei heil.</p>",
        cases: [
          {
            id: "ecke-steckt",
            title: "Ecke steckt verdreht, Kante liegt oben",
            focus: PAAR,
            situation: "Die Ecke ist schon in ihrem Platz, aber Weiß zeigt nach vorne statt nach unten. Die Kante liegt oben rechts und zeigt Grün nach oben.",
            phases: [
              { moves: "R U' R'", title: "Ecke herausholen", text: "Die Ecke kommt nach oben und landet direkt neben der Kante. Das Paar ist fertig." },
              { moves: "U", title: "Paar zur Seite drehen", text: "Das Paar macht den Platz über der Lücke frei." },
              { moves: "R U' R'", title: "Einsetzen wie in Fall 1.1", text: "Öffnen, hineinschieben, schließen." },
            ],
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "kante-steckt",
            title: "Kante sitzt schon, Ecke liegt oben",
            focus: PAAR,
            situation: "Die Kante ist richtig in ihrem Platz, die Ecke steht darüber. Weiß zeigt nach rechts, Orange nach oben.",
            phases: [
              { moves: "U' R U2 R'", title: "Kante herausholen", text: "U′ dreht die Ecke nach hinten. R parkt sie unten und hebt gleichzeitig die Kante nach oben. U2 dreht die Kante nach links, R′ holt die Ecke zurück." },
              { moves: "U", title: "Ecke über die Lücke", text: "Die Ecke steht vorne rechts, die Kante hinten, wie in Fall 1.3." },
              { moves: "R U R'", title: "Einsetzen wie in Fall 1.3", text: "Ecke zur Kante, hineinschieben, schließen." },
            ],
            done: "Ecke und Kante sitzen.",
          },
          {
            id: "kante-verdreht",
            title: "Ecke sitzt, Kante ist verdreht",
            focus: PAAR,
            situation: "Beide Steine sind in ihrem Platz und die Ecke stimmt. Bei der Kante sind Grün und Orange aber vertauscht.",
            phases: [
              { moves: "R U' R'", title: "Beide herausholen", text: "Ecke und Kante kommen nach oben. Beide zeigen jetzt Orange nach oben, liegen aber auseinander: Das ist Fall 2.2." },
              { moves: "U F' U2 F", title: "Paar bilden wie in Fall 2.2", text: "Die Ecke parkt kurz unten, die Kante kommt nach links, dann liegen beide nebeneinander." },
              { moves: "U2", title: "Paar ausrichten", text: "Das fertige Paar wandert nach hinten rechts." },
              { moves: "F' U F", title: "Einsetzen wie in Fall 1.2", text: "Öffnen, hineinschieben, schließen." },
            ],
            tip: "Das geht immer: Wenn du einen Fall nicht erkennst, hol die Steine mit R U′ R′ heraus und schau neu hin.",
            done: "Ecke und Kante sitzen. Viermal so, und die unteren zwei Ebenen sind fertig.",
          },
        ],
        outro:
          "<p>Nach dem vierten Paar sind die unteren zwei Ebenen fertig. Weiter geht es mit der letzten Ebene.</p>",
      },

      /* ---------------------------------------------------------------- */
      {
        id: "oll-kanten",
        number: "4",
        short: "Gelbes Kreuz",
        title: "OLL, Schritt 1: das gelbe Kreuz",
        goal: "Alle vier oberen Kanten zeigen Gelb nach oben.",
        orientation: ORIENTATION,
        mask: [
          ["context", "layer:D layer:E"],
          ["focus", "edges:U center:U", "Y"],
        ],
        intro:
          "<p><strong>OLL</strong> heißt „Orientation of the Last Layer“: Die ganze Oberseite wird gelb. An welchem Platz die Steine sitzen, ist dabei noch egal. " +
          "Speedcuber lösen das in einem Schritt und lernen dafür 57 Fälle. In zwei Schritten reichen <strong>zehn</strong>: drei für das Kreuz und sieben für die Ecken.</p>" +
          "<p>Schau zuerst nur auf die Kanten. Das Kreuz kennst du aus LBL, neu ist der eigene Algorithmus für das L. So brauchst du höchstens zwei Durchgänge statt drei.</p>",
        cases: [
          {
            id: "oll-linie",
            title: "Gelbe Linie",
            situation: "Zwei gegenüberliegende Kanten zeigen Gelb nach oben. Halte die Linie waagerecht, also von links nach rechts.",
            phases: [
              { moves: "F", title: "Vorderseite öffnen", text: "F nimmt die vordere obere Kante mit auf die rechte Seite." },
              { moves: "R U R' U'", title: "Der Kern", text: "Dieselben vier Züge wie in der LBL-Anleitung. Sie drehen die Kanten um." },
              { moves: "F'", title: "Vorderseite schließen", text: "F′ bringt die Vorderseite zurück, und das gelbe Kreuz steht." },
            ],
            done: "Das gelbe Kreuz ist fertig, die unteren Ebenen sind heil.",
          },
          {
            id: "oll-l",
            title: "Gelbes L",
            situation: "Zwei benachbarte Kanten zeigen Gelb nach oben. Halte das L so, dass es nach hinten und nach links zeigt, wie Uhrzeiger um 9 Uhr.",
            phases: [
              { moves: "F", title: "Vorderseite öffnen", text: "Der Anfang ist gleich wie bei der Linie." },
              { moves: "U R U' R'", title: "Der Kern, anders herum", text: "Dieselben Bausteine, aber U kommt diesmal vor R. Das ist der einzige Unterschied zur Linie." },
              { moves: "F'", title: "Vorderseite schließen", text: "Das Kreuz steht nach sechs Zügen. In der LBL-Anleitung waren es zwei Durchgänge." },
            ],
            tip: "Merkhilfe: Bei der Linie beginnt der Kern mit R, beim L mit U.",
            done: "Das gelbe Kreuz ist fertig.",
          },
          {
            id: "oll-punkt",
            title: "Nur der gelbe Punkt",
            situation: "Keine Kante zeigt Gelb nach oben. Wie du den Würfel hältst, ist egal, solange Gelb oben ist.",
            phases: [
              { moves: "F R U R' U' F'", title: "Algorithmus der Linie", text: "Aus dem Punkt wird ein L. Es zeigt nach vorne und nach rechts." },
              { moves: "U2", title: "L ausrichten", text: "Eine halbe Drehung bringt das L nach hinten links." },
              { moves: "F U R U' R' F'", title: "Algorithmus des L", text: "Aus dem L wird das Kreuz." },
            ],
            done: "Das gelbe Kreuz ist fertig.",
          },
        ],
      },

      /* ---------------------------------------------------------------- */
      {
        id: "oll-ecken",
        number: "5",
        short: "Gelbe Fläche",
        title: "OLL, Schritt 2: die gelbe Fläche",
        goal: "Auch die vier Ecken zeigen Gelb nach oben. Die ganze Oberseite ist gelb.",
        orientation: ORIENTATION,
        mask: [
          ["context", "layer:D layer:E"],
          ["context", "edges:U center:U", "Y"],
          ["focus", "corners:U", "Y"],
        ],
        intro:
          "<p>Das Kreuz steht. Zähle jetzt, wie viele Ecken oben gelb sind:</p>" +
          "<ul><li><strong>Eine:</strong> Fall 5.1 oder 5.2</li>" +
          "<li><strong>Zwei:</strong> Fall 5.3, 5.4 oder 5.5</li>" +
          "<li><strong>Keine:</strong> Fall 5.6 oder 5.7</li></ul>" +
          "<p>Welcher es genau ist, verraten die gelben Sticker an den Seiten. Drehe U, bis dein Würfel so aussieht wie im Bild.</p>" +
          "<p>Du musst nicht alle sieben auf einmal lernen. Fange mit 5.1 an, den kennst du als „Sune“ aus der LBL-Anleitung. " +
          "Mit ihm allein kommst du immer ans Ziel, nur manchmal mit zwei oder drei Durchgängen. Jeder weitere Fall ist eine Abkürzung.</p>",
        cases: [
          {
            id: "oll-sune",
            title: "Eine gelbe Ecke: Sune",
            situation: "Genau eine Ecke ist oben gelb. Halte sie vorne links. Rechts daneben zeigt das Gelb <em>nach vorne</em>.",
            phases: [
              { moves: "R U R'", title: "Erste Hälfte", text: "Rechts hoch, oben, rechts runter." },
              { moves: "U", title: "Oben weiter", text: "Ein einzelner Dreh verbindet die beiden Hälften." },
              { moves: "R U2 R'", title: "Zweite Hälfte", text: "Rechts hoch, oben doppelt, rechts runter." },
            ],
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-antisune",
            title: "Eine gelbe Ecke: Antisune",
            situation: "Wieder ist genau eine Ecke oben gelb, aber es passt nicht zu 5.1. Halte sie diesmal <em>hinten rechts</em>. Vorne links zeigt das Gelb nach vorne.",
            phases: [
              { moves: "R U2 R'", title: "Erste Hälfte", text: "Das ist der Sune rückwärts: Er beginnt mit der doppelten Drehung." },
              { moves: "U'", title: "Oben zurück", text: "Alle einzelnen U-Drehungen gehen jetzt gegen den Uhrzeigersinn." },
              { moves: "R U' R'", title: "Zweite Hälfte", text: "Rechts hoch, oben zurück, rechts runter." },
            ],
            tip: "So unterscheidest du 5.1 und 5.2: Halte die gelbe Ecke vorne links. Siehst du auf der Vorderseite oben rechts Gelb, ist es 5.1, sonst 5.2.",
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-scheinwerfer",
            title: "Zwei gelbe Ecken: Scheinwerfer",
            situation: "Zwei benachbarte Ecken sind oben gelb. Die anderen beiden zeigen Gelb <em>zur selben Seite</em>, wie zwei Scheinwerfer. Halte die Scheinwerfer nach vorne.",
            phases: [
              { moves: "R2 D", title: "Anlauf", text: "R2 dreht die rechte Seite halb herum, D dreht die untere Ebene mit. Die weiße Ebene ist kurz durcheinander." },
              { moves: "R' U2 R", title: "Der Kern", text: "Rechts, oben doppelt, rechts zurück." },
              { moves: "D'", title: "Unten zurück", text: "D′ macht das D vom Anfang rückgängig." },
              { moves: "R' U2 R'", title: "Abschluss", text: "Fast wie der Kern, nur geht der letzte Zug in dieselbe Richtung wie der erste. Danach ist unten alles wieder heil." },
            ],
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-t",
            title: "Zwei gelbe Ecken: T",
            situation: "Zwei benachbarte Ecken sind oben gelb. Die anderen beiden zeigen Gelb <em>in entgegengesetzte Richtungen</em>. Halte die gelben Ecken rechts. Links zeigt das Gelb dann nach vorne und nach hinten.",
            phases: [
              { moves: "r U R' U'", title: "Kern mit breitem Zug", text: "Das kleine r bedeutet: rechte Seite und mittlere Scheibe zusammen drehen. Sonst sind es die bekannten vier Züge R U R′ U′." },
              { moves: "r' F R F'", title: "Zurück und schließen", text: "r′ dreht beide Scheiben zurück. F R F′ bringt die unteren Ebenen wieder in Ordnung." },
            ],
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-schleife",
            title: "Zwei gelbe Ecken schräg gegenüber",
            situation: "Die zwei gelben Ecken liegen <em>schräg gegenüber</em>. Halte sie vorne links und hinten rechts, sodass vorne rechts das Gelb nach vorne zeigt.",
            phases: [
              { moves: "F'", title: "Anlauf", text: "Das F′, mit dem Fall 5.4 aufhört, steht hier am Anfang." },
              { moves: "r U R' U'", title: "Kern mit breitem Zug", text: "Dieselben vier Züge wie in Fall 5.4." },
              { moves: "r' F R", title: "Zurück und schließen", text: "Wie der Schluss von 5.4, nur ohne das F′." },
            ],
            tip: "5.4 und 5.5 lernst du am besten zusammen. Es ist dieselbe Zugfolge, nur beginnt sie an einer anderen Stelle.",
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-h",
            title: "Keine gelbe Ecke: zwei Paare",
            situation: "Keine Ecke ist oben gelb. Das Gelb zeigt paarweise zu zwei gegenüberliegenden Seiten. Halte die Paare nach <em>links und rechts</em>.",
            phases: [
              { moves: "R U R' U", title: "Anfang wie beim Sune", text: "Rechts hoch, oben, rechts runter, oben." },
              { moves: "R U' R' U", title: "Einschub", text: "Dasselbe noch einmal, aber mit U′ in der Mitte." },
              { moves: "R U2 R'", title: "Schluss wie beim Sune", text: "Rechts hoch, oben doppelt, rechts runter." },
            ],
            tip: "Das ist der Sune mit vier zusätzlichen Zügen in der Mitte.",
            done: "Die Oberseite ist komplett gelb.",
          },
          {
            id: "oll-pi",
            title: "Keine gelbe Ecke: ein Paar",
            situation: "Keine Ecke ist oben gelb. Nur zwei zeigen Gelb zur selben Seite, die anderen beiden in entgegengesetzte Richtungen. Halte das Paar nach <em>links</em>.",
            phases: [
              { moves: "R U2", title: "Anlauf", text: "Rechts hoch, oben doppelt." },
              { moves: "R2 U' R2 U'", title: "Zweimal dasselbe", text: "Rechts halb herum, oben zurück. Das machst du zweimal hintereinander." },
              { moves: "R2 U2 R", title: "Auslauf", text: "Noch einmal R2, dann kommen U2 und R wie am Anfang, nur in umgekehrter Reihenfolge." },
            ],
            tip: "Die Zugfolge liest sich vorwärts und rückwärts gleich. Das hilft beim Merken.",
            done: "Die Oberseite ist komplett gelb.",
          },
        ],
        outro:
          "<p>Die Oberseite ist gelb, aber die Steine sitzen noch nicht alle am richtigen Platz. Darum geht es im letzten Schritt, PLL.</p>",
      },

      /* ---------------------------------------------------------------- */
      {
        id: "pll-ecken",
        number: "6",
        short: "Ecken tauschen",
        title: "PLL, Schritt 1: die Ecken an ihren Platz",
        goal: "Die vier oberen Ecken passen zueinander: Auf jeder Seite zeigen beide Ecken dieselbe Farbe.",
        orientation: ORIENTATION,
        mask: [
          ["context", "layer:D layer:E"],
          ["context", "edges:U center:U", "Y"],
          ["focus", "corners:U"],
        ],
        intro:
          "<p><strong>PLL</strong> heißt „Permutation of the Last Layer“: Oben ist alles gelb, jetzt kommen die Steine an ihre richtigen Plätze. " +
          "Das volle PLL hat 21 Fälle. In zwei Schritten reichen <strong>sechs</strong>: zwei für die Ecken und vier für die Kanten.</p>" +
          "<p>Schau zuerst nur auf die Ecken. Suche eine Seite, auf der die beiden oberen Ecken <em>dieselbe Farbe</em> zeigen. Solche Paare heißen „Scheinwerfer“.</p>" +
          "<ul><li><strong>Auf genau einer Seite:</strong> Fall 6.1</li>" +
          "<li><strong>Auf keiner Seite:</strong> Fall 6.2</li>" +
          "<li><strong>Auf allen vier Seiten:</strong> Die Ecken stimmen schon, weiter mit Abschnitt 7.</li></ul>",
        cases: [
          {
            id: "pll-ecken-nachbarn",
            title: "Scheinwerfer auf einer Seite",
            situation: "Genau eine Seite hat Scheinwerfer. Halte sie nach <em>links</em>. Die beiden rechten Ecken müssen getauscht werden.",
            phases: [
              { moves: "R U R' U'", title: "Die bekannten vier", text: "Der Anfang ist die Zugfolge, die du schon aus dem gelben Kreuz kennst." },
              { moves: "R' F", title: "Umgreifen", text: "R′ und F öffnen den Würfel von der anderen Seite." },
              { moves: "R2 U' R'", title: "Ecken umsetzen", text: "Rechts halb herum, oben zurück, rechts runter." },
              { moves: "U' R U R' F'", title: "Wieder aufräumen", text: "Danach sind die unteren Ebenen heil, und die beiden rechten Ecken haben den Platz getauscht." },
            ],
            tip: "Bekannt ist dieser Algorithmus als „T-Perm“. Er tauscht nebenbei auch zwei Kanten. Das stört nicht, denn die kommen erst im nächsten Schritt dran.",
            done: "Alle vier Ecken passen zueinander.",
          },
          {
            id: "pll-ecken-diagonal",
            title: "Keine Scheinwerfer",
            situation: "Auf keiner Seite zeigen die beiden Ecken dieselbe Farbe. Dann müssen zwei schräg gegenüberliegende Ecken getauscht werden. Wie du den Würfel hältst, ist egal, solange Gelb oben ist.",
            phases: [
              { moves: "F", title: "Vorderseite öffnen", text: "Ein einzelnes F vorneweg." },
              { moves: "R U' R' U'", title: "Erster Baustein", text: "Wie die bekannten vier Züge, nur geht auch das erste U zurück." },
              { moves: "R U R' F'", title: "Vorderseite schließen", text: "Nach F′ sind die unteren Ebenen kurz wieder heil." },
              { moves: "R U R' U'", title: "Die bekannten vier", text: "Jetzt kommt die normale Reihenfolge." },
              { moves: "R' F R F'", title: "Letzter Baustein", text: "Diesen Schluss kennst du fast genauso aus Fall 5.4. Danach stimmen die Ecken." },
            ],
            tip: "Bekannt als „Y-Perm“. Wenn dir die Zugfolge zu lang ist: Mach stattdessen zweimal den Fall 6.1. Nach dem ersten Mal gibt es immer eine Seite mit Scheinwerfern.",
            done: "Alle vier Ecken passen zueinander.",
          },
        ],
      },

      /* ---------------------------------------------------------------- */
      {
        id: "pll-kanten",
        number: "7",
        short: "Kanten tauschen",
        title: "PLL, Schritt 2: die letzten Kanten",
        goal: "Auch die vier oberen Kanten sitzen. Der Würfel ist gelöst.",
        orientation: ORIENTATION,
        mask: [
          ["context", "all"],
          ["focus", "edges:U"],
        ],
        intro:
          "<p>Drehe U, bis die Ecken zu den Mittelsteinen passen. Zähle dann die <em>fertigen Seiten</em>, also die Seiten, auf denen auch die Kante zu ihren beiden Ecken passt.</p>" +
          "<ul><li><strong>Eine:</strong> Drei Kanten müssen im Kreis wandern, Fall 7.1 oder 7.2.</li>" +
          "<li><strong>Keine:</strong> Je zwei Kanten müssen tauschen, Fall 7.3 oder 7.4.</li>" +
          "<li><strong>Alle vier:</strong> Der Würfel ist schon gelöst.</li></ul>" +
          "<p>Bei 7.3 und 7.4 kommt ein neuer Zug vor: <strong>M</strong> dreht nur die mittlere Scheibe zwischen links und rechts, in dieselbe Richtung wie L.</p>",
        cases: [
          {
            id: "pll-kanten-links-herum",
            title: "Vordere Kante muss nach rechts",
            situation: "Eine Seite ist fertig, halte sie <em>nach hinten</em>. Die vordere Kante hat die Farbe der rechten Seite. Von oben gesehen wandern die drei Kanten gegen den Uhrzeigersinn.",
            phases: [
              { moves: "R U' R U", title: "Anfang", text: "Nur rechts und oben. Die rechte Seite dreht bei jedem Mal in dieselbe Richtung." },
              { moves: "R U R", title: "Mitte", text: "Rechts, oben, rechts, alles im Uhrzeigersinn." },
              { moves: "U' R' U' R2", title: "Schluss", text: "Oben zurück, rechts zurück, oben zurück und noch eine halbe Drehung rechts. Danach sitzt alles." },
            ],
            done: "Der Würfel ist gelöst!",
          },
          {
            id: "pll-kanten-rechts-herum",
            title: "Vordere Kante muss nach links",
            situation: "Wieder ist eine Seite fertig und kommt <em>nach hinten</em>. Diesmal hat die vordere Kante die Farbe der linken Seite. Die drei Kanten wandern im Uhrzeigersinn.",
            phases: [
              { moves: "R2 U R U", title: "Anfang", text: "Das ist Fall 7.1 rückwärts. Er beginnt deshalb mit der halben Drehung." },
              { moves: "R' U' R'", title: "Mitte", text: "Rechts, oben, rechts, alles gegen den Uhrzeigersinn." },
              { moves: "U' R' U R'", title: "Schluss", text: "Oben zurück, rechts zurück, oben vor, rechts zurück." },
            ],
            tip: "Du kannst auch nur einen der beiden Fälle lernen und ihn zweimal ausführen. Dann wandern die Kanten in die andere Richtung.",
            done: "Der Würfel ist gelöst!",
          },
          {
            id: "pll-kanten-gegenueber",
            title: "Gegenüberliegende Kanten tauschen",
            situation: "Keine Seite ist fertig. Die vordere Kante gehört <em>nach hinten</em>, die rechte nach links. Wie du den Würfel hältst, ist egal, solange Gelb oben ist.",
            phases: [
              { moves: "M2 U M2", title: "Erster Baustein", text: "Die mittlere Scheibe halb herum, oben, und die Scheibe noch einmal halb herum." },
              { moves: "U2", title: "Oben halb herum", text: "Die obere Ebene dreht sich um 180 Grad." },
              { moves: "M2 U M2", title: "Derselbe Baustein", text: "Genau die drei Züge vom Anfang. Danach sitzt alles." },
            ],
            tip: "Bei M2 ist die Richtung egal. Mit sieben Zügen ist das der kürzeste Fall in diesem Schritt.",
            done: "Der Würfel ist gelöst!",
          },
          {
            id: "pll-kanten-nachbarn",
            title: "Benachbarte Kanten tauschen",
            situation: "Keine Seite ist fertig, aber die Kanten tauschen mit ihren <em>Nachbarn</em>. Halte den Würfel so, dass die vordere Kante nach rechts gehört und die rechte nach vorne.",
            phases: [
              { moves: "M2 U M2 U", title: "Anfang", text: "Zweimal dasselbe: die mittlere Scheibe halb herum, dann oben." },
              { moves: "M' U2 M2 U2 M'", title: "Mitte", text: "Dieser Teil liest sich vorwärts und rückwärts gleich. M′ dreht die mittlere Scheibe in dieselbe Richtung wie R." },
              { moves: "U2", title: "Oben ausrichten", text: "Eine halbe Drehung, und der Würfel ist gelöst." },
            ],
            done: "Der Würfel ist gelöst!",
          },
        ],
        outro:
          "<p><strong>Geschafft!</strong> Damit kennst du alle vier Schritte von CFOP. Für die letzte Ebene sind es 16 Fälle, zehn für OLL und sechs für PLL. " +
          "Lerne sie in deinem Tempo: Solange dir einer fehlt, hilft an der Stelle die <a href=\"algs_01.html\">LBL-Anleitung</a> weiter. " +
          "Wer später noch schneller werden will, lernt das volle OLL und PLL mit 57 und 21 Fällen.</p>",
      },
    ],
  });
})();
