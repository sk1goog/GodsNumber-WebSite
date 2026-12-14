// Solver 2027 – liest daten/dashboard.json (Export von `godsnumber dashboard`)
// und füllt Statuskasten, Stufenleiter und Verlaufsdiagramme.
// Neue Zahlen online bringen: Befehl ausführen, dashboard.json nach daten/ hochladen.

(function () {
    "use strict";

    const QUELLE = "daten/dashboard.json";

    // Die Hauptmessung je Version (Gegenproben und Zusatzläufe bleiben im Bericht)
    const VERSIONEN = [
        { label: "v1.0-grundlage", kurz: "v1.0", name: "Grundlage", achse: "Start" },
        { label: "v2.0-drehungen", kurz: "v2.0", name: "Drehungen", achse: "Drehen" },
        { label: "v3.0-zusammenfassen", kurz: "v3.0", name: "Zusammenfassen", achse: "Kürzen" },
        { label: "v4.0-erkunden", kurz: "v4.0", name: "Erkunden" },
        // v5.0 misst bis Stufe 3, die Zeile „gesamt“ ist darum nicht vergleichbar.
        // Werte bis zur ersten Ebene (Stufe 1 + 2) aus messungen/2026-12-04_v5.0-kurzsuche.csv.
        { label: "v5.0-kurzsuche", kurz: "v5.0", name: "Kurzsuche", achse: "4 Züge",
          bisErsteEbene: { quote: 0.87, median: 26, mittel: 25.7, min: 17, max: 33, anzahl: 100 } },
        // Ebenso v6.0 (misst bis Stufe 4), aus messungen/2026-12-12_v6.0-kurzsuche-6.csv.
        { label: "v6.0-kurzsuche-6", kurz: "v6.0", name: "Schnelle Kurzsuche", achse: "6 Züge",
          bisErsteEbene: { quote: 1, median: 25, mittel: 25.4, min: 16, max: 33, anzahl: 100 } },
        // Ebenso v7.0 (misst bis Stufe 7), aus messungen/2026-12-13_v7.0-kurzsuche-8.csv.
        // Stufe 8 wurde extra gemessen, auf einer Kopie der Datenbank mit 500 anderen Stellungen.
        { label: "v7.0-kurzsuche-8", kurz: "v7.0", name: "Kurzsuche bis 8 Züge", achse: "8 Züge",
          ganzGeloest: "v7.0-bis-stufe-8-kurzsuche-8",
          bisErsteEbene: { quote: 1, median: 25.5, mittel: 25.4, min: 16, max: 33, anzahl: 100 } },
    ];

    const prozent = (q, stellen = 0) =>
        (q * 100).toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen }) + " %";
    const zahl = (z, stellen = 0) =>
        z.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
    const datum = (iso) =>
        new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

    function el(tag, attrs = {}, kinder = []) {
        const e = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (k === "text") e.textContent = v;
            else e.setAttribute(k, v);
        }
        for (const k of [].concat(kinder)) e.append(k);
        return e;
    }

    // ---------- Stufenleiter zum Aufklappen ----------

    // Fertige Steine je Stufe (wie in konfiguration.toml des Lösers) und Erklärung.
    // Bei „zwei/vier/sechs Steine“ ist egal, welche es sind – das Bild zeigt ein Beispiel.
    const STUFEN_INFO = {
        1: { neu: "DR DF DL DB",
             text: "Die vier weißen Kantensteine sitzen unten an ihrem Platz. Auch ihre zweite Farbe passt zur jeweiligen Seite." },
        2: { neu: "DFR DLF DBL DRB",
             text: "Zum Kreuz kommen die vier weißen Ecken. Damit ist die unterste Ebene komplett." },
        3: { neu: "FR FL", beispiel: true,
             text: "In der mittleren Ebene sitzen zwei der vier Kantensteine richtig. Welche zwei es sind, ist egal." },
        4: { neu: "BL BR",
             text: "Alle vier Kantensteine der mittleren Ebene sitzen. Die unteren zwei Ebenen sind fertig." },
        5: { neu: "UF URF", beispiel: true,
             text: "Jetzt kommt die oberste Ebene mit ihren acht gelben Steinen, vier Kanten und vier Ecken. Zwei davon sitzen richtig, egal welche." },
        6: { neu: "UR UFL", beispiel: true,
             text: "Vier der acht gelben Steine sitzen richtig, egal welche." },
        7: { neu: "UL UB", beispiel: true,
             text: "Sechs der acht gelben Steine sitzen richtig, egal welche. Nur zwei fehlen noch." },
        8: { neu: "ULB UBR",
             text: "Auch die letzten beiden Steine sitzen. Der Würfel ist gelöst." },
    };
    const FARBEN = { U: "#f7d038", D: "#ffffff", F: "#2e9e5b", B: "#2a6fb0", R: "#f28c28", L: "#cf3a3a" };
    const steinId = (name) => [...name].sort().join("");

    // Würfel schräg von oben: einmal mit Gelb oben (Seiten U, F, R), einmal umgedreht mit Weiß oben
    // (Seiten D, L, B). Zusammen sind so alle sechs Seiten zu sehen. Fertige Steine farbig, Rest grau.
    function wuerfel(fertig, umgedreht, beschriftung) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "-2.75 -3.15 5.5 6.3");
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", beschriftung);
        const punkt = ([x, y, z]) => `${((x - z) * 0.866).toFixed(3)},${((x + z) * 0.5 - y).toFixed(3)}`;
        const r = 0.46; // halbe Aufkleberbreite
        const ecken = [[-r, -r], [r, -r], [r, r], [-r, r]];
        const [oben, links, rechts] = umgedreht ? ["D", "L", "B"] : ["U", "F", "R"];
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
            const flaechen = [
                [oben, [a, 1, b], ecken.map(([i, j]) => [a + i, 1.5, b + j])],
                [links, [a, b, 1], ecken.map(([i, j]) => [a + i, b + j, 1.5])],
                [rechts, [1, a, b], ecken.map(([i, j]) => [1.5, a + i, b + j])],
            ];
            for (const [seite, platz, rand] of flaechen) {
                // Platz im Bild → Platz am Würfel (x: L/R, y: D/U, z: B/F)
                const [x, y, z] = umgedreht ? [-platz[2], -platz[1], -platz[0]] : platz;
                const stein = (x ? (x > 0 ? "R" : "L") : "") + (y ? (y > 0 ? "U" : "D") : "") + (z ? (z > 0 ? "F" : "B") : "");
                const farbig = stein.length === 1 || fertig.has(steinId(stein)); // Mittelsteine sitzen immer
                const e = document.createElementNS(ns, "polygon");
                e.setAttribute("points", rand.map(punkt).join(" "));
                e.setAttribute("fill", farbig ? FARBEN[seite] : "#d5dade");
                svg.append(e);
            }
        }
        return svg;
    }

    function stufenfeld(d, st) {
        const info = STUFEN_INFO[st.nummer];
        const fertig = new Set();
        for (let n = 1; n <= st.nummer; n++) STUFEN_INFO[n].neu.split(" ").forEach((x) => fertig.add(steinId(x)));

        const bild = (umgedreht) => el("figure", { class: "gn-wuerfel" }, [
            wuerfel(fertig, umgedreht, `Würfel nach Stufe ${st.nummer}, ${umgedreht ? "umgedreht, Weiß oben" : "Gelb oben"}`),
            el("figcaption", { class: "gn-leise", text: umgedreht ? "umgedreht" : "Gelb oben" }),
        ]);

        const version = VERSIONEN[VERSIONEN.length - 1];
        const m = d.messungen.find((x) => x.label === version.label && x.stufe === String(st.nummer));
        const text = el("div", { class: "gn-stufenfeld-text" }, [
            el("h4", { class: "h6 mb-1", text: `Stufe ${st.nummer}: ${st.name}` }),
            el("p", { class: "mb-2", text: info.text }),
        ]);
        const ganz = st.nummer === 8 && version.ganzGeloest
            && d.messungen.find((x) => x.label === version.ganzGeloest && x.stufe === "gesamt");
        if (ganz && ganz.quote > 0) {
            text.append(el("p", { class: "mb-2" }, [
                document.createTextNode("In einer Zusatzmessung waren "),
                el("strong", { text: `${Math.round(ganz.quote * ganz.anzahl)} von ${ganz.anzahl} Würfeln` }),
                document.createTextNode(" ganz gelöst, im Median mit "),
                el("strong", { text: `${zahl(ganz.zuege_median, ganz.zuege_median % 1 ? 1 : 0)} Zügen` }),
                document.createTextNode(` (${version.kurz}). Trainiert hat der Löser diese Stufe noch nicht.`),
            ]));
        } else if (m && m.quote > 0) {
            text.append(el("p", { class: "mb-2" }, [
                el("strong", { text: prozent(m.quote) }),
                document.createTextNode(` der ${m.anzahl} Test-Stellungen kommen bis hierher. Für diese Stufe braucht der Löser im Median `),
                el("strong", { text: `${zahl(m.zuege_median, m.zuege_median % 1 ? 1 : 0)} ${m.zuege_median === 1 ? "Zug" : "Züge"}` }),
                document.createTextNode(` (${version.kurz}).`),
            ]));
        } else {
            text.append(el("p", { class: "mb-2", text: "So weit ist der Löser noch nicht gekommen." }));
        }
        text.append(el("p", { class: "gn-leise mb-0",
            text: "Farbig: fertig. Grau: noch beliebig." + (info.beispiel ? " Das Bild zeigt ein Beispiel." : "") }));

        return [el("div", { class: "gn-wuerfelpaar" }, [bild(false), bild(true)]), text];
    }

    let feldNr = 0;

    function stufenleiter(d, s, kompakt) {
        const id = `gn-stufenfeld-${++feldNr}`;
        const leiter = el("div", { class: "gn-leiter", role: "group", "aria-label": "Stufenleiter" });
        const feld = el("div", { class: "gn-stufenfeld", id, "aria-live": "polite" });
        const knoepfe = new Map();
        let offen = null;

        function zeige(nummer) {
            offen = nummer;
            for (const [n, k] of knoepfe) k.setAttribute("aria-expanded", String(n === nummer));
            feld.hidden = nummer === null;
            feld.replaceChildren(...(nummer === null ? [] : stufenfeld(d, d.stufen.find((x) => x.nummer === nummer))));
        }

        for (const st of d.stufen) {
            const zeichen = st.status === "erreicht" ? "✓ " : "";
            const knopf = el("button", { type: "button", class: `gn-stufe ${st.status}`, "aria-controls": id }, [
                el("b", { text: zeichen + st.nummer }),
                document.createTextNode(st.name),
            ]);
            knopf.addEventListener("click", () => zeige(offen === st.nummer ? null : st.nummer));
            knoepfe.set(st.nummer, knopf);
            leiter.append(knopf);
        }
        zeige(kompakt ? null : s.trainingsstufe);

        const hinweis = el("div", { class: "gn-leise mt-3", text: "Tippe auf eine Stufe, um zu sehen, was dort fertig sein muss." });
        return [hinweis, leiter, feld];
    }

    // ---------- Statuskasten ----------

    function statuskasten(ziel, d) {
        const s = d.stand[0];
        const kompakt = ziel.dataset.variante === "kompakt";
        ziel.replaceChildren();

        const kopf = el("div", { class: "d-flex flex-wrap justify-content-between align-items-baseline gap-2" }, [
            el("h3", { class: "h5 mb-0", text: `Stufe ${s.trainingsstufe} von ${s.stufen_gesamt}: ${s.stufe_name}` }),
            el("span", { class: "gn-leise", text: `Version ${s.version} · Stand ${datum(s.stand_vom)}` }),
        ]);

        const quote = el("div", { class: "mt-3" }, [
            el("div", { class: "d-flex flex-wrap align-items-baseline column-gap-2" }, [
                el("span", { class: "gn-kennzahl", text: prozent(s.fenster_quote, 1) }),
                el("span", { class: "gn-leise", text: `der letzten ${s.fenster_groesse} Versuche gelöst – Aufstieg ab ${prozent(s.aufstieg_quote)}` }),
            ]),
        ]);
        const balken = el("div", { class: "gn-balken", role: "img",
            "aria-label": `${prozent(s.fenster_quote, 1)} von ${prozent(s.aufstieg_quote)} erreicht` });
        balken.append(
            el("div", { class: "gn-balken-fuellung", style: `width:${Math.min(s.fenster_quote, 1) * 100}%` }),
            el("div", { class: "gn-balken-ziel", style: `left:calc(${s.aufstieg_quote * 100}% - 1px)`, title: "Aufstiegsschwelle" })
        );
        quote.append(balken);

        ziel.append(kopf, quote, ...stufenleiter(d, s, kompakt));

        if (kompakt) {
            ziel.append(el("p", { class: "mb-0 mt-3" }, [
                el("a", { class: "cube-link ps-0", href: "solver2027.html", text: "Zum Projekttagebuch →" }),
            ]));
            return;
        }

        // Letzte 200 Versuche als Punktreihe
        if (d.fenster && d.fenster.length) {
            const punkte = el("div", { class: "gn-punkte", "aria-hidden": "true" });
            for (const f of d.fenster) {
                punkte.append(el("span", {
                    class: "gn-punkt" + (f.erfolgreich ? "" : " fehl"),
                    title: `Versuch ${f.nr}: ` + (f.erfolgreich ? `gelöst in ${f.zuege} Zügen` : "nicht gelöst"),
                }));
            }
            ziel.append(el("div", { class: "mt-3" }, [
                el("div", { class: "gn-leise", text: "Die letzten 200 Trainingsversuche – gefüllt: gelöst, leer: nicht gelöst" }),
                punkte,
            ]));
        }

        const db = el("div", { class: "row mt-3 g-3" });
        const kacheln = [
            [zahl(s.db_eintraege), "gelernte Zugfolgen"],
            [zahl(s.versuche_gesamt), "Trainingsversuche"],
            [`${s.max_zuege}`, "Züge erlaubt je Versuch"],
        ];
        for (const [wert, text] of kacheln) {
            db.append(el("div", { class: "col-6 col-sm-4" }, [
                el("div", { class: "fs-5 fw-semibold", text: wert }),
                el("div", { class: "gn-leise", text }),
            ]));
        }
        ziel.append(db);
    }

    // ---------- Verlauf je Version ----------

    function messwerte(d) {
        return VERSIONEN.map((v) => {
            if (v.bisErsteEbene) return { ...v, ...v.bisErsteEbene };
            const m = d.messungen.find((x) => x.label === v.label && x.stufe === "gesamt");
            return m ? { ...v, quote: m.quote, median: m.zuege_median, mittel: m.zuege_mittel, min: m.zuege_min, max: m.zuege_max, anzahl: m.anzahl } : null;
        }).filter(Boolean);
    }

    // Farbtabelle: je Version eine Zeile, je Stufe der Anteil der geschafften Stellungen
    function stufenkarte(ziel, d) {
        const hell = [234, 241, 248], dunkel = [29, 84, 138]; // ein Farbton, dunkler als --gn-akzent für lesbare Zahlen
        const tip = el("div", { class: "gn-tooltip" });
        ziel.style.position = "relative";

        const kopf = el("tr", {}, [el("th", { scope: "col" }, [el("span", { class: "visually-hidden", text: "Version" })])]);
        for (const st of d.stufen) {
            kopf.append(el("th", { scope: "col" }, [
                el("b", { text: st.nummer }), el("span", { class: "gn-stufenname", text: st.name }),
            ]));
        }

        let zusatz = false;
        const zeilen = VERSIONEN.map((v) => {
            const zeile = el("tr", {}, [el("th", { scope: "row" }, [
                el("b", { text: v.kurz }), el("span", { class: "gn-stufenname", text: v.name }),
            ])]);
            for (const st of d.stufen) {
                const suche = (label) => d.messungen.find((x) => x.label === label && x.stufe === String(st.nummer));
                let m = suche(v.label);
                const extra = !m && st.nummer === 8 && Boolean(v.ganzGeloest);
                if (extra) m = suche(v.ganzGeloest);
                if (!m) {
                    zeile.append(el("td", { class: "leer" }, [
                        el("span", { "aria-hidden": "true", text: "–" }),
                        el("span", { class: "visually-hidden", text: "nicht erreicht" }),
                    ]));
                    continue;
                }
                zusatz = zusatz || extra;
                const farbe = hell.map((h, i) => Math.round(h + (dunkel[i] - h) * m.quote));
                const zelle = el("td", {
                    style: `background:rgb(${farbe.join(",")});color:${m.quote > 0.75 ? "#fff" : "#000"}`,
                }, [
                    document.createTextNode(zahl(m.quote * 100)),
                    el("span", { class: "gn-prozent", text: " %" }),
                    document.createTextNode(extra ? "*" : ""),
                ]);
                zelle.addEventListener("mousemove", (e) => {
                    const box = ziel.getBoundingClientRect();
                    tip.replaceChildren(el("b", { text: `${v.kurz} ${v.name}` }), el("br"),
                        `Stufe ${st.nummer}, ${st.name}: ${Math.round(m.quote * m.anzahl)} von ${m.anzahl} Stellungen`);
                    const links = e.clientX - box.left; // rechts genug Platz lassen
                    tip.style.left = `${Math.max(0, Math.min(links + 12, box.width - tip.offsetWidth))}px`;
                    tip.style.top = `${e.clientY - box.top + 18}px`;
                    tip.style.opacity = 1;
                });
                zelle.addEventListener("mouseleave", () => (tip.style.opacity = 0));
                zeile.append(zelle);
            }
            return zeile;
        });

        ziel.replaceChildren(
            el("table", { class: "gn-stufenkarte" }, [
                el("caption", { class: "visually-hidden", text: "Anteil der geschafften Stellungen je Version und Stufe in Prozent" }),
                el("thead", {}, [kopf]), el("tbody", {}, zeilen),
            ]),
            el("div", { class: "gn-leise mt-2", text: "– im Training nicht erreicht, deshalb nicht gemessen" }),
            ...(zusatz ? [el("div", { class: "gn-leise", text: "* Zusatzmessung mit 500 anderen Stellungen, diese Stufe ist noch nicht trainiert" })] : []),
            tip);
    }

    // Einfaches Säulendiagramm als SVG, eine Reihe, eine Achse
    function saeulen(ziel, daten, { wert, format, max, ziellinie, zielText, tooltip }) {
        const B = 360, H = 220, L = 38, R = 6, O = 22, U = 36;
        const breite = B - L - R, hoehe = H - O - U;
        const ns = "http://www.w3.org/2000/svg";
        const s = (tag, a) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };

        const svg = s("svg", { viewBox: `0 0 ${B} ${H}`, role: "img" });
        const y = (v) => O + hoehe - (v / max) * hoehe;

        for (let i = 0; i <= 4; i++) {
            const v = (max / 4) * i;
            svg.append(s("line", { class: i ? "gitter" : "achse", x1: L, x2: B - R, y1: y(v), y2: y(v) }));
            const t = s("text", { x: L - 6, y: y(v) + 4, "text-anchor": "end" });
            t.textContent = format(v, true);
            svg.append(t);
        }

        // Ziellinie vor den Säulen zeichnen, damit sie keine Werte durchstreicht
        if (ziellinie != null) {
            svg.append(s("line", { class: "ziel", x1: L, x2: B - R, y1: y(ziellinie), y2: y(ziellinie) }));
            const t = s("text", { x: L + 4, y: y(ziellinie) - 5 });
            t.textContent = zielText;
            svg.append(t);
        }

        const schritt = breite / daten.length;
        const sb = Math.min(44, schritt * 0.55);
        const tip = el("div", { class: "gn-tooltip" });
        ziel.style.position = "relative";

        daten.forEach((p, i) => {
            const v = wert(p);
            const x = L + schritt * i + (schritt - sb) / 2;
            const h = O + hoehe - y(v);
            // oben abgerundet (4px), unten an der Grundlinie gerade
            const r = Math.min(4, h);
            const pfad = `M${x},${O + hoehe} V${y(v) + r} Q${x},${y(v)} ${x + r},${y(v)} H${x + sb - r} Q${x + sb},${y(v)} ${x + sb},${y(v) + r} V${O + hoehe} Z`;
            svg.append(s("path", { class: "saeule", d: pfad }));

            const w = s("text", { class: "wert", x: x + sb / 2, y: y(v) - 6, "text-anchor": "middle" });
            w.textContent = format(v);
            svg.append(w);

            const n = s("text", { x: x + sb / 2, y: H - U + 18, "text-anchor": "middle" });
            n.textContent = p.kurz;
            svg.append(n);
            const n2 = s("text", { x: x + sb / 2, y: H - U + 32, "text-anchor": "middle", class: "name" });
            n2.textContent = p.achse || p.name; // kurzer Name, wenn der volle nicht unter die Säule passt
            svg.append(n2);

            // Trefferfläche größer als die Säule
            const t = s("rect", { class: "treffer", x: L + schritt * i, y: O, width: schritt, height: hoehe });
            t.addEventListener("mousemove", (e) => {
                const box = ziel.getBoundingClientRect();
                tip.innerHTML = tooltip(p);
                tip.style.left = `${e.clientX - box.left + 12}px`;
                tip.style.top = `${e.clientY - box.top - 10}px`;
                tip.style.opacity = 1;
            });
            t.addEventListener("mouseleave", () => (tip.style.opacity = 0));
            svg.append(t);
        });

        ziel.replaceChildren(svg, tip);
    }

    function verlauf(d) {
        const daten = messwerte(d);
        const tooltip = (p) =>
            `<b>${p.kurz} ${p.name}</b><br>erste Ebene gelöst: ${prozent(p.quote)}<br>` +
            `Züge: Median ${zahl(p.median, 1)}, Ø ${zahl(p.mittel, 1)}<br>kürzeste ${p.min}, längste ${p.max}`;

        const k = document.getElementById("gn-stufenkarte");
        if (k) stufenkarte(k, d);

        const q = document.getElementById("gn-verlauf-quote");
        if (q) saeulen(q, daten, {
            wert: (p) => p.quote, max: 1, ziellinie: 0.9, zielText: "Aufstieg 90 %",
            format: (v) => prozent(v), tooltip,
        });

        const z = document.getElementById("gn-verlauf-zuege");
        if (z) saeulen(z, daten, {
            wert: (p) => p.median, max: 40,
            format: (v) => zahl(v, v % 1 ? 1 : 0), tooltip,
        });

        const tab = document.getElementById("gn-tabelle");
        if (tab) {
            const tbody = tab.querySelector("tbody");
            tbody.replaceChildren(...daten.map((p) => el("tr", {}, [
                el("td", { text: `${p.kurz} ${p.name}` }),
                el("td", { class: "text-end", text: prozent(p.quote) }),
                el("td", { class: "text-end", text: zahl(p.median, 1) }),
                el("td", { class: "text-end", text: zahl(p.mittel, 1) }),
                el("td", { class: "text-end", text: `${p.min}–${p.max}` }),
            ])));
        }
    }

    function fehler(text) {
        document.querySelectorAll("[data-gn-status]").forEach((z) => {
            z.replaceChildren(el("p", { class: "gn-leise mb-0", text }));
        });
    }

    fetch(QUELLE, { cache: "no-cache" })
        .then((r) => {
            if (!r.ok) throw new Error(r.status);
            return r.json();
        })
        .then((d) => {
            document.querySelectorAll("[data-gn-status]").forEach((z) => statuskasten(z, d));
            verlauf(d);
        })
        .catch(() => fehler("Der aktuelle Stand konnte gerade nicht geladen werden."));
})();
