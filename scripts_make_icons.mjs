// Makes every icon from one drawing. Run: npm run android:icons
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

mkdirSync("assets", { recursive: true });
const MARK = `<g transform="rotate(-6 512 512)"><rect x="196" y="206" width="640" height="640" rx="96" fill="#3a2a72" opacity=".28"/><rect x="184" y="188" width="640" height="640" rx="96" fill="#fff6e6"/><rect x="224" y="228" width="560" height="560" rx="66" fill="none" stroke="#e79a86" stroke-width="13" stroke-dasharray="40 27" stroke-linecap="round"/><path fill-rule="evenodd" fill="#5b43b8" d="M380 318H530C640 318 706 384 706 474S640 630 530 630H478V716Q478 748 446 748H412Q380 748 380 716ZM532 556C454 508 462 444 500 444 518 444 532 458 532 472 532 458 546 444 564 444 602 444 610 508 532 556Z"/><path d="M532 556C454 508 462 444 500 444 518 444 532 458 532 472 532 458 546 444 564 444 602 444 610 508 532 556Z" fill="#f0708a"/></g><g transform="rotate(-10 512 180)"><path d="M352 130H672L660 156 672 182 660 208 672 234H352L364 208 352 182 364 156Z" fill="#ffcf6b"/><path d="M412 130l-34 104M476 130l-34 104M540 130l-34 104M604 130l-34 104M664 130l-34 104" stroke="#fff2cf" stroke-width="17" opacity=".85"/></g>`;
const GRAD = `<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b7a2f5"/><stop offset="1" stop-color="#7a5fd8"/></linearGradient></defs>`;
const svg = (inner, size = 1024) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024">${inner}</svg>`);
const scaled = (s) => `<g transform="translate(${512 - 512 * s} ${512 - 512 * s}) scale(${s})">${MARK}</g>`;
const full = `${GRAD}<rect width="1024" height="1024" fill="url(#b)"/>`;
const rounded = `${GRAD}<rect width="1024" height="1024" rx="230" fill="url(#b)"/>${MARK}`;
const png = (inner, file, size = 1024) => sharp(svg(inner, size)).png().toFile(file);

await png(full + MARK, "assets/icon-only.png");
await png(scaled(0.72), "assets/icon-foreground.png"); // Android crops the edges, so the drawing stays in the middle
await png(full, "assets/icon-background.png");
const splash = `<rect width="1024" height="1024" fill="#f6f0fa"/><g transform="translate(392 392) scale(.234)">${rounded}</g>`;
await png(splash, "assets/splash.png", 2732);
await png(splash, "assets/splash-dark.png", 2732);
await png(full + MARK, "store/icon-512-new.png", 512);
await png(rounded, "src/app/apple-icon.png", 180);

// favicon.ico with a 48px picture inside
const p = await sharp(svg(rounded, 48)).png().toBuffer();
const h = Buffer.alloc(22);
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h[6] = 48; h[7] = 48; h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(p.length, 14); h.writeUInt32LE(22, 18);
writeFileSync("src/app/favicon.ico", Buffer.concat([h, p]));
console.log("icons ready");
