# CLAUDE.md — Gespa Enerji Kurumsal Site

> Repo kök dizinindedir; Claude Code her oturum başında otomatik okur.
> 200 satırı geçirme; uzayan içerikleri `@dosya/yolu.md` ile import et.

## Çalışma tercihi (işletme, 25 Ara 2026)
İşler alt ajanlara dağıtılır, ana oturum yalnız yönetir ve denetler; kredi
tüketimi düşük tutulur (dar kapsamlı görev, gereksiz keşif ve ekran görüntüsü
yok). Her oturumda geçerlidir.

## Proje
Gespa Enerji kurumsal sitesi (gespaenerji.com). Antalya/Manavgat'ta anahtar
teslim güneş enerjisi (GES) hizmetleri. **Çok sayfalı statik site.**
Saf HTML + CSS + Vanilla JS. Railway'de küçük Node statik sunucu (`server.js`).
TR sayfaları kök dizinde **kaynaktır**; `/en` `/de` `/ru` dil sayfaları
`build.js` ile bu kaynaklardan **üretilir** (elle düzenlenmez). Dil sayfaları
klasik Pages yayını için **repoda tutulur** — kaynak değişince `node build.js`
çalıştırıp çıktıyı da commit'le.

Sayfalar (her biri kök dizinde, `.html` uzantılı):
`index.html` (BÖLÜM SIRASI ÖNEMLİ — görsel denge ölçümüne göre kuruldu:
hero → marka şeridi → hizmetler → projeler → araçlar → finansman → e-mağaza →
su ısıtıcı → yapay zekâ ürünleri → yorumlar → SSS → CTA. KURAL: yan ürünlerin
(su ısıtıcı + yapay zekâ ürünleri) toplam dikey alanı, GES + araç bölümlerinin
toplamının %40'ını AŞMASIN ve ikisi de sayfanın ikinci yarısında kalsın —
şu an %33 (30 Eyl 2026, 1280 px; payda = yan ürünlerden önceki tüm bölümler),
ilk yan ürün %56 derinlikte. Yeni yan ürün eklerken yeniden ölç. Yapay zekâ
bölümünde tek kart + "Tüm yapay zekâ ürünleri →" bağlantısı durur; diğer AI
ürünleri ana sayfaya kart olarak EKLENMEZ, merkez sayfada listelenir.
Tam genişlik hero slider `.hero2`, 5 slayt: GES fotoğrafı → elektrikli araç
dönüşümü (→ elektrikli-arac-donusum.html; görsel `products/ev/hero-ev-donusum.webp`,
kaynak `ev/kaynak/ev-donusum-kurulum.png`) → su ısıtıcı → AI cankurtaran →
GES Marketim. Slayt görselleri 1672×941 webp. 1. slayt LCP'dir (fetchpriority + preload
KORUNUR) ve sayfanın TEK `<h1>`'ini taşır; diğer slaytlar `<p class="hero2-title">`.
Birincil hero düğmesi "Ücretsiz Keşif" (ticari eylem), ikincil hesaplayıcı.
Döngü main.js hero IIFE'sinde, süre `config.hero.intervalMs`, ok/nokta
kontrolleri var, azaltılmış harekette dönmez. Slaytlar tek grid hücresinde
üst üste durur — yükseklik dile göre zıplamaz.
Hizmet kartları `.svc-card`: emoji DEĞİL, `assets/img/projects/` altındaki
gerçek saha fotoğrafları (16:9 kırpma). Araçlar bölümünde `.calc-hero-pv`:
solda hesaplayıcı metni + 4 madde, sağda PV enerji sahnesi (inline SVG
`.pv-*`, güneş → panel → DC → inverter/batarya → AC 220V → ev; saf CSS
animasyon, azaltılmış harekette durur). E-mağaza şeridi `.shop-grid`:
2 paket kartı (`data-pkg-name` ile config.packages'ten tazelenir) +
`.shop-cta` GES Marketim kartı. Alternatif ürünler `.alt-grid`/`.alt-card`:
kompakt yatay kart, AI Cankurtaran ilk kart — yeni ürün geldikçe grid büyür,
lacivert/aqua palet kart İÇİNDE kalır, sayfaya taşmaz. E-mağaza linkleri:
`config.company.shop`; hero slaytı, mağaza şeridi ve TÜM footer'lar) ·
`hizmetler.html` · `online-satis.html` (E-TİCARET KATALOĞU — satıştaki TÜM
ürünler tek ızgarada: `#shopGrid` main.js'in shop IIFE'siyle config.packages'ten
çizilir, `#shopFilters` kategori çipleri `group` alanlarından üretilir.
Izgara `auto-fill` olduğundan ürün sayısı onlarca olunca kendiliğinden büyür —
yeni ürün eklemek için SADECE config.packages'e satır eklenir, sayfaya
dokunulmaz. Kartta foto/etiket/ad/fiyat/havale + "Sepete ekle" vardır.
SÜZGEÇ ÇİPİ TUZAĞI: kategoride TEK ürün varsa ve o ürünün `url`'si varsa
çip süzgeç DEĞİL, doğrudan ürün sayfasına giden bir `<a class="sh-chip-go">`
olur — tek kartlık ara ızgara boşuna bir tıklamaydı. Gruba ikinci ürün
girince kendiliğinden süzgece döner. "Tümü" çipindeki `#shopCount` HER
ZAMAN toplam ürün sayısıdır; süzülmüş sayıyı yazmak "Tümü (1)" gibi
kendisiyle çelişen etiket üretiyordu.
KATEGORİ ADRESİ (17 Eki 2026): çip seçilince adres
`online-satis.html?kategori=<slug>` olur (`history.replaceState`, sayfa
yenilenmez); bu adresle açılınca kategori seçili gelir, geçersiz slug
"Tümü"ye düşer, "Tümü" parametreyi siler. Slug'lar main.js `CAT_SLUG`
(aydinlatma, panel, kablo, sarj-kontrol, enerji-depolama…); yeni grupta
slug yazılmazsa grup anahtarı kullanılır. Yayınlanmış slug DEĞİŞTİRİLMEZ
(paylaşılan bağlantılar kırılır). canonical parametresiz kalır.
JS'siz ortam ve AI botları için `SHOP:STATIC` listesi build'de basılır;
ItemList JSON-LD de bu sayfada üretilir. DİKKAT: kartlara `.reveal` KOYMA —
süzgeç her tıklamada ızgarayı yeniden çizer, yeni düğümler
IntersectionObserver'a kayıtlı olmadığı için gizli kalır) ·
`urunler.html` (paket vitrini: gruplu kart listesi; gruplar
`config.packages[].group` ile ayrılır) ·
`paket-285w.html` `paket-2x540w.html` (e-ticaret ürün sayfası: solda galeri
`#pgMain`+`.prod-thumbs`, sağda satın alma kutusu `.buy-box` — ürün kodu, stok,
fiyat, havale tutarı, `.qbox` adet kutusu, CTA'lar, kargo/iade bilgi listesi;
altında 4 sekme `.ptabs`/`.ptab-panel` = açıklama · pakete dahil olanlar · teknik ·
kargo-iade. Fiyat/kod/stok hem build'de statik basılır hem main.js'te
`data-pkg-*` ile tazelenir. Satın alma sepet üzerinden: `data-add-cart` =
sepete ekle + onay penceresi (Sepete git / Alışverişe devam), `data-add-cart-go`
= ekle ve sepete git) ·
`paket-motor-yolcu.html` `paket-motor-kargo.html` `paket-motor-golf.html`
`paket-motor-mini.html` (elektrikli motor güneş paketlerinin ürün sayfaları — paket-*.html düzeni + `data-add-cart-go`
"⚡ Hemen satın al"; ayrıntı "Motor güneş paketleri" bölümünde) ·
`havensis-*.html` (9 Havensis ürün sayfası: `havensis-mppt-30a` · `-mppt-40a` ·
`-mppt-60a` · `-mppt-60a-150v` · `-dcdc-30a` · `-dcdc-40a` ·
`-dcdc-40a-cift-yonlu` · `-boost-dcdc-2448`. ELLE DÜZENLENMEZ:
`tools/havensis-sayfalar.py` üretir; ayrıntı "Havensis ürün sayfaları") ·
`aku-lifepo4-72v-30ah.html` (europlus 72 V 30 Ah LiFePO₄ çekiş aküsü —
paket-*.html düzeni, 3 sekme = Açıklama · Teknik Özellikler · Kargo ve İade;
ayrıntı "Motor güneş paketleri" bölümünün sonunda) ·
`unv-trek-pro-2500.html` (UNV Trek Pro 2500 W taşınabilir güç istasyonu —
paket-*.html ile AYNI düzen: `.prod-sec` (satın alma ilk ekranda) → 4 sekme
(Açıklama · Çıkış Portları · Teknik Özellikler · Kargo ve İade) → kullanım
alanları → SSS → CTA. BAŞKA MARKANIN ürünüdür: `config.packages[].brand`
"UNV (Uniview)" olarak verilir ve JSON-LD'ye böyle yazılır; ürün fotoğrafındaki
UNV logosu GESPA ile DEĞİŞTİRİLMEZ — `tools/marka-logo.py` kuralı yalnızca
markasız OEM ürünler içindir, gerçek bir üreticinin markasını silmek olmaz.
Teknik değerler üreticinin künyesinden gelir — ham görseller
`assets/img/products/kaynak/unv-trek-pro-2500-*.png`; künyede olmayan değer
(batarya kimyası, şarj süresi, ağırlık, ölçü) sayfaya YAZILMAZ.
Cihazın prizi AS/NZS olabildiğinden SSS'te "priz tipi sipariş öncesi teyit
edilir" maddesi vardır — TR sürüm tedarik edilene kadar KALDIRMA) ·
`sepet.html` (sepet + sipariş: kalem listesi JS ile çizilir, özet/form statik;
noindex + robots engelli + sitemap dışı ama build dil kopyalarını üretir.
Sepet verisi localStorage `gespa-cart` = {paketId: adet}; birim fiyat kuralı
main.js `pkgUnit()` — TÜM fiyat noktaları bununla hesaplanır. Rozet, liste ve
ödeme TEK süzgeci okur (cart `sellable()`: config'te olan + fiyatlı); eski ya
da geçersiz kimlik açılışta depodan silinir. Eskiden rozet bunları da sayıyor,
1 ürünlü sepette "2" yazıyordu (1 Eki 2026, test denetler). Üst menüdeki 🛒
rozeti main.js'in `.nav-actions`a enjekte ettiği istemci bileşenidir, sayfalara
elle eklenmez. Sipariş WhatsApp mesajına çok kalemli döküm yazılır) ·
`su-isitici.html` (PV su ısıtıcı) · `elektrikli-arac-donusum.html`
(elektrikli araç güneş dönüşümü + BOOST MPPT şarj kontrol cihazının SATIŞ
sayfası: `<main data-pkg-detail="boost-mppt">`, `#urun` bölümünde `.prod-top`
= solda galeri `#pgMain`/`.prod-thumbs.few`, sağda `.buy-box`. BÖLÜM SIRASI
paket-*.html ile AYNIDIR: `.prod-sec` (breadcrumb + SATIN ALMA, sayfanın TEK
`<h1>`'i satın alma kutusundadır) → `#paketler` MOTOR SEÇİCİ → TEKNİK KÜNYE →
`#tanitim` → anlatım → SSS → CTA. Motor seçici satın almanın HEMEN ALTINDADIR
(ticari eylemler bir arada); aşağıya alırsan paket görülmeden sayfa terk edilir. Büyük `page-hero` YOKTUR; satın alma kutusu ilk ekranda görünsün
diye kaldırıldı, tanıtım metni teknik künyenin altına taşındı. Sırayı bozma. Fiyat/kod/stok
build'de statik basılır, main.js `data-pkg-*` ile tazeler. TEKNİK DEĞERLER
üreticinin bülteninden gelir — kaynak PDF ve ham görseller
`assets/img/products/ev/kaynak/` altındadır; değer değiştirmeden önce oraya bak.
Cihaz 24/36/48/60/72 V ve AGM·jel·kurşun-asit·lityum akülerle uyumludur;
"yalnız lityum" veya "48V+" yazma. Künyede TEK üretici görseli var:
`boost-mppt-aku-tipleri.webp` (derin döngü + nikel bazlı NiCd/NiMH dahil 6
tip). Eski `boost-mppt-aku-uyumluluk` aynı bilgiyi tekrarladığı için
kaldırıldı (kaynak png duruyor); ikinci görsel EKLEME. Bültende hazır profil
yalnız AGM/jel/kurşun-asit/lityumdur; nikel bazlı destek KULLANICI PROFİLİ
iledir. Bu yüzden künye tablosu bülteni yazar, NiCd/NiMH yalnız görsel
altyazısında "üreticinin görseli" diye geçer. Tedarikçi MS Teknik'in telefonu siteye
KONMAZ — iletişim tek kaynağı config.company'dir) ·
`yapay-zeka-urunleri.html` (YAPAY ZEKÂ ÜRÜN MERKEZİ, menüdeki "Yapay Zekâ
Ürünleri" buraya gider: 01 AI Cankurtaran `.ai-feature` (gerçek foto) → 02-05
`.ai-card` (yangın-duman · çevre güvenliği · baret-yelek · düşme; çizimler
metinsiz inline SVG `.ai-view`, lacivert palet çizimin İÇİNDE) → `#yazilim`
"Size özel yazılım" bandı → adımlar → neden GESPA → veri/KVKK notu → SSS.
YENİ ÜRÜN = yeni `article.ai-card` (benzersiz `id`, numara `ai-no`, durum
`ai-state`); ItemList şeması (Service, fiyatsız) ve llms-full.txt bölümü
kartlardan KENDİLİĞİNDEN üretilir (build.js `aiCards()`). 02-05 "Keşif ve
teklifle"dir: fiyat, tedarikçi (Alibaba vb.) ve künyesiz teknik değer
YAZILMAZ. Yangın kartı "zorunlu yangın algılama sisteminin yerine geçmez",
düşme kartı "tıbbi cihaz değildir" notunu TAŞIR (test). Yüz tanıma
pazarlanmaz: biyometrik = KVKK özel nitelikli veri. "Teklif isteyin"
bağlantıları `iletisim.html?tip=<data-k>` → iletişim formunda proje tipi
seçili açılır (main.js; seçenek `data-k`'sı, metni değil — metin çevrilir)) ·
`ai-cankurtaran-destek-sistemi.html`
(havuz güvenliği; lacivert/aqua `pool-*` stilleri, form → WhatsApp lead;
"Nasıl çalışır?" bölümünün sonunda canlı simülasyon `.pool-sim` — inline SVG,
10 sn'lik döngü: izleniyor (0-42%) → risk analizi (42-62%) → alarm (62-100%);
kamera taraması, yüzücü takip kutuları, riskli yüzücünün kırmızıya dönmesi,
saat + sirene giden sinyal ve alttaki 3 adım şeridi. TÜM animasyonlar aynı
10 sn'yi paylaşır — evre yüzdelerini değiştirirsen hepsini birlikte değiştir;
azaltılmış harekette `.pool-sim *{animation:none!important}` ile alarm karesi
sabit kalır. Etiketler `<text>` ve i18n DICT'ten çevrilir (4 dilde kutuya
sığdığını doğrula). Eski statik şema `akis-diyagrami.svg` repoda duruyor;
gerçek tespit videosu `assets/video/cankurtaran-ai-tespit.mp4` + poster —
`#canli` bölümü, VideoObject JSON-LD sayfada statik; server.js mp4'e Range/206
verir; video/poster yolları build'de mutlaklaştırılır: href|src|poster) ·
`hesaplayici.html` · `sistem-kur.html` (Sistem Kurucu sihirbazı) ·
`projeler.html` · `hakkimizda.html` (TEK SÜREGELEN HİKÂYE, 2005'ten beri;
şirket/şahıs ayrımı ve 2022 sicil satırı kullanıcı kararıyla KALDIRILDI, kurucu/
Person şeması YOK — kurumsal kalır) · `iletisim.html` · `sss.html` (SSS merkezi) ·
`sozluk.html` (GES sözlüğü; ikisini build doldurur — `content/sss.js`, `content/sozluk.js`) ·
`gunes-paneli-kacak-elektrik-cezasi.html` (MEVZUAT REHBERİ, yalnız TR — TR_ONLY;
`<main data-article>` → build Article şeması üretir. HER İDDİA KAYNAKLI: kaynaklar
`ul.art-src` listesinde ve şemanın `citation`'ıdır; doğrulanamayan iddia
YAZILMAZ. Mevzuat değişince metin + görünen yayın/güncelleme tarihi birlikte
güncellenir. Ona verilen bağlantılar `<!-- TR:ONLY -->` içinde durur.
Makale 3 DURUMLU ÖZETLE başlar (`.art-cases`: off-grid · kabulü tamam ·
şebeke + güneş birlikte → başvuru ya da TAM AYRIM); ayrıntı bölümleri ve SSS
bu özetle ÇELİŞMEZ, birini değiştirirsen ötekini de güncelle. Altında
ONAYLI Soru & Cevap bölümü var: @docs/soru-cevap.md) ·
`tarimsal-sulama.html` (KURAL: gece şebekeden beslenen hibrit sulama kurgusu
başvuru + kabul şartı yazılmadan ÖNERİLMEZ — 2026 yaptırımları; sayfa başında
yalnız TR görünen rehber duyurusu var) · `toptan.html` (B2B toptan satış: stok kartları ve
koşullar `config.b2b`'den build ile STATİK basılır — B2B:STATIC işareti;
fiyat YAZILMAZ, adede göre teklif; adet kutusu + WhatsApp mesajı ve teklif
formu main.js toptan IIFE'sinde; stok değişince config.b2b.stock güncelle +
`node build.js`) · yasal: `kvkk.html` `gizlilik.html` `cerez-politikasi.html`
Ayrıca `admin.html`: fiyat yönetim paneli (menüde yok, robots'ta engelli,
build PAGES listesine EKLENMEZ). Her sayfa: ortak header/footer, aktif menü
vurgusu, breadcrumb, sayfaya özel SEO başlığı/canonical/Open Graph içerir.
Nav menü (hizmet/satış ayrımı): Ana Sayfa · Elektrikli Araç Dönüşümü (DÜZ
bağlantı → elektrikli-arac-donusum.html, o
sayfada aktif; `id="menuEv" data-i18n-html` — EN/DE/RU kısa etiketi i18n.js
HTMLMAP'tendir: EV Conversion · E-Fahrzeug-Umbau · Электромобили; aynı TR
metnin footer'daki uzun çevirisi çubuğa SIĞMAZ) · Online Satış
(SATIŞ PANELİ — aşağıya bak: satıştaki ürün kartları + bağlantı satırı:
Tüm ürünler (mağaza) → online-satis.html, Paket ürünler → urunler.html,
Solar Su Isıtıcı, Toptan Satış (B2B), GES Marketim ↗, Sepetim → sepet.html
`rel="nofollow"` çünkü robots'ta engelli) · Yapay Zekâ Ürünleri (DÜZ
bağlantı → yapay-zeka-urunleri.html; AI Cankurtaran'da da aktif) · Araçlar
(TEK açılır grup: Tasarruf Hesaplayıcı + Sistem Kurucu) · Projeler (proje-*
sayfalarında da aktif; build-seo.js şablona işler) · Hakkımızda · Teklif Al.
"SOLAR SİSTEMLER" MENÜDEN KALKTI (30 Eyl 2026, kullanıcı kararı): GES'i ana
sayfa tanıtıyor. hizmetler.html'e her sayfadan alt bilginin "Hizmetler"
sütunundaki "Tüm hizmetleri gör →" bağlantısı gider (test denetler); ana
sayfa ve hizmet sayfalarının içerik yolu da oraya bağlanır. Bu bağlantıyı
kaldırma: ana hizmet sayfası site içi bağlantısız kalır.
MENÜ ÜRETİCİSİ: `python3 tools/menu-uret.py` (DRY-RUN) / `--uygula` menüyü
TÜM TR sayfalarda tek kaynaktan yazar; etkin öğeyi sayfanın mevcut menüsünden
okur. hizmet/proje sayfaları (cati-ges, proje-* …) build'de hizmetler.html'in
menüsünü devralır. Yeni sayfa: menüyü bir sayfadan kopyala, etkin öğeyi ver,
betiği çalıştır.
DAR BAŞLIK: ≤560 px'te dil seçici başlıkta GİZLENİR, main.js'in kopyası
(`.menu-lang`) çekmece menünün başında görünür. Sebep: dil + sepet + tema +
☰ 448 px istiyordu, 390 px telefonda hamburger ekran dışında kalıyordu (test
denetler). Başlığa öğe eklersen 320/360/390/430 px'te yeniden ölç.
Paket detay sayfalarında "Paket Ürünler", sepet.html'de "Sepetim" aktif
işaretlenir; alt sayfa aktifken üst `menu-parent` de ` active` alır.
Açılır paneller KART tipidir (`.submenu.submenu-cards` → `.mcard` = ikon +
başlık + tek satır açıklama); 4+ kalemli grup iki sütun (`.two`).
"Online Satış" AÇILIR PANEL DEĞİLDİR — düz bağlantıdır, tıklayınca doğrudan
`online-satis.html` kataloğunu açar. Alt sayfalardayken (urunler, su-isitici,
toptan, sepet, paket-*, unv-*) üst bağlantı yine ` active` alır. Bölüm
bağlantıları KATALOG SAYFASININ SOL KENARINDADIR (`.shop-layout` =
`212px minmax(0,1fr)` → `.shop-side` + `.shop-main`): "Mağaza" başlığı, ilk
satır vurgulu `.slink-lead` "Tüm ürünler", altında Paket ürünler · Solar Su
Isıtıcı · Toptan Satış, `.shopmenu-sep` çizgisi, sonra EYLEMLER (Sepetim,
GES Marketim ↗). Gezinme ile eylemi karıştırma, ayrı tut.
Sol kenar seçildi: LTR'de göz sol üste düşer, kategori rayı e-ticarette solda
beklenir. Kenar çubuğu `position:sticky`. Filtre çipleri (`#shopFilters`) AYRI
bir denetimdir, ızgaranın üstünde kalır — gezinme ile süzgeci karıştırma.
SAYFA ÜRÜNLE BAŞLAR: büyük `page-hero` YOKTUR (elektrikli-arac-donusum.html ile
aynı gerekçe), yerine kompakt `.shop-head` = pill + H1 + tek cümle. Kampanya
bölümü (`#saleSection`) ızgaranın ALTINDADIR; kenar çubuğundaki `#saleLink`
(`.slink-deal`, turuncu) oraya çapalıdır. Bu bağlantı `hidden` başlar ve
main.js `renderSale()` içinde bölümle BİRLİKTE açılır/kapanır — kampanya
bitince kopuk çapa kalmasın. Güven satırları (`.shop-side-trust`) kenar
çubuğunun altındadır; emojiler metnin İÇİNDE kalmalı, ayrı `<span>`e alınırsa
DICT anahtarı eşleşmez ve çeviri düşer.
900px altında kenar çubuğu yatay kaydırılan pill şeridine döner; "MAĞAZA"
başlığı ve alt çizgi MOBİLDE DE KALIR, yoksa hemen altındaki filtre çipleriyle
aynı görünüp ayırt edilemez.
GRID TUZAĞI: `.shop-layout` sütunlarında `1fr` veya `none` KULLANMA —
ikisinin de örtük minimumu min/max-content'tir ve `.sh-grid` sütunu konteynerden
geniş yapıp mobilde kartları ekrandan taşırır. `minmax(0,1fr)` + `.shop-main`
üzerinde `min-width:0` zorunludur (360–1920px'te ölçüldü).
KENAR ÇUBUĞU İKİ SAYFADADIR (online-satis.html ve toptan.html `#stok`);
elle kopyalanırsa sapar — tek kaynak scratchpad `shopside.py` (NAV/ACTIONS/
TRUST + PAGES tablosu). Bağlantı eklemek = oraya satır + DICT'e 3 dil +
çalıştır. Kampanya satırı katalogda `#saleSection`, diğer sayfalarda
`online-satis.html#saleSection` çapası alır; görünürlüğünü main.js
`syncSaleLink()` yönetir — DIŞ kapsamdadır (renderSale katalog dışında hiç
çalışmaz), her sayfada bir kez ve `gespa:lang` olayında çağrılır.
İki sütunlu düzende sağ kolonun `.section-head` başlığı ORTALANMAZ.
Üst menüye YENİ AÇILIR grup eklersen Araçlar grubunun `.submenu-cards`
işaretlemesini örnek al ve `tools/menu-uret.py` ITEMS tablosuna ekle.
CSS SIRA KURALI: mobil `@media(max-width:1260px)` nav bloğu, masaüstü
`.menu-group`/`.submenu` kurallarından SONRA gelmek zorundadır — eşit
özgüllükte sonraki kural kazanır. Blok yukarıdayken masaüstü kuralları onu
eziyor ve açılır paneller mobilde mutlak konumlanıp üst üste biniyordu.
GENİŞLİK KURALI: çubukta 7 öğe + Teklif Al var. Menü 1260px altında
hamburger'a düşer. Başlık kapsayıcısı sayfa gövdesinden geniştir
(`.site-header .nav.container{max-width:1560px}`, gövde 1160). 1261–1580px
bandında `.nav`/`.menu` gap'i, yazı boyu, dil düğmeleri ve marka yazısı
kademeli küçülür; 1261–1410px'te bir kademe daha. "Ana Sayfa" metni eskiden
bu bantta gizleniyordu; Solar Sistemler kalkınca yer açıldı, artık her
genişlikte görünür (en dar pay 91 px, TR 1280). Bant yazı kuralı
`.menu .menu-parent` özgüllüğüyle yazılır: yalın `.menu-parent` dosyada
sonra gelen temel kuralca eziliyor, açılır grup başlıkları hiç küçülmüyordu.
Eşikler 4 dilde, Windows kaydırma çubuğu (17px) payıyla ölçüldü — en dar
diller TR ve RU. Üst seviyeye yeni öğe eklersen veya etiket uzatırsan
1261/1280/1411/1440/1581px'te 4 dilde YENİDEN ölç; bant alt sınırlarında
içerik ile kapsayıcı arasında ≥17px boşluk kalmalı, yoksa dil değiştirici
ve sepet simgesi ekran dışında kalır.

## Sistem Kurucu (`sistem-kur.html` · `assets/builder.js`)
5 adım: kullanım yeri → cihazlar → ÖNERİLEN SİSTEM → ürünleri düzenle
(isteğe bağlı) → sipariş (mağaza ürünleri sepete, sistemin tamamı WhatsApp'a).
- TEK FİYAT KAYNAĞI: mağazada satılan kalem `catalog[].pkg` ile
  config.packages'e bağlanır; fiyat main.js `pkgUnit()` ile gelir
  (`GESPA.shop`). `pkg`'li kaleme `price` YAZILMAZ (test düşer). `pkg`'siz
  kalem teklifle satılır, sepete girmez: `firm: true` işletmenin liste
  fiyatıdır (Lexron inverterler), `firm`'süz olan tahmindir (pano, işçilik).
- Akü ve inverter `v` (sistem gerilimi) taşır; yalnız uyumlu inverter önerilir.
- Adet kutusu açık satırın sınıfı `.has-qty` (`.qbox` ürün sayfasınındır).
- Ayrıntı, öneri mantığı ve yapı kuralları: @docs/sistem-kurucu.md

## TEK DOĞRU KAYNAK — `assets/config.js`
İletişim bilgileri, markalar ve hesaplayıcı katsayıları **yalnızca** burada tutulur.
`assets/main.js` bu değerleri DOM'a enjekte eder (`data-c-text`, `data-c-tel`,
`data-c-wa`, `data-c-mailto` öznitelikleri + bölge/varsayım/JSON-LD üretimi).

- KURAL: İletişim bilgisini, markayı veya herhangi bir katsayıyı sayfalara/JS'e
  ASLA elle gömme. Değişiklik = sadece `assets/config.js` düzenlenir.

### İletişim (config.company)
- Unvan: Gespa Enerji Ltd. Şti.  ·  Görünen marka: GESPA Enerji
- Telefon / WhatsApp: 0543 743 42 09  ·  +90 543 743 42 09  ·  wa.me/905437434209
- E-posta: gesmarketim@gmail.com
- Adres: Örnek Mah. 1551 Sok. No:10/1, Manavgat / Antalya
- Google yorum bağlantısı `googleReview` → `data-c-review` bağlantıları (build
  + main.js; dekont sayfası, iletişim) ve müşteri onay e-postası. Yorum
  KARŞILIĞINDA indirim/hediye/puan VERİLMEZ: Google sahte etkileşim sayar
  (yorum silinir, profil askıya alınabilir) ve 1 Ağu 2026'dan beri Ticari
  Reklam Yönetmeliği de menfaat karşılığı içeriği sınırlar. İstek herkese,
  koşulsuz, memnun olanları ayıklamadan yapılır (test yorum kutusunu denetler).

### Markalar (config.brands)
- Panel: Arçelik, Lexron, Bakırlar
- İnverter: Tescom, Mexxsun, Lexron, Arçelik, Deye, TitanX
- MPPT/DC-DC: Havensis, MS Teknik (yalnız ad; iletişimi KONMAZ) · Akü: Orbus, TitanX
- `own`: GESPA (kendi markamız; kategori vitrini yok, yalnız şerit)
- Ana sayfa şeridi `#brandAll` = grupların tekrarsız birleşimi, sıra
  panel → inverter → mppt → battery → own; build.js ve main.js AYNI listeyi
  kullanır — yeni grup eklersen İKİSİNE de yaz.

### Ürünler & fiyatlar (config.packages · config.heater · config.admin)
- `packages[]`: 2 komple kit (240W ₺ · 2x540W USD) + BOOST MPPT şarj kontrol
  cihazı (**₺7.200 NET** — `noCartDiscount`, kartta da havalede de aynı tutar;
  `freeShipping`, `group:"accessory"`) +
  50W panel ₺1.750 NET (`noCartDiscount`, `group:"panel"`; Eylül kampanyası bitti, `oldPrice` kalktı) + UNV Trek Pro 2500 W taşınabilir güç
  istasyonu ($2.495, `group:"offgrid"`) + tekil paneller 360 W ₺7.200 ·
  Lexron 655 W TOPCon ₺10.000 · Arçelik 540 W ₺10.000 (`group:"panel"`) +
  TitanX 51,2 V 102 Ah LiFePO₄ akü ₺73.372 (`group:"storage"`) +
  solar kablo takımı 5 m siyah + 5 m kırmızı ₺1.000 · MC4 konnektör takımı
  ₺100 (ikisi de `group:"cable"`; fotoğrafları `kaynak/<id>.png` →
  `tools/foto-hazirla.py`, görselli oldukları için akışa GİRER, iniş sayfası
  online-satis.html). KABLO KESİTİ
  (mm2) YAZILMAZ: stoğa göre 4 ya da 6 mm2 geliyor, ikisi de uygun. +
  2 elektrikli motor güneş paketi: `set-yolcu` ₺15.800 (285 W) ·
  `set-kargo` ₺18.300 (655 W), `set-golf` ₺16.300 (460 W, golf aracı
  tipi) · `set-mini` ₺14.800 (240 W, kapalı kabinli mini otomobil) — hepsi
  `group:"evset"` ve `parts` listeli; ayrıntısı "Motor güneş paketleri"
  bölümünde. 3. ve 4. paketin panelleri `panel-460w` ₺8.000 · `panel-240w`
  ₺6.500 (`group:"panel"`). Değerler üretici künyesinden; MARKA YAZILMAZ
  (işletme kararı, künye PDF'leri bu yüzden repoya konmadı). 240 W = 48
  hücreli, 1320 × 776 × 30 mm, 8 kg panel (12 Eki 2026, paneller.docx
  fotoğrafı + künye ekranı); 1575 × 705'lik panelin değerleri başka panele
  aitti, kaldırıldı. Hücre tipi künyede yok, yazılmaz. +
  europlus 72 V 30 Ah LiFePO₄ çekiş aküsü ₺28.000 (`aku-lifepo4-72v`,
  `group:"accessory"` — BOOST MPPT ile AYNI grupta, "Elektrikli Araç" çipi
  böylece tek ürünlü doğrudan bağlantı olmaktan çıkıp gerçek süzgece döndü). +
  9 Havensis cihazı (`group:"charge"` = "Şarj Kontrol & DC-DC", YALNIZ
  online-satis kataloğunda; her birinin detay sayfası var, aşağıda
  "Havensis ürün sayfaları"): 4 MPPT + 3 DC-DC + 2 BOOST DC-DC. Kaynak
  Havensis 02/2026 fiyat listesi (USD, KDV HARİÇ); FİYAT KURALI işletme
  kararı: liste AYNEN + %20 KDV, `price` = liste × 1,20 (100 USD → 120 USD),
  kâr payı EKLENMEZ; satır yanında liste fiyatı yazılı. İSTİSNA (20 Kas 2026,
  işletme: "%35 kâr marjı"): 3 Kas 2026 faturasındaki 7 kalem (30 A MPPT, 40 A MPPT,
  60 A-100 MPPT, DCDC-1224 30 A / 40 A, DCDC-1224B 40 A, BOOST DCDC-2448 40 A) için
  `price` = fatura birim maliyeti (KDV hariç, komisyon payı dahil) × 1,35 × 1,20 KDV,
  USD'ye 49,2 ile çevrilir (satır yanındaki yoruma maliyet ve ₺ sonucu yazılı). "Kâr" =
  maliyetin %35'i (marj değil); eski liste×1,2 fiyatlar bu maliyete göre zaten ~1,35–1,37
  kattı, fark ±%1 oldu. 60 A 150|60 ve BOOST 20 A faturada yok: liste × 1,2 kaldı. Kur
  yükselirse ₺ fiyat ve kâr yükselir (maliyet TL, fiyat USD tabanlı). 40 A MPPT ve 40 A
  BOOST faturayla EKLENDİ (listedeki sıra 13 ve 32; 40 A BOOST 20 A ile aynı fotoğrafı
  kullanır, 40 A MPPT görseli listenin 8. sayfasından, `kaynak/havensis-s40amps.png`). Havensis gerçek
  üreticidir, foto logosu SİLİNMEZ. +
  8 Lexron şarj kontrol cihazı (`lexron-pwm-20a/30a/40a/60a`,
  `lexron-mppt-20a/30a/40a/80a-hv`; `group:"charge"`, detay sayfaları
  `lexron-*.html` — `tools/lexron-sayfalar.py` ÜRETİR, elle düzenlenmez;
  Havensis betiğinin HTML bloklarını kullanır, sözlüğü `LEXRONPAGE:DICT`.
  KÜNYE YOK: sayfada yalnız tür/akım/akü gerilimi (etiket) ve 80 A'da adındaki
  HV (15~230 V); "yaklaşık panel gücü" = akım × akü gerilimi, "künye değeri
  değil" diye yazılır):
  GES Marketim kataloğundan (repo gesmarketim1 `data/catalog.json`) aktarıldı
  (5 Eki 2026). `price` = oradaki KDV dahil `saleUsd` × 1,10 — sahibin kararı
  (6 Eki 2026): gespaenerji fiyatı GES Marketim'in %10 üstüdür. Eşitlerken
  GES Marketim saleUsd'sini 1,10 ile çarp, 2 haneye yuvarla. Tedarikçi/maliyet
  AKTARILMAZ. Akü gerilimi ürün görselindeki etiketten; diğer teknik değerler
  "bize yazın". Çeviriler i18n.js `LEXRON:DICT`. GES Marketim'de fiyat
  değişirse burası KENDİLİĞİNDEN değişmez, elle eşitlenir.
  — `url` detay sayfası, `img` gerçek foto,
  `oldPrice` indirim rozeti, `currency:"USD"` dolar, `dailyKwh` günlük üretim.
  TÜM ÜRÜNLER USD TUTULUR (29 Eyl 2026): ₺ fiyat = USD × kur, kura göre
  kendiliğinden değişir (aşağıda "Döviz kuru"). Satırlardaki "₺… @ 49,2"
  notu 49,2 kurundaki karşılıktır; bu belgedeki ₺ tutarlar da öyledir. Yeni
  ürünün ₺ fiyatı verilirse güncel kura bölünüp USD yazılır; TL fiyatlı
  katalog ürünü test düşürür. Yeni ürün eklerken aynı alanlar + detay sayfası
  (mevcut paket-*.html kopyala ya da mevcut bir sayfaya `data-pkg-detail` +
  `.buy-box` ekle) + build META satırı.
- PANEL/AKÜ teknik değerleri ÜRETİCİ KÜNYESİNDEN gelir — kaynak PDF'ler
  `assets/img/products/kaynak/lexron-*.pdf`. Künyede OLMAYAN değer yazılmaz:
  Arçelik 540 W'ın künyesi elimizde YOK, bu yüzden güç/sınıf/marka dışında
  iddia taşımaz. Künyelerin alt bilgisindeki tedarikçi (ACS ENERJİ) adres ve
  telefonu siteye KONMAZ — MS Teknik kuralının aynısı.
  ADLANDIRMA TUZAĞI: `kit-285w` "240W Güneş Paneli Paketi" (komple sistem,
  ₺24.000; 27 Eki 2026'ya dek 285 W panelliydi, id/URL/SKU bilerek eski
  kaldı) ile `panel-360w` "360 W Güneş Paneli" (tek panel,
  ₺7.200) AYRI ürünlerdir; adları kısaltıp karıştırma.
- `group:"storage"` (enerji depolama) `panel` gibi YALNIZ online-satis.html
  kataloğunda listelenir — main.js/build.js GROUPS listelerinde YOKTUR, orada
  olsaydı urunler.html paket vitrininde de çıkardı. Katalog süzgeç etiketi
  main.js `groupLabel()` içindedir; yeni grup eklerken oraya satır ekle.
  KATALOG BİRLEŞTİRME: main.js `CAT_MERGE` bir grubu katalog çipinde başka
  grubun altına alır, config'teki `group` DEĞİŞMEZ. Şu an `evset` →
  `accessory`: motor güneş paketleri "Elektrikli Araç" çipinde listelenir
  (3 Eki 2026, kullanıcı kararı), urunler.html vitrininde ise "Elektrikli
  Motor Güneş Paketleri" başlığıyla AYRI kalır. Süzme, çip listesi ve tek
  ürünlü çip kontrolü `catOf()` kullanır; `p.group`'u doğrudan okuma.
- kWp'si OLMAYAN ürünlerde (cihaz/aksesuar) `kwp`/`panelW`/`panelCount` YAZILMAZ;
  kart çipleri `chips: [...]` ile elle verilir. main.js `card()`/`chipsOf()`,
  build.js `PKG:STATIC` ve llms-full.txt bu durumda güç yerine ürün kodunu yazar,
  "paket" sözcüğü yerine "ürün" der. Vitrin grubu `group` alanından gelir —
  yeni grup eklerken main.js `GROUPS` ve build.js `GROUPS` listelerini BİRLİKTE
  güncelle (tek ürünlü grup `.pkg-grid-solo` ile ortalanır).
- Fiyat gösterimi HER YERDE aynı: liste fiyatı ₺ (+ "≈ $") · altında
  `💰 Havale/EFT ile: ₺X (%N indirimli)` · "KDV dahil · kargo hariç" notu.
  İndirimli tutar `config.cartDiscountPct` ile hesaplanır ve **en yakın 50 ₺'ye**
  yuvarlanır — vitrin kartı (main.js `card()`), paket detay hero'su
  (`data-pkg-havale`), sipariş özeti, build'in statik `PKG:STATIC` listesi ve
  llms-full.txt AYNI formülü kullanır; birini değiştirirsen hepsini değiştir.
  Detay hero'sundaki satın alma düğmesi de `data-pkg-cta` ile config'ten dolar.
- `commerce`: stok rozeti, teslim süresi (gün), cayma süresi. Kargo TÜM Türkiye'ye
  yapılır (Antalya yalnızca isteğe bağlı yerinde kurulum bölgesidir) — bu ifadeyi
  kart güven satırında, ürün sayfası bilgi listesinde, "Kargo ve İade" sekmesinde
  ve llms-full.txt'te birlikte güncelle.
- `heater`: PV su ısıtıcı modelleri + ₺ fiyatları (su-isitici.html tablosu ve
  Product JSON-LD buradan render edilir). `heater.showPrices: false` iken fiyat
  HİÇBİR yerde görünmez — tabloda "Teklif alın", hero'da "Güncel fiyat için bize
  ulaşın", JSON-LD'de offers yok, llms-full.txt'te "fiyat için teklif alın".
  Fiyatları yeniden yayınlamak: `true` yap + `node build.js`.
- `pool`: AI Cankurtaran sayfasının aylık "çapa" rakamı ve lansman kontenjanı
  (build.js `poolMonthly`/`poolSlots`/`poolLaunchYear`/`poolNextSeason` span'lerine
  basar). TAM FİYAT LİSTESİ ve belge PDF'leri siteye KONMAZ — brief kuralı.
- `campaign`: indirimli ürünler bölümü + geri sayım (yalnız online-satis.html).
  `endsAt` ISO-8601 + saat dilimi; GEÇTİĞİNDE kampanya bölümü, geri sayım,
  `−%N` rozeti ve üstü çizili fiyat KENDİLİĞİNDEN gizlenir, ürün normal
  fiyatıyla katalogda kalır (JS'te `saleLive()`, build'de `priceValidUntil`).
  Kampanyayı uzatmak = SADECE `endsAt`'i ileri almak.
- İndirim, ürüne `oldPrice` yazılarak açılır (`oldPrice > price` olmalı); rozet
  yüzdesi otomatik hesaplanır. UYARI: "önceki fiyat" olarak gösterilen tutar,
  mevzuat gereği indirimden önceki 30 gün içinde uygulanan EN DÜŞÜK fiyattır —
  rakamı buna göre doğrula. `oldPrice` de USD'dir ve ₺ karşılığı kurla
  YÜKSELİR; kampanya açıkken kur çıkarsa gösterilen eski fiyat o 30 günün en
  düşük ₺ fiyatını aşabilir. Kampanya açarken/uzatırken bunu yeniden hesapla.
- `group` alanı sayfayı belirler: `ongrid/offgrid/irrigation/accessory`
  urunler.html paket vitrininde ÇIKAR, `panel` gibi diğer gruplar yalnız
  online-satis.html kataloğunda listelenir. ItemList şeması da sayfaya göre
  süzülür (build.js `URUNLER_GROUPS`) — sayfada görünmeyen ürün şemaya girmez.
- `stock: N` → GERÇEK stok adedi. Ürün sayfasında rozet olarak yazar
  (N≤3 "Son N adet", N=0 "Tükendi", yoksa genel `commerce.stockLabel`) ve adet
  kutusu bu sayıyı AŞAMAZ. JSON-LD availability de buna bağlıdır. Statik çıktıda
  sayı içeren metin DICT'te eşleşmediğinden main.js etiketi `gespa:lang`
  olayında YENİDEN yazar; N>3'te build çevrilebilir genel rozet basar.
  Stok değişince SADECE config'teki bu satır güncellenir + `node build.js`.
- `discountPct: N` → SADECE o ürünün havale/EFT indirim oranı; yazılmazsa site
  geneli `cartDiscountPct` (%3) geçerlidir. Tek kural main.js `pkgPct()` ve
  build.js `pctOf()` — vitrin kartı, katalog, paket detayı, PKG/SHOP:STATIC,
  sepet ve llms-full.txt bunlara bağlıdır. Belli bir SON FİYAT hedefliyorsan
  listeyi ona göre kur: liste × (100−N)/100, en yakın 50 ₺'ye yuvarlanır.
  AMA hedef fiyat KARTTA DA geçerli olacaksa `discountPct` DEĞİL
  `noCartDiscount` + net fiyat kullan: `discountPct` yalnız havaleyi indirir,
  kasada liste fiyatı çekilir ve müşteri sepette gördüğünden fazla öder
  (BOOST'ta bu yaşandı, ₺7.200 net fiyata geçildi).
  Sepette oranları FARKLI kalemler varsa özet tek
  "%N" YAZMAZ, yalnız tutarı gösterir (main.js `pctOfLines`).
  UYARI: bu indirim yalnızca HAVALE/EFT'te geçerlidir — kart ödemesinde
  liste fiyatı tahsil edilir (server.js `pkgListTL`). Rozet bu yüzden
  "Havale/EFT'de %N indirim" yazar (main.js `havaleBadge`, oran config'ten);
  "sepette indirim" diye yazma, kartla ödeyen yanılır (test denetler).
- `brand: "…"` → ÜRÜNÜN markası (satıcının değil). Başka üreticinin markalı
  ürününde yazılır; boşsa JSON-LD'ye GESPA Enerji girer.
- `price: null` + `priceOnRequest: true` → fiyatı HENÜZ BELİRLENMEMİŞ ürün:
  rakam HİÇBİR YERDE üretilmez, her yerde "Teklif alın" yazar ve ürün sepete
  EKLENMEZ (katalog kartında sepet düğmesi yerine WhatsApp "Fiyat sor" çıkar,
  JSON-LD'ye `offers` girmez). Tek kural main.js `pkgUnit()` (`poa` döndürür) ve
  build.js'teki `poa` dalları — SHOP:STATIC, PKG:STATIC, ItemList, llms-full.txt
  hepsi buna bağlıdır. Fiyat gelince: `price:` yaz, `priceOnRequest` satırını
  SİL, `node build.js` çalıştır — başka dosyaya dokunmaya gerek yok.
- `noCartDiscount: true` → fiyat NETTİR, üstüne havale/EFT indirimi BİNMEZ ve
  havale satırı hiçbir yerde gösterilmez (kampanya fiyatlarında kullanılır).
  Tek kural main.js `pkgUnit()` ve build.js `havaleTL()`; vitrin kartı, paket
  detay statiği, PKG/SHOP:STATIC, llms-full.txt ve sepet özeti bunlara bağlıdır
  — yeni bir fiyat noktası eklersen onu da bu iki yardımcıya bağla. Sepette
  indirime giren kalem yoksa özet "−₺0" yerine "uygulanmaz" yazar.
- `freeShipping: true` → KARGO FİYATA DAHİL. Kart notu "KDV dahil · kargo
  hariç" yerine "KDV ve kargo dahil" olur, ürün sayfasında `data-pkg-vat` ve
  `data-pkg-ship` işaretleri kargo dahil metnini alır, llms-full.txt satırına
  "kargo fiyata DAHİL" eklenir. Liste fiyatı kargoyu İÇERDİĞİ için kart
  ödemesinde de ek kargo alınmaz. Tek kural main.js `vatNote()` ve build.js
  `vatNote()`/`shipNote()` — yeni bir kargo notu eklersen oraya bağla.
- HER KATALOG ÜRÜNÜNÜN DETAY SAYFASI VAR (13 Eki 2026, kullanıcı isteği):
  paneller, TitanX, kablo ve MC4 sayfaları `tools/urun-sayfalar.py` ÜRETİR
  (`panel-*.html`, `aku-titanx-51v-102ah.html`, `kablo-solar-5m.html`,
  `mc4-set.html`; sözlük `URUNPAGE:DICT`, katalog kartı metinlerinin eksik
  çevirileri de orada). Elle düzenlenmez. Panel sayfasındaki seri bağlama
  sayısı Voc × 1,1 ile hesaplanır. YENİ ÜRÜN EKLERKEN detay sayfasını da
  üret (ilgili betiğe ekle ya da paket-*.html kopyala); `url`'siz ürün
  kalmasın.
- AYDINLATMA (`group:"lighting"`, 16 Eki 2026): Hero LED 10 W 12 V DC ampul
  (₺130 NET, `noCartDiscount` — %3 havale 50'ye yuvarlanınca sıfırlanıyordu)
  ve Hero LED 100 W solar sokak armatürü HL-5151 (₺1.200; belgedeki ₺1.215
  ≥₺1.000 yuvarlamasıyla yazılamadığı için). Kaynak `aydinlatma_2.rtf`;
  değerler üretici afişlerinden, afişte olmayan (duy, akü kapasitesi, şarj
  süresi) YAZILMAZ. HERO LED gerçek marka, logo SİLİNMEZ. Sayfaları
  `tools/urun-sayfalar.py` üretir (galeri `GALLERY`).
  Ek 4 ürün (aynı gün; aydinlatma/aydinlatma3/aydin4/aydin5.rtf): 50 W solar
  aplik HL-5181, 50 W set üstü bahçe HL-5180, 200 W sokak HL-5153, 600 W
  sokak HL-5157 (`lighting2()`). Belgedeki fiyat 5'Lİ ALIMIN adet fiyatıdır.
- 700 W BIFACIAL PANEL (21 Eki 2026, `panel-700w`, ₺8.700): künye PDF'i
  repoya KONMADI, marka YAZILMAZ. Künyenin STC tablosu 590–610 W'tır;
  "700 W" = 610 Wp ön yüz + %15 arka yüz kazancı. Ad işletme kararıyla
  "700 W Bifacial TOPCon Güneş Paneli"; 610 Wp açıklamada, çipte, teknik
  tabloda ve kargo paketi SSS'inde AÇIKÇA yazılır (araç tavanında arka yüz
  kazancı düşer). Ağırlık künyede yok, yazılmaz. Seri bağlama hesabı ön yüz
  Voc 53,27 V ile (×1,1 = 58,6 V < BOOST 60 V girişi).
  KARGO MOTOR PAKETİ artık bu paneli içerir (655 W yerine; ₺18.300 →
  ₺17.000). Lexron 655 W tek başına satışta kalır. Paket sayfası
  `paket-motor-kargo.html` elle yazılıdır; metinleri ve i18n.js'teki 3 dil
  karşılıkları birlikte güncellendi.
- 360 W PANEL (`panel-360w`, 3 Kas 2026, ₺7.200): Lexron 285 W ÜRETİMDEN KALKTI
  ve her yerden çıkarıldı (config, sayfa, sistem kurucu, çeviriler, rehberler);
  eski adres `panel-lexron-285w[.html]` (+ /en /de /ru) server.js'te 360 W sayfaya
  301'dir — KALDIRMA (indekslenmiş URL). Künye SLR-MP-360 (işletme gönderdi):
  MARKA/TEDARİKÇİ YAZILMAZ, PDF repoya KONMADI, ham fotoğraf
  `kaynak/panel-360w.jpg` (içinde "HALF-CUT" yazısı var, yayın görseli onu
  kırpar). YAZILMAYAN: modül verimi (künyede %22,80 ama ölçüden %21,7 çıkıyor,
  tutarsız), hücre "yarım/tam" (künye "60 Full Cells", fotoğraf yarım kesim
  gösteriyor), garanti süresi (künyede yok). Seri bağlama: Voc 42,56 × 1,1 →
  100 V girişte 2, 150 V girişte 3 panel. Sayfa `tools/urun-sayfalar.py` üretir.
- LEXRON 1200 W GÜÇ İSTASYONU + 160 W PANEL (13 Kas 2026, işletmenin belgesi:
  künye tablosu + tanıtım görselleri; ham kopyalar `kaynak/lexron-guc-1200w-*.webp`,
  `kaynak/panel-160w-foto.webp`). `lexron-guc-1200w` ₺26.000, `group:"offgrid"`,
  sayfa `lexron-guc-istasyonu-1200w.html`; `panel-160w` ₺4.000. İKİSİNİ de
  `tools/urun-sayfalar.py` üretir (`lexron_station()`, PANELS). GÜNEŞ PANELİ ÜRÜNE DAHİL
  DEĞİLDİR: sayfada "160 W panel bağlanabilir, isteğe bağlı ayrıca satılır" vurgusu
  (üst bilgi, özet, SSS, çapraz satış) KALIR. YAZILMAYAN (belgede yok): ağırlık, şarj
  yöntemi/süresi, güneş girişi gerilim/akım aralığı, UPS özelliği; ölçü (280 × 260 ×
  250 mm) ve "16BB half-cut TOPCon" ibaresi künye tablosunda değil tanıtım
  görsellerindedir. Marka LEXRON ürünün üstünde yazılı, silinmez. AC prizler evrensel
  (çok standartlı) tiptir: Türkiye fişine uygunluk sipariş öncesi WhatsApp'tan teyit
  edilir (UNV kuralı gibi). FIT kutusu: `fitGroupOf()` yalnız `lexron-pwm|mppt` için
  "charge" der; `lexron-guc-*` offgrid'dir. 160 W panel Sistem Kurucu kataloğunda YOK.
- WEBESTEN DC PORTATİF JENERATÖRLER (21 Ara 2026, `webesten-dc-jenerator-12v/24v/48v`,
  sayfalar `webesten-{12,24,48}v-dc-jenerator.html`, `tools/urun-sayfalar.py` `webesten_gen()`):
  AKÜ ŞARJ eden DC jeneratör — "Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V
  cihazlar akünüzden inverter ile çalışır." cümlesi KALIR (test). Değerler YALNIZ üreticinin ürün
  sayfalarından (güç, gerilim, akım, 52–58 dB, 50 × 30 × 46 cm, kontrol, LCD, kutu içeriği);
  yakıt/depo/tüketim/süre/ağırlık/garanti süresi/lityum uyumu YAZILMAZ ("bize yazın"). WEBESTEN
  gerçek marka, logo silinmez; "12V" yazılı ölçü çizimi + beş kontrol modu görseli YALNIZ 12 V
  sayfasında. Fiyat liste ₺24.500 / havale ₺23.000 (`discountPct: 6.1` — ONDALIK oran; hesap
  ondalıkla yapılır, metin `pctTxt()` ile yuvarlanmış "%6" yazar, main.js + build.js aynı).
  `warranty: false` = site geneli "2 yıl" bu üründe YAZILMAZ (şema dahil). `shipDays: "1–3"` =
  ÜRÜNE ÖZEL kargoya veriliş süresi (build.js `shipDaysOf()`: SHIPROW, #shipDays, Kargo sekmesi
  cümlesi, Product handlingTime, llms satırı; sepet onayı tüm kalemler aynıysa onu yazar);
  iade-teslimat ve sözleşme "Ürün sayfasında farklı bir kargoya veriliş süresi belirtilmişse o
  süre geçerlidir." der. `stock: 0` üründe hiçbir yerde süre sözü verilmez (satır gizli).
  Kargo sınıfı `aku-51v` VARSAYIM (ağırlık bilinmiyor). Ana sayfa `.m-prods` ilk kartı 12 V
  jeneratördür ("Yeni Ürün" etiketi `.pkg-badge`).
  25 Ara 2026: 12 V liste ₺22.000 (@ 51,5492), `oldPrice` ₺24.500 (21–25 Ara liste fiyatı; kurla kayar,
  yeniden doğrula), kampanya `endsAt` 31 Oca 2027 — bitince üstü çizili fiyat/rozet KENDİLİĞİNDEN kalkar.
  Ürün sayfasında da gösterilir: build.js `OLDPRICE` bloğu + main.js (`.pd-old`, `.pd-off`). 24/48 V'ta oldPrice yok.
- WEBESTEN ÇANTA TİPİ DİZEL ISITICILAR (21 Ara 2026, `webesten-dizel-isitici-canta/-akulu/-gold`,
  sayfalar `webesten-canta-tipi-dizel-isitici.html` · `webesten-akulu-dizel-isitici.html` ·
  `webesten-gold-akulu-dizel-isitici.html`, `tools/urun-sayfalar.py` `webesten_heater()` + `add_heat()`):
  YAKITLA çalışan taşınabilir hava ısıtıcıları. Fark: çanta tipi HARİCİ besleme ister (12/24 V araç
  aküsü ya da 220 V priz), akülü ve Gold modeller DAHİLİ akülüdür (prizsiz çalışır). GÜVENLİK cümlesi
  ("…egzoz mutlaka dış ortama verilmelidir. Egzozu dışarı verilmeden kapalı alanda asla çalıştırmayın;
  …yanıcı maddelerden uzak tutun.") ve `#guvenlik` kutusu her sayfada KALIR (test); akülü modellerde
  "ilk kullanımdan önce 8 saat şarj" + `#aku-bakimi` (üreticinin LiFePO₄ talimatının özeti: ~%80'de
  sakla, 2–3 ayda bir kontrol). Üç modelin karşılaştırma tablosu her sayfada (bulunulan satır `is-cur`).
  `group:"heat"` = "Dizel Isıtıcı": YALNIZ katalogda (main.js `groupLabel` + `CAT_SLUG`
  `dizel-isitici`, build.js `FIT.heat`; GROUPS/URUNLER_GROUPS'ta YOK). Değerler YALNIZ üreticinin üç
  ürün sayfasından; ÜRETİCİ SAYFASI KENDİYLE ÇELİŞEN değer YAZILMAZ: çanta tipinde ısıtma gücü (adında
  5.5kW, tablolarda 2–8 kW ve 2–5 kW), akülüde ölçü (tablo 29/37/25 cm, görsel 26×25×40 cm) ve renk;
  akülünün çalışma voltajı iki hâliyle yazılır (ad 12/24/220 V, tablo "12V / 220V") + 24 V teyit notu.
  GOLD sayfası akülü modelin açıklamasını kullanır, teknik tablosu YOK: Gold'a özgü yalnız görsel +
  ölçü 46 × 21 × 32 cm; depo/tüketim/güç YAZILMAZ. YAZILMAZ: "1 numaralı", "üstün", "benzersiz",
  "sessiz", üreticinin "kapalı iç mekanlar" maddesi, üreticinin telefonu/adresi ve üstü çizili fiyatı.
  Fiyat = üretici sitesi fiyatı (liste ₺8.500 / ₺13.500 / ₺16.500 @ 51,4406; havale site geneli %3),
  `warranty: "2 yıl"` (üretici beyanı), `shipDays: "1–3"`. Kargo sınıfı VARSAYIM (ağırlık yok):
  aküsüz `istasyon`, akülüler `aku`. GÖRSEL: `kaynak/webesten-dizel-isitici-gold-2.jpeg` "豆包AI生成"
  (yapay zekâ üretimi) damgalıdır ve `-akulu-5-olcu.jpeg` tabloyla çelişen ölçü taşır — ikisi de
  YAYINLANMAZ, damga kırpılmaz. Çapraz satış yalnız tamamlayıcı ürünler (güç istasyonu, DC jeneratör).
- ÜRETİCİ BETİĞİ + TARİH TUZAĞI: `urun-sayfalar.py --uygula` 24 sayfanın HEPSİNİ ham hâliyle yeniden
  yazar; ardından gelen build değişmeyen sayfaları da "bugün değişti" sayar (dateModified/lastmod).
  Yalnız bir aileyi değiştirdiysen diğer üretilmiş sayfaları build'den ÖNCE `git checkout HEAD --` ile
  geri al. Aynı şey `FX_AUTO=1` ile açılan test sunucusundan sonra da olur (statik çıktıyı canlı kurla
  yeniden üretir): önce çıktıları HEAD'e döndür, sonra düz `node build.js`.
- TÜKENEN ÜRÜN (`stock: 0`, 26 Eki 2026): SATILAMAZ. main.js `sellable()`
  false döner (sepete girmez, eski sepetten temizlenir); ürün sayfasında
  düğmeler "⛔ Stokta yok" + "WhatsApp'tan sor", mağaza kartında pasif düğme;
  server.js checkout kalemi almaz; şema/akış OutOfStock; Sistem Kurucu
  önermez. Stoğa girince `stock: 0`'ı SİL.
  YOLCU MOTOR PAKETİ 285 W yerine 240 W panelle (₺14.800, mini paketle aynı
  içerik ve fiyat). KOMPLE KİT de 240 W panelle (27 Eki 2026): ad "240W
  Güneş Paneli Paketi", ₺25.000 → ₺24.000 (panel farkı), günlük ~1,4 kWh
  (1,7 × 240/285). Görseldeki "285W" yazıları 240W'a çevrildi
  (kit-285w.webp/.jpg/-k). Sistem Kurucu karavan önerisi `pnl-240`.
  Tükenen ürün mağaza listesinde EN SONA iner (main.js + build.js statik liste).
- CAYMA / İADE KARGOSU: ürün sayfalarındaki satır "14 gün — anlaşmalı
  kargomuzla iade ücretsizdir" (sözleşme ve Mesafeli Sözleşmeler
  Yönetmeliği ile aynı). "iade kargosu alıcıya aittir" YAZILMAZ.
- 5'Lİ (ADET) FİYAT: `bulk: { min: 5, price }` → sepette adet ≥ `min` olunca
  birim fiyat `bulk.price`, altında `price` (tekli = 5'li × 1,10, işletme
  kararı). Kural main.js `pkgUnit(p, qty)` ve server.js `pkgListTL(p, cfg,
  qty)`'de AYNIDIR; birini değiştirirsen ötekini de değiştir. Ürün sayfasında
  `[data-pkg-bulk]` satırı (betik `add_bulk()` basar) ve adet 5'e çıkınca
  fiyat/havale tutarı adet fiyatına döner; kartta `.sh-bulk`, sepette
  `.cart-item-bulk`; llms-full.txt'te "5 adet ve üzeri…" eki. Şema, ürün akışı
  ve vitrin TEKLİ fiyatı gösterir.
- HAVALE ≤ LİSTE: 50'ye yuvarlama ucuz üründe havaleyi listenin ÜSTÜNE
  çıkarıyordu (₺130 → ₺150). main.js `pkgUnit()`/vitrin ve build.js
  `havaleTL()` artık `Math.min(liste, …)` kullanır.
- `img` boşsa kart nötr yer tutucu (`.sh-noimg`) gösterir; BAŞKA ürünün
  fotoğrafı kullanılmaz. `url` boşsa "Detay" düğmesi ve bağlantılar basılmaz.
- Yönetici şifresi YALNIZ Railway ortam değişkeni `ADMIN_PASS`'tır; config'e
  şifre YAZILMAZ (config.js her ziyaretçiye gider, repo herkese açık — eski
  `admin.pass` bu yüzden kaldırıldı, test denetler). `ADMIN_PASS` yoksa tüm
  yönetici uçları 503 döner, admin.html açılmaz (Pages aynasında da açılmaz).
  ŞİFRE DEĞİŞTİRME: yeni değeri `ADMIN_PASS`'a, eskisini `ADMIN_PASS_PREV`'e
  yaz; devir (sayaç + soru-cevap) eski sunucuya önceki şifreyle sorulur.
  Yeni şifreyle bir dağıtım bitince `ADMIN_PASS_PREV` silinir.
- Önizleme açık tarayıcıda her sayfanın başında turuncu `.price-ov-bar`
  uyarısı çıkar ("yalnız bu cihazda"), "Önizlemeyi kapat" anahtarı siler.
  Sebep (4 Eki 2026): işletme "Kaydet"ten sonra fiyatı yayınlandı sandı;
  masaüstünde yeni, telefonda ve tüm müşterilerde eski fiyat görünüyordu.
- Admin paneli fiyatları localStorage'da override eder (yalnız o cihaz);
  kalıcı/herkese yayın = değerleri bu dosyaya işleyip commit'lemek.
  Anahtar `gespa-prices-usd` (değerler USD): eski `gespa-prices` TL idi,
  USD diye okunsa fiyatı ~50 kat şişirirdi. Önizleme açık tarayıcı ödemede
  `expectTL: 0` gönderir; kur denetimine takılmaz, sunucu kendi fiyatını alır.

## Havensis ürün sayfaları (`havensis-*.html` · `tools/havensis-sayfalar.py`)
- 9 sayfa TEK betikten üretilir: `python3 tools/havensis-sayfalar.py` (DRY-RUN,
  eksik çeviri ve config uyumsuzluğunu raporlar) → `--uygula` (sayfalar +
  `assets/i18n.js` `HAVENSIS:DICT` bloğu) → `node build.js` → `npm test`.
  Head/nav/footer şablonu `aku-lifepo4-72v-30ah.html`; `<main>` betikte.
  Sayfayı ya da DICT bloğunu elle düzeltme, bir sonraki çalıştırma ezer.
- Metin `t(tr, en, de, ru)` ile 4 dilde yazılır; sayı/birim `u()` ile (EN
  98% ve ondalık nokta, DE/RU 98 %, RU В/А/Вт/мм). Sözlükte zaten olan
  anahtar yeniden yazılmaz. config `desc` değişirse betik DURUR: `DESC`
  listesini birlikte güncelle (Product şemasının dil çevirisi oradan).
- İÇERİK KURALI: teknik değer YALNIZ Havensis 02/2026 listesindendir; listede
  olmayan (garanti, ağırlık, IP, kutu içeriği, akü kimyası uyumu) yazılmaz,
  "bize yazın, üreticiden teyit edelim" denir. Panel dizilimi yalnız
  künyesi olan 360 W (Voc 42,56 V) ve Lexron 655 W (Voc 50,34 V) ile
  verilir; Arçelik 540 W'ın künyesi yok, önerilmez. Havensis adres/telefon/
  IBAN siteye KONMAZ.
- Sayfa düzeni: satın alma → sekmeler (Açıklama · Teknik · Kargo) →
  kullanım alanları → bağlantı akışı `.flow` + adımlar + ipuçları → model
  karşılaştırma (`.cmp-table`, bulunulan satır `is-cur`) → (MPPT) panel
  uyumu → "Sistemi tamamlayın" çapraz satış (`.shop-grid.xsell`) → SSS →
  aile arası geçiş notu → CTA. Çapraz satış kartının fiyatı
  `data-pkg-list="<id>"`: build statik basar, main.js tazeler. Sayfası
  olmayan ürün `sepet.html?ekle=<id>` (rel=nofollow) ile sepete gider.
- Karşılaştırma tablosu `.spec-table` sınıfını taşır ama sekmedeki teknik
  tablodan SONRA gelir; `specProps()` yalnız İLK tabloyu şemaya alır.
- SSS merkezinde aile başına bir temsilci sayfa var (`content/sss.js`);
  DC-DC sözlük terimi `sozluk.html#dc-dc-sarj`.

## Motor güneş paketleri (`set-yolcu` · `set-kargo` + `config.evSets`)
Müşteri aracına hangi panelin uyduğunu bilmediği için satış burada takılıyordu.
İki hazır paket **GERÇEK ÜRÜNDÜR** (`config.packages`, `group:"evset"`): katalogda
kendi kartları, kendi detay sayfaları (`paket-motor-yolcu.html` ·
`paket-motor-kargo.html`) ve kendi fiyatları vardır. Sanal `set:<id>` katmanı
KALDIRILDI — müşteriye gönderilecek tek başına bir ürün bağlantısı olmadığı için
işe yaramıyordu.
- `parts: [...]` pakete dahil ürünlerin KİMLİKLERİDİR; fiyat DEĞİL içerik
  listesidir. Kart çipleri, ürün sayfasının "Pakete Dahil Olanlar" tablosu
  (build `PARTS:STATIC`), sepet satırındaki alt liste ve dekont/e-postadaki
  içerik dökümü (`server.js` `orderLines()` → `members`) hep buradan gelir.
- FİYAT AÇIK YAZILIR (`price`), kalemlerden hesaplanmaz: sepet, iyzico, ürün
  akışı ve JSON-LD tek bir `price` okur. Bedeli: bir kalemin fiyatı değişince
  set fiyatı sessizce kayabilir — bu yüzden `build.js` `checkParts()` her
  build'de toplamı denetler ve kaymayı UYARI olarak yazar (kendiliğinden
  düzeltmez; indirimli set kurmak meşru bir karardır). Uyarıyı görünce
  config'te ya set fiyatını ya kalemleri güncelle.
- SEPETTE TEK SATIR: normal ürün gibi `{"set-yolcu":1}` anahtarıyla durur.
  main.js `partsOf()` içerik adlarını `.cart-set-list` olarak yazar; kalem
  fiyatı GÖSTERİLMEZ, tek set tek fiyattır. `pctOfLines()` karışık oranlı
  sepette tek "%N" yazmaz.
- MÜŞTERİYE GÖNDERİLEN İKİ BAĞLANTI (motor seçicideki kopyala düğmeleri):
  1) `paket-motor-yolcu.html` / `paket-motor-kargo.html` — ürünün KENDİ
     sayfası. Satın alma kutusunda "🛒 Sepete ekle" ve "⚡ Hemen satın al"
     (`data-add-cart-go` = ekle + sepete git) birlikte durur.
  2) `sepet.html?ekle=<ürün kimliği>` — HIZLI SİPARİŞ: ürünü sepete atıp
     doğrudan sepette açar (`?ekle=set-kargo`, `?ekle=boost-mppt`…). Sepette
     zaten varsa adet ARTIRILMAZ ve adres `replaceState` ile temizlenir —
     yenileyen müşteri çift eklemesin. Tanınmayan kimlik sessizce yok sayılır.
     sepet.html robots'ta engelli olduğu için bu adres aramaya düşmez.
  Adresler `llms-full.txt` ve statik blokta da yazılıdır.
- SEÇİCİ (`config.evSets` → `elektrikli-arac-donusum.html#paketler`): araç
  tipini gösteren KILAVUZDUR, ayrı bir ürün değil. Her kayıt `pkg` alanıyla
  gerçek ürüne bağlanır; ürün config'te yoksa ya da fiyatsızsa o kart HİÇ
  gösterilmez (eksik set satılmasın), build de basmaz. `?set=<id>` kartı
  seçili açar, kart değiştikçe adres `replaceState` ile güncellenir.
- main.js motor seçici IIFE'si çizer; `gespa:lang` olayında yeniden çizer.
  Olay `document` üzerinde ve `bubbles:false` — window'da dinlenmez. IIFE
  içinden `GESPA.applyLang` ÇAĞIRMA: olayı applyLang gönderiyor, sonsuz
  döngü olur.
- JS'siz ortam ve AI botları için build.js `MOTORSET:STATIC` işaretleri
  arasına aynı listeyi basar; llms-full.txt'e de ayrı bölüm yazılır.
  Statik blokta çevrilecek her ifade KENDİ `<span>`'inde durur — gövde
  çevirisi metin düğümünün TAMAMINI DICT'te arar, fiyatla aynı düğümde
  olan metin çevrilmez. AYNI TUZAK ürün sayfalarında da geçerlidir: cümlenin
  ortasındaki `<a>` metin düğümünü ikiye böler ve çeviri DÜŞER — bağlantıyı
  kendi cümlesine al (SSS yanıtları ve çapraz satış notu böyle kuruldu).
- ÜRÜN SAYFASI ÜRETİRKEN: `paket-285w.html` kopyalanır; SSS maddelerini
  (`.faq-item`) sayfanın gerçek sorularıyla DEĞİŞTİR. FAQPage JSON-LD'yi ELLE
  YAZMA: build görünen `.faq-item`'lardan üretir ve elle yazılmış FAQPage
  bloğunu siler (kopyalanan sayfa başka ürünün SSS şemasını taşıyordu).
- Paket kutusunun SOL görseli seçicinin kendi `proof` alanıdır — kart değişince
  o araca ait kurulum fotoğrafı gelir. İki `proof` de 4:3 kadrajdır
  (`tools/motor-foto.py`); farklı oranda olsalar kart seçildikçe kutunun
  yüksekliği zıplardı. `<img>` üzerindeki width/height ÖZNİTELİKLERİ CSS'e
  sunum ipucu olarak geçip height'ı sabitler — `height:auto` yazılmazsa
  `aspect-ratio` etkisiz kalır.
- ÇEKİŞ AKÜSÜ (`aku-lifepo4-72v` · `aku-lifepo4-72v-30ah.html`): aracın
  jel akü grubunun yerine takılan 72 V 30 Ah LiFePO₄ akü. BAŞKA ÜRETİCİNİN
  markalı ürünüdür — `brand: "europlus"` JSON-LD'ye ve akışa böyle girer,
  foto'daki etiket SİLİNMEZ (UNV / SFM kuralı). TEKNİK DEĞERLER iki
  kaynaktan gelir: künye (kaynak belge ve ham görseller
  `assets/img/products/ev/kaynak/lifepo4-72v-30ah-aku.docx` +
  `aku-72v-30ah*.png`; künye BAŞKA bir satıcının ilanından kopyadır) ve
  İŞLETMENİN VERDİĞİ değerler (24 Eyl 2026): nominal 76,8 V (24 × 3,2 V),
  maks. şarj 87,6 V (24 × 3,65 V), maks. şarj akımı 30 A, şarj sıcaklığı
  0–45 °C, doğru kullanımda 2.000 çevrim, 10 A cihazla 3–4 saat şarj.
  ÇELİŞKİDE İŞLETME ESASTIR: künyedeki ~83,95 V ve 3.000–6.000 döngü
  KALDIRILDI; enerji 76,8 × 30 ≈ 2.300 Wh. Yayın türevleri `tools/aku-foto.py`
  ile üretilir (dikey foto 880×660 BEYAZ TUVALE ortalanır — kırpılsa gövde
  kesilirdi). İki kaynakta da OLMAYAN değer YAZILMAZ: ağırlık, garanti süresi
  ve IP sınıfı elimizde YOK (benzer 24S 30 Ah paketler 16–19 kg, ama BU ürün
  için yazılmaz). DIŞ ÖLÇÜ paket üzerinden ölçüldü: yaklaşık 41 × 16 × 17 cm.
  Menzil de yazılmaz (araca göre değişir) — SSS'te yalnız enerji.
  MUTLAK İDDİA YAZILMAZ: "yanma/patlama riski yok" değil "NMC'ye göre
  belirgin biçimde düşük" (LiFePO₄ de lityum iyondur, etiket "ateşe
  yaklaştırmayın" der); "10 yıl" garanti gibi değil "10 yıla varan kullanım".
  ŞARJ CİHAZI ÜRÜNE DAHİL DEĞİLDİR (LiFePO₄ CC/CV, 87,6 V, 6–10 A önerilir).
  Künyenin alındığı satıcı bağlantısı siteye KONMAZ — MS Teknik / ACS
  ENERJİ kuralının aynısı.
- 3. ve 4. PAKET (9 Eki 2026, kaynak `elektrikli_motor.docx`): belgedeki
  toplamlar MC4'süzdü (₺16.200 / ₺14.700); 1-2. paketlerdeki gibi MC4
  (₺100) eklendi. Mini otomobilin panelli kurulum fotoğrafı YOK: seçicide
  sol görsel aracın yan görünüşüdür ve `proofKind: "vehicle"` ile altyazısı
  "Araç tipi örneği" olur ("Panel montaj örneği" demek yanıltırdı).
- TEDARİKÇİ YAZISI: golf aracı fotoğrafında panel çerçevesinde "M.S.
  TECHNIK - 0533 …" yazıyordu; `tools/yazi-sil.py` (OpenCV inpaint) ile
  silindi ve kaynak klasöre SİLİNMİŞ hâli kondu. Yeni fotoğrafta aynı
  yazıyı ara; MS Teknik iletişimi siteye ve repoya girmez.
- GÖRSELLER: `assets/img/products/ev/motor-*.webp`, kaynakları
  `.../ev/kaynak/` altında + `tools/motor-foto.py` (DRY-RUN / `--uygula`;
  `canvas` işi dikey fotoğrafı kenar sütununu uzatarak 4:3'e ortalar).
  Araçlar BAŞKA ÜRETİCİLERE aittir (CSN, SFM, ARORA) — marka yazıları SİLİNMEZ
  (UNV kuralı) ve sayfada "yalnızca tip örneğidir, araç satılmaz" notu
  KALIR. Kaynak belge de repoda: `.../ev/kaynak/elektrikli-motor-paketleri.docx`.

## Hesaplayıcı (`hesaplayici.html`)
- Tüm formüller ve katsayılar: @docs/hesaplayici-spec.md
- Katsayılar tek config dosyasında (`config.calc`) ve koddan ayarlanabilir.
- KURAL: Hesaplayıcı bileşenine hiçbir sayı (fiyat, katsayı, güç) hardcode ETME.

## Elektrikçi Çantası (`elektrikci-cantasi.html` + 20 araç sayfası · `tools/usta-sayfalar.py` · `assets/usta.js`)
Elektrikçi/montajcı için 27 araç (8 kategori; ilk sırada Kablo ve akım, ayrıca İnverter kategorisi — aşağıdaki bölüm) + arama sorgusuna göre adlandırılmış 20 İNİŞ SAYFASI
(`kablo-kesiti-hesaplama`, `gerilim-dusumu-hesaplama`, `kw-amper-hesaplama`, `aku-kac-saat-dayanir`, `awg-mm2-cevirme` …).
Hepsi yalnız TR (`TR_ONLY`), `<main data-article data-usta>`. "Elektrikçi Çantası" aranan bir terim DEĞİL: başlık ve H1
aranan ifadeyle başlar, çanta adı sonek/marka olarak kalır.
- ÜRETİCİ — SAYFALAR ELLE DÜZENLENMEZ: `python3 tools/usta-sayfalar.py` (DRY-RUN: üretir, bağlantı/çapa/özgün metin
  ≥250 sözcük/başlık ≤60/açıklama ≤160 denetler) · `--uygula` merkez + 20 sayfayı yazar → `node build.js` → `npm test`.
  Araç kartları betikte BİR KEZ tanımlanır (`tool()`; çeviricinin tek kartlık parçaları `PARTS`); merkez hepsini basar,
  iniş sayfası `PAGES[].tools`'taki kartların AYNI işaretlemesini alır. Mantık kopyalanmaz: sayfalar eleman kimliğiyle
  aynı usta.js'e bağlanır (kimlik yoksa o blok çalışmaz). Kabuk pwm-mppt-sarj-kontrol-farki.html'den alınır; var olan
  `LD:STATIC` bloğu korunur (yeniden üretim değişmeyen sayfayı aynı bırakır, tarihler kaybolmaz).
- YENİ İNİŞ SAYFASI: betikte `PAGES`'e sözlük (slug, title, desc, h1, crumb, lead, short, tools, inputs, mistakes, limits,
  faq 3–5, sib, prod; isteğe bağlı `extra`, `init="xbKind=3"` = kartı farklı seçimle aç) + build.js `USTA_PAGES` (TR_ONLY,
  PRIORITY ve llms grubu oradan) + merkezdeki kartın bağlantısı için `OWN`. Özgün metin `<!-- OWN:START/END -->` arasındadır;
  test sözcük sayısını, tekil başlık/açıklama/H1'i, çapaları, yinelenen kimlikleri, FAQPage ve BreadcrumbList'i denetler.
  İnce/yinelenen içerik YAZMA: her sayfa girdilerin anlamını, sık hataları ve sınırları kendi sözüyle anlatır.
- ÇAPALAR yayınlandı, DEĞİŞTİRME: `#egim #golge #cati-egimi #gunluk-uretim #sicaklik-gucu` · `#kablo #ac-kablo #akim
  #hp-kw-amper #ohm #sigorta-kablo-uyumu` · `#dizi #seri-paralel #sigorta` · `#aku #aku-sure #aku-sarj #c-orani` ·
  `#yuk-listesi #sarj-kontrol #inverter-aku-akimi #cihaz-tuketimi` · `#cevirici` · `#kontrol`; kategoriler `#grup-*`.
  Sayfa slug'ları da yayınlandı; değişecekse server.js'e 301 ekle.
- MERKEZ = UYGULAMA (24 Kas 2026, işletme: "düz yazı gibi durmasın, program olsun"): `<main data-usta-app="kablo">`.
  SOLDA `nav.usta-side#ustaSide` (arama + 7 grup, her araç bir kez, simgeli), SAĞDA `.usta-work` içinde TÜM araçlar
  durur ama usta.js yalnız birini gösterir (`.usta-app-on .usta-tool.is-active`). Araç değişimi: adres çapası
  (`#kablo`; `#grup-*` o grubun ilk aracını açar), geri/ileri, son araç `localStorage gespa-usta-last`, çapasızsa
  `data-usta-app`'teki araç. <1000 px: liste tam yükseklik ÇEKMECE (`#ustaMenu` ☰ Araçlar, Esc/arka plan kapatır, odak
  içeride döner), `.usta-bar` = ☰ + araç adı + ‹ › + ana sonucu gösteren ince şerit (`#ustaLive`, sonuç ekranda
  değilken). Sayfa içi araç bağlantıları kaydırmaz, aracı değiştirir. Yazdırma YALNIZ etkin aracı basar. Telefonda
  uygulama görünümünde breadcrumb ve giriş satırı gizlidir; araç sayfalarında (`main[data-usta]`) sitenin sabit alt
  iletişim çubuğu (`.mobile-cta`) CSS ile gizlenir — her aracın kendi WhatsApp / "Beni arayın" eylemi vardır.
- KART SIRASI (merkez ve iniş sayfası aynı): h3 → `p.usta-one` tek cümle (≤120 karakter, betikte `ONE`) → girdiler solda,
  sonuç + şema sağda → `p.usta-err` (kırmızı alan + tek satır neden) → `p.usta-disc` güvenlik notu (görünür, küçük) →
  `.usta-act` (Örnek değerler · Sıfırla · WhatsApp · Yazdır · Bağlantıyı kopyala) → KAPALI `details.usta-more`
  "Formül, örnek ve sınırlar" (açıklama, formül, örnek, ilgili bağlantılar, usta/toplu alım satırı). Uzun açıklamayı
  kartın üstüne GERİ TAŞIMA. Birim alanın içindedir: `fld()` etiket sonundaki "(birim)"i `.usta-unit`'e alır;
  `step="1"` alanlara −/+ gelir; çift yönlü çiftin türetilen alanı `data-derived` taşır (geri yüklemede olay almaz).
- AŞAMALI GELİŞTİRME: JS yokken (botlar, md kopyası) bütün araçlar alt alta ve liste çapa menüsü olarak görünür.
  İçerik taşıyan öğeye `hidden` YAZILMAZ; yalnız JS denetimleri `.usta-js` (CSS gizler) ya da boş ileti satırı/JS düğmesi
  `hidden=""` olabilir (test denetler). İniş sayfası: H1 + tek cümle → kart(lar) → "Diğer araçlar" şeridi → özgün metin
  ve SSS AÇIK (sıralanan metin odur). Araç sayısı `<data data-ex="meta.count">`'tadır (test sayar).
- MANTIK `assets/usta.js` (yalnız bu sayfalar yükler, `defer`): üstte SAF HESAPLAR `GESPA.usta` (`sun tilts cable cableRec
  coldVoc string array bank fuse awg* invCurrent acDrop acRec current kwToKva ohm controllerA runtime refill cRate dailyKwh
  tempPower cellTemp shadow slopePct slopeDeg loadWh loadPlan presetRows coord motor usage runHours examples`), altta
  sayfa bağlama + SVG (createElementNS/textContent; `innerHTML` YOK — cihaz listesi satırları da DOM ile kurulur).
- KATSAYI: hepsi `config.calc.usta` (pratik kural 15°, STC, AWG tanımı, NOCT koşulları, 230/400 V, AC kesit seçim listesi,
  şema sınırı, şehir enlemleri, `ref` = sayfa örneklerinin GİRDİLERİ, açılış girdileri). Ortaklar YENİDEN YAZILMAZ:
  `calc.cable`, `calc.shading`, `calc.pump.hpPerKw`, `calc.defaultUnitPrice` (düzenlenebilir örnek diye etiketli),
  `calc.panelW`, `builder.sizing` (`invEff dod sunHours systemEff autonomyDays`). CİHAZ GÜÇLERİ yalnız
  `config.builder.appliances`'tan, senaryolar yalnız `config.builder.presets`'ten gelir (test denetler); cihaz gücü
  UYDURULMAZ. usta.js'e sayı gömme (test arar).
- STANDART TABLOSU YOK: akım taşıma kapasitesi (Iz), sigorta değeri/katsayısı, izin verilen gerilim düşümü yüzdesi, akü
  tipine göre DoD, tipik cosφ/verim, yönetmelik maddesi YAZILMAZ; yalnız tanım/fizik formülü + kullanıcının etiketten ya da
  üretici tablosundan girdiği değer. Sigorta–kablo aracı yalnız Ib ≤ In ≤ Iz karşılaştırır; AWG tablosu formülden
  HESAPLANIR ("akım kapasitesi değildir" notuyla). Her kartta formül satırı ve "değerler yaklaşıktır" satırı durur.
- ÖRNEK SAYILAR: metne sayı elle yazılmaz; betikte `{anahtar}` → `<data data-ex="anahtar" value="…">`, değer
  `GESPA.usta.examples(config)`'ten gelir ve test her sayfada birebir karşılaştırır (SSS dahil). Katsayı/açılış değeri
  değişince betiği `--uygula` ile yeniden çalıştırmak yeter.
- BAĞLANTILAR: ana sayfa `#rehberler` (TR:ONLY), rehberler.html, hesaplayici.html `#alet-cantasi` altı (TR:ONLY), rehber
  sayfalarındaki doğal bağlantılar ve TÜM footer'lar (build.js `TOOLBAG`, `HELP:STATIC` TR:ONLY bloğu). Üst menüde YOK.
- TUZAKLAR: `hidden` etiketin SON özniteliğiyse betik `hidden=""` yazar (build `htmlToMd` `hidden>`'da kapanış etiketini
  yutup Markdown kopyasını kesiyor). Örnek sayılar `<span>` değil `<data>` (md'de "37 °" olmasın). İniş sayfasında
  sayfada olmayan araç çapaları `elektrikci-cantasi.html#…`'ya çevrilir. Kontrol listesi `localStorage
  gespa-usta-check`. "Beni arayın" düğmesi sohbetin `.gchat-fab` + `.gchat-quick` 📞 düğmesine tıklar (chatbot.js'e
  dokunulmadı). İnverter aracı akımı `?kv=&ki=` ile DC kablo aracına taşır. main.js'in yumuşak kaydırması sayfa içi
  çapalara kendi dinleyicisini bağlar; uygulama denetçisi belge düzeyinde SONRA çalışır (yakalama aşamasına alma,
  araç görünür olunca sayfa kayar). Yeni tarayıcı anahtarı eklersen cerez-politikasi.html'e yaz.

## İnverter hata kodları ve ayar rehberi (24 Kas 2026 · `assets/inverter-veri.json` · `tools/inverter-veri.py`)
Elektrikçi Çantası'nın "İnverter" kategorisi: `#inverter-kodlari` (aile → tür → kod araması) ve `#inverter-ayarlari`
(yalnız üç kullanım kılavuzu: program tablosu · lityum akü ayarı · şebeke bağlıyken) + 9 sayfa (build.js `INV_PAGES`;
`inverter-hata-kodlari` dizin, marka sayfaları `mexxsun-` `deye-` `voltronic-axpert-` `victron-mppt-` `solis-`
`akilli-inverter-hata-kodlari`, `off-grid-inverter-lityum-aku-ayarlari`, `off-grid-inverter-sebeke-ayarlari`). Sayfaları
`tools/usta-sayfalar.py` üretir (IPAGES/SPAGES); kod tabloları STATİK basılır, test her satırı veriyle karşılaştırır.
YANLIŞ BİR ARIZA ANLAMI YA DA AYAR TEHLİKELİDİR — kurallar:
- AİLELER BİRLEŞTİRİLMEZ. Aynı numara başka kılavuzda başka anlam taşır (arıza 11: 3,6–7,2 kW kılavuzunda "PV aşırı
  gerilim", 1–5 kVA kılavuzunda "Şebeke röle hatası"; MEXX-P'de 103/105/305/502 arıza ve alarm listesinde farklı).
  Arama tek aile içinde yapılır; tür seçilmezse eşleşen BÜTÜN satırlar tür etiketiyle gösterilir; kod yoksa "bu ailede
  böyle bir kod yok" denir, TAHMİN YOK (`GESPA.usta.invFind`, test denetler).
- VERİYE yalnız iki aktarım dosyasında olan satır girer (işletmenin 3 kılavuzu + üreticilerin resmî belgeleri). Kod,
  anlam, çözüm, ayar UYDURULMAZ; çözüm yalnız kılavuz veriyorsa yazılır. Çeviri olan satırda üreticinin özgün ifadesi
  (`o`, `ro`) birlikte durur; her satırda sayfa (`p`) ve aile düzeyinde kaynak (`src`: kılavuz adı, sürüm, web ise
  `url` → bağlantı `rel="nofollow noopener" target="_blank"`) vardır. Her yerde iki sabit satır durur: "Kod anlamı
  markaya ve modele göre değişir; cihazınızın kendi kılavuzu esastır." ve "Arıza devam ederse cihazı kapatın ve yetkili
  servise ya da satıcıya başvurun; cihazın içine yalnız yetkili kişi müdahale eder."
- BELİRSİZ SATIR: KOD ise kılavuzun kendi ifadesi tırnak içinde + "kılavuzda belirsiz" rozeti + aktaranın notu (`u`, `n`);
  AYAR ise (program, gerilim, pin şeması) HİÇ yayınlanmaz — liste betikte `dropped` (37 kalem; ör. A/C program 06/07/19,
  A BMS pin şeması, B şebekeye besleme ve şarj parametre tablosu). Yayınlanan ayar sekmelerinde "akü şarj gerilimi gibi
  değerlerde akü üreticisinin değeri esastır" notu durur.
- MARKA ADI kılavuzda basılı olandır. İki kılavuzda marka basılı değil: "3,6 / 6,5 / 7,2 kW akıllı inverter (Sürüm 1.5)"
  ve "1–5 kVA akıllı inverter" diye adlandırılır; PDF dosya adından ya da kapak fotoğrafındaki logolardan marka
  ATFEDİLMEZ. Kılavuzdaki yayıncı/tedarikçi adı ve iletişimi veriye ALINMAZ (test arar). İşletmenin PDF'leri repoya
  KONMAZ. Her marka sayfası "GESPA bu cihazın üreticisi değildir" der.
- GÖZLE AKTARILAN AİLELER yeniden doğrulandı (24 Kas 2026: Deye SG05LP1 19/19, SG05LP3 25/25, SUNON IV 40/40 sayfa
  görüntüsüyle; MEXX-P4KW 34/34 sayfa metniyle; MEXX-P12KW web tablosu = işletmenin V1.1 kılavuzu). Yeni aile eklerken
  kaynağı yeniden aç, satır satır karşılaştır, `src.v`'ye yaz; açılamayan kaynak yayınlanmaz.
- VERİ YÜKLEME: usta.js veriyi araç ekrana gelince bir kez indirir (`fetch("assets/inverter-veri.json")`, ~258 KB ham /
  ~39 KB br; build.js ön-sıkıştırması `assets/*.json`'ı kapsar). Merkez sayfaya gömülmez. Son seçilen aile
  `localStorage gespa-inv-family` (cerez-politikasi.html'de yazılı).
- YENİ AİLE / DÜZELTME: aktarım dosyalarıyla `python3 tools/inverter-veri.py <kilavuz.json> <web.json> --uygula` ya da
  doğrudan JSON; sonra tests/seo.test.js'teki aile satır sayıları, betikte `PAGE_OF`/IPAGES ve build.js `INV_PAGES`.

## Cep kartı ve usta kaydı (24 Kas 2026 · `usta-cep-karti.html` · `usta-kaydi.html` · build.js `USTA_EXTRA`)
İkisini de `tools/usta-sayfalar.py` üretir (elle düzenlenmez), yalnız TR.
- CEP KARTI: yazdırmada TAM 2 A4 (ön = formüller, arka = şemalar + tablolar + kontrol listesi). Hiçbir şey ikinci kez
  yazılmaz: formül ve örnek `tool()` çağrılarından (`FORM`), sayılar `examples()`'tan, kontrol listesi `CHK`'den, şemalar
  usta.js'in araç çizicilerinden (`drawBank`, `drawSun`; sayfa `data-usta-card`) gelir; test formüllerin merkezdekiyle
  harfi harfine aynı olduğunu denetler. Kart her temada AÇIK renklidir (`.usta.kc` tema değişkenlerini sabitler).
  SAYFA SAYISI yazı boyuna bağlıdır: `.kc-page` baskı yazı boyu 7,05 pt iken ön yüz 992 px / 1054 px kullanılabilir
  yükseklik. Araç ya da formül ekleyince Playwright `page.pdf({preferCSSPageSize:true})` ile sayfa sayısını YENİDEN say;
  3'e çıkarsa yazı boyunu düşür ya da örneği kısalt. `@page kc` adlandırılmış sayfadır (dekontun `@page` kuralını ezmez).
  Akım taşıma kapasitesi, sigorta değeri, yönetmelik sınırı karta YAZILMAZ. Kayıt/e-posta duvarı YOK.
- USTA KAYDI: `#ustaForm` → `POST /api/lead` `kaynak:"usta"` (ayrıntı docs/satis-asistani.md). Sayfanın verebileceği TEK
  söz: "toplu alım fiyat listesi ve stok bilgisi için sizi arayalım". İndirim oranı, bayilik güvencesi, üye sayısı,
  dönüş süresi YAZILMAZ (test arar). Onay satırı diğer formlarla aynıdır; kvkk.html "iletişim/teklif formları"nı zaten
  kapsar. Hata olursa aynı bilgilerle WhatsApp'a düşer. Her aracın "Usta / toplu alım" satırı ve merkez kenar çubuğunun
  altındaki iki düğme buraya ve karta bağlanır; footer'a EKLENMEDİ (her sayfayı yeniden yazardı).

## Cihaz sayfaları — "<cihaz> güneş paneli ile çalışır mı" (24 Kas 2026 · build.js `DEV_PAGES` · merkezde `#cihaz-gunes`)
12 sayfa (klima, buzdolabı, derin dondurucu, çamaşır/bulaşık makinesi, televizyon, dalgıç pompa, hidrofor, elektrikli
ısıtıcı, termosifon, güvenlik kamerası, kombi); `tools/usta-sayfalar.py` `DPAGES` üretir. ÖNCE HESAP, sonra kısa metin
(işletme: "direkt icraat"; test özgün metni 120–520 sözcükle sınırlar).
- TEK KAYNAK: cihaz gücü, günlük saat ve kalkış katsayısı YALNIZ `config.builder.appliances` (Sistem Kurucu listesi);
  güneş saati/verim/DoD/inverter verimi `builder.sizing`; tek panel gücü `calc.panelW`; açılış akü gerilimi
  `calc.usta.defaults.device.v` (örnek seçim). Hesap `GESPA.usta.devicePlan` = cihaz listesi hesabı (`loadPlan`) + panel
  adedi + `controllerA`; ikinci formül kopyası YOK. Sayfadaki her sayı `examples()`'ın `dev.<kimlik>.*` anahtarıdır; test
  ayrıca config'ten yeniden hesaplar.
- CONFIG'TE OLMAYAN CİHAZA GÜÇ YAZILMAZ: kombi sayfası `data-usta-dev=""` ile güç ve saat alanları BOŞ açılır
  ("etiketteki gücü girin"), açıklamasında sayı yoktur. Yeni cihaz sayfası = önce `builder.appliances`'a gerçek değer,
  sonra `DPAGES` + build.js `DEV_PAGES`.
- KALKIŞ: katsayı yalnız config'te 1'den büyükse ve yalnız "Sistem Kurucu ×N varsayar" diye gösterilir; inverter her
  zaman "cihazın etiketindeki / üreticisinin verdiği kalkış değerine göre" seçtirilir. İnverter sonucu çalışma gücüdür
  (kalkış hariç). "Kesin çalışır", tasarruf, geri ödeme, garanti, fiyat metni YAZILMAZ (test arar); yanıt koşulludur.
- ÜRÜNLER: `builder.catalog.panel/battery` içindeki mağaza ürünleri statik bağlantı olarak basılır; FİYAT sayfaya
  yazılmaz, usta.js `GESPA.shop.unit()` (main.js tek fiyat kuralı) ile doldurur; panel adedi aynı hesaptan gelir.

## Satış motoru — yapay zekâ asistanı, talepler, huni (21 Kas 2026)
Ayrıntı ve kurallar: @docs/satis-asistani.md
- Sohbet penceresi `/api/chat` üzerinden yapay zekâ asistanıyla yanıt verir;
  `ANTHROPIC_API_KEY` (YALNIZ Railway değişkeni) yoksa eski anahtar-kelime
  botu çalışır. `CHAT_MODEL`, `CHAT_DAILY_MAX` isteğe bağlıdır.
- Asistanın TEK bilgi kaynağı `llms-full.txt`'tir; ürün/fiyat değişince
  `node build.js` yeter. Asistan kurallarına (`CHAT_RULES`) fiyat YAZMA.
- Her talep (hesaplayıcı, "Beni arayın", sohbette bırakılan numara)
  `saveLead()` ile `leads.json`'a yazılır; yönetim panelinde "Gelen talepler"
  ve "Asistan sohbetleri" kartları, "İletişim hunisi" sayaçları vardır.
- KVKK: sağlayıcıya KİŞİSEL VERİ GİTMEZ. Telefon/e-posta/9+ haneli numara
  sunucuda maskelenir (`chatScrub`), isteğe IP ya da oturum kimliği eklenmez,
  ziyaretçi pencerede onaylamadan (`ok:true`) çağrı yapılmaz, sohbetler 30 gün
  sonra silinir. Maskeyi ya da onayı KALDIRMA; kvkk.html bunlara dayanır.
- Projenin TEK npm bağımlılığı `@anthropic-ai/sdk`'dir (tembel yüklenir);
  başka bağımlılık ekleme.

## Sepet ve sipariş akışı (2 Ara 2026 · `sepet.html` · main.js sepet bölümü · server.js `/api/order/havale`)
- HAVALE/EFT SİPARİŞİ SUNUCUDA KAYDEDİLİR. Eskiden yalnız WhatsApp penceresi açılıyordu
  (kayıt, numara, bildirim yoktu; WhatsApp açılmazsa sipariş kayboluyordu). Akış:
  form → `POST /api/order/havale` → `orders.json`'da `havale:<no>` kaydı (durum
  `havale-bekliyor`, `method: "havale"`) → işletmeye e-posta → sayfada onay ekranı
  (sipariş no, ödenecek tutar, config'teki hesap bilgisi, "açıklamaya sipariş numarasını
  yazın", isteğe bağlı WhatsApp düğmesi). Sepet YALNIZ sunucu numarayı döndürünce boşalır.
  Sunucuya ulaşılamazsa "Siparişiniz kaydedilemedi" yazılır, sepet/form durur ve WhatsApp
  yedek düğme olarak sunulur — "siparişiniz iletiliyor" diye YAZMA.
- Tutarı SUNUCU hesaplar: `basketLines` (kartla ortak süzgeç; adet 99'u ve ürünün `stock`
  adedini aşamaz, aynı ürün iki satırda gelirse birleşir) + `pkgHavaleTL` (main.js
  `pkgUnit().cart` ve build.js `havaleTL` ile AYNI kural) + `cfg.shipCalc`. İstemciden
  gelen hiçbir tutar okunmaz. Spam kuralları `/api/lead` ile aynı (gizli `website` alanı,
  3 sn, IP başına 10 dk'da 3 / günde 10). Log'a yalnız sipariş numarası yazılır.
- Hangi ödeme yönteminin ÖN SEÇİLİ olduğu işletme kararıdır (şu an havale) — değiştirme.
- Form: `novalidate` + alan ALTINDA Türkçe hata (`fieldMsg`/`validate`; sıra `CHECK`),
  autocomplete öznitelikleri, yazılanlar `sessionStorage` `gespa-ord-form`'da (kimlik no,
  firma ve kart alanları ASLA saklanmaz; sipariş kaydedilince silinir). Onay ekranı aynı
  sekmede `gespa-ord-last` ile yenilemeye dayanır. Yeni depolama anahtarı eklersen
  `cerez-politikasi.html`'e de yaz (test denetler).
- TCKN/VKN alanının altındaki açıklama (`#payTcknHelp`) sağlayıcıya göre yazılır: iyzico'da
  "kart bilgisi bu sayfada girilmez" cümlesi eklenir, tami'de eklenmez (kart formu sayfadadır).
- Telefonda sepette iletişim çubuğu ve asistan balonu YOKTUR (CSS `body:has(#cartForm)`);
  yerinde `.co-bar` "Ödenecek ₺X · Siparişi tamamla" durur. Kart limiti uyarısında
  `[data-pay-switch]` düğmesi havaleye geçirir. Gönder düğmesinin altındaki `.ord-ident`
  şeridi footer'daki config alanlarını (unvan, MERSİS, vergi d./no) ve ödeme logosunu tekrarlar.
- Sipariş hunisi (anonim günlük sayaç, `/api/ev` `act`): tarayıcıdan `checkout_open`
  (sekme başına bir kez), `pay_method_havale|kart`, `submit_try`, `form_error`; YALNIZ
  sunucudan (`actBump`) `order_havale`, `pay_start`, `pay_ok`, `pay_fail`. Admin: "Sipariş
  hunisi" kutucukları ve "Siparişler" listesi (`/api/orders`; ad/telefon/WhatsApp gider,
  TCKN/VKN ve e-posta GİTMEZ; havale siparişi "Ödeme geldi" → `havale-odendi`).
- İşletmeye e-posta: havale siparişi (`havaleMailBody`), başarısız kart ödemesi ve
  başlatıldıktan 30 dk sonra hâlâ `pending` duran kart siparişi (`cardTroubleMail`;
  `pendingSweep` süreç içi zamanlayıcıdır — CRON YOK, `PAY_PENDING_MS` yalnız test içindir).
- SATIŞ ŞARTI METİNLERİ: bağlayıcı kaynak `iade-teslimat.html` + mesafeli satış sözleşmesi.
  2–5 iş günü KARGOYA VERİLİŞ süresidir ("tahmini teslim" değil; JSON-LD'de `handlingTime`),
  iade kargosu anlaşmalı kargoyla bize, başka kargoyla alıcıya aittir. build.js
  `policyText()` her TR sayfada eski çelişkili cümleleri bu anlamla değiştirir; ürün
  sayfası üreten betiklerde de aynı cümleler yazılıdır. Politika değişirse ÖNCE iki
  politika sayfasını, sonra `POLICY_TEXT` + betik metinleri + i18n.js karşılıklarını güncelle.

## Kargo ücreti — sabit, ürüne EKLENİR (24 Kas 2026, işletme kararı)
"Alıcı ödemeli" KALKTI. Kargo Türkiye geneli sabittir, ürün tutarına eklenir,
siparişle tahsil edilir.
- TEK KAYNAK `config.commerce.shipping` (sınıf ücretleri, `freeOverTL` 50.000,
  `multiDiscountPct` 20, `pickup`) + config.js sonundaki `GESPA.shipCalc`.
  Sepet (main.js), sunucu (`/api/pay/checkout`: tahsil edilen tutar + iyzico
  "Kargo ücreti" kalemi) ve build.js (`shipFee`: ürün satırı, Product şeması
  `shippingRate`, urunler.xml `g:shipping`, llms) AYNI işlevi çağırır. Kuralı
  başka yerde yeniden yazma.
- Her ürün `ship` sınıfı taşır (test denetler). Paneller çift gider
  (`pair`/`single`), küçük ürünlerde 1–5 adet tek ücret (`per`/`fee`).
  `freeShipping: true` ürün hesaba girmez.
- Sepet: 2+ farklı üründe kargoya %20 indirim, liste toplamı eşiği geçince
  ücretsiz, "İşyerinden teslim"de kargo yok. Havale indirimi kargoya uygulanmaz.
- Ürün sayfasında `<!-- SHIPROW -->` satırı "Kargo ₺X · Ürün + kargo ₺Y" yazar;
  tutarlar ayrı `<b>` düğümündedir ki etiketler DICT'ten çevrilsin.
- ELLE YAZILI RAKAMLAR: online-satis.html SSS'i, iade-teslimat.html ve
  mesafeli-satis-sozlesmesi.html kargo tutarlarını metin olarak taşır; config
  değişirse bu üç sayfayı ve SSS'in DICT satırlarını da güncelle.
- VARSAYIM (işletme teyit edecek): `istasyon` sınıfı (Lexron 1200 W) ₺400;
  motor paketleri içindeki panelin sınıfıyla ücretlenir.

## Railway yayını GitHub Actions'a bağlıdır (24 Kas 2026)
Railway servisi "Wait for CI" ile çalışır: depodaki bir iş akışı "failure"
verirse Railway yayını ATLAR (commit durumu "Skipped - CI check suite failed")
ve site eski sürümde kalır. 24 Kas 2026'da GitHub Pages ayna işinin geçici
hatası canlı yayını durdurdu; işletme kararıyla `deploy-pages.yml` KALDIRILDI
(Pages aynası kullanılmıyor; yeniden ekleme). Kalan tek iş `indexnow.yml`'dir:
canlı sitenin güncellenmesini en çok 10 dk bekler, Railway de o bitmeden
yayına başlamaz; birleştirmeden sonraki ~10 dk gecikmenin nedeni budur
(Railway panelinde "Wait for CI" kapatılırsa gecikme kalkar).
Birleştirmeden sonra yayını Railway bildirimine değil CANLI SİTEYE bakarak
doğrula; 15 dakikada gelmediyse commit'in `statuses` ve `check-runs` çıktısına bak.

## Railway: CRON YASAK (27 Eki 2026)
Railway servisine panelden "Cron Schedule" (Daily 0 0 * * *) eklenmişti:
servis cron moduna geçti, ağ açılmadı ("Network: Not started"), site
"Application failed to respond" verdi. Panelde Settings → Cron Schedule →
"No schedule" ile kapatıldı. railway.json'a `"cronSchedule": null`
EKLEME: eklendiği tek dağıtım (27 Eki 2026, PR #60) asıl serviste "Deployment
failed" verdi, satır 29 Eki'de kaldırıldı. Site sürekli çalışan bir web
sunucusudur; zamanlanmış iş gerekirse ayrı servis açılır.

## CRO düzeni (26 Eki 2026, işletme kararı — satışa göre yeniden düzen)
- TEMA: parlament mavisi SİTE GENELİ (`:root --green:#1f2f78`, koyu #16215a,
  açık #3a52a8); vurgu sarısı aynı. Yeşil sabit renk yazma.
- MENÜ (`tools/menu-uret.py --uygula`, test denetler): Mağaza · Çatı & Arazi
  GES · Tarımsal Sulama · Elektrikli Araç · Referanslar · Hakkımızda ·
  [Ücretsiz Keşif] (`data-wa-kesif` → WhatsApp, mesaj config.topbar.kesifMsg;
  build hydrateContact statik yazar, main.js dilde yeniler). Açılır grup ve
  AI ürünleri menüde YOK; alt bilgi "Kurumsal" sütununda. Mağaza BAŞLANGIÇ
  (işletme: "başlangıç online satış"), GES tanıtımı "Hizmetlerimiz"
  bölümünde, elektrikli araç ~%25 ağırlık (ana sayfada kendi bandı).
- ÜST BANT: `config.topbar.seasons` (ay listesi); build.js hydrateTopbar
  bulunulan aya göre seçer (`data-topbar` taşıyan sayfalar), main.js dil ve
  ay değişiminde yeniler. Kampanya/teşvik iddiası YAZILMAZ. Hesaplayıcı
  sayfalarının kendi uyarı bandı vardır (data-topbar yok).
- ÜST BANT TELEFONDA (10 Kas 2026): `seasons[].short` kısa metni ≤560 px'te uzun
  metnin yerine görünür (`.tb-l` / `.tb-s`; uzun metin "…" ile kesiliyordu). Kısa
  metnin EN/DE/RU karşılığı i18n.js'te; 320–360 px'te bağlantı etiketiyle birlikte
  sığacak kadar kısa tut (≈20 karakter). Aynı gün: telefonda `.section` 80 → 48 px,
  `.page-hero` 56 → 30 px, alt çubuk düğmeleri ≤380 px'te tek satır.
- PANEL SAYFASI BAŞLIK/AÇIKLAMA (10 Kas 2026, `tools/urun-sayfalar.py`): başlık
  "<ad> Fiyatı | GESPA Enerji" (≤60, uzarsa marka kısalır); açıklama `panel_desc()`:
  künye varsa Voc + ölçü + ağırlık, kullanım alanı, kargo; ≤160'a sığan en dolu sürüm.
  Fiyat RAKAMI başlık/açıklamaya yazılmaz (kura göre değişir). FIT kutusu başlıkları
  h2'dir (h1 → h3 atlaması vardı). llms-full.txt "Rehberler" bölümü rehber sayfalarının
  ilk `.art-note` ("Kısaca") kutusundan üretilir (`guideSummaries()`).
- ANA SAYFA SIRASI: tek hero (karusel KALKTI) → güven şeridi → 4 kutu (Mağaza
  önce) → öne çıkan ürünler → Hizmetlerimiz (3 kart + 4 adım + CTA) →
  elektrikli araç bandı (4 paket, fiyat config'ten) → finansman → referanslar
  → Neden GESPA (3 madde) → 6 itiraz SSS → CTA. Markalar, AI, su ısıtıcı,
  GES Marketim slaytı/şeridi KALKTI (GES Marketim yalnız alt bilgide).
  Telefonda kompakt kurallar style.css sonunda (svc kartları satır, adımlar
  2 sütun, referansta ilk kart, görseller gizli).
- ÜRÜN SAYFASI ŞABLONU (build.js `hydrateProductTemplate`, tüm
  data-pkg-detail sayfaları): PRICEROWS (taksit satırı — kart açıksa main.js
  gösterir; kargo satırı freeShipping'e göre), TRUST (garanti yalnız config
  `warranty` olan üründe — UYDURMA; güvenli ödeme), FIT (grup bazlı
  uygun/uygun değil, `FIT` tablosu, değer uydurulmaz), REVIEWS (gerçek yorum
  yok: WhatsApp'la yorum + Google yorum bağlantısı; şemaya yorum/puan
  GİRMEZ), WhatsApp'tan sor = wa.me + ürün adı/kod/adet/adres. Telefon alt
  çubuğu ürün sayfasında fiyat + Sepete ekle + WhatsApp.
- LEAD HUNİSİ (hesaplayici.html `#leadForm` → main.js → `POST /api/lead`):
  ad/telefon/ilçe + KVKK onayı; sunucu `DATA_DIR/leads.json`'a yazar ve
  SMTP açıksa işletmeye e-posta gönderir; ardından WhatsApp ön-dolu mesaj
  açılır (sunucu yoksa da açılır). Telefon LOG'A YAZILMAZ. Bal küpü
  `website`, 3 sn kuralı, IP sınırı soru-cevapla aynı. GA4: lead_form,
  lead_whatsapp. Dönüş süresi SÖZÜ VERİLMEZ (işletme vermedi).
- MAĞAZA SENARYOLARI (`config.shopScenarios`, main.js `buildScen`): teknik
  kategorilerin üstünde kullanım senaryosu kartları, `?senaryo=<id>`; bir
  ürün birden çok senaryoda olabilir. Yeni ürünü ilgili senaryoya ekle.
- SATIŞ METNİ KURALI: rakam, yorum, garanti süresi, kampanya UYDURULMAZ;
  bilinmeyen değer yazılmaz (gizlenir), "[DOLDUR]" siteye ÇIKMAZ.

## Telefon ana sayfası (24 Eki 2026, işletme kararı)
Telefonda (≤760 px) ana sayfa 21 ekrandı, markalar yarım ekran kaplıyordu.
Artık: kısa banner (etiket, istatistikler ve 2. düğme gizli) → `.m-hub` hızlı
menü (6 kutu: Online Satış, Elektrikli Araç, Çatı/Arazi GES, Tarımsal Sulama,
Yapay Zekâ, Hesaplayıcı) → 4 öne çıkan ürün (`data-pkg-name`/`data-pkg-list`,
fiyat config'ten) → "Bizi tanıyın" bağlantıları → CTA bandı (~5 ekran).
Diğer üst düzey bölümler `.m-hide` sınıfıyla telefonda GİZLİDİR; HTML'de durur
(bilgisayar ve arama motorları/AI için içerik kaybı yok). Bilgisayar düzeni
DEĞİŞMEDİ, `.m-hub` orada görünmez. Ana sayfaya yeni bölüm eklerken telefonda
da görünmesi istenmiyorsa `m-hide` ver. Öne çıkan ürünleri değiştirmek:
index.html `.m-prods` içindeki 4 kart (id + url + görsel). Metinlerin
çevirisi i18n.js `MHUB:DICT` bloğunda.

## Mobil hız kuralları (24 Eki 2026 ölçümü)
Ölçüm: Playwright, iPhone 13, 4× CPU, 4G 250 ms gecikme (ABD batı sunucusu
taklidi). Sonuç ve tekrar betikleri commit'lenmedi; kurallar:
- ANA SAYFA SLAYTLARI: 1. slayt görseli (`hero-gespa-villa`) `-640/-960/-1280`
  kopyalarıyla srcset + AYNI srcset'le preload. 2.+ slaytların görselleri
  `data-src`/`data-srcset`'tir; main.js sayfa yüklendikten 1,5 sn sonra ya da
  slayt gösterilmeden hemen önce yükler. Gizli slaytlara `src` YAZMA: hepsi
  ekran içinde sayıldığı için loading="lazy" durdurmuyordu (~700 KB). Eski
  preload kullanılmayan `hero.webp`'yi (181 KB) indiriyordu.
- İLK EKRAN `.reveal` BEKLEMEZ: `.page-hero`, `.prod-sec`, `.shop-head`,
  `.shop-side`, `.sh-bar` ve `.hero2` içindeki `.reveal` görünür başlar
  (style.css sonu). Yoksa başlık/ürün fotoğrafı main.js'i bekler (LCP +~1 sn).
- VARLIK SÜRÜMLEME: build.js `versionAssets()` YALNIZ yayın ortamında
  (Railway/Render env'i ya da `ASSET_VERSION=1`) HTML'deki assets/*.css|js
  adreslerine `?v=<özet>` ekler; server.js `?v=`'li isteğe 1 yıl `immutable`
  önbellek verir. Repodaki HTML'e YAZILMAZ (yazılsa her CSS/JS değişikliği tüm
  sayfaların lastmod'unu bugüne çekerdi). config.js sürümlenmez (canlı kur).
  chatbot.js, main.js'in kendi `?v=`'siyle istenir.
- GALERİ ÖNİZLEMELERİ: `.prod-thumbs` küçük resimleri `<ad>-k.webp` (240 px,
  `tools/kucuk-resim.py` üretir, build.js `thumbify()` bağlar). Tam boy dosya
  bağlantıda kalır; Product şeması ve sitemap tam boyu okur. YENİ GALERİ
  GÖRSELİNDEN SONRA `python3 tools/kucuk-resim.py` çalıştır.
- Telefonda: üst şerit tek satır, adet (− n +) düğmeleri ≥ 40 px, slayt
  noktalarının dokunma alanı büyük, ürün fotoğrafı ≤ 36vh.
- EN BÜYÜK KALAN ETKEN SUNUCU BÖLGESİ: Railway servisi us-west2'de; her istek
  Türkiye'den ABD batı kıyısına gidiyor. Avrupa bölgesine taşımak (Railway
  Settings → Region) her sayfada ~0,3–0,5 sn kazandırır.

## SEO / AEO — statik üretim (AI botları JS çalıştırmaz!)
Dosya/işlev haritası, şema alanları ve yeni sayfa kontrol listesi: @docs/seo-aeo.md
ÜRETİLEN — ELLE DÜZENLENMEZ: `robots.txt` · `sitemap.xml` (görsel + video
uzantılı) · `llms.txt` · `llms-full.txt` · `urunler.xml` · `md/**` (sayfaların
Markdown kopyaları) · `assets/i18n.{tr,en,de,ru}.js` · sayfalardaki JSON-LD ve
`*:STATIC` işaretli bölgeler. Kaynağı değiştir → `node build.js` → `npm test` →
çıktıyı da commit'le. `node build.js` dil sayfalarına ek olarak TR kaynak sayfalara da yazar:
- JSON-LD blokları `data-gld` işaretlidir; main.js `data-gld` görünce aynı
  şemayı yeniden enjekte etmez. Her sayfada LocalBusiness + WebSite + WebPage
  ailesi (yayın ve değişiklik tarihli); ürün sayfasında zengin Product, listede
  ItemList, BreadcrumbList. `aggregateRating`/yorum şeması EKLENMEZ —
  doğrulanmış yorum yok, uydurma yasak.
- FAQPage ELLE YAZILMAZ: görünen `.faq-item`'lardan üretilir (dil kopyasında
  çevrilmiş gövdeden). SSS değiştirmek = sayfadaki `.faq-item` işaretlemesi.
- Sayfa tarihleri (lastmod/dateModified/datePublished) tek kaynaktan gelir ve
  ELLE DÜZELTİLMEZ. Railway'de `.git` yok, bulut oturumu sığ klondur: orada
  sayfada commit'lenmiş tarih korunur (kurallar belgede).
- `data-c-text/tel/mailto/wa` iletişim alanları statik doldurulur
  (kaynak yine config; değişince build çalıştır, çıktıyı commit'le).
- Ürün içerikleri de statik basılır: su ısıtıcı tablosu (`#heaterRows`), paket
  listesi (`PKG:STATIC` işaretleri), markalar, sayaç değerleri, hesaplayıcı
  varsayımları/seçenekleri, hreflang kümesi, telif yılı.
- Dil sayfalarının GÖVDESİ build'de DICT ile statik çevrilir (FAQPage JSON-LD
  dahil); istemci i18n dinamik içerik için çalışmaya devam eder. Yeni metin
  eklerken DICT'e çeviri eklemek statik çıktıya da yansır.
- `sitemap.xml` build'de üretilir (TR + tüm dil sayfaları ayrı URL, hreflang'li;
  lastmod git'ten). Build ayrıca metin varlıklarını ön-sıkıştırır (.br/.gz —
  gitignore'da; server.js hazır dosyayı servis eder, ETag/304 destekler).
- Görsel türevleri (hero-640/960, *-thumb, *-800, gespa-icon-72) elle üretilmiş
  optimize kopyalardır; kaynak görsel değişirse türevini de yenile.
- AI GÖRÜNÜRLÜK ÖLÇÜMÜ: main.js analitik IIFE'si, ziyaretçi bir yapay zekâ
  asistanından geldiğinde GA4'e `ai_referral` olayı yazar (chatgpt, perplexity,
  claude, copilot, gemini, you, poe, grok, brave-ai, duckduckgo). Referrer'ın
  yalnız ALAN ADI okunur — özel sohbet adresi analitiğe sızmaz, tests/seo.test.js
  bunu doğrular. `contact_click` (tel/e-posta/WhatsApp) ve `quote_cta_click`
  dönüşüm olayları da buradadır. Bu kod bir kez "restore" commit'inde silindi;
  testin geçtiğini doğrulamadan main.js'i geri almayın. BOTLARI ise sunucu
  sayar (server.js AI tarayıcı sayacı → admin "🤖 AI tarayıcı ziyaretleri").
- `llms.txt` da build'de üretilir (eski "elle güncelle" kuralı KALKTI); yeni
  sayfa build.js `LLMS_GROUPS`'a yazılır. Çelişkide llms-full.txt esastır.
- Statik `<img>`lerde width/height zorunludur (CLS) — JS kartları için yer
  `.pkg-media img{aspect-ratio}` ile ayrılır. `alt` metni görsel sitemap'e
  başlık olarak girer; anlamlı yaz.

## Konvansiyonlar
- Sayfa linkleri `.html` uzantılı (GitHub Pages uyumu için).
- Her sayfada LocalBusiness JSON-LD bulunur (config'ten enjekte edilir).
- Görseller repoda `assets/img/` altında durur; dış siteden hotlink YAPMA.
- Galeri büyütme (lightbox) `main.js`'te: TÜM `.gallery` blokları + tekil
  `img[data-zoom]` görselleri. Su ısıtıcı ürün galerisi `assets/img/products/heater/`
  (`tank-1..8` + `-thumb`, beyaz zemin otomatik kırpılıp 4:3'e getirilmiş;
  `detay-*` yakın planlar, `baglanti-semasi.webp` (+`-900`) montaj şeması,
  `og-su-isitici.jpg` paylaşım görseli). Küçük resim →
  ana görsel geçişi `#pgMain` / `.prod-thumbs` ile; JS yokken bağlantı görseli açar.
- Ürün fotoğraflarında gövde üzerindeki yazı markası **GESPA**'dır. Tedarikçi
  fotoğrafları OEM marka (sino spring / LEXRUN / CIWA) taşır; `tools/marka-logo.py`
  bunu bulup yüzeyi doldurur ve aynı açı/tonda GESPA yazar (`--uygula` yazar,
  `-thumb` türevlerini de yeniler). Yeni foto gelince TARGETS'a satır ekle.
- Tedarikçiden gelen HAM fotoğraflar `assets/img/products/kaynak/` altında durur;
  `tools/foto-hazirla.py` bunları kırpar (kenar artefaktı/siyah şerit), OEM
  yazısını GESPA ile değiştirir ve yayın `.webp` türevini üretir — işler JOBS
  listesindedir (`--uygula` yazar). `canvas` işi katalog kartının 880×660
  beyaz tuvaline ortalar; `--uygula <çıktı.webp>` YALNIZ o çıktıyı yazar,
  diğer webp'ler boşuna yeniden sıkıştırılmaz (araç numpy ister).
  Kaynak dosyayı SİLME, yeniden üretilebilsin.
- Ana sayfadaki "Güneşten Bedava Sıcak Su" şeridinin görseli montaj şemasıdır:
  `baglanti-semasi-900.webp` (`.feature-diagram`, object-fit:contain, data-zoom
  ile büyür). Görselin etiketleri TR gömülüdür (i18n çevirmez). Eski inline SVG
  şema kaldırıldı; `.hs-*` stilleri ve DICT etiket çevirileri repoda duruyor.
- MOBİL (3 Eki 2026, style.css sonundaki "Mobil iyileştirmeler" bloğu):
  ≤900 px katalog çipleri (`.sh-bar`) TEK SATIR kayar ve `--hdr-h` (main.js,
  başlık yüksekliği) altına YAPIŞIR; çip tıklanınca şerit seçili çipe kayar,
  liste ortasındaysa ızgara başına dönülür. ≤520 px `.sh-grid` 2 sütun, kartta
  "Detay" gizli (görsel/başlık zaten ürün sayfasına gider). Hamburger çekmece
  `--menu-top` ile ekrana sığar ve kendi içinde kayar (eskiden 640 px
  telefonda "Teklif Al" ekran dışındaydı), açıkken `html.menu-locked`,
  Esc kapatır; "Araçlar" mobilde küçük grup etiketi olarak görünür.
  Dokunma alanı hedefi ≥44 px, yazı ≥12 px; `:hover` efektleri
  `(hover:none)`'da kapalı (dokunulan çip seçili gibi yapışıyordu).
  Çerez bandı açıkken sohbet düğmesi gizlidir (`body:has(.cookie-bar)`).
- Açık/koyu tema, mobil menü, scroll animasyonları `assets/main.js` ile yönetilir;
  yeni DOM'lar `.reveal` ve `data-count` desenlerini kullanabilir.
- Ziyaretçi sayacı: footer'daki `.visit-counter` rozetini main.js enjekte eder
  (sayfalara elle eklenmez; ayarlar `config.visitors`). Canlıda server.js
  `/api/visitors` ile gerçek sayar (çerezle günde 1, bot filtreli; kalıcı veri
  `DATA_DIR/visitors.json` — gitignore'da). Gösterilen toplam = `visitors.base`
  + sunucu sayacı; API yoksa (Pages) base + günlük tahminle gösterilir.
  VERİ KLASÖRÜ: `DATA_DIR` env > `RAILWAY_VOLUME_MOUNT_PATH` (Railway, Volume
  bağlanınca KENDİSİ verir) > `./data`. Volume yoksa Railway her dağıtımda yeni
  kapsayıcı açar: sayaç base'e döner, orders.json ve aibots.json silinir.
  server.js `DATA_PERSISTENT` bunu hesaplar, açılışta log'a yazar,
  `/api/pay/status` → `store` (yalnız boolean) ve admin "💾 Kalıcı veri"
  kartı gösterir. Kalıcı çözüm Railway'de servise Volume eklemektir (kod
  hazır). SAYAÇ DEVRİ (Volume olmadan da çalışır): yeni sunucu dinlemeye
  başlamadan ÖNCE canlı adresteki eski sunucudan sayacı alır
  (`seedVisitsFromLive`: parolalı `/api/visitors/export` = toplam + saatlik
  kovalar, eski sürümde yalnız `/api/visitors` toplamı). Bunu mümkün kılan
  `railway.json` healthcheck'idir (`/api/health`): Railway trafiği yeni
  sunucu hazır olana dek eskisinde tutar. HEALTHCHECK'İ KALDIRMA — kalkarsa
  devir isteği yeni (henüz dinlemeyen) sunucuya düşer ve sayaç yine sıfırlanır.
  Açılış sırası: devir → build → listen. SIGTERM'de bekleyen yazımlar diske
  atılır. Siparişler ve AI bot sayıları devredilmez, onlar için Volume şart.
  SON 24 SAAT: sayılan ziyaretler saatlik kovalarda; `/api/visitors` → `day`.
  24 saatlik kesintisiz veri (`hoursSince`) birikmeden `day: null` +
  `recent`/`recentHours` döner; rozet o zaman "son N saatte X" yazar (süre
  açık yazılır, eksik veri "24 saat" diye sunulmaz — 27 Eki 2026, kesinti
  sonrası parça hiç görünmüyordu). Admin "👥 Ziyaretçiler — son 24 saat"
  kartı: son 24 saat · şu an sitede · toplam + Türkiye saatine göre saatlik
  çubuk grafik (`/api/visitors/export` kovaları, yönetici şifresiyle),
  dakikada bir yenilenir.
  Taban (`visitors.base`) artık elle taşınmaz; geçmiş taşımalar config'te.
  ÜRÜN İLGİSİ VE TRAFİK (3 Kas 2026): main.js her sayfada `/api/ev`'e anonim olay
  yollar (`pv` sayfa, `view` ürün sayfası, `cart` sepete ekleme; `GESPA.track`),
  çerez bildiriminde "Reddet" diyenler sayılmaz. server.js `handleEvent()` YALNIZ
  günlük toplamları `DATA_DIR/stats.json`'a yazar: ziyaret, sayfa, ürün incelemesi,
  sepete ekleme, kaynak (Google/Instagram/yapay zekâ/utm…), cihaz, şehir. KİŞİ,
  IP, çerez kimliği SAKLANMAZ; ürün kimliği config'te olmalı, sayfa yolu var olan
  herkese açık sayfa olmalı, bot UA'sı ve IP başına dakikada 90 üstü olay atılır,
  her sayaçta en çok 60–400 farklı anahtar tutulur. ŞEHİR: oturumun ilk sayfasında
  IP bir kez `GEO_URL`'ye (varsayılan `https://ipwho.is/{ip}`; boş = şehir kapalı)
  sorulur, yalnız dönen şehir adı sayılır, günde en çok `GEO_MAX_PER_DAY` (500)
  sorgu; özel IP'ler sorulmaz. Dış servise IP gittiği için gizlilik.html bunu
  söyler — servis ya da yöntem değişirse o metni de değiştir (hukuki danışman
  görsün). Admin → "📊 Ürün ilgisi ve trafik" (`POST /api/stats`, yönetici
  şifresi): aralık seçici, ürün tablosu (stok config'ten), kaynak/şehir/cihaz/
  sayfa. Dağıtımda sayaç devriyle birlikte `/api/visitors/export` → `stats` ile
  önceki sunucudan devralınır (120 gün tutulur); Volume yoksa devir olmadan
  her dağıtım sıfırlar.
- Sohbet botu `assets/chatbot.js` (main.js dinamik yükler): metinleri kendi içinde
  `[tr,en,de,ru]` dizileriyle çok dillidir (i18n DICT'e bağlı değildir); yeni yanıt
  eklerken 4 dili birlikte ekle. Footer sosyal linkleri `config.company.sameAs`'ten
  üretilir; boşken blok gizlenir.
- Çok dil (TR/EN/DE/RU): `assets/i18n.js` metinleri TR kaynağına göre çevirir; yeni metin
  eklerken DE/RU karşılığını `DICT`'e ekle, yoksa zarifçe TR kalır.
  DEMETLER: sayfalar build'in ürettiği `assets/i18n.<dil>.js`'i yükler (TR =
  sözlüksüz); DICT yine i18n.js'e yazılır, demet elle düzenlenmez. i18n.js'te
  `var LS` … `var SKIP` arası YALNIZ veri — fonksiyon yazılırsa demete girmez.
  DİKKAT: `content/translation-fixes.json` ikinci bir çeviri kaynağıdır.
  `content/build-seo.js` → `translations()` onu build sırasında DICT'in ÜSTÜNE
  yazar; yani oradaki bir anahtar, i18n.js'e elle eklediğinizi EZER. Bir metin
  beklediğinizden farklı çevriliyorsa önce bu dosyaya bakın, aynı anahtarı iki
  yere yazmayın. Sayfa GÖVDESİNDEKİ statik metinler için bu dosya yeterlidir.
  BİLİNEN EKSİK: `build-seo.js` → `generate()` bu satırları i18n.js'e de
  yazmak ister ama aradığı `// Additional static and runtime product/tool
  translations.` işaretçisi i18n.js'te YOK; regex eşleşmeyince sessizce hiçbir
  şey yapmıyor. Sonuç: translation-fixes satırları STATİK çıktıya geçer,
  istemci sözlüğüne (ve dil demetlerine) geçmez. JS ile ÇİZİLEN metnin (katalog kartı, ürün adı,
  builder) çevirisi bu yüzden doğrudan `assets/i18n.js` DICT'ine yazılmalıdır. Marka/iletişim
  (`data-c-text`) ve dinamik sayılar çeviriden hariç tutulur.
- MÜHENDİSLİK REHBERLERİ (30 Eki 2026, yalnız TR, `TR_ONLY`): `rehberler.html` (merkez) +
  `off-grid-gunes-sistemi-boyutlandirma.html` · `pwm-mppt-sarj-kontrol-farki.html` ·
  `solar-sulama-pompasi-secimi.html` (+ araç sayfası `elektrikci-cantasi.html`, kendi bölümü var). Kabuk (head/menü/alt bilgi) mevcut mevzuat rehberinden
  kopyalanır, `<main data-article>` → Article + FAQPage (görünen `.faq-item`) + BreadcrumbList build'de
  üretilir. İÇERİK KURALI: örnek hesaplar sitedeki araçlarla BİREBİR aynı formülü/katsayıyı kullanır
  (Sistem Kurucu `config.builder.sizing`, pompa aracı `config.calc.pump`) ve künye değerleri ürün
  sayfalarından gelir (360 W, Lexron 655 W, Havensis 150|60); katsayı değişirse rehberdeki örnek rakamları
  da güncelle. Mevzuat/hibe iddiası YAZILMAZ; şebekeden de beslenen sulama kurgusu yalnız mevzuat
  rehberine bağlantıyla anılır. Ana sayfadaki `#rehberler` bölümü ve footer "Rehberler" bağlantısı
  `<!-- TR:ONLY -->` içindedir (dil kopyasından silinir). Yeni rehber = TR_ONLY + PRIORITY + LLMS_GROUPS
  + `rehberler.html` kartı + ana sayfa bölümü (gerekirse).
- KOYU TEMA: `[data-theme="dark"]` `--green`'i açık tona çeker (lacivert vurgu koyu zeminde 1,2:1'di).
  Yeni bileşende SABİT BEYAZ zemin (`background:#fff`) kullanırsan yazı rengini de sabitle — `var(--ink)`
  koyu temada açık renk olur ve beyaz üstünde kaybolur (`.m-prod` böyle düzeltildi). Kontrast taraması:
  koyu temayı açıp öğe başına WCAG oranı hesapla; <3:1 çıkanları düzelt.
- BREADCRUMB TUZAĞI: footer bağlantılarını toplu bul-değiştir ile güncellerken `<div class="crumbs">`
  bloklarını HARİÇ tut. 9 ürün sayfasının breadcrumb'ına "Yapay Zekâ Ürünleri" sızmış, BreadcrumbList
  şemasına da sahte bir adım olarak girmişti (düzeltildi).
- YASAL SAYFALAR YALNIZ TÜRKÇE yayınlanır (`kvkk` `gizlilik` `cerez-politikasi`
  `mesafeli-satis-sozlesmesi` `iade-teslimat`): bağlayıcı metin Türkçedir, dil
  kopyası ÜRETİLMEZ. Liste build.js `TR_ONLY` — PAGES'te DEĞİLDİR. Sonuçları:
  hreflang kümesi yalnız `tr` + `x-default`, sitemap'e tek TR URL'siyle girer,
  dil sayfalarındaki footer bağlantısı kök TR adresinde kalır (PAGES'te
  olmadığı için link yerelleştirmesi dokunmaz). Eski `/en/kvkk.html` gibi
  adresler server.js'te TR sürümüne **301** yönlendirilir — indekslenmiş
  URL'ler 404 olmasın. Yeni yasal sayfa eklersen TR_ONLY'ye de yaz.
  Türkçe MEVZUAT REHBERLERİ de TR_ONLY'dedir. Onlara çevrilen sayfalardan
  verilen bağlantı `<!-- TR:ONLY -->…<!-- /TR:ONLY -->` arasına yazılır;
  transform() bu bloğu dil kopyasından SİLER (test denetler). İşaretsiz
  bırakılan bağlantı EN/DE/RU sayfaya çevirisiz Türkçe metin taşır.
- SEO için diller **ayrı URL**lerde sunulur: kök=TR, `/en` `/de` `/ru`. `build.js`
  kök sayfalardan üretir (lang/title/description/canonical/og statik gömülür, gövde
  istemci i18n ile çevrilir). Sayfa `<title>`/description çevirisi `build.js` içindeki
  `META` tablosundadır — yeni sayfada oraya da satır ekle. Dil değiştirici ilgili
  dil URL'sine yönlendirir; `hreflang` `i18n.js` tarafından enjekte edilir.

## Ödeme (iyzico / tami), sipariş e-postaları ve dekont
Tüm kurallar: @docs/odeme.md
- KARGO ALICI ÖDEMELİ (geçici, 23 Eki 2026): müşteri kapıda kargo ücretini
  ödemeyip paketi geri çevirdi, iki yönü işletme ödedi. Şimdilik: sepette
  "Kargo: Alıcı ödemeli — teslimatta ödenir" satırı + ZORUNLU onay kutusu
  (`#ordShipOk`, `kargoOnay`); sepetteki ürünlerin hepsi `freeShipping` ise
  satır "Ücretsiz" olur, kutu gizlenir. WhatsApp mesajına ve kart siparişinin
  kaydına/işletme e-postasına `kargo` satırı yazılır (server.js checkout).
  Ürün sayfası kargo satırı "kargo ücreti alıcıya aittir" der.
  CAYMA METNİ: sepetteki eski "cayma hâlinde iade kargo ücreti alıcıya
  aittir" cümlesi sözleşmeyle ve Mesafeli Sözleşmeler Yönetmeliği'yle
  çelişiyordu; artık "anlaşmalı kargoyla iadede bize, başka firmada alıcıya".
  "Gidiş-dönüş kargo kesilerek iade" maddesi YAZILMAZ (cayma hâlinde gönderim
  bedeli de iade edilmek zorunda). KALICI ÇÖZÜM (yapılmadı): kargo ücretinin
  siparişte peşin alınması (ürüne `freeShipping` ya da kargo sınıfı).
- İKİ KART SAĞLAYICISI, ADMIN ANAHTARI: `config.commerce.cardProvider`
  ("tami" | "iyzico"; Railway `CARD_PROVIDER` env'i ezer). Aynı anda YALNIZ
  BİRİ açıktır (sepet + odeme.html); seçilenin anahtarı yoksa öteki
  kullanılır. 16 Ara 2026 İŞLETME KARARI: varsayılan "tami" (oranları daha
  iyi, kart ödemesi tek başına tami); iyzico kurulu YEDEKTİR, müşteriye
  GÖRÜNMEZ. Müşteriye görünen sağlayıcı adı TEK yardımcıdan gelir: build.js
  `payText()` (`data-pay="<anahtar>"` öğeleri, ürün güven satırı,
  paymentAccepted, llms-full.txt); çalışma anında /api/pay/status `provider`,
  dekontta belirteçteki `prov`. Footer/sepet logo bandı sağlayıcıdan bağımsız
  `card-band.webp`'dir (build eşitler). Sayfaya "iyzico" yazma (test denetler;
  admin.html hariç). tami = Garanti BBVA, `tami.js` (gesmarketim1 ile AYNI dosya),
  env: TAMI_MERCHANT_NUMBER · TAMI_TERMINAL_NUMBER · TAMI_SECRET_KEY ·
  TAMI_KID · TAMI_K · TAMI_BASE_URL. tami'de kart BU sitede alınır (main.js
  `GESPA.tamiCard`), 3D sayfası tek kullanımlık `/api/pay/tami/3d/<t>`
  adresinden verilir (sayfa CSP'si `form-action 'self'` bankayı engeller).
  Ayrıntı docs/odeme.md "tami".
- Anahtarlar YALNIZCA Railway ortam değişkeni: IYZIPAY_API_KEY /
  IYZIPAY_SECRET_KEY / IYZIPAY_BASE_URL. SMTP de öyle: `SMTP_HOST` `SMTP_PORT`
  `SMTP_USER` `SMTP_PASS` `ORDER_EMAIL_TO`. Parola/anahtar repoya ASLA yazılmaz.
- Tutar SUNUCUDA config'ten hesaplanır, istemci fiyatı yok sayılır. Kart
  ödemesinde havale indirimi YOK (liste fiyatı).
- Fatura kimliği YALNIZ SEPET ödemesinde: 11 hane TCKN (şahıs) ya da 10 hane
  VKN (şirket; firma unvanı + vergi dairesi ZORUNLU). Tek kural server.js
  `invoiceId()`. Link ödemesi (`odeme.html`) kimlik İSTEMEZ (işletme kararı);
  alanı geri ekleme. KVKK: TCKN/VKN log'a ASLA yazılmaz, müşteri e-postasına
  ve dekonta girmez.
- Dekont bağlantısı `?d=ok&r=<rid>#k=<belirteç>`: dekont bilgisi bağlantının
  içinde ŞİFRELİ taşınır (AES-256-GCM, anahtar iyzico gizli anahtarından
  türetilir), sunucu kaydı silinse de açılır. E-posta ve dekont saati
  Türkiye saatidir (`trTime()`).
- Taksit (7 Eki 2026): callback iyzico'nun `installment` alanını siparişe
  yazar; dekont (`receiptData.taksit`, `installmentOf()`) ve e-postalar tek
  satır gösterir: "Taksit: 6 taksit · 6 × ₺49.999,44" (aylık tutar kuruşa
  AŞAĞI yuvarlanır); taksit yoksa "Tek çekim". Sahibin isteği: aylara göre
  plan tablosu YOK. Eski kayıtta `installment` yoksa link ödemesinin zorunlu
  `taksit` sayısı kullanılır; ikisi de yoksa "Tek çekim" — ancak vade farkı
  varsa (tahsil > gönderilen) ödeme taksitlidir, "Taksitli" yazılır.
- Sınırlar `config.commerce`: `payLinkMinTL`/`payLinkMaxTL` bizim link ödemesi
  sınırımız; `cardMaxTL` iyzico HESABININ tek işlem limitidir (şu an ₺350.000).
  Aşan kart tutarı iyzico'ya gönderilmeden reddedilir, havale/EFT önerilir.
  iyzico limiti yükselince SADECE `cardMaxTL` güncellenir.
- Dekont yazdırma kuralları `body.print-receipt` ile sınırlıdır; dekont
  kartına `break-inside:avoid` KONMAZ (1. sayfayı boş bırakıyordu).
- Railway Volume yoksa orders.json her dağıtımda SİLİNİR: sipariş kayıtları
  gider, tek kalıcı kopya işletme e-postasıdır. Belirteçsiz eski dekont
  bağlantıları (yalnız `r=`) bu yüzden açılmaz.
- SUNUCU YALNIZ YAYIN DOSYALARINI VERİR (server.js `isPublicPath` izin
  listesi: kök html/txt/xml, assets/, en/ de/ ru/, md/). data/ (Volume yokken
  orders.json: TCKN, adres!), sunucu kodu, docs/, tools/, content/, tests/,
  …/kaynak/ ve gizli dosyalar 404 döner (test denetler). 29 Eyl 2026'ya dek
  data/orders.json adresle okunabiliyordu. Yeni yayın klasörü eklersen
  izin listesine yaz.
- GESPA OS (JARVIS) ÖZETİ: `GET /api/os/summary` + `X-OS-Token` (Railway `OS_TOKEN`,
  ≥32 karakter). Salt okunur; alıcı kişisel verisi ÇIKMAZ (test denetler). @docs/os-ozet.md
  SİPARİŞ DEFTERİ: her sipariş durum değişikliği KVKK-ayıklı olarak Gespa OS'e
  (Postgres) gider (`OS_INGEST_URL` + `OS_INGEST_TOKEN`); arka planda, ödemeyi
  bekletmez, hata atmaz, dakikada bir yeniden dener. `writeOrder()` sonundaki
  `osScheduleSync()` çağrısını KALDIRMA.

## Döviz kuru (otomatik, TCMB) — `kur.js` · server.js `FX`
- Katalog fiyatları USD; ₺ = USD × kur, kademeli yuvarlama (≥10.000 ₺ → 100,
  ≥1.000 ₺ → 50, altı → 10). Kural TEK: `kur.js tlRound` (server + build) ve
  main.js `tlRound` BİREBİR aynı; test üçünü karşılaştırır.
- Canlı kur: Railway'de açılışta ve saatte bir TCMB today.xml USD döviz satış.
  Uygulanan kur = max(`config.usdTry`, TCMB × (1 + `fx.marginPct`%)):
  `usdTry` ASGARİ kurdur, dosyada DEĞİŞMEZ. Değişince SUNUCU FİYATI
  (SITE_CFG), tarayıcıya giden `/assets/config.js` (serveConfigJs) ve statik
  çıktı (arka planda `node build.js`, `GESPA_USDTRY`) birlikte yeni kura geçer.
- Güvenlik ağları: son TCMB değeri DATA_DIR/kur.json; TCMB'ye ulaşılamazsa o,
  yoksa usdTry. %25'ten büyük sıçrama uygulanmaz. Sepette görülen tutar
  (`expectTL`) sunucununkinden farklıysa ödeme BAŞLAMAZ (409, sayfa yenilenir).
  `/assets/config.js` `Cache-Control: no-cache` ile gider; uzun önbellek
  verilirse yenilenen sayfa eski kurla açılır ve müşteri 409'da takılı kalır.
- Yerelde ve testte KAPALI (build çıktısı repoda değişmesin): FX_AUTO=1 açar,
  FX_AUTO=0 kapatır; FX_URL/FX_EVERY_MS yalnız test içindir. Durum: `/api/fx`
  ve admin "💱 Döviz kuru" kartı. Pages aynası elle kurla (usdTry) kalır.
- Sistem Kurucu'nun teklifle satılan kalemleri (Lexron inverter, pano,
  işçilik) ve su ısıtıcı fiyatları TL'dir, kura bağlı DEĞİLDİR.

## Ürün akışı — `urunler.xml`
`build.js` `writeProductFeed()` config.packages'ten **Google Merchant Center
biçiminde RSS 2.0** akışı üretir. Aynı biçimi iyzico "XML ile Ürünlerinizi
Yükleyin", Google Shopping ve Meta katalogları okur. Adres:
`https://www.gespaenerji.com/urunler.xml` — panellere BU yazılır, ürün
sayfasının HTML adresi DEĞİL.
- Fiyat **LİSTE** fiyatıdır (KDV dahil). Havale/EFT indirimi bir ÖDEME YÖNTEMİ
  indirimi olduğu için akışa GİRMEZ; girseydi kartla ödeyen yanılırdı.
- USD fiyat UYGULANAN kurla TL'ye çevrilir — site kartlarıyla AYNI yuvarlama
  (canlı kur açıkken akış o kurla yeniden üretilir).
- `price: null` (teklif usulü) ve görseli olmayan ürün akışa GİRMEZ;
  Merchant Center fiyat ve görseli zorunlu tutar.
- Kendi sayfası olmayan ürünün iniş sayfası `online-satis.html`'dir.
- Barkod (GTIN) yok; `sku` alanı `g:mpn` olur. Hiçbiri yoksa
  `g:identifier_exists=no` basılır — yoksa akış REDDEDİLİR.
- Stok `0` ise `out of stock`. Ürün eklemek = SADECE config.packages + build.
- `<g:shipping>` ülkeyi **TR** ile sınırlar (yalnız Türkiye'ye gönderiyoruz).
  Ücret SADECE `freeShipping` üründe 0 TRY yazılır; diğerlerinde tutar
  mesafeye göre değiştiğinden rakam UYDURULMAZ, Merchant Center hesap
  ayarındaki kargo tablosu geçerli olur.
- FİYAT PARA BİRİMİ KURALI: şema ve akış **TAHSİL EDİLEN** para birimini
  yazar (TRY). USD ürünler `priceTRY()` ile çevrilir — yuvarlama main.js
  `pkgUnit()` ve server.js `pkgListTL` ile AYNI. Şemaya `$` yazmak, kasada
  ₺ çekildiği için Google'da "fiyat/para birimi eşleşmiyor" ihlali doğurur.

## Alan adı & NAP tutarlılığı
- Canlı alan adı **www.gespaenerji.com** — canonical, sitemap, JSON-LD ve
  `config.company.web` hepsi böyle. www'suz `gespaenerji.com` de açıldığı için
  server.js apex'i www'ya **301** yönlendirir (sorgu dizesi korunur); aksi
  hâlde aynı içerik iki host'tan servis edilip yinelenen içerik sayılırdı.
- Adres/telefon Google İşletme Profili ile BİREBİR aynı olmalı (yerel SEO'da
  "NAP tutarlılığı"). Doğru adres: **Örnek Mahallesi** 1551 Sok. No: 10/1,
  Manavgat/Antalya — Google kaydında "Aşağı Pazarcı" yazıyorsa Google
  düzeltilir, config DEĞİL (config resmî sicil adresidir).
- `config.company.sameAs`: Facebook · Instagram · YouTube. Footer sosyal
  bloğu ve JSON-LD buradan üretilir; boşken blok gizlenir.
- `config.company.sisterSites`: aynı firmaya ait DİĞER siteler (şu an
  solaranaliz.tr). build.js `hydrateSisterSites()` footer "Kurumsal"
  sütununda GES Marketim bağlantısının ardına `SISTER:STATIC` işaretleri
  arasına basar (her build'de yeniden yazılır, çoğalmaz) ve adresleri
  JSON-LD `sameAs`a KATAR. Sosyal ikon şeridine GİRMEZ — orası yalnız
  `sameAs` okur, yoksa kardeş site "🌐" ikonuyla sosyal hesap gibi görünürdü.
  Etiketin çevirisi `assets/i18n.js` DICT'indedir (marka adı çevrilmez).

## Ağ Kısıtı (ÖNEMLİ)
- Buluttaki Claude Code dış sitelere (ör. solaranaliz.tr, gespaenerji.com)
  ERİŞEMEZ — egress izin listesi kısıtı. "Git şu siteyi taklit et / kazı" çalışmaz.
- Dış veri gerekiyorsa: içeriği DOSYA olarak repoya ekle, ya da yerel Claude Code kullan.

## Yerel çalıştırma & Yayın
- Dil sayfalarını üret: `npm run build` → `node build.js` (`/en` `/de` `/ru`).
- Geliştirme: `npm start` → `node server.js` (http://localhost:3000); başlangıçta build çalışır.
- Railway: `package.json` + `railway.json`; `npm start` ile yayınlanır (canlı site).
- IndexNow: ayrı iş akışı `.github/workflows/indexnow.yml`; canlı sitenin (Railway)
  push'u yayına almasını bekleyip değişen sayfaları bildirir (`docs/seo-aeo.md`).

## Test (commit öncesi)
- `node -c assets/main.js && node -c server.js && node -c build.js` (söz dizimi).
- `node build.js` → `npm test` (`tests/seo.test.js`: statik SEO/şema/bağlantı/
  çeviri denetimleri, analitik gizlilik testleri ve sunucuyu açıp 200/404, md
  müzakeresi ve AI bot sayacı). Kapsam listesi `docs/seo-aeo.md` sonunda.
- Görsel değişiklikte tarayıcıyla (Playwright, yerel Chromium) 390 px ve
  masaüstünde bak; sunucu açılışta build çalıştırdığı için hazır olmasını bekle.
