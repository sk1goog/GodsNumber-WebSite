/*
 * Erklärseite „Die Mathematik des Würfels, animiert“ (base_mathe.html).
 *
 * Sieben Szenen, jede mit Abspielen und eigenen Knöpfen; „Film starten“ spielt alle nacheinander.
 * Würfel und Züge kommen aus AlgGuide (alg-guide.js). Alle Zähler auf der Seite werden live
 * aus dem Würfelmodell berechnet. Nur die Verteilung in Szene 7 ist übernommen (cube20.org).
 */
(function () {
  "use strict";
  const G = window.AlgGuide, $ = (s, w) => (w || document).querySelector(s), $$ = (s, w) => [...(w || document).querySelectorAll(s)];
  if (!G || !window.THREE) return;
  const RUHIG = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FARBEN = G.resolveScheme({ U: "W", F: "G" });
  const zahl = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const schoen = (t) => t.replace(/'/g, "′");

  /* ---------- Rechnen am Würfelmodell ---------- */

  const mal = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  const matMal = (a, b) => a.map((z) => [0, 1, 2].map((j) => z[0] * b[0][j] + z[1] * b[1][j] + z[2] * b[2][j]));
  const gleich = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const neuesModell = () => new G.CubeModel(FARBEN);
  const beweglich = (m) => m.cubies.filter((c) => c.type !== "center");
  /** Stein an seinem Platz und richtig gedreht? (Drehung der Mittelsteine sieht man nicht) */
  const sitzt = (c) => gleich(c.pos, c.home) && c.stickers.every((s) => gleich(mal(c.rot, s.normal), s.normal));
  const richtige = (m) => beweglich(m).filter(sitzt).length;

  /** Farben auf allen 54 Feldern, zum Vergleichen zweier Würfel */
  function felder(m) {
    const f = {};
    m.cubies.forEach((c) => c.stickers.forEach((s) => { f[c.pos + "|" + mal(c.rot, s.normal).map((v) => v || 0)] = s.color; }));
    return f;
  }

  function paritaet(steine) {
    let vertauscht = 0;
    const offen = new Set(steine);
    while (offen.size) {
      let c = offen.values().next().value, laenge = 0;
      while (offen.delete(c)) { laenge++; const platz = c.home; c = steine.find((x) => gleich(x.pos, platz)); }
      vertauscht += laenge - 1;
    }
    return vertauscht % 2;
  }

  /** Die drei Erhaltungsgrößen: Summe der Eckendrehungen, Zahl gekippter Kanten, Paritäten */
  function gesetze(m) {
    const ecken = m.cubies.filter((c) => c.type === "corner"), kanten = m.cubies.filter((c) => c.type === "edge");
    let drehung = 0, gekippt = 0;
    for (const c of ecken) {
      const n = mal(c.rot, c.stickers.find((s) => s.face === "U" || s.face === "D").normal);
      if (n[1]) continue;
      const rechtsHaendig = c.pos[0] * c.pos[1] * c.pos[2] > 0; // bestimmt, welche Nachbarseite im Uhrzeigersinn folgt
      drehung += (n[0] !== 0) === rechtsHaendig ? 1 : 2;
    }
    for (const c of kanten) {
      const haupt = c.stickers.find((s) => s.face === "U" || s.face === "D") || c.stickers.find((s) => s.face === "F" || s.face === "B");
      const n = mal(c.rot, haupt.normal);
      if (!(c.pos[1] ? n[1] : n[2])) gekippt++;
    }
    return { drehung, gekippt, pEcken: paritaet(ecken), pKanten: paritaet(kanten) };
  }

  const ggT = (a, b) => (b ? ggT(b, a % b) : a), kgV = (a, b) => (a / ggT(a, b)) * b;
  /** Nach wie vielen Wiederholungen ist jeder Stein zurück? Liefert Kreislängen und richtige Steine je Runde. */
  function kreise(zuege) {
    const m = neuesModell(), steine = beweglich(m), zurueck = new Map(), verlauf = [20];
    do {
      m.applyAll(zuege);
      verlauf.push(richtige(m));
      steine.forEach((c) => { if (!zurueck.has(c) && sitzt(c)) zurueck.set(c, verlauf.length - 1); });
    } while (verlauf[verlauf.length - 1] < 20);
    const laengen = [...new Set(zurueck.values())].filter((l) => l > 1).sort((a, b) => a - b);
    return { ordnung: verlauf.length - 1, laengen, verlauf, kgv: laengen.reduce(kgV, 1) };
  }

  /* ---------- Ablauf: abbrechbare Läufe ---------- */

  const STOPP = Symbol("Stopp");
  const pruefe = (lauf) => { if (lauf.ende) throw STOPP; };
  async function warte(ms, lauf) {
    const bis = performance.now() + ms;
    while (performance.now() < bis) { await new Promise((r) => setTimeout(r, Math.min(80, ms))); pruefe(lauf); }
    pruefe(lauf);
  }
  const weich = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  async function verlauf(ms, bild, lauf) {
    if (!RUHIG) {
      const start = performance.now();
      for (let t = 0; t < 1; ) {
        await new Promise((r) => requestAnimationFrame(r));
        pruefe(lauf);
        t = Math.min(1, (performance.now() - start) / ms);
        bild(weich(t));
      }
    }
    bild(1);
  }

  /* ---------- Würfel ---------- */

  const wuerfel = new Set();
  // Gezeichnet wird nur, wenn sich etwas ändert und der Würfel im Bild ist
  let bildGeplant = false;
  function planeBild() {
    if (bildGeplant) return;
    bildGeplant = true;
    requestAnimationFrame(() => {
      bildGeplant = false;
      const jetzt = performance.now();
      // Drehungen laufen auch außerhalb des Bildes zu Ende, damit keine Szene hängen bleibt
      wuerfel.forEach((w) => { if (w.sichtbar || w.view.anim) w.view.draw(jetzt); });
    });
  }
  const blick = new IntersectionObserver((es) => es.forEach((e) => {
    const w = [...wuerfel].find((x) => x.platz === e.target);
    if (w) { w.sichtbar = e.isIntersecting; w.view.requestRender(); }
  }), { rootMargin: "200px 0px" });

  class Wuerfel {
    constructor(platz, kamera) {
      this.platz = platz;
      this.view = new G.CubeView(platz, { scheme: FARBEN, mask: [["context", "all"]], cameraPosition: kamera || [5.4, 4.6, 7.2] });
      this.view.requestRender = function () { this.dirty = true; planeBild(); };
      this.view.canvas.setAttribute("role", "img");
      this.view.canvas.setAttribute("aria-label", platz.dataset.name || "Drehbarer 3D-Würfel");
      this.sichtbar = true;
      wuerfel.add(this);
      blick.observe(platz);
    }
    get modell() { return this.view.model; }
    /** neu aufbauen; maske: Steine, die farbig bleiben (alle anderen grau) */
    neu(zuege, farbig) {
      this.view.finishAnimation();
      this.view.opts.mask = farbig ? [["context", "centers"]].concat(farbig.length ? [["focus", farbig.join(" ")]] : []) : [["context", "all"]];
      this.view.build(typeof zuege === "string" ? G.parseAlg(zuege) : zuege || []);
    }
    async zug(mv, ms, lauf) {
      if (RUHIG || ms < 20) this.view.applyInstant(mv), await warte(20, lauf);
      else {
        // Ein Abbruch beendet die Drehung sofort
        let fertig = false;
        this.view.animate(mv, ms).then(() => { fertig = true; });
        while (!fertig) {
          await new Promise((r) => setTimeout(r, 15));
          if (lauf.ende) { this.view.finishAnimation(); throw STOPP; }
        }
      }
      pruefe(lauf);
    }
    async folge(text, ms, lauf, danach) {
      for (const mv of G.parseAlg(text)) { await this.zug(mv, ms, lauf); if (danach) danach(mv); }
    }
    sync() { this.view.syncAll(); }
    zeichne() { this.view.requestRender(); }
  }

  /* ---------- Szenen ---------- */

  const szenen = [];
  let film = null;

  class Szene {
    constructor(id, aufbau) {
      this.el = document.getElementById(id);
      this.lauf = { ende: true };
      this.untertitelEl = $(".ma-untertitel", this.el);
      this.startknopf = $("[data-los]", this.el);
      this.aufbau = aufbau;
      szenen.push(this);
      new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); this.bereit(); } }, { rootMargin: "500px 0px" }).observe(this.el);
      this.startknopf.addEventListener("click", () => {
        filmStoppen();
        if (this.spielt) this.halt(); else { this.bereit(); this.starte(this.teile.film, true); }
      });
    }
    bereit() {
      if (this.teile) return;
      this.teile = this.aufbau(this);
      Object.entries(this.teile.knoepfe || {}).forEach(([name, fn]) => {
        $$(`[data-tu="${name}"]`, this.el).forEach((b) => b.addEventListener("click", () => { filmStoppen(); this.starte((lauf) => fn(lauf, b.dataset.wert, b)); }));
      });
    }
    wuerfel(nr, kamera) { return new Wuerfel($$(".ma-wuerfel", this.el)[nr || 0], kamera); }
    feld(name) { return $(`[data-feld="${name}"]`, this.el); }
    halt() { this.lauf.ende = true; this.zeigeSpielt(false); }
    zeigeSpielt(an) {
      this.spielt = an;
      this.startknopf.textContent = an ? "■ Anhalten" : "▶ Abspielen";
      this.el.classList.toggle("spielt", an);
    }
    async starte(fn, grosserLauf, mutter) {
      this.lauf.ende = true;
      const lauf = (this.lauf = { ende: false });
      if (mutter) mutter.kind = lauf;
      this.zeigeSpielt(!!grosserLauf);
      // Dem alten Lauf Zeit geben, sich zu beenden, bevor der neue den Würfel anfasst
      await new Promise((r) => setTimeout(r, 100));
      try { pruefe(lauf); await fn(lauf); return true; }
      catch (e) { if (e !== STOPP) throw e; return false; }
      finally { if (this.lauf === lauf) { lauf.ende = true; this.zeigeSpielt(false); } }
    }
    sage(text) { this.untertitelEl.textContent = text; }
    async erzaehle(text, lauf) { this.sage(text); await warte(Math.max(2000, 900 + text.length * 45), lauf); }
  }

  /* 1 – Bausteine */
  new Szene("bausteine", (s) => {
    const w = s.wuerfel(0, [8.2, 6.9, 10.9]);
    const stand = { auf: 0, center: 1, corner: 1, edge: 1 };
    const zeige = () => {
      w.modell.cubies.forEach((c) => {
        c.mesh.position.set(...c.pos.map((v) => v * (1 + 0.75 * stand.auf)));
        c.mesh.scale.setScalar(Math.max(0.001, stand[c.type]));
      });
      w.zeichne();
    };
    const nach = (ziel, ms, lauf) => {
      const von = Object.assign({}, stand);
      return verlauf(ms, (t) => { for (const k in ziel) stand[k] = von[k] + (ziel[k] - von[k]) * t; zeige(); }, lauf);
    };
    const tafel = (n, text) => { s.feld("zahl").textContent = n; s.feld("text").textContent = text; };
    const TEXT = {
      alle: [26, "sichtbare Steine", "Auseinandergezogen sieht man es: Der Würfel besteht aus 26 sichtbaren Steinen in drei Sorten."],
      center: [6, "Mittelsteine mit einer Farbe", "Sechs Mittelsteine sitzen fest am Kern. Sie drehen sich nur auf der Stelle und legen fest, welche Farbe auf welche Seite gehört."],
      corner: [8, "Ecken mit drei Farben", "Acht Ecken. Jede kann auf acht Plätzen liegen und dort auf drei Arten gedreht sein."],
      edge: [12, "Kanten mit zwei Farben", "Zwölf Kanten. Jede hat zwölf mögliche Plätze und kann richtig herum oder gekippt sitzen."],
    };
    const sorte = async (art, lauf) => {
      const [n, t, satz] = TEXT[art];
      if (richtige(w.modell) < 20) { w.neu(); zeige(); } // nach einem abgebrochenen Durchlauf
      tafel(n, t); s.sage(satz);
      await nach({ auf: 1, center: art === "alle" || art === "center" ? 1 : 0, corner: art === "alle" || art === "corner" ? 1 : 0, edge: art === "alle" || art === "edge" ? 1 : 0 }, 900, lauf);
      return satz;
    };
    const zusammen = (lauf) => { tafel(26, "sichtbare Steine"); return nach({ auf: 0, center: 1, corner: 1, edge: 1 }, 900, lauf); };
    return {
      knoepfe: { sorte: (lauf, art) => sorte(art, lauf), zusammen: async (lauf) => { s.sage("Wieder zusammengesetzt."); await zusammen(lauf); } },
      film: async (lauf) => {
        w.neu(); Object.assign(stand, { auf: 0, center: 1, corner: 1, edge: 1 }); zeige();
        for (const art of ["alle", "center", "corner", "edge"]) await s.erzaehle(await sorte(art, lauf), lauf);
        await zusammen(lauf);
        tafel("4 + 4", "Ecken und Kanten pro Zug");
        s.sage("Jetzt drehen wir. Farbig sind nur die Steine, die der Zug bewegt: immer genau vier Ecken und vier Kanten.");
        for (const seite of ["R", "U", "F"]) {
          const mv = G.parseAlg(seite)[0];
          w.neu("", w.modell.affected(mv).filter((c) => c.type !== "center").map((c) => c.name));
          await warte(1200, lauf); await w.zug(mv, 1100, lauf); await warte(1100, lauf);
        }
        w.neu();
        s.sage("Eine Ecke landet immer auf einem Eckenplatz, eine Kante immer auf einem Kantenplatz. Sie mischen sich nie.");
        await w.folge("R U F' L2", 700, lauf); await warte(1500, lauf); await w.folge("L2 F U' R'", 350, lauf);
        tafel("8 + 12", "bewegliche Ecken und Kanten");
        s.sage("Merke: 20 Steine wandern, 8 Ecken und 12 Kanten. Ab jetzt geht es nur noch darum, wo sie liegen und wie sie gedreht sind.");
      },
    };
  });

  /* 2 – Stellungen zählen */
  new Szene("zaehlen", (s) => {
    const w = s.wuerfel(0);
    const schritte = [];
    const ecken = w.modell.cubies.filter((c) => c.type === "corner").map((c) => c.name), kanten = w.modell.cubies.filter((c) => c.type === "edge").map((c) => c.name);
    ecken.forEach((n, i) => schritte.push({ n, plaetze: 8 - i, lagen: i === 7 ? 1 : 3, art: "Ecke" }));
    // Bei den letzten beiden Kanten lässt die Parität nur noch eine Verteilung zu
    kanten.forEach((n, i) => schritte.push({ n, plaetze: i >= 10 ? 1 : 12 - i, lagen: i === 11 ? 1 : 2, art: "Kante" }));
    const zeige = (n, faktor) => {
      s.feld("zahl").textContent = zahl(n);
      s.feld("faktor").textContent = faktor;
      const log = n > 1n ? n.toString().length - 1 + Math.log10(Number(n.toString()[0] + "." + n.toString().slice(1, 8))) : 0;
      $$("[data-ab]", s.el).forEach((m) => m.classList.toggle("erreicht", log >= +m.dataset.ab));
    };
    /** Die ersten k Faktoren als Rechnung, Ecken und Kanten in je einer Zeile */
    const rechnung = (k) => {
      const teil = (a, b) => schritte.slice(a, Math.min(b, k)).map((x) => x.plaetze * x.lagen).join(" × ");
      s.feld("ecken").textContent = teil(0, 8) || "–"; s.feld("kanten").textContent = k > 8 ? teil(8, 20) : "–";
    };
    const ende = () => { w.neu(); rechnung(20); zeige(schritte.reduce((p, x) => p * BigInt(x.plaetze * x.lagen), 1n), "43 Trillionen Stellungen"); };
    ende();
    return {
      knoepfe: { ergebnis: async () => { ende(); s.sage("Das Ergebnis: 8! · 3⁷ · 12! · 2¹¹ / 2. Wer jede Sekunde eine Stellung ansieht, braucht rund 1,4 Billionen Jahre."); } },
      film: async (lauf) => {
        w.neu();
        w.modell.cubies.forEach((c) => c.type !== "center" && c.mesh.scale.setScalar(0.001)); w.zeichne();
        let n = 1n; rechnung(0); zeige(n, "noch kein Stein eingesetzt");
        await s.erzaehle("Wir bauen den Würfel Stein für Stein zusammen und zählen bei jedem, wie viele Möglichkeiten er hat.", lauf);
        for (let i = 0; i < schritte.length; i++) {
          const x = schritte[i], c = w.modell.cubies.find((q) => q.name === x.n);
          if (i === 0) s.sage("Die erste Ecke hat 8 freie Plätze und kann dort auf 3 Arten gedreht sein: 24 Möglichkeiten.");
          if (i === 1) s.sage("Für die zweite Ecke sind noch 7 Plätze frei, wieder mal 3 Drehungen: 21. Jede davon passt zu jeder der 24 ersten, also malnehmen.");
          if (i === 7) s.sage("Die letzte Ecke hat keine Wahl mehr: Platz und Drehung stehen durch die anderen sieben fest.");
          if (i === 8) s.sage("Jetzt die Kanten: 12 freie Plätze, und jede kann normal oder gekippt sitzen.");
          if (i === 18) s.sage("Bei den letzten beiden Kanten greifen die Gesetze aus Szene 3: Ihre Plätze stehen schon fest, und nur eine darf noch wählen, ob sie gekippt ist.");
          if (i === 10) s.sage("So geht es weiter: Mit jeder Kante wird ein Platz weniger frei, aber die Gesamtzahl wächst rasant.");
          n *= BigInt(x.plaetze * x.lagen); rechnung(i + 1);
          zeige(n, `${i < 8 ? "Ecke " + (i + 1) : "Kante " + (i - 7)}: mal ${x.plaetze} ${x.plaetze === 1 ? "Platz" : "Plätze"} mal ${x.lagen} ${x.lagen === 1 ? "Lage" : "Lagen"}`);
          await verlauf(350, (t) => { c.mesh.scale.setScalar(Math.max(0.001, t)); w.zeichne(); }, lauf);
          await warte(i < 2 || i === 8 ? 4200 : i === 7 || i === 18 ? 4600 : 420, lauf);
        }
        zeige(n, "43 Trillionen Stellungen");
        await s.erzaehle("Fertig: gut 43 Trillionen Stellungen. Wer jede Sekunde eine davon ansieht, braucht rund 1,4 Billionen Jahre, etwa hundertmal so lange, wie das Universum alt ist.", lauf);
      },
    };
  });

  /* 3 – Drei Gesetze */
  new Szene("gesetze", (s) => {
    const w = s.wuerfel(0);
    // Tafel der zwölf Welten: Zeile = Rest der Eckendrehung, Spalte = Kippung und Parität
    const welten = [], besucht = new Set();
    const setzeFeld = (art, text) => { const d = document.createElement(art); d.textContent = text; s.feld("welten").appendChild(d); return d; };
    ["", "Kanten gut", "getauscht", "gekippt", "beides"].forEach((x) => setzeFeld("em", x));
    for (let i = 0; i < 12; i++) {
      if (i % 4 === 0) setzeFeld("em", ["Ecken gut", "Rest 1", "Rest 2"][i / 4]);
      welten.push(setzeFeld("span", i ? "" : "✓"));
    }
    const messe = () => {
      const g = gesetze(w.modell), rest = g.drehung % 3, kipp = g.gekippt % 2, par = g.pEcken ^ g.pKanten;
      const wort = (p) => (p ? "ungerade" : "gerade");
      const setze = (name, wert, gut, text) => { const k = s.feld(name); k.classList.toggle("verletzt", !gut); $("b", k).textContent = wert; $("small", k).textContent = text; };
      setze("drehung", g.drehung, !rest, rest ? `Rest ${rest} beim Teilen durch 3` : "durch 3 teilbar");
      setze("kippung", g.gekippt, !kipp, kipp ? "ungerade" : "gerade Zahl");
      setze("paritaet", `${wort(g.pEcken)} / ${wort(g.pKanten)}`, !par, par ? "Ecken und Kanten verschieden" : "Ecken und Kanten gleich");
      const welt = rest * 4 + kipp * 2 + par;
      besucht.add(welt);
      welten.forEach((d, i) => { d.classList.toggle("hier", i === welt); d.classList.toggle("besucht", besucht.has(i)); });
      s.feld("besucht").textContent = besucht.size;
      s.feld("urteil").textContent = welt ? "In dieser Welt ist der Würfel unlösbar." : "Lösbar: Dieser Würfel ist durch Züge erreichbar.";
      s.feld("urteil").classList.toggle("verletzt", !!welt);
      return welt;
    };
    messe();
    const SEITEN = "URFDLB";
    let letzte = "";
    const zufall = () => { let f; do f = SEITEN[Math.floor(Math.random() * 6)]; while (f === letzte); letzte = f; return G.parseAlg(f + ["", "'", "2"][Math.floor(Math.random() * 3)])[0]; };
    const mische = async (n, ms, lauf) => { for (let i = 0; i < n; i++) { await w.zug(zufall(), ms, lauf); messe(); } };
    const an = (pos) => w.modell.cubies.find((c) => gleich(c.pos, pos));
    /** Steine herausziehen, im Modell ändern, wieder einsetzen */
    const eingriff = async (steine, aendern, lauf, ms) => {
      const start = steine.map((c) => c.mesh.position.clone()), q0 = steine.map((c) => c.mesh.quaternion.clone());
      steine.forEach((c, i) => aendern(c, i));
      w.sync();
      const ziel = steine.map((c) => c.mesh.position.clone()), q1 = steine.map((c) => c.mesh.quaternion.clone());
      try {
        await verlauf(ms || 1300, (t) => {
          steine.forEach((c, i) => {
            c.mesh.position.lerpVectors(start[i], ziel[i], t).multiplyScalar(1 + 0.75 * Math.sin(Math.PI * t));
            c.mesh.quaternion.copy(q0[i]).slerp(q1[i], t);
          });
          w.zeichne();
        }, lauf);
      } finally { w.sync(); messe(); }
    };
    const TRICK = {
      ecke: (lauf, ms) => eingriff([an([1, 1, 1])], (c) => { c.rot = matMal([[0, 0, 1], [1, 0, 0], [0, 1, 0]], c.rot); }, lauf, ms),
      kante: (lauf, ms) => eingriff([an([0, 1, 1])], (c) => { c.rot = matMal([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], c.rot); }, lauf, ms),
      tausch: (lauf, ms) => eingriff([an([0, 1, 1]), an([1, 1, 0])], (c, i) => {
        const r = i ? [[0, 0, -1], [0, 1, 0], [1, 0, 0]] : [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
        c.rot = matMal(r, c.rot); c.pos = mal(r, c.pos).map((v) => v || 0);
      }, lauf, ms),
    };
    const SATZ = {
      ecke: "Eine einzelne Ecke von Hand verdreht. Das Gesetz der Eckendrehung schlägt an.",
      kante: "Eine einzelne Kante von Hand gekippt. Die Zahl der gekippten Kanten wechselt zwischen gerade und ungerade.",
      tausch: "Zwei Kanten von Hand vertauscht. Ecken und Kanten passen in ihrer Parität nicht mehr zusammen.",
    };
    const trick = async (art, lauf) => { s.sage(SATZ[art]); await TRICK[art](lauf); };
    const neu = () => { w.neu(); messe(); };
    const vonVorn = () => { besucht.clear(); neu(); };
    // Elf Eingriffe, von denen jeder in eine noch nicht besuchte Welt führt
    const RUNDGANG = ["tausch", "kante", "tausch", "ecke", "tausch", "kante", "tausch", "ecke", "tausch", "kante", "tausch"];
    const rundgang = async (lauf) => {
      vonVorn();
      s.sage("Rundgang: Jeder Eingriff von Hand führt in eine andere Welt. Tauschen und Kippen wechseln die Spalte, eine verdrehte Ecke wechselt die Zeile.");
      await warte(2500, lauf);
      for (const art of RUNDGANG) { await TRICK[art](lauf, 750); await warte(650, lauf); }
      s.sage("Alle zwölf Welten besucht: 3 Möglichkeiten für die Ecken mal 2 fürs Kippen mal 2 fürs Tauschen. Lösbar ist der Würfel nur in der mit dem Haken.");
    };
    return {
      knoepfe: {
        mischen: async (lauf) => { const vorher = messe(); await mische(20, 130, lauf); s.sage(vorher ? "20 Züge später: Die Welt ist dieselbe. Mit Drehen allein kommt man hier nicht mehr heraus." : "20 zufällige Züge, und alle drei Gesetze gelten noch."); },
        trick: async (lauf, art) => {
          const start = messe(); // die ausführlichen Sätze stimmen nur vom lösbaren Würfel aus
          if (start) { s.sage("Noch ein Eingriff …"); await TRICK[art](lauf); } else await trick(art, lauf);
          const g = besucht.size;
          if (!messe()) s.sage("Die Eingriffe heben sich auf: Der Würfel ist wieder in der lösbaren Welt.");
          else if (start) s.sage(`${{ ecke: "Ecke verdreht: Der Würfel wechselt die Zeile der Tafel.", kante: "Kante gekippt: Der Würfel wechselt die Spalte der Tafel.", tausch: "Kanten getauscht: Der Würfel wechselt die Spalte der Tafel." }[art]} Du hast ${g} von 12 Welten besucht.`);
        },
        rundgang,
        neu: async () => { vonVorn(); s.sage("Wieder gelöst. Alle drei Gesetze gelten."); },
      },
      film: async (lauf) => {
        vonVorn();
        await s.erzaehle("Drei Messgeräte beobachten den Würfel. Wir drehen wild und schauen, ob eines davon anschlägt.", lauf);
        await mische(16, 260, lauf);
        await s.erzaehle("Die Zahlen springen, aber die Regeln halten: Summe durch 3 teilbar, Kippungen gerade, beide Paritäten gleich.", lauf);
        neu();
        await s.erzaehle("Jetzt schummeln wir und nehmen den Würfel auseinander.", lauf);
        for (const art of ["ecke", "kante", "tausch"]) { await trick(art, lauf); await warte(3600, lauf); if (art !== "tausch") { neu(); await warte(500, lauf); } }
        s.sage("Wir versuchen, das durch Drehen zu reparieren …");
        await mische(16, 200, lauf);
        await s.erzaehle("Keine Chance: Der Würfel bleibt in seiner Welt. Kein Zug führt von einer Welt in eine andere, das geht nur von Hand.", lauf);
        await rundgang(lauf); await warte(6500, lauf);
        neu();
        s.sage("Deshalb ist ein zufällig zusammengesteckter Würfel nur mit der Wahrscheinlichkeit 1 zu 12 lösbar. Probier die Knöpfe selbst aus.");
      },
    };
  });

  /* 4 – Reihenfolge */
  new Szene("reihenfolge", (s) => {
    const a = s.wuerfel(0), b = s.wuerfel(1);
    const SEITE = { R: "die rechte", L: "die linke", U: "die obere", D: "die untere", F: "die vordere", B: "die hintere" };
    const wort = (z) => `${SEITE[z[0]]} Seite${z[1] === "2" ? " halb" : ""}`;
    /** Plätze, auf denen die beiden Würfel verschieden aussehen */
    const vergleiche = () => { const x = felder(a.modell), y = felder(b.modell); return new Set(Object.keys(x).filter((k) => x[k] !== y[k]).map((k) => k.split("|")[0])); };
    const markiere = (wf, folge, plaetze) => wf.neu(folge, wf.modell.cubies.filter((c) => plaetze.has(String(c.pos))).map((c) => c.name));
    const zeige = (p, q) => {
      s.feld("links").textContent = schoen(`${p} ${q}`); s.feld("rechts").textContent = schoen(`${q} ${p}`);
    };
    const paar = async (text, ms, lauf) => {
      const [p, q] = text.split(" ");
      a.neu(); b.neu(); zeige(p, q); s.feld("zahl").textContent = "–"; s.feld("text").textContent = "noch nichts gedreht";
      s.sage(`Links drehen wir erst ${wort(p)}, dann ${wort(q)}. Rechts genau umgekehrt.`);
      await warte(2200, lauf);
      await Promise.all([a.folge(`${p} ${q}`, ms, lauf), b.folge(`${q} ${p}`, ms, lauf)]);
      const plaetze = vergleiche(), n = plaetze.size;
      s.feld("zahl").textContent = n;
      s.feld("text").textContent = n ? "Stellen, an denen sich die Würfel unterscheiden" : "Unterschiede: beide Würfel sind gleich";
      if (n) { await warte(1200, lauf); markiere(a, `${p} ${q}`, plaetze); markiere(b, `${q} ${p}`, plaetze); }
      s.sage(n ? `Dieselben zwei Züge, aber ein anderes Ergebnis! Farbig sind nur die ${n} Stellen, an denen sich die beiden Würfel unterscheiden.` : "Kein Unterschied. Die beiden Seiten liegen sich gegenüber und haben keinen Stein gemeinsam, deshalb ist die Reihenfolge hier egal.");
      return n;
    };
    zeige("R", "U");
    return {
      knoepfe: { paar: (lauf, wert) => paar(wert, 650, lauf) },
      film: async (lauf) => {
        await paar("R U", 900, lauf); await warte(4500, lauf);
        await paar("R L", 900, lauf); await warte(5000, lauf);
        s.sage("Beim Rechnen mit Zahlen ist 3 mal 5 dasselbe wie 5 mal 3. Beim Würfel gilt das nicht, und genau das macht ihn schwer.");
        await warte(4500, lauf);
      },
    };
  });

  /* 5 – Alles kehrt zurück */
  new Szene("rueckkehr", (s) => {
    const w = s.wuerfel(0), leinwand = $("canvas.ma-ring", s.el), ctx = leinwand.getContext("2d");
    let daten = null, runde = 0;
    const male = () => {
      const g = leinwand.width = leinwand.height = Math.round(leinwand.clientWidth * Math.min(2, window.devicePixelRatio || 1)), r0 = g * 0.25, r1 = g * 0.48, mitte = g / 2;
      if (!daten) return;
      const n = daten.ordnung;
      ctx.lineWidth = Math.max(1, Math.min(g * 0.05, ((2 * Math.PI * r0) / n) * 0.8));
      for (let i = 1; i <= n; i++) {
        const winkel = -Math.PI / 2 + (2 * Math.PI * i) / n, voll = i <= runde;
        const laenge = voll ? r0 + (r1 - r0) * (0.06 + 0.94 * (daten.verlauf[i] / 20)) : r0 + (r1 - r0) * 0.06;
        ctx.strokeStyle = !voll ? "#d5dae3" : daten.verlauf[i] === 20 ? "#14845a" : "#e6007e";
        ctx.beginPath(); ctx.moveTo(mitte + r0 * Math.cos(winkel), mitte + r0 * Math.sin(winkel)); ctx.lineTo(mitte + laenge * Math.cos(winkel), mitte + laenge * Math.sin(winkel)); ctx.stroke();
      }
      ctx.fillStyle = "#1d2230"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `800 ${g * 0.13}px system-ui, sans-serif`; ctx.fillText(zahl(runde), mitte, mitte - g * 0.02);
      ctx.fillStyle = "#545c6e"; ctx.font = `${g * 0.042}px system-ui, sans-serif`; ctx.fillText("von " + zahl(n), mitte, mitte + g * 0.075);
    };
    new ResizeObserver(male).observe(leinwand);
    const waehle = (folge) => {
      daten = kreise(G.parseAlg(folge)); runde = 0; w.neu(); male();
      s.feld("folge").textContent = schoen(folge); s.feld("kreise").textContent = "";
      $$('[data-tu="folge"]', s.el).forEach((b) => b.setAttribute("aria-pressed", b.dataset.wert === folge));
    };
    const laufe = async (folge, lauf) => {
      waehle(folge);
      const zuege = G.parseAlg(folge), n = daten.ordnung, langsam = n < 10 ? n : 2;
      s.sage(`Wir drehen ${schoen(folge)} immer wieder${n < 10 ? "" : " (im Zeitraffer)"}. Jede Runde gibt einen Strahl. Je länger, desto mehr Steine sitzen richtig.`);
      await warte(3000, lauf);
      const einzeln = async (ms) => { for (const z of zuege) await w.zug(z, ms, lauf); runde++; male(); };
      while (runde < langsam) await einzeln(n < 10 ? 190 : 260);
      // Zeitraffer: mehrere Runden pro Bild, die letzte wieder sichtbar gedreht
      const von = runde, ziel = n - 1;
      if (runde < ziel) await verlauf(n > 500 ? 9000 : 6000, (t) => {
        const soll = Math.round(von + (ziel - von) * t);
        while (runde < soll) { w.modell.applyAll(zuege); runde++; }
        w.sync(); male();
      }, lauf);
      while (runde < n) await einzeln(260);
      const l = daten.laengen, liste = l.length > 1 ? l.slice(0, -1).join(", ") + " und " + l[l.length - 1] : String(l[0]);
      s.feld("kreise").textContent = `${zahl(daten.kgv)} ist die kleinste Zahl, die durch ${liste} teilbar ist.`;
      s.sage(`Nach ${zahl(n)} Runden wieder gelöst! Manche Steine sind alle ${l[0]} Runden zu Hause, andere erst alle ${l[l.length - 1]}. Wie bei Läufern auf verschieden langen Bahnen treffen sich alle erst jetzt.`);
    };
    waehle("R U");
    return {
      knoepfe: { folge: (lauf, wert) => laufe(wert, lauf) },
      film: async (lauf) => {
        await laufe("R U R' U'", lauf); await warte(8500, lauf);
        await laufe("R U", lauf); await warte(8500, lauf);
        await laufe("R U2 D' B D'", lauf); await warte(8500, lauf);
        s.sage("1260 Runden sind der Rekord. Keine Zugfolge braucht länger, bis der Würfel von selbst wieder gelöst ist.");
        await warte(3500, lauf);
      },
    };
  });

  /* 6 – Kommutator */
  new Szene("kommutator", (s) => {
    const w = s.wuerfel(0), X = "R' D' R", Y = "U", A = "F2";
    const inv = (t) => G.invertAlg(G.parseAlg(t)).map((m) => m.label).join(" ");
    const teile = [["X", X], ["Y", Y], ["X′", inv(X)], ["Y′", inv(Y)]], saeulen = $$(".ma-saeule", s.el);
    let bisher = [];
    const geaendert = () => beweglich(w.modell).filter((c) => !sitzt(c)).map((c) => c.name);
    const leere = () => { bisher = []; w.neu(); saeulen.forEach((e) => { $("i", e).style.height = "0"; $("b", e).textContent = ""; e.classList.remove("an"); }); s.feld("zahl").textContent = "0"; };
    const block = async (text, ms, lauf) => {
      w.neu(bisher);                         // beim Drehen alles farbig
      await w.folge(text, ms, lauf);
      bisher = bisher.concat(G.parseAlg(text));
      const n = geaendert();
      w.neu(bisher, n);                      // danach nur die veränderten Steine farbig
      s.feld("zahl").textContent = n.length;
      s.feld("wort").textContent = n.length === 1 ? "Stein sitzt falsch" : "Steine sitzen falsch";
      return n.length;
    };
    const schritt = async (i, ms, lauf) => {
      saeulen.forEach((e, k) => e.classList.toggle("an", k === i));
      const n = await block(teile[i][1], ms, lauf);
      $("i", saeulen[i]).style.height = (n / 20) * 100 + "%"; $("b", saeulen[i]).textContent = n;
      return n;
    };
    teile.forEach(([, t], i) => { $("code", saeulen[i]).textContent = schoen(t); });
    const kurz = async (lauf, ms) => { leere(); for (let i = 0; i < 4; i++) { await schritt(i, ms, lauf); await warte(500, lauf); } };
    return {
      knoepfe: {
        ganz: async (lauf) => { s.sage("Hin, oben drehen, zurück, oben zurückdrehen …"); await kurz(lauf, 330); s.sage("Übrig bleiben drei Ecken. Die anderen 17 Steine sitzen wieder richtig."); },
        woanders: async (lauf) => {
          leere(); s.sage("Derselbe Trick für andere Ecken: Wir drehen vorher die vordere Seite halb herum, machen die vier Schritte und drehen sie wieder zurück.");
          await warte(3500, lauf);
          await block(A, 400, lauf); await warte(500, lauf);
          for (const [, t] of teile) await block(t, 380, lauf);
          await warte(500, lauf);
          const n = await block(inv(A), 400, lauf);
          s.sage(`Wieder sitzen nur ${n} Ecken falsch, aber an anderen Plätzen. So lässt sich ein einziger Trick überall am Würfel einsetzen.`);
        },
      },
      film: async (lauf) => {
        leere();
        await s.erzaehle("Das Problem kurz vor Schluss: Fast alles ist gelöst, aber jeder Zug bringt acht Steine durcheinander. Dieser Trick aus vier Schritten hilft.", lauf);
        s.sage("Schritt 1: Wir holen vorne rechts eine Ecke aus der oberen Ebene nach unten. Oben ist nur dieser eine Platz verändert, unten herrscht Chaos.");
        await schritt(0, 750, lauf); await warte(5000, lauf);
        s.sage("Schritt 2: Wir drehen die obere Ebene weiter. An dem Platz vorne rechts steht jetzt eine andere Ecke.");
        await schritt(1, 750, lauf); await warte(4600, lauf);
        s.sage("Schritt 3: Schritt 1 rückwärts. Unten stimmt alles wieder, bis auf eine Ecke: Dort ist jetzt die andere gelandet.");
        await schritt(2, 750, lauf); await warte(5000, lauf);
        s.sage("Schritt 4: Wir drehen die obere Ebene zurück …");
        const n = await schritt(3, 750, lauf);
        await s.erzaehle(`… und 17 Steine sitzen wieder richtig. Nur ${n} Ecken haben im Kreis die Plätze getauscht. Viele Schritte beim Lösen beruhen auf diesem Trick.`, lauf);
      },
    };
  });

  /* 7 – God's Number: 1000 Würfel, und wie viele davon mit n Zügen lösbar sind.
     Anzahl der Stellungen je Abstand: cube20.org, ab 16 Zügen geschätzt */
  new Szene("gods-number", (s) => {
    const ANZAHL = [1, 18, 243, 3240, 43239, 574908, 7618438, 100803036, 1332343288, 17596479795, 232248063316, 3063288809012, 40374425656248, 531653418284628, 6989320578825358, 91365146187124313, 1.1e18, 1.2e19, 2.9e19, 1.5e18, 4.9e8];
    const summe = ANZAHL.reduce((a, b) => a + b, 0);
    const geloest = ANZAHL.map((_, i) => Math.round((ANZAHL.slice(0, i + 1).reduce((a, b) => a + b, 0) / summe) * 1000));
    // Der Superflip hebt sich selbst auf: Dieselben 20 Züge erzeugen und lösen ihn. Kürzer geht es nicht,
    // deshalb fehlen nach n Zügen dieser Lösung immer genau 20 - n Züge.
    const LOESUNG = G.parseAlg("U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2");
    const w = s.wuerfel(0), leinwand = $("canvas.ma-punkte", s.el), ctx = leinwand.getContext("2d"), regler = $("input", s.el);
    // feste, gemischte Reihenfolge der 1000 Punkte
    const platz = [...Array(1000).keys()]; let z = 7;
    for (let i = 999; i > 0; i--) { z = (z * 16807) % 2147483647; const j = z % (i + 1); [platz[i], platz[j]] = [platz[j], platz[i]]; }
    const zuege = (n) => `${n} ${n === 1 ? "Zug" : "Züge"}`;
    let stufe = 0;
    const male = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), b = (leinwand.width = Math.round(leinwand.clientWidth * dpr)), k = b / 40;
      leinwand.height = Math.round(k * 25);
      platz.forEach((p, i) => {
        ctx.fillStyle = i < geloest[stufe] ? "#14845a" : "#d5dae3";
        ctx.beginPath(); ctx.arc((p % 40 + 0.5) * k, (Math.floor(p / 40) + 0.5) * k, k * 0.36, 0, 7); ctx.fill();
      });
    };
    const zeige = (n) => {
      stufe = n; regler.value = n; male();
      regler.setAttribute("aria-valuetext", zuege(n));
      s.feld("zuege").textContent = n;
      s.feld("anzahl").textContent = geloest[n];
      s.feld("rest").textContent = n === 20 ? "gelöst!" : `noch ${zuege(20 - n)}`;
    };
    const stelle = (n) => { w.neu(LOESUNG.concat(LOESUNG.slice(0, n))); zeige(n); };
    const weiter = async (ms, lauf) => { await w.zug(LOESUNG[stufe], ms, lauf); zeige(stufe + 1); };
    const satz = (n) => n === 0 ? "0 Züge erlaubt: Alle 1000 Würfel bleiben verdreht."
      : n < 15 ? `Höchstens ${zuege(n)} erlaubt: Von den 1000 Würfeln ist damit noch keiner lösbar.`
      : n < 19 ? `Höchstens ${n} Züge erlaubt: Damit sind ${geloest[n]} von 1000 Würfeln lösbar.`
      : n === 19 ? "Höchstens 19 Züge erlaubt: Alle 1000 sind lösbar. Nur der besonders schwere Würfel ist noch nicht fertig."
      : "Höchstens 20 Züge erlaubt: Jetzt ist jeder Würfel lösbar, auch der schwerste.";
    new ResizeObserver(male).observe(leinwand);
    stelle(0);
    regler.addEventListener("input", () => { filmStoppen(); s.halt(); stelle(+regler.value); s.sage(satz(stufe)); });

    const beispiel = async (lauf) => {
      zeige(0); w.neu(); s.feld("rest").textContent = "gelöst";
      s.sage("Zuerst ein einfaches Beispiel: Wir verdrehen einen gelösten Würfel mit drei Zügen.");
      await warte(2200, lauf);
      let n = 0;
      await w.folge("R U F", 700, lauf, () => { s.feld("rest").textContent = `noch ${zuege(++n)}`; });
      await warte(900, lauf);
      s.sage("Wer den kürzesten Weg kennt, löst ihn mit drei Zügen: dieselben Züge rückwärts.");
      await warte(2000, lauf);
      await w.folge("F' U' R'", 900, lauf, () => { n--; s.feld("rest").textContent = n ? `noch ${zuege(n)}` : "gelöst!"; });
      await warte(1500, lauf);
    };
    return {
      knoepfe: {
        beispiel: async (lauf) => {
          await beispiel(lauf);
          s.sage("Genauso hat jeder verdrehte Würfel einen kürzesten Weg. Die Frage ist nur: Wie lang kann der höchstens sein?");
          await warte(5000, lauf); stelle(0);
        },
        anfang: async () => { stelle(0); s.sage("Zieh den Regler: Wie viele Züge braucht es, bis alle Punkte grün sind?"); },
      },
      film: async (lauf) => {
        await beispiel(lauf);
        await s.erzaehle("Jeder verdrehte Würfel hat so einen kürzesten Weg. Aber wie lang ist der höchstens? Das testen wir.", lauf);
        stelle(0);
        await s.erzaehle("Jeder Punkt ist ein zufällig verdrehter Würfel, 1000 Stück. Grau heißt: noch nicht lösbar. Grün heißt: lösbar.", lauf);
        await s.erzaehle("Der große Würfel ist ein besonders schwerer Fall. Ihn lösen wir nebenbei mit, Zug für Zug auf dem kürzesten Weg.", lauf);
        s.sage("Wir erlauben erst einen Zug, dann zwei, dann drei … Alle Punkte bleiben grau: So wenige Züge reichen für keinen der 1000.");
        while (stufe < 14) { await weiter(550, lauf); await warte(350, lauf); }
        await s.erzaehle("14 Züge, und immer noch alles grau! Zufällig verdrehte Würfel liegen fast nie näher am Ziel.", lauf);
        for (const text of [
          "15 Züge: Die ersten 2 von 1000 Würfeln sind lösbar.",
          `16 Züge: ${geloest[16]} von 1000.`,
          `17 Züge: ${geloest[17]}, also knapp ein Drittel.`,
          `18 Züge: ${geloest[18]} von 1000! Für die meisten Würfel sind 17 oder 18 Züge der kürzeste Weg.`,
          "19 Züge: Alle 1000 sind lösbar. Sind wir fertig? Nein, dem großen Würfel fehlt noch ein Zug.",
        ]) { s.sage(text); await weiter(700, lauf); await warte(1500 + text.length * 40, lauf); }
        await s.erzaehle("So schwere Würfel gibt es, aber sie sind extrem selten: ungefähr einer von 90 Milliarden.", lauf);
        s.sage("Der 20. Zug …");
        await weiter(1100, lauf); await warte(900, lauf);
        await s.erzaehle("… und auch er ist gelöst. 20 Züge reichen für jeden verdrehten Würfel, und für manche braucht man wirklich alle 20.", lauf);
        s.sage("Diese 20 heißt God’s Number: So viele Züge bräuchte ein allwissender Spieler höchstens. Bewiesen wurde das im Juli 2010 mit viel Rechenzeit.");
        await warte(6500, lauf);
      },
    };
  });

  /* ---------- Film: alle Szenen nacheinander ---------- */

  const leiste = $(".ma-filmleiste"), filmknopf = $("#film-start");
  function filmStoppen() {
    if (!film) return;
    film.ende = true;
    if (film.kind) film.kind.ende = true;
    film = null;
    leiste.hidden = true;
    filmknopf.textContent = "▶ Film starten";
  }
  async function filmStarten() {
    const lauf = (film = { ende: false });
    szenen.forEach((s) => s.halt());
    leiste.hidden = false;
    filmknopf.textContent = "■ Film anhalten";
    try {
      for (let i = 0; i < szenen.length; i++) {
        const s = szenen[i];
        $("span", leiste).textContent = `Szene ${i + 1} von ${szenen.length}: ${s.el.dataset.kurz}`;
        s.bereit();
        const karte = $(".ma-karte", s.el);
        karte.scrollIntoView({ behavior: RUHIG ? "instant" : "smooth", block: karte.offsetHeight > window.innerHeight - 80 ? "start" : "center" });
        await warte(1100, lauf);
        if (!(await s.starte(s.teile.film, true, lauf))) break;
        await warte(1800, lauf);
      }
    } catch (e) { if (e !== STOPP) throw e; }
    if (film === lauf) filmStoppen();
  }
  filmknopf.addEventListener("click", () => (film ? filmStoppen() : filmStarten()));
  $("button", leiste).addEventListener("click", filmStoppen);

  window.MatheSeite = { gesetze, kreise, neuesModell, szenen }; // für Tests
})();
