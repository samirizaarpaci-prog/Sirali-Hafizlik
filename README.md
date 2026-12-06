# Sıralı Hafızlık

**Fâtiha'dan başlayarak sırayla ezber, kendiliğinden planlanan tekrar.** SRA Atölye'nin hafızlık uygulaması.

Her gün hedeflenen yeni ders ezberlenir; her sayfa sırayla yarı haftalık, haftalık, 2 haftalık, aylık, 2 aylık ve 3 aylık tekrarlardan geçer.
Zayıf işaretlenen sayfa sonraki aşamaya geçmez, başa döner; üçüncü dönüşte 3 günlük yoğun tekrara alınır.
Arka plan rahle görünümündedir.

## Telefona kurmak

Deponun **Releases** sayfasındaki en yeni `sirali-hafizlik-…-deneme.apk` dosyasını telefonda indirip aç.
"Bilinmeyen uygulamalar" uyarısı çıkarsa **Ayarlar**'dan bu kaynağa izin ver ve **Yükle**'ye bas.
Yeni sürüm eskisinin üstüne kurulur; kayıtlar silinmez.

İlk açılışta bildirim izni istenir. Günlük hatırlatma ve yoğun tekrar okumalarının vakti, uygulama kapalıyken de telefonun bildirimi olarak gelir.

## Tekrar düzeni

| Aşama | Ne zaman | Hangi sayfalar |
|---|---|---|
| Yarı haftalık | Seçilen iki tekrar gününde (ör. Çarşamba ve Cumartesi) | Son tekrar gününden beri ezberlenenler ve başa dönen zayıf sayfalar |
| Haftalık | Haftalık tekrar gününde | Yarı haftalık tekrarı geçenler; böylece son 7 günün bütün ezberi |
| 2 haftalık | Yine haftalık tekrar gününde | Bir önceki haftanın ezberi |
| Aylık | Her ayın 1'inde başlar, 7 güne bölünür | 2 haftalık tekrarı geçenler |
| 2 aylık | İki ayda bir, ayın 1'inde başlar, 7 güne bölünür | Aylık tekrarı geçenler |
| 3 aylık | Üç ayda bir, ayın 1'inde; günde 20 sayfa | Bütün ezber baştan sona. Hafızlık bitene kadar sürer |

Yeni ders kuralları (ikisi de **Ayarlar**'dan değişir):
- Aylık, 2 aylık ve 3 aylık tekrar bitene kadar yeni ders verilmez. Tekrarlar öne alınırsa erken biter.
- Tekrar günlerinde yeni ders: **Verme** (önerilen) / **Tekrarlar bitince ver** / **Her zaman ver**.
- Yeni ders durduğunda fazladan ders de eklenemez.

Zayıf sayfa: sonraki aşamaya geçmez, yarı haftalığa döner. 3. dönüşte (ya da istenince) 3 gün yoğun tekrar: 5, 4, 3 okuma;
okumalar arası ilk 15 dakika, sonra her seferinde 2,5 katı. Bütün sayılar uygulamanın **Ayarlar** bölümünden değiştirilebilir.

Fazladan ders ve tekrar: hedeften fazla ders eklenebilir, eklenen fazladan ders ezberlenmeden kaldırılabilir; bugün ezberlenen son sayfa **Ezberi geri al** ile geri alınır.
**Fazladan tekrar yap** önümüzdeki 7 günün tekrarlarını gösterir. Bugün okunan sayfa o günün listesinden düşer ve takvimi o gün okunmuş gibi sürer.
Bugün ezberlenen ya da bugün okunan sayfa aynı gün yeniden öne alınmaz.

## Sınıf (tasarım önizlemesi)

Bugün sekmesinin altındaki **Sınıf** panelinde hesap açılır; hoca sınıf kurar, talebeler kodla ya da linkle katılır.
Her sınıf için ders kontrolü seçilir: **Hoca işaretler** (hoca dersi ve tekrarı Geçti/Geçmedi diye işaretler, talebe takip eder)
ya da **Talebe işaretler** (talebe kendisi işaretler, hoca takip eder). Hoca, hesabı olmayan talebeyi de sınıfa kaydedebilir;
böyle talebenin kontrolü hep hocadadır.

Şimdilik bir **tasarım önizlemesidir**: sunucu bağlı değildir; hesap ve sınıf bilgileri yalnızca o telefonda durur.
Örnek sınıf eklenebilir, örnek kodlarla (KURS26, GRUP26) katılma denenebilir. Sunucu seçilince aynı ekranlar gerçek hesaplara bağlanacak.

## Depodaki dosyalar

| Dosya / klasör | Ne işe yarar |
|---|---|
| `web/sirali-hafizlik.html` | Uygulamanın kendisi: ekranlar, tekrar hesabı, kayıt. Tek dosya. |
| `scripts/hazirla.mjs` | `web/sirali-hafizlik.html` dosyasını telefona hazırlar (`www/`), yazı tiplerini pakete gömer |
| `native-entry.js` | Telefona özel bağlantılar: geri tuşu, arka plana geçerken kaydetme, bildirimler |
| `scripts/patch-android.mjs` | Android projesine sürüm numarasını, deneme imzasını ve bildirim izinlerini yazar |
| `capacitor.config.json` | Uygulama adı, kimliği ve zemin rengi |
| `assets/` | Uygulama simgesi ve açılış ekranı (`tools/simgeler.mjs` üretir) |
| `keys/` | Deneme APK'larının sabit test anahtarı |
| `.github/workflows/android.yml` | Android paketini GitHub'ın bilgisayarlarında derler |

## Android paketi nasıl oluşur?

Bu depoya her yeni değişiklik geldiğinde GitHub paketi kendiliğinden derler (yaklaşık 5-10 dakika).
Bitince **Releases** sayfasında yeni `sirali-hafizlik-…-deneme.apk` dosyası olur. Yalnızca son iki deneme sürümü tutulur.
Derleme hata verirse ayrıntısı **Issues** sayfasına "Derleme hatası" başlığıyla yazılır.

Derlemeyi elle başlatmak için: **Actions → Android paketi → Run workflow**.

## Kayıtlar nerede durur?

Telefon uygulamasında bütün kayıtlar telefonun içinde, uygulamanın kendi alanında durur. Sunucu yoktur.
Uygulamayı kaldırmak ya da uygulama verilerini silmek kayıtları da siler; bu yüzden **Ayarlar → Yedeği kopyala** ile ara sıra yedek al.
Claude'daki sürümde tutulan kayıtlar da aynı yolla taşınır: orada **Yedeği kopyala**, telefonda **Yedekten geri yükle**.

## Uygulama kimliği

`com.sraatolye.siralihafizlik`. Google Play'de yayınlandıktan sonra değiştirilemez.
