/*
 * CFOP für Einsteiger – Teil 1: F2L (Ecke und Kante als Paar einsetzen), Inhalte für AlgGuide.
 *
 * Startzustände berechnet AlgGuide selbst (Lösung rückwärts auf einen gelösten Würfel).
 * Alle Fälle zeigen den Platz vorne rechts, also das grün-orange Paar.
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
          "<p><strong>Und die letzte Ebene?</strong> Die löst du vorerst wie gewohnt: " +
          "Nach dem vierten Paar geht es in der LBL-Anleitung mit dem <a href=\"algs_01.html#gelbes-kreuz\">gelben Kreuz</a> weiter.</p>",
      },
    ],
  });
})();
