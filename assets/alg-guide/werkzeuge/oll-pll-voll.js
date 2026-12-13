/*
 * Volles OLL (57 Fälle) und PLL (21 Fälle) für den Spickzettel, siehe spickzettel.js.
 * Nummern nach der üblichen OLL-Zählung. Gruppen: [Name, { Nummer oder Name: Zugfolge }]
 */
module.exports = {
  oll: [
    ["Kreuz", {
      21: "R U2 R' U' R U R' U' R U' R'", 22: "R U2 R2 U' R2 U' R2 U2 R", 23: "R2 D R' U2 R D' R' U2 R'",
      24: "r U R' U' r' F R F'", 25: "F' r U R' U' r' F R", 26: "R U2 R' U' R U' R'", 27: "R U R' U R U2 R'" }],
    ["T-Form", { 33: "R U R' U' R' F R F'", 45: "F R U R' U' F'" }],
    ["Quadrat", { 5: "r' U2 R U R' U r", 6: "r U2 R' U' R U' r'" }],
    ["C-Form", { 34: "R U R2 U' R' F R U R U' F'", 46: "R' U' R' F R F' U R" }],
    ["W-Form", { 36: "L' U' L U' L' U L U L F' L' F", 38: "R U R' U R U' R' U' R' F R F'" }],
    ["P-Form", { 31: "R' U' F U R U' R' F' R", 32: "L U F' U' L' U L F L'", 43: "F' U' L' U L F", 44: "F U R U' R' F'" }],
    ["Fisch", { 9: "R U R' U' R' F R2 U R' U' F'", 10: "R U R' U R' F R F' R U2 R'", 35: "R U2 R2 F R F' R U2 R'", 37: "F R' F' R U R U' R'" }],
    ["Alle Ecken gelb", { 28: "r U R' U' r' R U R U' R'", 57: "R U R' U' M' U R U' r'" }],
    ["Kleiner Blitz", { 7: "r U R' U R U2 r'", 8: "r' U' R U' R' U2 r", 11: "r U R' U R' F R F' R U2 r'", 12: "M' R' U' R U' R' U2 R U' R r'" }],
    ["Großer Blitz", { 39: "L F' L' U' L U F U' L'", 40: "R' F R U R' U' F' U R" }],
    ["Rösselsprung", { 13: "F U R U' R2 F' R U R U' R'", 14: "R' F R U R' F' R F U' F'", 15: "l' U' l L' U' L U l' U l", 16: "r U r' R U R' U' r U' r'" }],
    ["Sperrig", { 29: "R U R' U' R U' R' F' U' F R U R'", 30: "F R' F R2 U' R' U' R U R' F2", 41: "R U R' U R U2 R' F R U R' U' F'", 42: "R' U' R U' R' U2 R F R U R' U' F'" }],
    ["L-Form", { 47: "F' L' U' L U L' U' L U F", 48: "F R U R' U' R U R' U' F'", 49: "r U' r2 U r2 U r2 U' r", 50: "r' U r2 U' r2 U' r2 U r'", 53: "r' U' R U' R' U R U' R' U2 r", 54: "r U R' U R U' R' U R U2 r'" }],
    ["Linie", { 51: "F U R U' R' U R U' R' F'", 52: "R U R' U R U' B U' B' R'", 55: "R' F R U R U' R2 F' R2 U' R' U R U R'", 56: "r U r' U R U' R' U R U' R' r U' r'" }],
    ["Punkt", { 1: "R U2 R2 F R F' U2 R' F R F'", 2: "F R U R' U' F' f R U R' U' f'", 3: "f R U R' U' f' U' F R U R' U' F'", 4: "f R U R' U' f' U F R U R' U' F'",
      17: "R U R' U R' F R F' U2 R' F R F'", 18: "r U R' U R U2 r2 U' R U' R' U2 r", 19: "M U R U R' U' M' R' F R F'", 20: "r U R' U' M2 U R U' R' U' M'" }],
  ],
  pll: [
    ["Nur Kanten", { Ua: "R U' R U R U R U' R' U' R2", Ub: "R2 U R U R' U' R' U' R' U R'", H: "M2 U M2 U2 M2 U M2", Z: "M2 U M2 U M' U2 M2 U2 M'" }],
    ["Nur Ecken", { Aa: "R' F R' B2 R F' R' B2 R2", Ab: "R2 B2 R F R' B2 R F' R", E: "R B' R' F R B R' F' R B R' F R B' R' F'" }],
    ["Benachbarte Ecken", { T: "R U R' U' R' F R2 U' R' U' R U R' F'", F: "R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R",
      Ja: "L' U' L F L' U' L U L F' L2 U L", Jb: "R U R' F' R U R' U' R' F R2 U' R'",
      Ra: "R U' R' U' R U R D R' U' R D' R' U2 R'", Rb: "R' U2 R U2 R' F R U R' U' R' F' R2" }],
    ["Ecken und Kanten im Kreis", { Ga: "R2 U R' U R' U' R U' R2 U' D R' U R D'", Gb: "R' U' R U D' R2 U R' U R U' R U' R2 D",
      Gc: "R2 U' R U' R U R' U R2 U D' R U' R' D", Gd: "R U R' U' D R2 U' R U' R' U R' U R2 D'" }],
    ["Diagonale Ecken", { Y: "F R U' R' U' R U R' F' R U R' U' R' F R F'", V: "R U' R U R' D R D' R U' D R2 U R2 D' R2",
      Na: "R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'", Nb: "R' U R U' R' F' U' F R U R' F R' F' R U' R" }],
  ],
};
