// Cosy corner: mugs, books, candles, lavender, butterflies, paint washes… drawn with the shared art kit.
import * as A from "./art";
import { Sticker, uri } from "./procedural";

const out: Sticker[] = [];
const add = (id: string, label: string, w: number, h: number, inner: string, dw = w * 0.7) =>
  out.push({ id: `cz-${id}`, cat: "cozy", label, src: uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${A.ART_DEFS}${inner}</svg>`), w: dw, h: (dw * h) / w });

([["butter", "#f8ecd8", "#eab07a"], ["blush", "#fbe3e0", "#e58f92"], ["sage", "#e6eedd", "#9db58c"], ["sky", "#e2edf5", "#8fb1cc"], ["lilac", "#ece4f6", "#b09ad6"]] as const).forEach(([n, c, p]) => {
  add(`smile-mug-${n}`, `${n} smiling mug`, 230, 240, A.at(100, 218, 1, A.mug(c, p)) + A.at(102, 76, 0.62, A.steam()));
  add(`heart-mug-${n}`, `${n} heart mug`, 230, 240, A.at(100, 218, 1, A.mug(c, p, false)) + A.at(102, 76, 0.62, A.steam()));
});
add("heart-mug-red", "red heart mug", 230, 240, A.at(100, 218, 1, A.mug("#b8443a", "#8f2f2a", false)) + A.at(102, 76, 0.62, A.steam("#d9c4a8")));

([["peach", ["#6f8aa8", "#d98583", "#e8b45c"]], ["rose", ["#8f6f9c", "#cf7484", "#e9b0a6"]], ["sage", ["#5f7f6c", "#a9bf8f", "#e6d3a0"]], ["red", ["#23373b", "#a3362f", "#d9b98c"]]] as [string, string[]][]).forEach(([n, c]) => add(`books-${n}`, `${n} book stack`, 270, 150, A.at(134, 132, 1, A.books(c)), 190));
add("shelf-red", "row of books", 236, 250, A.at(12, 238, 1, A.shelf([[56, 220, "#a3362f"], [30, 186, "#d9b98c"], [40, 172, "#23373b"], [34, 200, "#8a4a34"], [30, 180, "#2f4b4f", 6]])));
add("shelf-sky", "row of pastel books", 236, 250, A.at(12, 238, 1, A.shelf([[56, 220, "#93bcd6"], [30, 186, "#f0d276"], [40, 172, "#d9899b"], [34, 200, "#9cc3a0"], [30, 180, "#a18fd0", 6]])));

([["orange", "#e59a4f"], ["rose", "#dc8a95"], ["sage", "#9bb489"]] as const).forEach(([n, c]) => add(`candle-${n}`, `${n} candle`, 170, 170, A.at(85, 152, 1, A.candle(c)), 105));
add("flower-jar", "jar of tiny flowers", 230, 280, A.at(115, 266, 1, A.jar(A.babysBreath(3))), 140);
add("lavender-jar", "jar of lavender", 200, 310, A.at(100, 296, 1, A.jar(A.at(0, 56, 0.95, A.lavender("#9a80c4", 2)))), 125);
([["lilac", "#9a80c4"], ["sky", "#7d9cc9"], ["rose", "#d98a9e"]] as const).forEach(([n, c]) => add(`sprigs-${n}`, `${n} flower sprigs`, 180, 250, A.at(90, 236, 1, A.lavender(c, 2)), 110));

([["teal", ["#5f8f8a", "#87ad8f", "#4d7a8c"]], ["sage", ["#8f9a6a", "#a9b184", "#7d8a5c"]], ["red", ["#a3362f", "#b9483c"]], ["ochre", ["#c98a4b", "#a96f3c", "#d9a765"]]] as [string, string[]][]).forEach(([n, c]) => add(`branch-${n}`, `${n} leafy branch`, 170, 330, A.at(84, 318, 1, A.branch(c, 3)), 105));
([["ink", "#3a3230"], ["sage", "#7d8a5c"], ["ochre", "#b0793f"]] as const).forEach(([n, c]) => {
  add(`sprig-${n}`, `${n} sprig`, 80, 146, A.at(38, 138, 1, A.sprig(c)), 52);
  add(`sprigline-${n}`, `${n} line sprig`, 80, 146, A.at(38, 138, 1, A.sprig(c, false)), 52);
});
([["butter", "#f0c14b"], ["rose", "#e58aa0"], ["sky", "#7f9fd0"], ["peach", "#eda07c"], ["lilac", "#b79bd6"], ["red", "#c1473d"]] as const).forEach(([n, c], i) => add(`bloom-${n}`, `${n} painted flower`, 140, 140, A.at(70, 72, 1, A.flower(c, "#e8ae3c", 5 + (i % 2), i + 2)), 84));
add("daisy", "daisy", 140, 140, A.at(70, 70, 1, A.daisy()), 80);
([["lilac", "#a68cd2"], ["sky", "#7fa9d6"], ["peach", "#f0a678"], ["rose", "#e08aa2"]] as const).forEach(([n, c]) => add(`butterfly-${n}`, `${n} butterfly`, 160, 120, A.at(80, 62, 1, A.butterfly(c)), 92));

([["rose", "#c9586f"], ["sage", "#7f946c"], ["sky", "#6f92b4"], ["ochre", "#c98a4b"]] as const).forEach(([n, c]) => add(`notebook-${n}`, `${n} notebook and pen`, 200, 210, A.at(96, 196, 1, A.notebook(c)), 140));
add("pencil-cup", "cup of pencils", 130, 190, A.at(65, 180, 1, A.pencilCup("#d9b98c")), 90);
([["rose", "#cf6f86"], ["sage", "#86a077"], ["gold", "#c79a4e"]] as const).forEach(([n, c]) => add(`binder-${n}`, `${n} binder clip`, 110, 110, A.at(55, 78, 1, A.binderClip(c)), 58));
([["gold", "#b98b4a"], ["gray", "#8d8f96"], ["rose", "#cf6f86"]] as const).forEach(([n, c]) => add(`clip-${n}`, `${n} paper clip`, 60, 120, A.at(27, 66, 1, A.paperclip(c)), 30));
([["peach", "#fbe6cc", "#a97a55"], ["rose", "#fbdfe0", "#b9697a"], ["sage", "#e3ecd6", "#74895f"], ["lilac", "#e9e0f5", "#8570b5"]] as const).forEach(([n, c, l]) => add(`nameplate-${n}`, `${n} name label`, 430, 170, A.at(214, 88, 1, A.namePanel(c, l)), 330));
([["peach", "#f2a27e"], ["butter", "#f6c877"], ["lilac", "#b9b6dc"], ["rose", "#eeb0bd"], ["sage", "#b7cba6"], ["sky", "#a9cbe0"]] as const).forEach(([n, c], i) => add(`wash-${n}`, `${n} paint wash`, 300, 220, A.at(150, 110, 1.15, A.blob(c, i + 2)), 260));
add("lake", "little lake view", 260, 200, `<svg x="10" y="10" width="240" height="180" viewBox="0 330 600 450">${A.artPage("lake").replace(/<\/?svg[^>]*>/g, "").replace(ART_ONCE(), "")}</svg>`, 190);
([["butterfly", "#6f7a55", A.at(0, 4, 0.5, A.butterfly("#f6e3b4"))], ["bloom", "#b4654e", A.at(0, 6, 0.62, A.flower("#fbe3c4", "#e8ae3c", 6, 2))], ["sprig", "#8a6f9c", A.at(0, 40, 0.36, A.lavender("#e9dcf4", 3))], ["leaf", "#5f86a6", A.at(0, 36, 0.6, A.sprig("#fdf5e4"))]] as const).forEach(([n, c, art], i) => add(`post-${n}`, `${n} postage stamp`, 110, 134, A.at(55, 67, 1, A.stamp(c, art, `${i + 2}c`)), 84));

// the shared filters are already in the sticker, so the copy inside the picture is dropped
function ART_ONCE() {
  return A.ART_DEFS;
}

export const PROCEDURAL6 = out;
