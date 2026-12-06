// www klasörünü telefona hazırlar:
//   1) Yazı tipleri (Alegreya, Alegreya Sans) pakete gömülür, internetsiz de aynı görünsün
//   2) web/sirali-hafizlik.html → www/index.html (internetten yazı tipi satırları çıkar, telefon bağlantıları eklenir)
//   3) Yerel bağlantılar (geri tuşu, kayıt, bildirimler) → www/native.js
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const WWW = path.join(ROOT, 'www');
const require = createRequire(path.join(ROOT, 'package.json'));
const log = (...a) => console.log('[hazırla]', ...a);

function pkgDir(name) {
  try { return path.dirname(require.resolve(name + '/package.json')); } catch { return null; }
}
async function copy(from, to) {
  await fs.mkdir(path.dirname(to), { recursive: true });
  await fs.copyFile(from, to);
}

// 1) Yazı tipleri (SIL Open Font License). Yalnızca Türkçe için gereken latin + latin-ext.
const FONTS = [
  { pkg: '@fontsource/alegreya', weights: [500, 700] },
  { pkg: '@fontsource/alegreya-sans', weights: [400, 500, 700] },
];
async function fonts() {
  const out = path.join(WWW, 'fonts');
  await fs.mkdir(path.join(out, 'files'), { recursive: true });
  let css = '/* Pakete gömülü yazı tipleri (SIL Open Font License). scripts/hazirla.mjs üretir. */\n';
  let count = 0, missing = 0;
  for (const f of FONTS) {
    const dir = pkgDir(f.pkg);
    if (!dir) { log('UYARI:', f.pkg, 'bulunamadı'); missing++; continue; }
    for (const w of f.weights) {
      const src = path.join(dir, w + '.css');
      if (!existsSync(src)) { log('UYARI:', f.pkg, w, 'yok'); missing++; continue; }
      const text = await fs.readFile(src, 'utf8');
      for (const b of text.match(/@font-face\s*{[^}]*}/g) || []) {
        const m = b.match(/url\((?:'|")?\.\/files\/([^)'"]+?-(latin|latin-ext)-\d+-normal\.woff2)(?:'|")?\)/);
        if (!m) continue; // diğer alfabeler gerekmez
        await copy(path.join(dir, 'files', m[1]), path.join(out, 'files', m[1]));
        css += b.replace(/src:[^;]+;/, "src: url(./files/" + m[1] + ") format('woff2');") + '\n';
        count++;
      }
    }
  }
  await fs.writeFile(path.join(out, 'fonts.css'), css);
  log('yazı tipi yüzü:', count, missing ? '(eksik: ' + missing + ')' : '');
  return count > 0 && missing === 0;
}

// 2) Uygulama sayfası
export function telefonSayfasi(html, localFonts) {
  const once = html;
  if (localFonts) {
    html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, '')
      .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts/fonts.css">');
  }
  if (!html.includes('</head>') || !html.includes('</body>')) throw new Error('Sayfada </head> ya da </body> bulunamadı');
  html = html.replace('</head>', '<script>window.SIRALI_APP=true;</script>\n</head>')
    .replace(/<\/body>(?![\s\S]*<\/body>)/, '<script src="native.js"></script>\n</body>');
  if (html === once) throw new Error('Sayfa değişmedi');
  return html;
}
async function page(localFonts) {
  const html = telefonSayfasi(await fs.readFile(path.join(ROOT, 'web', 'sirali-hafizlik.html'), 'utf8'), localFonts);
  await fs.mkdir(WWW, { recursive: true });
  await fs.writeFile(path.join(WWW, 'index.html'), html);
  log('index.html yazıldı', Math.round(html.length / 1024) + ' KB', localFonts ? '(yazı tipleri pakette)' : '(yazı tipleri internetten)');
}

// 3) Yerel bağlantılar
async function native() {
  let build;
  try { ({ build } = await import('esbuild')); } catch { log('UYARI: esbuild yok, native.js atlandı'); return; }
  await build({ entryPoints: [path.join(ROOT, 'native-entry.js')], bundle: true, format: 'iife', minify: true, target: 'es2019', outfile: path.join(WWW, 'native.js'), logLevel: 'warning' });
  log('native.js paketlendi');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  await fs.rm(WWW, { recursive: true, force: true });
  const localFonts = await fonts();
  await page(localFonts);
  await native();
}
