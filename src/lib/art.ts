// Hand-drawn style art (watercolour washes + soft ink), all original and made in code.
// Used twice: as stickers (procedural6.ts) and as full-page art papers for covers, end pages and layouts.

const n1 = (v: number) => +v.toFixed(1);
export const rng = (seed: number) => {
  let s = seed * 7919 + 13;
  return () => ((s = (s * 16807) % 2147483647), s / 2147483647);
};
// lighten (+) or darken (-) a hex colour
export const shade = (hex: string, by: number) =>
  "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) + 255 * by))).toString(16).padStart(2, "0")).join("");

export const at = (x: number, y: number, s: number, inner: string, r = 0, o = 1) =>
  `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${r}) scale(${s})"${o < 1 ? ` opacity="${o}"` : ""}>${inner}</g>`;

// wc: loose watercolour (washes). ws: gentle watercolour (objects). wk: wobbly ink line.
export const ART_DEFS = `<defs>
<filter id="wc" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.9 0 0 0 -.12" result="a"/><feComposite in="d" in2="a" operator="in"/></filter>
<filter id="ws" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="6" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.2 0 0 0 .36" result="a"/><feComposite in="d" in2="a" operator="in"/></filter>
<filter id="wk" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter>
</defs>`;

const INK = "#5b4636";

export const heart = (c: string, fill = false) =>
  `<path d="M0 14C-22 0-20-18-8-18-3-18 0-14 0-10 0-14 3-18 8-18 20-18 22 0 0 14Z" ${fill ? `fill="${c}"` : `fill="none" stroke="${c}" stroke-width="3"`} stroke-linejoin="round"/>`;
export const sparkle = (c: string) => `<path d="M0-16Q2-2 14 0 2 2 0 16-2 2-14 0-2-2 0-16Z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;

// a loose blob of paint, about 200 wide
export const blob = (c: string, seed = 1) => {
  const r = rng(seed);
  const p = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const d = 78 + r() * 34;
    return [Math.cos(a) * d * 1.15, Math.sin(a) * d * 0.8];
  });
  const m = (a: number[], b: number[]) => `${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2)}`;
  return `<path filter="url(#wc)" d="M${m(p[8], p[0])}${p.map((q, i) => `Q${n1(q[0])} ${n1(q[1])} ${m(q, p[(i + 1) % 9])}`).join("")}Z" fill="${c}"/>`;
};

// leafy branch growing upwards from 0,0 to about -260
export const branch = (cols: string[], seed = 1, leaf = 1, pairs = 7) => {
  const r = rng(seed);
  let out = `<path d="M0 0Q-14-120 8-250" fill="none" stroke="${shade(cols[0], -0.12)}" stroke-width="4" stroke-linecap="round"/>`;
  for (let i = 0; i < pairs; i++) {
    const t = (i + 0.7) / pairs;
    const y = -250 * t;
    const x = -14 * 4 * t * (1 - t) * 0.9 + 8 * t;
    const len = (58 - 26 * t) * leaf;
    for (const side of [-1, 1]) {
      const c = cols[Math.floor(r() * cols.length)];
      const a = side * (52 - 18 * t + r() * 14);
      out += `<g transform="translate(${n1(x)} ${n1(y + side * 5)}) rotate(${n1(a)})"><path d="M0 0C${n1(-len * 0.42)} ${n1(-len * 0.35)} ${n1(-len * 0.34)} ${n1(-len * 0.85)} 0 ${n1(-len * 1.15)}C${n1(len * 0.34)} ${n1(-len * 0.85)} ${n1(len * 0.42)} ${n1(-len * 0.35)} 0 0Z" fill="${c}"/><path d="M0-3V${n1(-len)}" stroke="${shade(c, -0.14)}" stroke-width="1.4" opacity=".7"/></g>`;
    }
  }
  return `<g filter="url(#ws)">${out}</g>`;
};

// thin ink sprig, up to about -110
export const sprig = (c: string, filled = true) =>
  `<g filter="url(#wk)"><path d="M0 0Q-6-50 6-108" fill="none" stroke="${c}" stroke-width="2.4"/>${[0, 1, 2, 3, 4].map((i) => [-1, 1].map((d) => `<ellipse cx="${d * 13}" cy="${-20 - i * 20}" rx="11" ry="5.5" transform="rotate(${d * -38} ${d * 13} ${-20 - i * 20})" ${filled ? `fill="${c}" opacity=".8"` : `fill="none" stroke="${c}" stroke-width="1.8"`}/>`).join("")).join("")}<ellipse cx="7" cy="-118" rx="5.5" ry="11" ${filled ? `fill="${c}" opacity=".8"` : `fill="none" stroke="${c}" stroke-width="1.8"`}/></g>`;

export const flower = (c: string, mid = "#f0b64a", petals = 6, seed = 1) => {
  const r = rng(seed);
  return `<g filter="url(#ws)">${Array.from({ length: petals }, (_, i) => `<path transform="rotate(${n1((i * 360) / petals + r() * 8)})" d="M0 0C-26-18-24-52-4-58 0-52 2-52 5-58 24-50 26-18 0 0Z" fill="${shade(c, (r() - 0.5) * 0.09)}"/>`).join("")}${Array.from({ length: petals }, (_, i) => `<path transform="rotate(${n1((i * 360) / petals)})" d="M0-12V-32" stroke="${shade(c, -0.2)}" stroke-width="1.6" opacity=".6"/>`).join("")}<circle r="11" fill="${mid}"/><circle r="5" fill="${shade(mid, -0.2)}"/></g>`;
};
export const daisy = () =>
  `<g filter="url(#ws)">${Array.from({ length: 13 }, (_, i) => `<ellipse cy="-34" rx="9" ry="25" transform="rotate(${n1((i * 360) / 13)})" fill="${i % 2 ? "#fffdf6" : "#f3ecdd"}" stroke="#d8cdb8" stroke-width="1.2"/>`).join("")}<circle r="15" fill="#e8ae3c"/><circle r="8" fill="#c98a24"/></g>`;

const stem = (h: number, c: string, bend: number) => `<path d="M0 0Q${bend} ${-h / 2} ${bend * 0.4} ${-h}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`;
export const lavender = (c: string, seed = 1) => {
  const r = rng(seed);
  const one = (h: number, bend: number) =>
    stem(h, "#7f9a6c", bend) +
    Array.from({ length: 9 }, (_, i) => {
      const y = -h + i * 13 - 10;
      return [-1, 0, 1].map((d) => `<ellipse cx="${n1(bend * 0.4 + d * (5 + i * 0.7))}" cy="${n1(y + Math.abs(d) * 5)}" rx="5.4" ry="8" transform="rotate(${d * 28} ${n1(bend * 0.4 + d * 6)} ${n1(y)})" fill="${shade(c, (r() - 0.5) * 0.18)}"/>`).join("");
    }).join("");
  return `<g filter="url(#ws)">${at(-24, 0, 1, one(170, -14), -9)}${at(22, 0, 1, one(180, 12), 9)}${at(0, 0, 1, one(210, 4))}<path d="M-20-34Q0-22 20-34L16-22Q0-12-16-22Z" fill="#d9b98c"/></g>`;
};
// tiny white filler flowers
export const babysBreath = (seed = 1, c = "#fff8ea") => {
  const r = rng(seed);
  let o = "";
  for (let i = 0; i < 5; i++) {
    const a = -34 + i * 17;
    o += `<g transform="rotate(${a})"><path d="M0 0V-150M0-80L-16-118M0-100L18-134" fill="none" stroke="#9a8a5e" stroke-width="1.8"/>${[[0, -152], [-16, -120], [18, -136], [-7, -138], [9, -158]].map(([x, y]) => `<circle cx="${n1(x + r() * 6)}" cy="${n1(y + r() * 6)}" r="${n1(7 + r() * 3)}" fill="${c}" stroke="#cfa86a" stroke-width="1.6"/><circle cx="${n1(x + 3)}" cy="${n1(y + 3)}" r="2.2" fill="#d99a4a"/>`).join("")}</g>`;
  }
  return o;
};

export const butterfly = (c: string) =>
  `<g filter="url(#ws)">${[1, -1].map((d) => `<g transform="scale(${d} 1)"><path d="M3-4C14-50 62-60 66-36 68-14 34 2 3 2Z" fill="${c}"/><path d="M3 2C34 4 52 20 42 40 30 54 8 30 3 6Z" fill="${shade(c, 0.1)}"/><path d="M6-6C24-34 46-44 58-38M6 6Q26 12 36 30" fill="none" stroke="${shade(c, -0.24)}" stroke-width="2"/><circle cx="55" cy="-32" r="4" fill="#fffaf0"/><circle cx="36" cy="30" r="3.4" fill="#fffaf0"/></g>`).join("")}<path d="M0-14V30" stroke="#3d3340" stroke-width="5" stroke-linecap="round"/><path d="M0-14Q-6-32-16-36M0-14Q6-32 16-36" fill="none" stroke="#3d3340" stroke-width="1.8"/></g>`;

// ---------- cosy things. They stand on y = 0 ----------
export const mug = (c: string, patch: string, face = true) => {
  const d = shade(c, -0.12);
  return `<g filter="url(#ws)"><ellipse cx="6" cy="6" rx="92" ry="11" fill="#7d6650" opacity=".22"/>
<path d="M66-104C122-116 128-30 56-32" fill="none" stroke="${c}" stroke-width="17"/><path d="M66-104C122-116 128-30 56-32" fill="none" stroke="${d}" stroke-width="2.4" transform="translate(5 -6)"/>
<path d="M-78-128H78L68-24Q64 4 38 4H-38Q-64 4-68-24Z" fill="${c}"/><path d="M34 4H38Q64 4 68-24L74-86Q50-84 44-48 26-30 34 4Z" fill="${patch}" opacity=".85"/><path d="M-76-108L-74-84Q-52-86-46-128H-78Z" fill="${patch}" opacity=".7"/>
<ellipse cy="-128" rx="78" ry="17" fill="${shade(c, 0.06)}" stroke="${d}" stroke-width="2"/><ellipse cy="-126" rx="66" ry="12.5" fill="#7b4b2f"/><path d="M0-117C-22-124-14-134-2-129 12-134 22-124 0-117Z" fill="#f3dfc4"/></g>
${face ? `<g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"><path d="M-40-66q9-10 18 0M18-66q9-10 18 0M-9-52q5 7 7 0q4 7 8 0"/></g><circle cx="-44" cy="-48" r="8" fill="#ef9a8d" opacity=".6"/><circle cx="42" cy="-48" r="8" fill="#ef9a8d" opacity=".6"/>` : at(0, -58, 1.5, heart(shade(patch, -0.1), true))}`;
};
export const steam = (c = "#e9cdb4") => `<g fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".85" filter="url(#wk)"><path d="M-4 0q-22-22 0-42t2-30"/><path d="M2-72C-34-92-26-122-6-116-2-114 0-108 2-104 6-122 30-124 26-102 24-88 12-80 2-72Z" stroke-width="5"/></g>`;

const lyingBook = (w: number, h: number, c: string) =>
  `<path d="M8 0H${w}V${h}H8Q-8 ${h / 2} 8 0Z" fill="${c}"/><path d="M18 7H${w - 3}V${h - 7}H18Q8 ${h / 2} 18 7Z" fill="#f6ead2"/>${[0.32, 0.5, 0.68].map((t) => `<path d="M20 ${n1(h * t)}H${w - 5}" stroke="#d9c49c" stroke-width="1.4"/>`).join("")}<path d="M8 0H${w}" stroke="${shade(c, 0.14)}" stroke-width="3"/>`;
export const books = (cols: string[]) => {
  const w = [216, 200, 180, 164];
  return `<g filter="url(#ws)"><ellipse cx="4" cy="6" rx="122" ry="10" fill="#7d6650" opacity=".22"/>${cols.map((c, i) => at(-w[i] / 2 + (i % 2 ? 12 : -4), -40 * (i + 1), 1, lyingBook(w[i], 38, c), i % 2 ? 0.8 : -0.6)).join("")}</g>`;
};
// upright books, spines facing you. Origin is the bottom left corner
export const shelf = (list: [number, number, string, number?][]) => {
  let x = 0;
  return `<g filter="url(#ws)">${list
    .map(([w, h, c, lean = 0]) => {
      const s = `<g transform="translate(${n1(x)} 0) rotate(${lean})"><rect y="${-h}" width="${w}" height="${h}" rx="4" fill="${c}"/><rect x="${w - 7}" y="${-h}" width="7" height="${h}" rx="3" fill="${shade(c, -0.1)}"/><path d="M0 ${-h + 24}H${w}M0 ${-h + 32}H${w}M0-24H${w}M0-32H${w}" stroke="#ecd9b0" stroke-width="2.6"/>${w > 40 ? `<circle cx="${w / 2}" cy="${-h * 0.62}" r="${w * 0.25}" fill="none" stroke="#ecd9b0" stroke-width="2.6"/>` : `<path d="M${w / 2} ${-h * 0.72}V${-h * 0.42}" stroke="#ecd9b0" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>`}</g>`;
      x += w + 5 + (lean ? h * Math.sin((lean * Math.PI) / 180) : 0);
      return s;
    })
    .join("")}</g>`;
};
export const candle = (c = "#e59a4f") =>
  `<circle cy="-70" r="74" fill="#ffdf9a" opacity=".3"/><g filter="url(#ws)"><ellipse cy="5" rx="56" ry="8" fill="#7d6650" opacity=".22"/><path d="M-46-88H46L42-8Q40 4 28 4H-28Q-40 4-42-8Z" fill="${c}"/><path d="M-41-56H41L39-8Q38 0 28 0H-28Q-38 0-39-8Z" fill="${shade(c, 0.13)}"/>${[-30, -15, 0, 15, 30].map((x) => `<path d="M${x}-84L${x * 0.92} 0" stroke="${shade(c, -0.14)}" stroke-width="2" opacity=".6"/>`).join("")}<ellipse cy="-88" rx="46" ry="9" fill="${shade(c, 0.2)}" stroke="${shade(c, -0.12)}" stroke-width="2"/></g><path d="M0-88V-98" stroke="${INK}" stroke-width="3"/><path d="M0-96C-13-108-6-122 1-134 8-120 13-108 0-96Z" fill="#ffc94d"/><path d="M0-98C-6-106-3-113 1-119 5-112 6-105 0-98Z" fill="#fff6d8"/>`;
export const jar = (inside: string) =>
  `${at(0, -78, 1, inside)}<g filter="url(#wk)"><path d="M-30-104H30V-92Q46-84 46-66V-8Q46 4 34 4H-34Q-46 4-46-8V-66Q-46-84-30-92Z" fill="#cfe0e6" opacity=".5"/><path d="M-45-46H45V-8Q45 3 34 3H-34Q-45 3-45-8Z" fill="#a9c9d6" opacity=".5"/><path d="M-30-104H30V-92Q46-84 46-66V-8Q46 4 34 4H-34Q-46 4-46-8V-66Q-46-84-30-92Z" fill="none" stroke="#7f98a3" stroke-width="2.6"/><path d="M-34-62V-18" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></g>`;
export const notebook = (c: string, page = "#fdf5e4") =>
  `<g filter="url(#ws)"><rect x="-66" y="-176" width="140" height="180" rx="9" fill="${shade(c, -0.12)}"/><rect x="-70" y="-180" width="138" height="178" rx="8" fill="${page}" stroke="${shade(c, -0.1)}" stroke-width="2"/>${[-140, -118, -96, -74, -52, -30].map((y) => `<path d="M-46 ${y}H52" stroke="#d9c7a8" stroke-width="1.8"/>`).join("")}</g>${Array.from({ length: 9 }, (_, i) => `<path d="M-62 ${-164 + i * 18}q-18-9-16 3t18 1" fill="none" stroke="#6d5a55" stroke-width="3"/>`).join("")}<g transform="translate(34 -78) rotate(38)"><rect x="-7" y="-76" width="14" height="112" rx="5" fill="${c}"/><rect x="-7" y="-34" width="14" height="6" fill="#ecd9b0"/><path d="M-7 36H7L0 58Z" fill="#f3e2c4"/><path d="M-3 48L0 58 3 48Z" fill="${INK}"/><path d="M8-70V-34" stroke="${shade(c, -0.2)}" stroke-width="3"/></g>`;
export const pencilCup = (c: string) =>
  `<g filter="url(#wk)">${([[-24, "#a9322e", -9], [-8, "#d9b98c", -2], [10, "#a9322e", 5], [26, "#e8dcc3", 11]] as [number, string, number][]).map(([x, k, r]) => `<g transform="translate(${x} -70) rotate(${r})"><rect x="-6" y="-78" width="12" height="90" fill="${k}"/><path d="M-6-78H6L0-100Z" fill="#f3e2c4"/><path d="M-2.4-91L0-100 2.4-91Z" fill="#231f20"/><path d="M0-78V10" stroke="#231f20" stroke-width="1.2" opacity=".4"/></g>`).join("")}<path d="M-44-92H44V-8Q44 4 32 4H-32Q-44 4-44-8Z" fill="${c}"/><rect x="-48" y="-98" width="96" height="14" rx="5" fill="${shade(c, -0.14)}"/><rect x="-28" y="-62" width="56" height="34" rx="4" fill="#f6ead2"/></g>`;
export const binderClip = (c: string) =>
  `<path d="M-16-26Q-26-66 0-66T16-26" fill="none" stroke="#7a6670" stroke-width="5"/><g filter="url(#ws)"><path d="M-38-28H38L46 20H-46Z" fill="${c}"/><path d="M-46 12H46V24H-46Z" fill="${shade(c, -0.14)}"/></g>`;
export const paperclip = (c = "#b98b4a") => `<path d="M10-44V26Q10 44-4 44T-18 26V-38Q-18-60 4-60T24-38V30" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>`;
export const namePanel = (c: string, line: string) =>
  `<path filter="url(#ws)" d="M-190-52Q-120-84-10-60T170-74Q206-74 202-22T190 52Q140 78 20 60T-180 62Q-208 50-202 0T-190-52Z" fill="${c}"/><path d="M-178-44Q-116-70-10-49T164-62Q193-60 190-20T180 42Q136 64 20 49T-170 50Q-194 42-190 0T-178-44Z" fill="none" stroke="${line}" stroke-width="2.4" stroke-dasharray="9 7" stroke-linecap="round"/>`;
export const pine = (c: string) => `<path d="M0-120L16-88H9L26-60H15L36-28H18L40 0H-40L-18-28H-36L-15-60H-26L-9-88H-16Z" fill="${c}"/><rect x="-4" y="-2" width="8" height="12" fill="${shade(c, -0.12)}"/>`;
export const birds = (c: string) => `<g fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"><path d="M-40 0q10-14 20 0q10-14 20-2M18-26q8-11 16 0q8-11 16-2M28 14q8-11 16 0q8-11 16-2"/></g>`;
export const stamp = (c: string, art: string, price: string) =>
  `<path d="M-44-56${"q4 5 8 0".repeat(11)}${"q-5 4 0 8".repeat(14)}${"q-4-5-8 0".repeat(11)}${"q5-4 0-8".repeat(14)}Z" fill="#fbf3e2" stroke="#cdbb98" stroke-width="1"/><rect x="-35" y="-47" width="70" height="94" fill="${c}"/>${art}<text x="28" y="-33" text-anchor="end" font-family="Georgia,serif" font-size="13" fill="#4a3a2c">${price}</text>`;

// ---------- full-page art, 600 x 800 ----------
const PAPER = (base: string, g = 0.5) =>
  `<defs><filter id="pg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .33 0 0 0 0 .22 ${g} 0 0 0 ${-g * 0.42}"/></filter></defs><rect width="600" height="800" fill="${base}"/><rect width="600" height="800" filter="url(#pg)"/>`;
const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${ART_DEFS}${inner}</svg>`;
const wash = (d: string, c: string, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}" filter="url(#wc)"/>`;
const scatter = (seed: number, count: number, draw: (r: () => number) => string, box = [20, 20, 560, 760], skip?: (x: number, y: number) => boolean) => {
  const r = rng(seed);
  let o = "";
  for (let i = 0; i < count; i++) {
    const x = box[0] + r() * box[2];
    const y = box[1] + r() * box[3];
    if (!skip?.(x, y)) o += at(x, y, 0.7 + r() * 0.5, draw(r), (r() - 0.5) * 30);
  }
  return o;
};
const gingham = (c: string, x: number, y: number, w: number, h: number, s = 36, r = 0) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" overflow="hidden">${Array.from({ length: Math.ceil(w / s) }, (_, i) => `<rect x="${i * s}" width="${s / 2}" height="${h}" fill="${c}" opacity=".32"/>`).join("")}${Array.from({ length: Math.ceil(h / s) }, (_, i) => `<rect y="${i * s}" width="${w}" height="${s / 2}" fill="${c}" opacity=".32"/>`).join("")}</svg>`.replace("<svg", r ? `<svg data-r="${r}"` : "<svg");

function cafe(end: boolean) {
  return (
    PAPER("#fdf6ea", 0.35) +
    wash("M-30-30H250Q210 70 150 80T70 190Q50 270-30 280Z", "#f2a27e") +
    wash("M-30-30H170Q130 50 80 70T10 170L-30 180Z", "#ec7f63", 0.7) +
    wash("M390-30H640V250Q560 200 540 130T430 60Z", "#f6c877") +
    wash("M-30 260Q40 250 48 330T10 470L-30 480Z", "#b9b6dc") +
    wash("M-30 640Q60 650 90 740T170 840H-30Z", "#f2b45f") +
    wash("M640 470Q540 520 560 620T450 840H640Z", "#a9aedb") +
    `<g fill="none" stroke="#d9a05c" stroke-width="2.4" opacity=".85" filter="url(#wk)"><path d="M-10 236Q80 210 110 130T270 60 330-20M640 160Q560 150 520 90T400-10M640 560Q560 600 520 700T470 820M-10 620Q80 640 120 730T200 820"/></g>` +
    at(38, 706, 0.75, branch(["#c98a4b", "#a96f3c"], 3, 0.8), 8) +
    scatter(5, 26, (r) => (r() > 0.6 ? heart("#e08c78") : r() > 0.3 ? sparkle("#d6a34e") : `<circle r="4" fill="#ee9f7d"/>`), [90, 90, 420, end ? 640 : 330], (x, y) => x > 130 && x < 480 && y > 120 && y < 420) +
    (end
      ? wash("M150 640Q300 600 450 640T440 726Q300 750 160 726Z", "#f7c6b4", 0.8) + at(220, 594, 1, mug("#f8ecd8", "#eab07a")) + at(222, 452, 0.72, steam()) + at(396, 594, 0.86, candle())
      : at(300, 398, 1.02, namePanel("#fbe6cc", "#a97a55")) +
        at(112, 430, 0.8, sprig("#9a7b4e"), -16) +
        at(488, 430, 0.8, sprig("#9a7b4e"), 16) +
        wash("M40 700Q300 670 560 700T520 742Q300 760 70 740Z", "#e8cfae", 0.65) +
        at(124, 706, 0.86, jar(babysBreath(3))) +
        at(446, 706, 0.94, books(["#6f8aa8", "#d98583", "#e8b45c"])) +
        at(268, 712, 1.02, mug("#f8ecd8", "#eab07a")) +
        at(270, 566, 0.62, steam()) +
        at(176, 742, 0.62, candle()) +
        at(388, 746, 0.62, notebook("#c98a4b"), 6))
  );
}

function lake(end: boolean) {
  const y = end ? 0 : 0;
  return (
    PAPER("#fbf7ee", 0.3) +
    wash("M-30 60Q200 10 640 90V240Q300 170-30 230Z", "#cfe0ea", 0.55) +
    `<circle cx="484" cy="112" r="74" fill="#f6b48c" filter="url(#wc)"/><circle cx="484" cy="112" r="70" fill="#f9c9a2" opacity=".65"/>` +
    wash("M320 128Q420 100 640 140V176Q440 150 330 166Z", "#fdf3e6", 0.9) +
    at(500, 206, 0.8, birds("#3f5a6b")) +
    `<g transform="translate(0 ${y})">` +
    wash("M-30 520L70 452 150 498 250 430 350 500 470 440 640 520V600H-30Z", "#a9c4d8") +
    wash("M-30 560L110 500 220 548 330 506 440 556 560 500 640 540V620H-30Z", "#6f98b4", 0.9) +
    wash("M-30 586Q300 566 640 584V830H-30Z", "#8fb8cf") +
    wash("M260 590Q400 584 520 592 460 700 380 830H280Q330 690 260 590Z", "#fbd3b4", 0.75) +
    `<g stroke="#fff" stroke-linecap="round" opacity=".55" stroke-width="3" filter="url(#wk)">${Array.from({ length: 22 }, (_, i) => `<path d="M${(i * 97) % 560} ${612 + ((i * 41) % 180)}h${30 + ((i * 23) % 60)}"/>`).join("")}</g>` +
    `<g filter="url(#ws)">${Array.from({ length: 13 }, (_, i) => at(372 + i * 20, 592 - (i % 3) * 5, 0.42 + i * 0.05 + (i % 2) * 0.1, pine(["#3f6663", "#53807a", "#2f5254"][i % 3]))).join("")}</g></g>` +
    at(-14, 330, 1.25, branch(["#5f8f8a", "#87ad8f", "#4d7a8c"], 2, 1.15), 34) +
    at(-26, 210, 1.05, branch(["#87ad8f", "#4d7a8c", "#a8c3a0"], 7, 1.1), 72) +
    at(20, 560, 0.95, branch(["#4d7a8c", "#5f8f8a"], 5, 1), 14) +
    `<g filter="url(#ws)"><path d="M-30 830Q-20 700 80 716T190 830Z" fill="#8b8793"/><path d="M130 830Q160 736 240 756T320 830Z" fill="#a89f9c"/></g>` +
    at(66, 786, 0.8, branch(["#87ad8f", "#a8c3a0"], 9, 0.9), 24)
  );
}

const SPINES: [string, string][] = [["#e58a82", "#fbe3c4"], ["#9cc3a0", "#fff4dc"], ["#f0d276", "#a9713c"], ["#b9a3d8", "#fff1f4"], ["#d9a0cb", "#fff4dc"], ["#e87f72", "#ffe9c4"], ["#93bcd6", "#fff4dc"], ["#c9769a", "#ffe6ee"], ["#a5c99c", "#fff8e4"], ["#8d93d0", "#f4ecff"], ["#f0a765", "#fff1d6"], ["#8fc4c6", "#fffaf0"], ["#d9899b", "#fff1d6"], ["#a18fd0", "#fff1f4"]];
function library(end: boolean) {
  const r = rng(end ? 11 : 4);
  const FL = ["#f0c14b", "#e58aa0", "#7f9fd0", "#e9a07c", "#b79bd6", "#f3b9c4"];
  let y = -14;
  let spines = "";
  let garden = "";
  for (let i = 0; y < 806; i++) {
    const [c, ink] = SPINES[(i + (end ? 5 : 0)) % SPINES.length];
    const h = 38 + Math.floor(r() * 26);
    const w = 176 + Math.floor(r() * 44);
    const motif = i % 3 === 0 ? [0, 1, 2].map((k) => at(66 + k * 32, h / 2, 0.2, flower(ink, c, 5, i + k))).join("") : i % 3 === 1 ? `<rect x="66" y="${h * 0.24}" width="62" height="${h * 0.52}" rx="4" fill="${ink}" opacity=".85"/><path d="M76 ${h * 0.43}h42M82 ${h * 0.6}h30" stroke="${c}" stroke-width="3"/>` : `<path d="M58 ${h / 2}q12-14 24 0t24 0 24 0" fill="none" stroke="${ink}" stroke-width="3"/>`;
    spines += at(0, y, 1, `<rect x="-10" width="${w}" height="${h}" rx="7" fill="${c}"/><rect x="-10" y="${h - 7}" width="${w}" height="7" rx="3" fill="${shade(c, -0.12)}"/><path d="M22 0V${h}M30 0V${h}M${w - 40} 0V${h}M${w - 48} 0V${h}" stroke="${ink}" stroke-width="3" opacity=".85"/>${motif}`, (r() - 0.5) * 1.6);
    const len = 40 + r() * 70;
    const kind = i % 4;
    const gx = w - 14;
    const gy = y + h / 2;
    garden += at(gx, gy, 1, `<path d="M0 0Q${n1(len * 0.6)} ${n1(-14 + r() * 26)} ${n1(len)} ${n1(r() * 10)}" fill="none" stroke="#8aa277" stroke-width="3"/>`);
    garden += kind === 3 ? at(gx, gy, 0.42, branch(["#8aa277", "#a9bf8f", "#c9b46a"], i + 2, 1), 82 + r() * 12) : at(gx + len, gy + 4, 0.42 + r() * 0.34, flower(FL[i % FL.length], "#e2a53a", 5 + (i % 3), i + 1), r() * 60);
    if (i % 2) garden += at(gx + len * 0.4, gy - 12, 0.26, flower(FL[(i + 3) % FL.length], "#e2a53a", 5, i + 9), 20);
    y += h + 1;
  }
  return PAPER("#fffcf6", 0.25) + `<g filter="url(#wk)">${garden}</g><g filter="url(#ws)">${spines}</g>`;
}

function study(end: boolean) {
  const line = "#2a2526";
  return (
    PAPER("#fbf6ec", 0.3) +
    wash("M330 330Q520 300 640 400V700H300Q260 460 330 330Z", "#e6d8c4", 0.8) +
    wash("M-30-30H190Q180 90 60 100L-30 110ZM420-30H640V120Q520 110 420-30Z", "#e9dcc8", 0.8) +
    at(116, -40, 1.05, branch(["#a3362f", "#b9483c"], 3, 1.3, 4), 200) +
    at(466, -10, 0.95, sprig("#c98f5c"), 214) +
    at(548, -24, 0.9, branch(["#2d3a3d", "#8a5a3c"], 6, 1.2, 4), 164) +
    scatter(8, 34, () => `<circle r="3.6" fill="${line}"/>`, [20, 20, 560, 480], (x, y) => x > 90 && x < 520 && y > 130) +
    wash("M-30 690H640V830H-30Z", "#a3362f") +
    `<rect y="700" width="600" height="100" fill="#9c302a" opacity=".85"/>` +
    (end
      ? at(300, 712, 1.08, books(["#23373b", "#a3362f", "#d9b98c", "#23373b"])) + at(300, 544, 0.84, mug("#b8443a", "#8f2f2a", false)) + at(300, 430, 0.62, steam("#d9c4a8"))
      : at(18, 712, 1.02, shelf([[62, 226, "#a3362f"], [30, 190, "#d9b98c"], [40, 176, "#23373b"], [34, 204, "#8a4a34"], [30, 184, "#2f4b4f", 7]])) +
        at(74, 482, 0.62, branch(["#2d3a3d", "#c98f5c", "#a3362f"], 8, 1), -6) +
        at(302, 716, 0.86, pencilCup("#d9b98c")) +
        at(466, 734, 1.0, books(["#23373b", "#a3362f"])) +
        at(466, 652, 0.78, mug("#b8443a", "#8f2f2a", false)) +
        at(462, 540, 0.5, steam("#d9c4a8"))) +
    at(108, 786, 0.42, notebook("#23373b"), -72)
  );
}

function rosy(end: boolean) {
  return (
    PAPER("#f8dcd8", 0.4) +
    wash("M-30-30H640V60Q420 130 260 90T-30 190Z", "#d9b8d6", 0.8) +
    wash("M-30 300Q200 250 640 330V540Q300 470-30 520Z", "#e9c6dc", 0.7) +
    wash("M640 560Q380 600 300 720T200 830H640Z", "#d3b2d2", 0.7) +
    `<g filter="url(#wk)">${gingham("#d9697f", -10, 560, 300, 260, 34)}${gingham("#d9697f", 380, -10, 240, 190, 34)}</g>` +
    at(590, 330, 0.95, branch(["#8f9a6a", "#a9b184"], 2, 1), -34) +
    at(6, 470, 0.8, branch(["#8f9a6a", "#7d8a5c"], 5, 1), 30) +
    scatter(12, 26, (r) => (r() > 0.45 ? heart("#c9586f") : sparkle("#a9626f")), [30, 40, 540, 480], (x, y) => (x > 100 && x < 500 && y > 130 && y < 430) || (x > 360 && y < 170)) +
    (end
      ? at(190, 742, 0.98, mug("#fdf0e2", "#eab0b4", false)) + at(192, 600, 0.68, steam("#fff")) + at(440, 746, 0.95, books(["#8f6f9c", "#cf7484", "#e9b0a6"]))
      : at(150, 742, 0.94, mug("#fdf0e2", "#eab0b4", false)) + at(152, 608, 0.6, steam("#fff")) + at(330, 752, 0.88, books(["#8f6f9c", "#cf7484"])) + at(496, 760, 0.98, notebook("#c9586f"), 8) + at(332, 640, 0.7, flower("#ef9aa8", "#e8ae3c", 5, 3)) + at(384, 660, 0.46, flower("#f6c1c6", "#e8ae3c", 5, 5)))
  );
}

function post(end: boolean) {
  const words = (seed: number, w: number, rows: number) => {
    const r = rng(seed);
    return Array.from({ length: rows }, (_, i) => {
      let x = 10;
      let s = "";
      while (x < w - 24) {
        const l = Math.min(6 + r() * 26, w - 12 - x);
        s += `M${n1(x)} ${20 + i * 11}h${n1(l)}`;
        x += l + 5;
      }
      return `<path d="${s}" stroke="#5a4a3a" stroke-width="2.6" opacity=".55"/>`;
    }).join("");
  };
  const scrap = (x: number, y: number, w: number, h: number, c: string, r: number, inner = "") => at(x, y, 1, `<path filter="url(#wc)" d="M0 0H${w}V${h}H0Z" fill="#b98f5c" opacity=".5"/><path filter="url(#wk)" d="M3 3L${w * 0.4} 0 ${w - 2} 5 ${w} ${h * 0.5} ${w - 5} ${h - 2} ${w * 0.5} ${h} 2 ${h - 4} 0 ${h * 0.4}Z" fill="${c}"/>${inner}`, r);
  const mark = `<g fill="none" stroke="#3c3634" stroke-width="2.6" opacity=".75"><circle r="36"/><circle r="25"/><path d="M38-14q12-7 24 0t24 0M38 0q12-7 24 0t24 0M38 14q12-7 24 0t24 0"/></g>`;
  return (
    PAPER("#f1e4c8", 0.8) +
    wash("M-30-30H640V120Q400 60 200 110T-30 60Z", "#d9bd8a", 0.65) +
    wash("M640 520Q500 560 520 700T420 830H640Z", "#d3ae76", 0.6) +
    wash("M120 200Q220 260 200 400T230 620Q160 700 100 620Z", "#8fb3c4", 0.55) +
    (end ? "" : `<g stroke="#6d5a48" stroke-width="1.8" opacity=".45">${Array.from({ length: 11 }, (_, i) => `<path d="M250 ${440 + i * 30}H566"/>`).join("")}</g>`) +
    scrap(-8, 14, 176, 230, "#eedcb6", -1.5, words(3, 170, 18)) +
    scrap(-6, 268, 160, 220, "#e8d3a8", 1.4, words(6, 156, 17)) +
    scrap(-10, 524, 180, 260, "#eedcb6", -1, words(9, 174, 21)) +
    scrap(70, 226, 122, 92, "#fbf3e2", 4, `<path d="M16 34q14-18 26 0t24 0 24 0M18 60q12-12 22 0t22 0" fill="none" stroke="#4a3a2c" stroke-width="2.4"/>`) +
    at(206, 76, 0.86, stamp("#5f86a6", at(0, 22, 0.3, sprig("#fdf5e4")) , "5c"), 5) +
    at(196, 178, 0.82, stamp("#b4654e", at(0, 6, 0.62, flower("#fbe3c4", "#e8ae3c", 6, 2)), "2d"), -6) +
    at(196, 566, 0.86, stamp("#6f7a55", at(0, 4, 0.5, butterfly("#f6e3b4")), "3c"), 4) +
    at(190, 672, 0.84, stamp("#8a6f9c", at(0, 40, 0.36, lavender("#e9dcf4", 3)), "8d"), -5) +
    at(196, 126, 0.9, mark, -12) +
    at(176, 730, 0.86, mark, 10) +
    at(150, 440, 1, sprig("#7d8a5c"), 24)
  );
}

export type ArtTheme = "cafe" | "lake" | "library" | "study" | "rosy" | "post";
const DRAW: Record<ArtTheme, (end: boolean) => string> = { cafe, lake, library, study, rosy, post };
export const artPage = (id: ArtTheme, end = false) => wrap(DRAW[id](end));
