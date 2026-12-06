// Uygulama simgesini ve açılış ekranını üretir (assets/*.png). Bir kez çalıştırılır, çıkan dosyalar depoya konur.
// Çalıştırmak için: npm install sharp && node tools/simgeler.mjs
// (sharp yoksa SVG_DIR=klasör ile çalıştırılırsa yalnızca SVG dosyalarını o klasöre yazar.)
// Simge: ceviz rahle zemininde sedef kakma sekiz köşeli yıldız (uygulamanın başlığındaki kemerin ortasındaki yıldız).
import { promises as fs } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'assets');

// Sekiz köşeli yıldız (iç içe iki kare): R dış köşe uzaklığı, ortası (54, 54).
function yildizYolu(R) {
  const a = 0.2929 * R, b = 0.7071 * R, f = (n) => Math.round(n * 100) / 100;
  const p = [[0, -R], [a, -b], [b, -b], [b, -a], [R, 0], [b, a], [b, b], [a, b], [0, R], [-a, b], [-b, b], [-b, a], [-R, 0], [-b, -a], [-b, -b], [-a, -b]];
  return 'M' + p.map(([x, y]) => f(54 + x) + ' ' + f(54 + y)).join(' L') + 'Z';
}
const defs = `<defs>
  <radialGradient id="ceviz" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#5e3b20"/><stop offset=".6" stop-color="#3f2716"/><stop offset="1" stop-color="#24150b"/></radialGradient>
  <linearGradient id="sedef" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f2e7"/><stop offset=".35" stop-color="#d3e3ea"/><stop offset=".65" stop-color="#ecdcf0"/><stop offset="1" stop-color="#f5ebd6"/></linearGradient>
</defs>`;
// Güvenli alan yarıçapı 33: dış yıldız 28,5 birim.
const yildiz = `
  <path fill="url(#sedef)" stroke="#8a6a2f" stroke-width="1.4" d="${yildizYolu(28.5)}"/>
  <path fill="#3b2415" stroke="#c9a24e" stroke-width="1.6" d="${yildizYolu(15)}"/>
  <circle cx="54" cy="54" r="5.2" fill="url(#sedef)"/>`;

const svg = (size, zemin, icerik, olcek = 1) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 108 108">${defs}
  ${zemin ? `<rect width="108" height="108" fill="${zemin === true ? 'url(#ceviz)' : zemin}"/>` : ''}
  <g transform="translate(54 54) scale(${olcek}) translate(-54 -54)">${icerik}</g>
</svg>`;

const DOSYALAR = {
  'icon-only.png': svg(1024, true, yildiz, 1.25),
  'icon-foreground.png': svg(1024, false, yildiz, 1),
  'icon-background.png': svg(1024, true, ''),
  // Açılış ekranı düz ceviz renginde: uygulamanın zeminine (#2c1a0f) renk atlamadan geçer.
  'splash.png': svg(2732, '#2c1a0f', yildiz, 0.3),
  'splash-dark.png': svg(2732, '#2c1a0f', yildiz, 0.3),
};

if (process.env.SVG_DIR) {
  for (const [ad, kod] of Object.entries(DOSYALAR)) await fs.writeFile(path.join(process.env.SVG_DIR, ad.replace('.png', '.svg')), kod);
  console.log('SVG dosyaları yazıldı:', process.env.SVG_DIR);
} else {
  const sharp = (await import('sharp')).default;
  for (const [ad, kod] of Object.entries(DOSYALAR)) {
    await sharp(Buffer.from(kod)).png().toFile(path.join(OUT, ad));
    console.log('yazıldı:', ad);
  }
}
