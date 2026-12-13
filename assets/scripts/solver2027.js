// Solver 2027 – liest daten/dashboard.json (Export von `godsnumber dashboard`)
// und füllt Statuskasten, Stufenleiter und Verlaufsdiagramme.
// Neue Zahlen online bringen: Befehl ausführen, dashboard.json nach daten/ hochladen.

(function () {
    "use strict";

    const QUELLE = "daten/dashboard.json";

    // Die Hauptmessung je Version (Gegenproben und Zusatzläufe bleiben im Bericht)
    const VERSIONEN = [
        { label: "v1.0-grundlage", kurz: "v1.0", name: "Grundlage" },
        { label: "v2.0-drehungen", kurz: "v2.0", name: "Drehungen" },
        { label: "v3.0-zusammenfassen", kurz: "v3.0", name: "Zusammenfassen", achse: "Kürzen" },
        { label: "v4.0-erkunden", kurz: "v4.0", name: "Erkunden" },
        // v5.0 misst bis Stufe 3, die Zeile „gesamt“ ist darum nicht vergleichbar.
        // Werte bis zur ersten Ebene (Stufe 1 + 2) aus messungen/2026-12-04_v5.0-kurzsuche.csv.
        { label: "v5.0-kurzsuche", kurz: "v5.0", name: "Kurzsuche",
          bisErsteEbene: { quote: 0.87, median: 26, mittel: 25.7, min: 17, max: 33, anzahl: 100 } },
        // Ebenso v6.0 (misst bis Stufe 4), aus messungen/2026-12-12_v6.0-kurzsuche-6.csv.
        { label: "v6.0-kurzsuche-6", kurz: "v6.0", name: "Schnelle Kurzsuche", achse: "Schnell",
          bisErsteEbene: { quote: 1, median: 25, mittel: 25.4, min: 16, max: 33, anzahl: 100 } },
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

        const leiter = el("div", { class: "gn-leiter", "aria-label": "Stufenleiter" });
        for (const st of d.stufen) {
            const zeichen = st.status === "erreicht" ? "✓ " : "";
            leiter.append(el("div", { class: `gn-stufe ${st.status}`, title: `${st.name} – ${st.ziel} Steine, ${st.status}` }, [
                el("b", { text: zeichen + st.nummer }),
                document.createTextNode(st.name),
            ]));
        }

        ziel.append(kopf, quote, leiter);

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
