// "npx cap add android" sonrası küçük ayarlar: sürüm numarası, deneme APK'larının sabit imzası, bildirim izinleri.
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const APP = path.join(ROOT, 'android', 'app');
const log = (...a) => console.log('[android]', ...a);
const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8'));

// 1) Sürüm: her yeni derleme daha büyük bir versionCode alır (GitHub derleme sırası), böylece yeni sürüm eskisinin üstüne kurulur.
const run = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
const versionCode = 100 + run;
const versionName = pkg.version + '.' + run;
const gradle = path.join(APP, 'build.gradle');
let g = await fs.readFile(gradle, 'utf8');
g = g.replace(/versionCode\s+\d+/, 'versionCode ' + versionCode).replace(/versionName\s+"[^"]*"/, 'versionName "' + versionName + '"');

// 2) Deneme (debug) APK'ları depodaki sabit test anahtarıyla imzalanır: yeni sürüm eskisinin üstüne kurulur, kayıtlar silinmez.
//    (Bunu yazmazsak Gradle her derlemede yeni, rastgele bir anahtar üretir.)
const testKey = path.join(ROOT, 'keys', 'debug-test.p12');
if (existsSync(testKey) && !g.includes('debug-test.p12')) {
  const block = [
    '    signingConfigs {',
    '        debug {',
    "            storeFile file('" + path.relative(APP, testKey).split(path.sep).join('/') + "')",
    "            storeType 'pkcs12'",
    "            storePassword 'android'",
    "            keyAlias 'androiddebugkey'",
    "            keyPassword 'android'",
    '        }',
    '    }',
  ].join('\n');
  if (!/^android\s*\{/m.test(g)) throw new Error('build.gradle içinde "android {" bulunamadı');
  g = g.replace(/^android\s*\{/m, (s) => s + '\n' + block);
  log('deneme APK imzası: keys/debug-test.p12');
}
await fs.writeFile(gradle, g);
log('sürüm', versionName, '(' + versionCode + ')');

// 3) Bildirim izinleri: Android 13+ bildirim göstermek için izin ister; yoğun tekrar okumaları zamanında gelsin diye tam saatli alarm izni.
const manifest = path.join(APP, 'src', 'main', 'AndroidManifest.xml');
let m = await fs.readFile(manifest, 'utf8');
const izinler = ['android.permission.POST_NOTIFICATIONS', 'android.permission.SCHEDULE_EXACT_ALARM'];
for (const izin of izinler) {
  if (m.includes(izin)) continue;
  if (!/<\/manifest>/.test(m)) throw new Error('AndroidManifest.xml içinde </manifest> bulunamadı');
  m = m.replace(/<\/manifest>/, '    <uses-permission android:name="' + izin + '" />\n</manifest>');
  log('izin eklendi:', izin);
}
await fs.writeFile(manifest, m);
