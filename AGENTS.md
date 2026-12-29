# Söğürmeli Yokuş ve Renk Atlası — proje çalışma talimatları

## Kimlik ve amaç
- İki oyun aynı yaratıcı evrene dahildir: **Söğürmeli Yokuş** (ilk oyun, hikâye) ve **Ayşegül’ün Renk Atlası** (ikinci oyun, keşif ve kolaj). STORY.md dosyasını oku.
- Eserlerin sahibi **Ayşegül DAĞ**. Tasarım ve geliştirme **Mason Dase**. Destek **Yapay zekâ**. Bu kredileri görünür ve doğru tut.
- Renk Atlası’nda DASE Coffee adını, logosunu veya kurumsal sitesine benzeyen tasarımı oyun kimliği olarak kullanma. Söğürmeli Yokuş’ta DASE Coffee gerçek hikâye mekânı olarak mevcut; bu anlatı bağlantısını silme. Dase yalnızca tasarımcı adının parçası; canlı URL ve eski kayıt anahtarları teknik uyumluluk için kalabilir.
- Eserlerin renklerini ve dokularını koru. 42 mevcut WebP dosyası sanatçı kaynak materyali. Yeni oyun öğeleri orijinal piksel sanat olabilir; eserlerin kendilerini değiştirme veya eksiltme. Ayşegül’ün fotoğraf konumları, niyetleri, anlatıları bilinmiyorsa kesin gerçek gibi uydurma; oyun sahneleri kurgu olabilir, öyle tanımla.
- Atmosfer: analog anılar, şehir, deniz, kediler, özgürlük, eğlence, canlı renkler; retro piksel oyun, sade fakat oyun hissi güçlü.
- Oyuncuyu cezalandıran ölüm, can, süre sınırı, zorunlu puan veya ödeme mekanikleri yok.

## Mimari, yedek ve yayın
- Mevcut çalışan v3.0 sürümü esas al. İlk olarak değişiklik öncesi `npm test` çalıştır. Gerekirse git ile temel commit oluştur (git mevcutsa); kullanıcıya ait başka değişiklikleri geri alma.
- Statik cPanel hosting uyumluluğunu koru: HTML/CSS/JS/WebP ayrı dosyalar, bağıl yollar, sunucu tarafında build veya DB zorunluluğu yok. Art dosyalarını tekrar HTML'e Base64 olarak gömme. Gereksiz bağımlılık ve ağ isteği ekleme.
- Gerekirse `game.js` içinde mevcut kodu güvenli, küçük modüllere ayır; var olan özellikleri kaybetme. Yeni modülleri ilgili alt dosyalara ayır; çift HTML girişinin davranışını eşitle.
- `public/renkatlasi.html` ve `public/renk-atlasi.html` iki geçerli adres. İkisi de aynı oyunu göstermeli. `public/aysegul.html` (Söğürmeli Yokuş) pakete dahildir; ilk oyunun olay akışını, diyaloglarını, oyuncu seçeneklerini ve mevcut iki yönlü geçişi koru. Yeni özelliklerin odağı Renk Atlası; ilk oyunu yalnızca kullanıcı isterse değiştir. Giriş şiirini geri ekleme.
- Live sitede işlem yapma, cPanel/.htaccess değişikliği yok. Kurulum için statik dosyaları hazırla; üretime yükleme kullanıcı kararıdır.
- localStorage eski kayıtları silme. Mevcut anahtarlar `dase-renk-atlasi-v1`, `renk-atlasi-tutorial-v2`, `renk-atlasi-lesson-01-v3`; yeni kayıt şeması versiyonlu ve geriye uyumlu olsun. Kayıt hatası oyunu kilitlememeli.

## Geliştirme yöntemi
- ROADMAP.md'deki 1→2→3→4 sırayla, oynanabilir küçük adımlar. Her adımda ilk oyun, iki yönlü menü geçişi, mevcut yapboz turu ve galeri çalışmaya devam etmeli. İlk iş bölüm 1 prototipi ve arayüz.
- Fare, dokunmatik, klavye; küçük telefonda rahat kullanım. Kedi hareketi için klavye ve görünür dokunmatik yön kontrolleri. `prefers-reduced-motion` saygısı, görünür odağı ve kontrastı koru.
- Her aşamada Node testlerini çalıştır ve yeni davranış için test ekle. Mevcut sahte DOM testlerini gerçek tarayıcı testi olarak sunma. Mümkün olduğunda masaüstü ve 390×844/360×640 mobil viewport testleri; yatay taşma yok, dokunmatik ve ekran klavyesi/scroll sorunları yok. Gerçek tarayıcı yoksa belirt.
- Ses gelecekte eklenirse yalnızca orijinal/izinli ortam sesleri, kullanıcı onayıyla ve kapatılabilir; otomatik ses oynatma yok.
- Değişiklikleri ve doğrulanan/ doğrulanamayan noktaları özetle; testli statik paketi kullanıcıya ver. Yeni arayüzün açık ve okunabilir olması, animasyonların amaçlı ve keyifli olması önemli.
