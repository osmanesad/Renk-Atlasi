# Ayşegül Dağ portfolyosu · Revizyon 2.4.2

Yeni sitenin web kökü `ayseguldag/`. Önceki tasarım `aysegul-studio/` içinde, iki oyun `public/` içinde duruyor. Portfolyo tek başına çalışır. Bağlantılar, fontlar ve görseller göreli yollarla yüklenir. Instagram’a yalnızca bağlantı açıldığında gidilir.

Yerel önizleme için proje kökünde `npm run studio` çalıştırıp [siteyi aç](http://127.0.0.1:8080/). Windows PowerShell betik çalıştırmayı kısıtlıyorsa `npm.cmd run studio` kullanılabilir. Sunucuda Node.js, Python veya derleme gerekmiyor.

`ayseguldag-rev242-cpanel.zip` arşivinin kökünde `index.html` bulunur. Üretime geçerken mevcut sitenin yedeğini alıp arşivin içeriğini alan adının web köküne açabilirsin. Oyunlar `renk-atlasi/` altında yer alır. Eski portfolyo ve sunucu ayarları pakete eklenmez.

## Dil seçimi

Portfolyo ve Renk Atlası ilk ziyarette Türkçe açılır. EN ve TR düğmeleri sayfayı yenilemeden dili değiştirir. Tarayıcı izin verirse tercih `aysegul-language-v1` anahtarında saklanır. Paylaşılabilir İngilizce bağlantılar için `/?lang=en`, `/eser/kagit-17.html?lang=en` veya `/renk-atlasi/?lang=en` kullan. Türkçeye doğrudan dönmek için `?lang=tr` ekle. Portfolyoda yalnızca Renk Atlası gösterilir. Söğürmeli Yokuş dosyası eski doğrudan bağlantılar için korunur.

Portfolyo metinleri `ayseguldag/js/english.js`, oyun metinleri `public/renk-atlasi-assets/english.js` içindedir. Ortak dil kodu `public/renk-atlasi-assets/language.js` içinde tutulur. Değişikliklerden sonra `node scripts/portfolyo.cjs` ile dağıtım dosyalarını güncelle ve `npm test` çalıştır.

## Renk Atlası

- Menüdeki Oyun bağlantısı, ziyaretçiyi galerinin altındaki tanıtıma götürür. “Renk Atlası’nı oyna” oyunun ana ekranını, “Kâğıt 01’i birleştir” ilk kolajı açar.
- Kâğıt çalışmalarının görüntüleyicisindeki oyun bağlantısı doğrudan eşleşen yapbozu açar. Örneğin `/renk-atlasi/?eser=kagit-17` ile Kâğıt 17 oynanabilir. “Esere dön” portfolyodaki aynı eseri açar. Tuval çalışmalarında oyun bağlantısı gösterilmez.
- Oyun kaynakları `public/` altında tutulur. Oyun veya portfolyo şablonunu değiştirdiğinde proje kökünde `node scripts/portfolyo.cjs` çalıştır. Bu komut `scripts/atlas.cjs` ile 42 özgün görseli karşılaştırır, portfolyodaki dosyalara bağlar ve ilk oyunun kopyasını değiştirmeden ekler. Bağımsız `public/` sürümü kendi görsellerini kullanmayı sürdürür.
- Portfolyo paketi alan adının web kökünde çalışır. `renk-atlasi/` dizini görselleri `eserler/kagit/` dizininden okur. `index.html`, `renkatlasi.html` ve `renk-atlasi.html` eşdeğerdir. Oyun kayıtları tarayıcıda alan adına göre tutulur. Başka bir alan adındaki kayıtlar otomatik olarak taşınmaz.

## Portfolyo

Eserler bölümünde altışar çalışma gösterilir. Filtreler 5 tuval ile 42 kâğıt çalışmasını ayrı incelemeye imkân verir. Görüntüleyicide sağ ve sol oklarla ya da telefonda yana kaydırarak geçiş yapılır. Tuvalin farklı açıları, yatay kaydırılabilen küçük görsellerden seçilir. Görüntüleyiciyi kapatınca veya tarayıcıda geri gidince galeride son bakılan eser odaklanır ve etkin filtre korunur. Her eserin görsel betimlemesi katalogdaki `alt` alanında bulunur. Instagram bağlantıları Ayşegül’ün mevcut @lulashel profiline gider.

## Yazı tipleri

Menü, gövde metinleri ve araçlar [Nunito](https://github.com/google/fonts/tree/main/ofl/nunito) kullanır. Başlıklar ve eser adları için [Fraunces](https://github.com/google/fonts/tree/main/ofl/fraunces) ailesinin düz ve italik biçimleri kullanılır. Ayşegül Dağ isim görseli korunur. Eserleri gör bağlantısı ve atölye yönergelerinde Caveat kullanılır.

Fontlar `yazi/` dizininden yüklenir. WOFF2 dosyaları Türkçe karakterler dahil Latin harflerini içerir. Nunito için 400–650 ağırlık aralığı, Fraunces için 390 ağırlık, 36 optik boyut, 65 yumuşaklık ve 0 WONK ayarı kullanıldı. İki ailenin OFL lisansları aynı dizindedir.

## Renkler ve mobil simgeler

Ana renkler `css/sayfa.css` başındaki değişkenlerde, kâğıt katmanları ve bölüm renkleri `css/kagit.css` içinde bulunur. Tasarım fildişi, adaçayı, pudra ve mürdüm tonlarını kullanır. Boyama renkleri ve eserler özgün halleriyle korunur.

Menüde, sekmede ve mobil ana ekranda `malzeme/ad-180.png` kullanılır. Kontrollerdeki oklar ve araç simgeleri satır içi SVG olarak çizilir. Görüntüleyici değiştiğinde `node scripts/portfolyo.cjs` komutu aynı kontrolleri statik eser sayfalarına da taşır.

## Katalog ve paylaşım

- Katalogda her çalışma kalıcı bir `id` ve dolu bir `views` dizisiyle tanımlanır. İlk görsel tam eserdir. `alt` betimlemesi erişilebilirlik ve paylaşımda kullanılır. `title`, `year`, `technique`, `materials`, `dimensions`, `series`, `artistNote`, `featured` ve `slug` isteğe bağlıdır. Eser adları, notlar ve betimlemeler için düz metin veya dil koduyla anahtarlanmış bir nesne kullanılabilir. Türkçe ve İngilizce betimlemeler için `alt.tr` ve `alt.en` alanlarını doldur.
- `js/model.js` içindeki `selection` ilk altılıyı kimlikle belirler. Sonra `featured` olarak işaretlenmiş eserler ve kalan katalog gelir. `artist` içindeki `portrait`, `studio` ve `handwriting` alanları onaylı fotoğraf geldiğinde `src` ve `alt` içeren bir nesne alır. Sadece doğrulanmış iletişim adresi `email` alanına yazılmalıdır.
- Yayın kökü [ayseguldag.com](https://ayseguldag.com/). Katalog düzenlendikten sonra proje kökünde `node scripts/portfolyo.cjs` çalıştır. Bu komut ana sayfadaki SEO alanlarını, JavaScript olmadan kullanılabilen eser bağlantılarını, `eser/` sayfalarını, `robots.txt` ve `sitemap.xml` dosyalarını üretir. Adreslerin bozulmaması için yayımlanmış eserlerin kimlik ve adreslerini sabit tut.
- Yeni görsel eklenirse geliştirme ortamında Sharp erişilebilirken `node scripts/portfolyo.cjs --images` çalıştır. `small` ve `thumb` dosyaları ile `paylasim/` altındaki JPEG kopyaları orijinallerden ayrı üretilir. Sunucuya yalnızca `ayseguldag/` içeriği gider.
- [Amy Friend](https://www.amyfriend.ca/dare-alla-luce) ve [Johanna Goodman](https://www.johannagoodman.com/) eser sunumları, [Lola Dupre](https://loladupre.com/), [Filiz Piyale Onat](https://www.filizpiyale.com/) ve [Daniel Gordon](https://www.danielgordonstudio.com/) arşiv yapıları için incelendi. Burada eserlerin tarih ve seri bilgileri sağlanmadığından dolaşım tuval ve kâğıt filtrelerine dayanıyor.

## Mobil atölye

Galerinin sonundaki Bir iz bırak düğmesi paleti açar. Malzemeler ilk kullanıma kadar yüklenmez. Atölye kapalıyken dokunmak sayfada iz bırakmaz.

Renk veya malzeme seçtiğinde Dokun modu açılır. Dokunarak bir iz bırakabilir, dikey kaydırarak gezinebilirsin. Çiz ile parmağını sürükleyip sürekli boyayabilir, Dokun ile kaydırmaya dönebilirsin. Bitir, izleri sayfada bırakır ve eserleri yeniden açabilmeni sağlar. Temizle, sayfanın konumunu koruyarak izleri kaldırır ve paleti başlangıç durumuna getirir. Yeni bir iz bırakana kadar temizlemeyi geri alabilirsin.

Gül aracı pembe ve beyaz taç yapraklarını sırayla bırakır. Ruj tek dokunuşta pembe dudak izi, çizimde seçili renkle dokulu bir çizgi bırakır.

## Eserler ve metinler

- `eserler/katalog.js` çalışma kimliklerini, görsel yollarını, ölçüleri ve açıları tutar. Her eserin ilk görseli tam görünümdür.
- `eserler/tuval/` beş tuvale ait 31 görsel, `eserler/kagit/` ise 42 kâğıt çalışması içerir.
- `onizleme/` küçük ekranlarda kullanılabilen 540 piksel genişlikte sekiz tuval önizlemesi içerir. Eser görüntüleyicisi tam boyutlu dosyaları açar.
- `index.html` açılış seçkisini, Hakkımda taslağını, Instagram bağlantılarını ve kredileri içerir. Hakkımda metni verilen bilgilere dayanarak birinci tekil şahısla yazıldı. Ayşegül’ün doğrudan alıntısı değildir.
- `js/galeri.js` sıralamayı, filtrelemeyi ve yakınlaştırmayı yönetir. `js/atolye.js` ziyaretçinin çizimlerini geçici bir katmanda tutar. Sayfa yenilenince izler silinir. Ziyaretçi çizimleri kaydedilmez veya paylaşılmaz.
- `yazi/` dizinindeki Caveat dosyası [Google Fonts deposundan](https://github.com/google/fonts/tree/main/ofl/caveat) alındı. OFL lisansı yanında bulunur. Tarayıcı için Türkçe karakterleri içeren Caveat WOFF2 alt kümesi kullanılır.

## Doğrulama

Chrome ile Playwright kuruluysa `node tests/portfolio-browser.cjs` komutu dokunma, kaydırma, çizim, temizleme, geri alma ve galeri geçişlerini sınar. WebKit kuruluysa aynı testi `node tests/portfolio-browser.cjs --webkit` komutuyla çalıştır. Telefon ölçüleri tarayıcıda taklit edilir. Pano yazımı ve izin hatası testte canlandırılır.

`npm test` oyun kontrollerini ve portfolyonun 73 görselinin önceki arşivle birebir eşleşmesini denetler. Yeni bir eser eklenirse katalogla birlikte `tests/portfolio.cjs` içindeki beklenen kayıt sayısını güncelle.

Tarayıcı kontrolünde açılış seçkisinden detaya geçiş, farklı açı seçimi, büyütme, filtrelerle tüm eserlere ulaşma, dokunma, sürükleme, geri alma ve temizleme denenebilir. Boyamayı klavyeyle kullanmak için renk seç, yön tuşlarıyla hareket et ve boşlukla iz bırak. Çıkmak için Bitir veya Esc kullan.

## Tasarım malzemeleri

Yerleşik Imagegen aracıyla üretilen görsellerin özgün komutları aşağıda. Bunlar site için hazırlandı. İsim yazısı gerçek bir imza örneği değildir. Görseller WebP olarak `ayseguldag/malzeme/` dizinine alındı. İnce tanecik dokusu ve yırtık kenar maskesi yerel olarak üretildi.

### Zemin ve bölüm geçişleri

`css/kagit.css` içinde bölümlerin zemin renkleri `--sheet` ile ayarlanır. `yirtik.svg` kâğıdın lifli kenarlarını şekillendirir. `masa.webp` yatay ve `masa-dikey.webp` dikey açılış zeminidir.

> Landscape 3:2 ultra high detail flatbed scan of the bare paper surface of a real young contemporary visual artist's well-used mixed media work table. Full bleed textural BACKGROUND ONLY. A large uninterrupted matte warm oat cream toned unbleached watercolor paper covers the whole surface. Warm honey cream rather than white. Subtle fibrous tooth and a few soft shallow creases. Elegant analog torn paper collage at the extreme edges. Along upper left corner a raggedly torn piece of dusty pink construction paper partly peeled away, with rough white fibers, just a small sliver of tan kraft showing beneath it. From lower right corner a diagonal ragged tear exposing golden ochre yellow painted paper, with raw white ripped paper edge. A modest amount of real artist's studio residue: tiny clusters of scattered cobalt blue and deep pink paint flicks near edges, a few faint charcoal scratches and dry bristle scuff marks, a translucent worn rectangular trace where old masking tape was peeled away, rubbed graphite, a small scrub of strong ultramarine pigment in the far upper right edge. Tactile, colorful, delicate and surprisingly fresh, not grungy. All decoration confined to outer 15 percent along the edges. The large central 70 percent is quiet warm natural blank paper, subtle tiny flecks only, enough room for text later. Diffuse daylight, straight down, no perspective. Absolutely no text, no lettering, no doodles, no objects or art supplies, no photographs, no flowers, no frames, no page curl or border, no digital gradients, no vignette.

Zemindeki izler için `damla.webp`, `grafit.webp`, `kraft.webp` ve `guaj.webp` kullanıldı.

> A SQUARE sprite sheet of FOUR separate photorealistic collage textures, truly transparent alpha, scanned flat, centered in FOUR separate quadrant cells arranged 2x2 with safe blank gaps, no grid lines, no text or lettering. TOP LEFT: Sparse, loose splatter of very small scattered cobalt blue ink droplets and a few larger drops as from flicking an artist's brush, no big blobs. TOP RIGHT: a lively dry scrawl of black graphite pencil, several scratchy diagonal agitated scribbles with thin and thick pressure scratches and smudges, small contained irregular cluster, no writing or letters. LOWER LEFT: one irregular remnant of torn oat colored kraft paper with white ripped fibrous edges at an angle, stuck down with two crossed short strips of wrinkled aged translucent beige masking tape, rough and scraped as if torn from a scrapbook, isolated with torn edges on all sides. LOWER RIGHT: a small exuberant abstract swipe of vivid golden yellow thick opaque gouache overlaid with hot pink dry brush streaks and tiny pink paint drops, small and isolated. Real analog traces of an artist's messy studio. Only the four cutouts floating on complete transparency, no mat, no border or shadow.

### Gül yaprakları ve ruj

`gul-pembe.webp`, `gul-beyaz.webp`, `gul.webp`, `ruj.webp`

> Produce a square 2 by 2 sprite sheet with exactly four separate photorealistic assets on a truly transparent background. Four equal square quadrants, each object centered in its own quadrant with clear padding. Top left: a single detached velvety pastel pink rose petal, cupped, darker bubblegum pink curled edge, pale base. Top right: one single loose ivory white rose petal, with a subtle blush pink rim and soft curved folds. Bottom left: just three separate loose rose petals forming a natural small scatter, two bright candy pink and one cream, angled in different directions, no flower heads or stems. Bottom right: one beautiful, unmistakable hot pink lipstick kiss imprint isolated on transparent, actual lip texture, fine grooves and incomplete lipstick transfer, no skin or face. Top down flat lay, crisp detail, very delicate contact shadows, scanned real materials. No red, no other items, no text, no border or lines.

### İsim yazısı

`isim.webp`

> Create a transparent PNG typographic asset, an expressive contemporary painter's handwritten signature in very deep near-black carbon ink. On two tightly stacked lines, the exact Turkish name “Ayşegül” on the first line and “Dağ” centered right beneath it. Must spell exactly Ayşegül Dağ, with a cedilla on ş, two dots on ü, and short curved breve floating over ğ. Capital A and D, remaining letters lowercase. Huge joyous sweeping energetic black dry paintbrush calligraphy, thick juicy expressive strokes, visible coarse bristle strands and streaky ink, slightly tilted up to the right. Free, spontaneous, beautifully legible and very bold, a real artist's confident brush lettering with personality, a little messy, lively and organic. Wide landscape 3:2. The first line fills the width and the second line is 56% as wide. Nothing else: no swash underline, no border, no symbols, no other colors, no shadows. Only black paint on transparent background. Include all strokes with a small clear margin.

### Malzeme parçaları

İlk görselden kullanılan parçalar `dal.webp`, `mavi.webp`, `firca.webp`, `sicrama.webp`, `bant.webp` ve `sonil.webp`.

> Square 3x3 sprite sheet of NINE separate photorealistic cutouts for a Turkish mixed media artist's scrapbook website. Perfect transparent background. Equal square cells, each object centered within its cell with clear padding, never touching each other. No borders, lines, text or labels. Top-down scanned real found materials, exceptional tactile detail, vibrant daylight. First row: 1. a pressed hot orange cosmos flower head with golden center, no stem. 2. a slender olive twig with six dark fresh green leaves, diagonal, graceful. 3. one small deep pink pressed daisy flower head. Middle row: 4. a single thick vivid ultramarine blue paint brush swipe, horizontal, bristly dry ends and thick wet ridges, bright blue. 5. a single bold horizontal swipe of bubblegum pink impasto paint, bristly edges and streaks. 6. a small splash of bright mandarin orange glossy paint with satellite droplets. Bottom row: 7. a single horizontal strip of translucent warm beige masking tape with torn ends. 8. one vivid lime green fuzzy chenille pipe cleaner bent into a loose S squiggle. 9. a short used cigarette butt, orange filter, ash end, diagonal. Completely isolated items on alpha.

### Palet

`boya-0.webp` ile `boya-5.webp` arasındaki altı dosya

> Transparent PNG sprite strip, a single very wide horizontal line of exactly SIX separate, isolated blobs of thick glossy wet oil paint squeezed onto a palette, all completely visible, shot from directly overhead, on a fully transparent background. No palette, no objects, no writing, only the real paint dollops. Spaced evenly in six equal columns, one dollop in the center of each column, clear empty space between them. Organic irregular roughly round shapes with different peaks and folded swirls of paint and shiny highlights, rich and tactile. In this order left to right: hot fuchsia pink, tangerine orange, bright sunny yellow, bright leaf green, intense cobalt blue, jet black. Ultra wide landscape image.
