// Annäherung an God's Number – Zugzahlen der Solver-Skripte 2025.
// Daten aus Code/Python/Sonstige/Tools/Stats.csv (Züge bis zum vollständig gelösten Würfel).
// Neue Skriptversion: einfach eine Zeile in SKRIPTE ergänzen.

(function () {
    "use strict";

    const SKRIPTE = [
        { nr: "01", name: "Random Solve", datum: "03/2025", seite: "scripts_01.html", min: 83, max: 99, mittel: 91.0, median: 91, stdabw: 11.3 },
        { nr: "02", name: "Learning Moves", datum: "04/2025", seite: "scripts_02.html", min: 55, max: 128, mittel: 92.3, median: 93, stdabw: 13.6 },
        { nr: "03", name: "Solution Recall", datum: "04/2025", seite: "scripts_03.html", min: 52, max: 165, mittel: 104.3, median: 105, stdabw: 15.37 },
    ];
    const GOD = 20;

    const zahl = (z, stellen = 0) =>
        z.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

    function diagramm(ziel) {
        // Schmale Bildschirme bekommen eine eigene, kompaktere Fassung statt seitlich zu scrollen
        const eng = ziel.clientWidth < 520;
        const B = eng ? 360 : 720, H = eng ? 320 : 300, L = eng ? 34 : 44, R = eng ? 8 : 16, O = 16, U = eng ? 62 : 48;
        const breite = B - L - R, hoehe = H - O - U;
        const MAX = 180;
        const ns = "http://www.w3.org/2000/svg";
        const s = (tag, a, text) => {
            const e = document.createElementNS(ns, tag);
            for (const k in a) e.setAttribute(k, a[k]);
            if (text != null) e.textContent = text;
            return e;
        };
        const y = (v) => O + hoehe - (v / MAX) * hoehe;

        const svg = s("svg", { viewBox: `0 0 ${B} ${H}`, role: "img",
            "aria-label": "Zugzahlen der Skripte 01 bis 03: Spanne, Median und Durchschnitt; Details in der Tabelle darunter" });

        for (let v = 0; v <= MAX; v += 40) {
            svg.append(s("line", { class: v ? "gitter" : "achse", x1: L, x2: B - R, y1: y(v), y2: y(v) }));
            svg.append(s("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end" }, zahl(v)));
        }

        // Bezugslinie God's Number
        svg.append(s("line", { class: "ziel", x1: L, x2: B - R, y1: y(GOD), y2: y(GOD) }));
        svg.append(s("text", { x: B - R, y: y(GOD) - 6, "text-anchor": "end" }, eng ? "God’s Number: 20" : "God’s Number: höchstens 20 Züge"));

        const tip = document.createElement("div");
        tip.className = "gn-tooltip";
        ziel.style.position = "relative";

        const schritt = breite / SKRIPTE.length;
        SKRIPTE.forEach((p, i) => {
            const x = L + schritt * i + schritt / 2;

            // Spanne kürzeste–längste Lösung
            svg.append(s("rect", { class: "spanne", x: x - 7, y: y(p.max), width: 14, height: y(p.min) - y(p.max), rx: 4 }));
            const abstand = eng ? 12 : 22;
            svg.append(s("text", { class: "klein", x: x + abstand, y: y(p.max) + 4 }, `${p.max}`));
            svg.append(s("text", { class: "klein", x: x + abstand, y: y(p.min) + 4 }, `${p.min}`));

            // Durchschnitt als Querstrich, Median als Punkt
            svg.append(s("line", { class: "mittel", x1: x - 16, x2: x + 16, y1: y(p.mittel), y2: y(p.mittel) }));
            svg.append(s("circle", { class: "median", cx: x, cy: y(p.median), r: 6 }));
            svg.append(s("text", { class: "wert", x: x - (eng ? 18 : 24), y: y(p.median) + 4, "text-anchor": "end" }, `${p.median}`));

            if (eng) {
                svg.append(s("text", { x, y: H - U + 20, "text-anchor": "middle" }, `Skript ${p.nr}`));
                svg.append(s("text", { class: "name", x, y: H - U + 34, "text-anchor": "middle" }, p.name));
                svg.append(s("text", { class: "name", x, y: H - U + 47, "text-anchor": "middle" }, p.datum));
            } else {
                svg.append(s("text", { x, y: H - U + 20, "text-anchor": "middle" }, `Skript ${p.nr} – ${p.name}`));
                svg.append(s("text", { class: "name", x, y: H - U + 36, "text-anchor": "middle" }, p.datum));
            }

            const t = s("rect", { class: "treffer", x: L + schritt * i, y: O, width: schritt, height: hoehe });
            t.addEventListener("mousemove", (e) => {
                const box = ziel.getBoundingClientRect();
                tip.innerHTML = `<b>Skript ${p.nr} – ${p.name}</b> (${p.datum})<br>` +
                    `Median ${p.median} Züge, Ø ${zahl(p.mittel, 1)}<br>kürzeste ${p.min}, längste ${p.max}`;
                tip.style.left = `${Math.min(e.clientX - box.left + 12, box.width - 220)}px`;
                tip.style.top = `${e.clientY - box.top - 10}px`;
                tip.style.opacity = 1;
            });
            t.addEventListener("mouseleave", () => (tip.style.opacity = 0));
            svg.append(t);
        });

        ziel.replaceChildren(svg, tip);
    }

    function tabelle(tbody) {
        tbody.replaceChildren(...SKRIPTE.map((p) => {
            const tr = document.createElement("tr");
            const zelle = (text, rechts) => {
                const td = document.createElement("td");
                if (rechts) td.className = "text-end";
                td.textContent = text;
                return td;
            };
            const name = document.createElement("td");
            const a = document.createElement("a");
            a.href = p.seite;
            a.className = "cube-link ps-0";
            a.textContent = `Skript ${p.nr} – ${p.name}`;
            name.append(a);
            tr.append(name, zelle(p.datum), zelle(zahl(p.median), true), zelle(zahl(p.mittel, 1), true),
                zelle(`${p.min}–${p.max}`, true), zelle(zahl(p.stdabw, 1), true));
            return tr;
        }));
    }

    const ziel = document.getElementById("gn-skripte-verlauf");
    if (ziel) {
        diagramm(ziel);
        let breite = ziel.clientWidth;
        window.addEventListener("resize", () => {
            if (Math.abs(ziel.clientWidth - breite) < 40) return;
            breite = ziel.clientWidth;
            diagramm(ziel);
        });
    }
    const tb = document.querySelector("#gn-skripte-tabelle tbody");
    if (tb) tabelle(tb);
})();
