# Dört modüllü geliştirme planı

STORY.md içindeki Söğürmeli Yokuş bağını ve iki oyunun ayrı oynanabilirliğini koru. Mevcut puzzle sistemi korunur. Asıl hedef onu bir 2D özgün, retro piksel keşif oyununa bağlamaktır.

## 1. Yaşayan sokaklar — keşif dünyası (öncelik)
- Mevcut 8 hareketli canvas temasını kullanarak başlanabilir; önce gece kafesi/sokak, sonra deniz kıyısı ve diğer duraklar.
- Sarı gözlü siyah kediyi oynanabilir karakter olarak kullan veya takipçisi yap. Masaüstünde ok/WASD, mobilde basılı tutulan yön kontrolü; kullanımı ilk girişte kısa öğret.
- Özgün piksel arka plan, katmanlı derinlik/parallax, yürüyüş animasyonu, çarpışma sınırları, tehlike olmayan gezinme, etkileşim noktaları. Durak/tabela gibi okunur yön göstergeleri.
- Her durakta bir fotoğraf/kâğıt/renk parçası veya keşfedilecek nesne ile etkileşim. Kolajı açmak, mevcut yapboza geçmek, tamamladıktan sonra dünyaya dönebilmek.
- Gerçek dünya konumları ve sanatçının gerçek anıları hakkında kaynak olmadan kesin iddia yok; önerilen mekânlar hayali/piksel ortamları.
- Kabul: telefon ve klavyede hareket + etkileşim; durak/puzzle/geri dönüş kaybolmuyor; öğretici ve tüm mevcut puzzle rotası hala çalışır. En az bir tamamlanabilir sahne, ardından sekiz durak.

## 2. Kolaj atölyesi — yaratıcı oyun
- Keşiflerden toplanan fotoğraf parçaları, renkler, dokular ve kâğıtlar bir envanterde.
- Kendi katmanlı kolajını oluştur: sürükle, yeniden konumlandır, döndür, boyutlandır, sırala, sil, geri al; dokunma ve fare desteği.
- Orijinal kullanıcı kaynak eserlerinin kayıtlarını değiştirme. Oluşturulan çalışma ayrı kullanıcı kompozisyonu, gerçek sanatçıya aitmiş gibi adlandırma; yerel canvas PNG dışa aktarımı.
- Sade arayüz, telefonda tıklanabilir araç kutusu; envanter depolama, kaydedilmiş taslak, yeni çalışma.
- Kabul: en az üç farklı malzeme türüyle yeni kompozisyon, dokunma, geri alma, taslak kaydı/yükleme, PNG dışa aktarım. Oyuncunun kendi çalışması olarak göster ve kaynak kredi bilgisine erişim sağla.

## 3. Anı defteri — keşif kayıtları
- Toplanan renkler, açılan eserler, duraklar ve oyuncunun keşifleri, analog günlük/film şeridi hissi veren bir defterde.
- Kalıcı koleksiyon: 42 eser galerisini koru; tamamlanan puzzle ve keşifler görünür, görülen/görülmeyen ayrımı yap.
- Ayşegül gerçek açıklamaları ve hikâyeleri sağladığında eklenecek opsiyonel metin alanları. Bu zamana kadar yalnızca oyun içi açıklamalar ve eser numaraları; uydurma alıntılar yok.
- Kabul: bir keşif yaptığında anı defterine kaydolması, yeniden açıldığında korunması, 42 eserin kaybolmaması, eski v3 kayıtlarının taşıması, geri dönüş.

## 4. Kediyle etkileşim — karakter ve sırlar
- Siyah kedide sarı gözler korunur; kendine özgü animasyonlar: yürüme, oturma, esneme, zıplama, başını çevirme ve kuyruk.
- Kediyi sev/çağır/takip et veya kedi karakterini kontrol ederken çevredeki nesneleri koklama gibi konuna uygun etkileşim; gizli renk, anı, malzeme veya minik piksel ayrıntıları bul.
- İsteğe bağlı gizli rotalar ve küçük pozitif tepkiler; zorunlu görev, ceza, süre, can, ölüm yok.
- Kabul: en az üç farklı kedi davranışı, bir gizli keşif, kayıt ve defter entegrasyonu; mobil dokunma, klavye ve azaltılmış hareket uyumu.

## Ortak kalite hedefleri

- Birinci modül temel yapı, sonraki modüller buna bağımlı. Her modül çalışır halde ve kendi testleriyle teslim edilsin.
- Mevcut 42 WebP, 8 rota ve puzzle serbest oyun korunmalı. Mevcut 01 eğitim devam etmeli; keşif için yeni kısa öğretici ayrı olmalı.
- Orijinal fotoğraflar ve kollajlar ön planda; piksel dünya onları gölgelememeli.
- İlk aşamada sayfalar ve CSS/JS modülleri düzenlenebilir, fakat GoDaddy/cPanel'e dağıtılan dosyaların statik olması şart. Canlı siteyi otomatik değiştirme.
- İleride opsiyonel TR/EN, ortam sesleri, gece-gündüz; temel dört aşama çalıştıktan sonra değerlendir.
