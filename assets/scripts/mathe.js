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
        s.sage("Jeder Zug bewegt genau vier Ecken und vier Kanten. Eine Ecke landet dabei immer auf einem Eckenplatz, eine Kante immer auf einem Kantenplatz.");
        await w.folge("R U F' L2 B' D", 650, lauf);
        await warte(1500, lauf);
        await w.folge("D' B L2 F U' R'", 260, lauf);
        s.sage("Merke: 20 Steine bewegen sich, 8 Ecken und 12 Kanten. Alles Weitere ist die Frage, wo sie liegen und wie sie gedreht sind.");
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
      s.feld("balken").style.width = (log / 20) * 100 + "%";
      $$("[data-ab]", s.el).forEach((m) => m.classList.toggle("erreicht", log >= +m.dataset.ab));
    };
    const ende = () => { w.neu(); zeige(schritte.reduce((p, x) => p * BigInt(x.plaetze * x.lagen), 1n), "43 Trillionen Stellungen"); };
    ende();
    return {
      knoepfe: { ergebnis: async () => { ende(); s.sage("Das Ergebnis: 8! · 3⁷ · 12! · 2¹¹ / 2. Wer jede Sekunde eine Stellung ansieht, braucht rund 1,4 Billionen Jahre."); } },
      film: async (lauf) => {
        w.neu();
        w.modell.cubies.forEach((c) => c.type !== "center" && c.mesh.scale.setScalar(0.001)); w.zeichne();
        let n = 1n; zeige(n, "noch kein Stein eingesetzt");
        await s.erzaehle("Wir bauen den Würfel Stein für Stein zusammen und zählen bei jedem, wie viele Möglichkeiten er hat.", lauf);
        for (let i = 0; i < schritte.length; i++) {
          const x = schritte[i], c = w.modell.cubies.find((q) => q.name === x.n);
          if (i === 0) s.sage("Die erste Ecke hat 8 freie Plätze und kann dort auf 3 Arten gedreht sein: 24 Möglichkeiten.");
          if (i === 1) s.sage("Für die zweite Ecke sind noch 7 Plätze frei. Die Möglichkeiten werden malgenommen.");
          if (i === 7) s.sage("Die letzte Ecke hat keine Wahl mehr: Platz und Drehung stehen durch die anderen sieben fest.");
          if (i === 8) s.sage("Jetzt die Kanten: 12 freie Plätze, und jede kann normal oder gekippt sitzen.");
          if (i === 18) s.sage("Bei den letzten beiden Kanten greifen die Gesetze aus Szene 3: Ihre Plätze stehen schon fest, und nur eine darf noch wählen, ob sie gekippt ist.");
          n *= BigInt(x.plaetze * x.lagen);
          zeige(n, `${i < 8 ? "Ecke " + (i + 1) : "Kante " + (i - 7)}: mal ${x.plaetze} ${x.plaetze === 1 ? "Platz" : "Plätze"} mal ${x.lagen} ${x.lagen === 1 ? "Lage" : "Lagen"}`);
          await verlauf(350, (t) => { c.mesh.scale.setScalar(Math.max(0.001, t)); w.zeichne(); }, lauf);
          await warte(i < 2 || i === 8 ? 3600 : i === 7 || i === 18 ? 4600 : 420, lauf);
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
    const vergleiche = () => { const x = felder(a.modell), y = felder(b.modell); return Object.keys(x).filter((k) => x[k] !== y[k]).length; };
    const zeige = (p, q) => {
      s.feld("links").textContent = schoen(`${p} ${q}`); s.feld("rechts").textContent = schoen(`${q} ${p}`);
    };
    const paar = async (text, ms, lauf) => {
      const [p, q] = text.split(" ");
      a.neu(); b.neu(); zeige(p, q); s.feld("zahl").textContent = "–"; s.feld("text").textContent = "noch nichts gedreht";
      s.sage(`Links erst ${p}, dann ${q}. Rechts umgekehrt.`);
      await warte(700, lauf);
      await Promise.all([a.folge(`${p} ${q}`, ms, lauf), b.folge(`${q} ${p}`, ms, lauf)]);
      const n = vergleiche();
      s.feld("zahl").textContent = n;
      s.feld("text").textContent = n ? "von 54 Feldern sind verschieden" : "Felder verschieden: beide Würfel sind gleich";
      s.sage(n ? `Dieselben zwei Züge, andere Reihenfolge, anderes Ergebnis: ${n} Felder unterscheiden sich.` : `${p} und ${q} liegen sich gegenüber und berühren keinen gemeinsamen Stein. Hier ist die Reihenfolge egal.`);
      return n;
    };
    zeige("R", "U");
    return {
      knoepfe: { paar: (lauf, wert) => paar(wert, 650, lauf) },
      film: async (lauf) => {
        await paar("R U", 900, lauf); await warte(4500, lauf);
        await paar("R L", 900, lauf); await warte(5000, lauf);
        s.sage("Beim Rechnen mit Zahlen ist 3 mal 5 dasselbe wie 5 mal 3. Beim Würfel gilt das nicht, und genau das macht ihn schwer. Mathematiker sagen: Die Gruppe ist nicht kommutativ.");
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
      s.sage(`Wir wiederholen ${schoen(folge)} immer wieder. Die Strahlen zeigen, wie viele der 20 Steine nach jeder Runde richtig sitzen.`);
      await warte(1200, lauf);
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
      s.feld("kreise").textContent = `Kreislängen: ${liste}. Kleinstes gemeinsames Vielfaches: ${zahl(daten.kgv)}`;
      s.sage(`Nach ${zahl(n)} Runden ist der Würfel wieder gelöst. Jeder Stein läuft in seinem eigenen Kreis; erst nach ${zahl(daten.kgv)} Runden sind alle gleichzeitig zu Hause.`);
    };
    waehle("R U");
    return {
      knoepfe: { folge: (lauf, wert) => laufe(wert, lauf) },
      film: async (lauf) => {
        await laufe("R U R' U'", lauf); await warte(4800, lauf);
        await laufe("R U", lauf); await warte(5500, lauf);
        await laufe("R U2 D' B D'", lauf); await warte(5000, lauf);
        s.sage("1260 ist der Rekord: Keine Zugfolge braucht mehr Wiederholungen, bis alles zurückkehrt.");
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
        ganz: async (lauf) => { s.sage("X, Y, X rückwärts, Y rückwärts …"); await kurz(lauf, 330); s.sage("Übrig bleiben drei Ecken. Alle anderen 17 Steine sitzen wieder richtig."); },
        woanders: async (lauf) => {
          leere(); s.sage(`Erst ${A}, dann der ganze Kommutator, dann ${A} rückgängig.`);
          await block(A, 400, lauf); await warte(500, lauf);
          for (let i = 0; i < 4; i++) await schritt(i, 280, lauf);
          saeulen.forEach((e) => e.classList.remove("an"));
          const n = await block(inv(A), 400, lauf);
          s.sage(`Wieder sind es nur ${n} Ecken, aber andere als vorher. Das ist die Konjugation A X A′: gleiche Wirkung, anderer Ort.`);
        },
      },
      film: async (lauf) => {
        leere();
        await s.erzaehle("Wie ändert man nur wenige Steine, wenn jeder Zug gleich acht bewegt? Mit einem Trick: hin, her und beides wieder zurück.", lauf);
        s.sage(`X ist die Folge ${schoen(X)}. Sie holt vorne rechts eine Ecke aus der oberen Ebene. Der Rest der oberen Ebene bleibt heil.`);
        await schritt(0, 750, lauf); await warte(3800, lauf);
        s.sage("Y dreht die obere Ebene weiter. Jetzt steht dort, wo vorher die eine Ecke war, eine andere.");
        await schritt(1, 750, lauf); await warte(3800, lauf);
        s.sage("X rückwärts räumt unten wieder auf, setzt die geholte Ecke aber an den falschen Platz.");
        await schritt(2, 750, lauf); await warte(3800, lauf);
        s.sage("Y rückwärts dreht die obere Ebene zurück …");
        const n = await schritt(3, 750, lauf);
        await s.erzaehle(`… und fast alles ist wieder heil. Nur ${n} Ecken haben im Kreis die Plätze getauscht. Auf diesem Gedanken beruhen viele Lösungsschritte.`, lauf);
      },
    };
  });

  /* 7 – God's Number. Zahlen: cube20.org, ab 16 Zügen geschätzt */
  new Szene("gods-number", (s) => {
    const ANZAHL = [1, 18, 243, 3240, 43239, 574908, 7618438, 100803036, 1332343288, 17596479795, 232248063316, 3063288809012, 40374425656248, 531653418284628, 6989320578825358, 91365146187124313, 1.1e18, 1.2e19, 2.9e19, 1.5e18, 4.9e8];
    const EXAKT = ["1", "18", "243", "3240", "43239", "574908", "7618438", "100803036", "1332343288", "17596479795", "232248063316", "3063288809012", "40374425656248", "531653418284628", "6989320578825358", "91365146187124313"];
    const WORT = { 16: "etwa 1,1 Trillionen", 17: "etwa 12 Trillionen", 18: "etwa 29 Trillionen", 19: "etwa 1,5 Trillionen", 20: "etwa 490 Millionen" };
    const SUPERFLIP = "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2";
    const summe = ANZAHL.reduce((a, b) => a + b, 0), bis = ANZAHL.map((_, i) => ANZAHL.slice(0, i + 1).reduce((a, b) => a + b, 0) / summe);
    const w = s.wuerfel(0), leinwand = $("canvas.ma-punkte", s.el), ctx = leinwand.getContext("2d"), regler = $("input", s.el);
    // feste, gemischte Reihenfolge der 1000 Punkte
    const platz = [...Array(1000).keys()]; let z = 7;
    for (let i = 999; i > 0; i--) { z = (z * 16807) % 2147483647; const j = z % (i + 1); [platz[i], platz[j]] = [platz[j], platz[i]]; }
    const ZUEGE = G.parseAlg(SUPERFLIP);
    // Säulen: logarithmisch, die Höhe entspricht der Zahl der Stellen von ANZAHL
    const saeulen = ANZAHL.map((a) => {
      const e = document.createElement("i");
      e.style.setProperty("--h", (6 + (Math.log10(a) / 19.5) * 94) + "%");
      s.feld("saeulen").appendChild(e);
      return e;
    });
    let stufe = 0;
    const male = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), b = (leinwand.width = Math.round(leinwand.clientWidth * dpr)), k = b / 50;
      leinwand.height = Math.round(k * 20);
      const alt = stufe ? Math.round(bis[stufe - 1] * 1000) : 0, neu = Math.round(bis[stufe] * 1000);
      platz.forEach((p, i) => {
        ctx.fillStyle = i < alt ? "#1d2230" : i < neu ? "#e6007e" : "#dde1e9";
        ctx.beginPath(); ctx.arc((p % 50 + 0.5) * k, (Math.floor(p / 50) + 0.5) * k, k * 0.34, 0, 7); ctx.fill();
      });
    };
    const zeige = (n) => {
      stufe = n; regler.value = n; male();
      saeulen.forEach((e, i) => { e.classList.toggle("da", i <= n); e.classList.toggle("jetzt", i === n); });
      s.feld("flip").textContent = `${n} ${n === 1 ? "Zug" : "Züge"}`;
      s.feld("zuege").textContent = n; regler.setAttribute("aria-valuetext", n + " Züge");
      s.feld("neu").textContent = WORT[n] || zahl(EXAKT[n]);
      const p = bis[n] * 100;
      s.feld("anteil").textContent = n === 20 ? "100 %" : n === 19 ? "fast 100 %" : p < 0.01 ? "unter 0,01 %" : (n > 15 ? "etwa " : "") + p.toLocaleString("de-DE", { maximumFractionDigits: p < 1 ? 2 : 0 }) + " %";
    };
    new ResizeObserver(male).observe(leinwand);
    zeige(0);
    regler.addEventListener("input", () => { filmStoppen(); s.halt(); w.neu(ZUEGE.slice(0, +regler.value)); zeige(+regler.value);
      s.sage(stufe ? `Dieser Würfel ist genau ${stufe} ${stufe === 1 ? "Zug" : "Züge"} vom Ziel entfernt.` : "Der gelöste Würfel: 0 Züge vom Ziel entfernt.");
    });
    /* Der Würfel geht den kürzesten Weg zum Superflip mit. Weil dieser Weg mit 20 Zügen optimal ist,
       ist der Würfel nach n Zügen auch wirklich genau n Züge vom Ziel entfernt. */
    const weiter = async (ms, lauf) => { await w.zug(ZUEGE[stufe], ms, lauf); zeige(stufe + 1); };
    const zurueck = async (ms, lauf) => { await w.zug(G.invertAlg([ZUEGE[stufe - 1]])[0], ms, lauf); zeige(stufe - 1); };
    const aufStufe = () => w.neu(ZUEGE.slice(0, stufe)); // nach einem abgebrochenen Durchlauf
    return {
      knoepfe: {
        superflip: async (lauf) => {
          aufStufe(); s.sage("Zug für Zug zum Superflip, der Stellung mit zwölf gekippten Kanten …");
          while (stufe < 20) await weiter(330, lauf);
          s.sage("Der Superflip: Alle Steine sitzen am richtigen Platz, aber jede der zwölf Kanten ist gekippt. Kürzer als mit 20 Zügen lässt er sich nicht lösen.");
        },
        loesen: async (lauf) => {
          aufStufe(); s.sage("Und auf dem kürzesten Weg zurück …");
          while (stufe > 0) await zurueck(330, lauf);
          s.sage("Gelöst. Kein Würfel der Welt braucht dafür mehr als 20 Züge.");
        },
      },
      film: async (lauf) => {
        const SAETZE = {
          1: "Ein Zug: 18 Stellungen. Der Würfel entfernt sich jetzt Zug für Zug vom Ziel, und die Säulen zählen mit.",
          5: "Jeder weitere Zug bringt ungefähr dreizehnmal so viele neue Stellungen wie der vorige.",
          10: "10 Züge: 232 Milliarden neue Stellungen. Trotzdem ist unten noch kein einziger Punkt gefärbt, so riesig ist das Ganze.",
          15: "Nach 15 Zügen leuchten endlich die ersten zwei von tausend Punkten. Jetzt geht es schnell.",
          17: "17 Züge: knapp ein Drittel ist erreicht.",
          18: "18 Züge: Auf einen Schlag ist fast alles erreicht. Die meisten verdrehten Würfel sind genau 18 Züge vom Ziel entfernt.",
          19: "19 Züge: Es fehlt nur noch ein winziger Rest.",
        };
        w.neu(); zeige(0);
        s.sage("Wie weit kann ein Würfel vom Ziel entfernt sein? Wir starten gelöst und gehen nach außen.");
        await warte(3200, lauf);
        while (stufe < 20) {
          if (SAETZE[stufe + 1]) s.sage(SAETZE[stufe + 1]);
          await weiter(550, lauf);
          await warte(SAETZE[stufe] ? 900 + SAETZE[stufe].length * 35 : 450, lauf);
        }
        await s.erzaehle("Bei 20 ist Schluss. Nur etwa 490 Millionen Stellungen brauchen wirklich 20 Züge, ungefähr eine von 90 Milliarden.", lauf);
        await s.erzaehle("Eine davon siehst du gerade: den Superflip. Alle Steine sitzen am richtigen Platz, aber jede der zwölf Kanten ist gekippt.", lauf);
        s.sage("Mehr als 20 Züge braucht keine einzige Stellung. Das ist God’s Number, bewiesen im Juli 2010.");
        await warte(4000, lauf);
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
