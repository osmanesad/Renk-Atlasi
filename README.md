# Söğürmeli Yokuş ve Ayşegül’ün Renk Atlası

İstanbul’da yağmurlu bir geceyle başlayan, analog fotoğraflar ve kolajlarla devam eden iki tarayıcı oyunu. İki oyun da bağımsız oynanabilir. Aralarında menüden geçiş yapabilirsin.

## ayseguldag.com

Portfolyo ve Renk Atlası Türkçe ve İngilizce kullanılabilir. Söğürmeli Yokuş Türkçedir. Birleşik siteyi kurmak için `ayseguldag/` dizininin **içeriğini** alan adının web köküne kopyala. `index.html` doğrudan kökte, oyunlar `renk-atlasi/` altında yer alır. [Portfolyo ve yayın rehberi](PORTFOLYO.md) yerel önizleme ve paketleme adımlarını içerir. Aşağıdaki `public/` talimatları yalnızca oyunları bağımsız kurmak içindir.

## Söğürmeli Yokuş

Ayşegül ve Osman, yağmurlu bir İstanbul gecesinde Hacıoğlu Sokak’taki DASE Coffee’den yola çıkar. Avam Kahvesi’nde çay ve defter, yokuşun ardından Hayri Usta’da söğürmeli dürüm, Taksim Tünel’de 50N bekleyişi… Oyuncu Ayşegül’ün seçimlerine eşlik eder. Şişhane’de Osman iner. Gecenin son bölümünde Ayşegül’ün eve dönüşü ve ikilinin mesajları vardır.

## Ayşegül’ün Renk Atlası

Bu kez yol arkadaşın sarı gözlü Kraliçe Tabağı. Gece kafesinden deniz kıyısına, gizli bahçeden gün batımına uzanan sekiz hayalî durakta kayıp renkleri ararsın. Bulduğun fotoğrafları yapbozlarda birleştirir, topladığın renk ve dokularla kendi kolajını hazırlarsın. Anı Defteri gezdiğin yerleri ve açtığın eserleri saklar. Kraliçe Tabağı’nın burnu da seni gizli bir renge götürebilir.

Renk Atlası’nın çıkış noktası Ayşegül DAĞ’ın analog fotoğraf, boya ve farklı malzemelerle ürettiği 42 kolajdır. Keşif sahneleri kurgudur. Oyunda süre sınırı, can kaybı veya zorunlu puan yoktur.

| Katkı | İsim |
| --- | --- |
| Eserler | Ayşegül DAĞ |
| Tasarım ve geliştirme | Mason Dase |
| Destek | Yapay zekâ |

## Çalıştırma

1. Depoyu klonla veya ZIP olarak indirip aç.
2. Terminalde proje kökünden:
   - `npm test` (Node.js ile bağımlılıksız testler)
   - `npm run serve` veya `python3 -m http.server 8000 --directory public`
3. Tarayıcıda `http://localhost:8000/renkatlasi.html` adresini aç.

**İki oyun da pakete dahildir.** İlk oyun Söğürmeli Yokuş için `http://localhost:8000/aysegul.html` adresini aç. Hikâyeli ilk oyun, açılış şiiri kaldırılmış ve Renk Atlası bağlantısı eklenmiş son sürümüdür; kaynak dosya aynen korunmuştur. Renk Atlası menüsünden geri dönebilirsin. Ortak hikâye bağını `STORY.md` içinde özetledik.

## Yapı

```
AGENTS.md                     Codex için çalışma kuralları
ROADMAP.md                    Sonraki dört oynanabilir modül
STORY.md                      İki oyunun hikâye bağı ve koruma kuralları
CODEX_BASLANGIC.md             İlk görev komutu
README.md                     Bu belge
DEPLOYMENT.txt                cPanel kurulum notu
package.json                  Başlatma ve test komutları
public/
  aysegul.html                 Söğürmeli Yokuş, ilk oyun
  renkatlasi.html              Üretimde kullanılan giriş
  renk-atlasi.html             Uyumlu ikinci giriş, aynı içerik
  renk-atlasi-assets/
    style.css                  Retro ve duyarlı tasarım
    art.js                     42 eserin ölçüleri ve dosya yolları
    game.js                    Oyun, yapboz, galeri, kayıt ve canvas
    images/01.webp ... 42.webp
tests/
  smoke.cjs                    Node sahte DOM olay/akış testleri
  assets.cjs                   Dosya ve WebP doğrulaması
```

## Mevcut özellikler

- Sarı gözlü Kraliçe Tabağı ve sekiz canlı piksel sahne.
- İlk taramada (01) dört parçalı `2×2` rehberli ilk kolaj; iki doğru hamleden sonra normal rotaya geçiş. Eğitim bir kez tamamlanınca tarayıcı hatırlar, tekrar oynatılabilir.
- Normal rota eser sırası: 06, 04, 10, 19, 29, 34, 39, 40; 3×3 veya 4×4 yapboz, sürükle-bırak, dokun/ardından dokun, klavye, orijinal görsel ipucu, yeniden karıştırma ve tamamlanma.
- 42 eser galerisi, serbest oyun.
- localStorage ile ilerleme; oturumlar arası tamamlanan eserler saklanır.
- Mobil duyarlı CSS, sahne ve oyun kontrolleri.
- Renk paleti: gece moru, altın sarısı, neon pembe, turkuaz; DASE Coffee kurumsal görünümü kullanılmaz.

## Üretim / hosting

Osman sunucu sürümünün çalıştığını doğruladı: https://osmanesad.com/renkatlasi.html. Önceki tek HTML ile cPanel 500 hatası alındı; dosyalar ayrı WebP/CSS/JS olarak sunulduğunda sorun giderildi. Kesin 500 nedeni sunucu loglarından doğrulanmadı.

`public/` içeriği statik dosyalardır. Klasörün içindekileri cPanel'deki ilgili web köküne yükle; public klasörünün kendisini yükleme. İki Renk Atlası giriş HTML'i aynı kalmalıdır. `aysegul.html` zaten yayındaysa mevcut sürümün yedeğini al; yalnızca kullanıcı isterse paketteki sürümle değiştir. Başka sayfalara ve .htaccess'e dokunma. Mevcut dosyaların yedeğini al. Paket, PHP, Supabase, ödeme, oturum hesabı veya arka uç gerektirmez. Codex geliştirme sırasında canlı sitede değişiklik yapmamalı; son paket kullanıcıya teslim edilip onun onayıyla yüklenmeli.

## Doğrulama durumu

Önceki sürümde yerel HTTP sunucusunda 47 statik URL'nin HTTP 200 yanıtı doğrulandı. Node testleri ilk öğretici, simüle dokunma ve sürükleme, 3×3/4×4, sonraki bölüm, kayıt, galeri ve 8 canvas çizim fonksiyonunu kapsar. İlk oyunun kaynak dosyası da kontrol edildi; iki oyun arasındaki bağlantıların hedefleri pakette mevcut. Fiziksel iPhone/Android ve gerçek tarayıcı görsel testleri henüz yapılmadı. Codex'te gerçek tarayıcı testi önceliklidir; test edilemeyen durumları açıkça bildir.

Yeni aşamalar için ROADMAP.md ve AGENTS.md'yi takip et.

## Dört modüllü yerel sürüm

Statik dağıtım paketi oluşturmak için proje kökünde `(cd public && zip -r ../renk-atlasi-cpanel.zip . -x "*.DS_Store")` çalıştır. Yalnızca Renk Atlası güncellenecekse arşivden iki Renk Atlası HTML dosyasını ve renk-atlasi-assets klasörünün tamamını kullan.

1. Yaşayan Sokaklar (walk.js) sekiz kurgusal sahneyi mevcut yapbozlara bağlar. Yönleri basılı tut, fotoğrafa yaklaş, E ile al ve tekrar E ile yapbozu aç. Sokağa dönünce çantan ve konumun korunur. Bitmemiş yapbozun taş dizilimi saklanmaz.
2. Kolaj Atölyesi (work.js) fotoğraf, renk ve desenli dokuları katman olarak işler. Tuvale dokunarak seç, sürükle veya oklarla taşı. Katman seç düğmesi üst üste gelenleri sırayla seçer. Kaydet tek yerel taslağı değiştirir. PNG indir 960 × 720 boyutunda kendi kompozisyonunu verir. Görsellerin aynı kaynaktan yüklenmesi için npm run serve kullan.
3. Anı Defteri (book.js) eski tamamlanma kayıtlarını, görülen çalışmaları ve sokak keşiflerini birlikte gösterir. Galeri önizlemesi ve yapboz açılışı görüldü sayılır. Sanatçının sağlayacağı metinler için art.js kayıtlarında isteğe bağlı description ve story alanları kullanılabilir.
4. Kediyle Etkileşim (companion.js) oturma, sıçrama ve koklama ile gizli bir atölye rengi ekler.

Yeni tarayıcı kayıtları atlas-street-v1, atlas-draft-v1, atlas-book-v1 ve atlas-mint-v1 anahtarlarını kullanır. Depolama kapalıysa oturum dışında kalıcılık beklenmez. npm test Node ortamında sahte DOM ile çalışır. Gerçek tarayıcıda 360 × 640, 390 × 844 ve masaüstünde yön basılı tutma, kaydırma, katman taşıma, PNG indirme ve yatay taşma ayrıca kontrol edilmelidir.
