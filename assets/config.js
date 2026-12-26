/* ============================================================
   GESPA Enerji — TEK DOĞRU KAYNAK (config)
   Şirket bilgileri, markalar ve hesaplayıcı katsayıları.
   Sayfalardaki içerik buradan beslenir (assets/main.js enjekte eder).
   İletişim/katsayı değişince SADECE bu dosyayı düzenleyin.
   ============================================================ */
window.GESPA = window.GESPA || {};
window.GESPA.config = {
  company: {
    legalName: "Gespa Enerji Sanayi Ticaret Limited Şirketi",
    brandName: "GESPA Enerji",
    phone: {
      display: "0543 743 42 09",
      tel: "+905437434209",      // tel: linkleri
      wa: "905437434209"          // wa.me/ linkleri
    },
    // Alan adına ait kurumsal adres (Turhost mail hosting; MX -> gespaenerji.com).
    // Sitedeki TÜM mailto linkleri, yasal sayfalardaki satıcı künyesi ve
    // JSON-LD bu tek alandan beslenir.
    email: "info@gespaenerji.com",
    address: {
      // Ticaret sicili / vergi levhasındaki resmî adresle BİREBİR aynı olmalı
      line: "Örnek Mah. 1551 Sok. Yaşar Apt. No:10 İç Kapı No: Z01",
      district: "Manavgat",
      city: "Antalya",
      postalCode: "07600",
      country: "TR",
      full: "Örnek Mah. 1551 Sok. Yaşar Apt. No:10 İç Kapı No: Z01, Manavgat / Antalya"
    },

    // Havale/EFT ödemelerinin yapılacağı ŞİRKET hesabı. Hesap sahibi, ticaret
    // unvanı ile birebir aynı olmalıdır — şahıs hesabına ödeme kabul edilmez.
    // Sepet ödeme kutusu ve mesafeli satış sözleşmesi bu alandan beslenir.
    bank: {
      name: "VakıfBank",
      accountHolder: "Gespa Enerji Sanayi Ticaret Limited Şirketi",
      iban: "TR89 0001 5001 5800 7320 2443 78"
    },

    // Resmî tescil bilgileri — MATSO oda kayıt sicil sureti (01.11.2022, No 00007385)
    // ve Manavgat VD vergi levhası ile doğrulanmıştır. Footer + iletisim.html
    // "Şirket Bilgileri" bloğuna ve LocalBusiness JSON-LD'ye buradan basılır.
    // Reklam/ödeme platformlarının işletme doğrulaması bu alanlara bakar.
    registry: {
      taxOffice: "Manavgat Vergi Dairesi",
      taxNo: "3941259669",                 // vergi kimlik no (VKN)
      mersis: "0394125966900001",
      tradeRegistryNo: "14369",            // ticaret sicil no
      chamber: "Manavgat Ticaret ve Sanayi Odası",
      chamberRegNo: "14361",               // oda sicil no
      kep: "gespaenerjisanayi@hs01.kep.tr",   // kayıtlı elektronik posta (KEP) adresi — düz metin basılır, mailto DEĞİL
      nace: "43.21.01",
      capital: "2.000.000 TL"       // sicil kaydı (sitede GÖSTERİLMİYOR — istek üzerine kaldırıldı)
    },
    web: "https://www.gespaenerji.com",
    hours: "Hafta içi 09:00 – 18:00",
    // SEO / schema.org zenginleştirme — boş bırakılan alanlar JSON-LD'ye yazılmaz
    openingHours: "Mo-Fr 09:00-18:00",   // schema.org LocalBusiness.openingHours
    priceRange: "₺₺",                     // tahmini fiyat aralığı (zorunlu değil ama önerilir)
    slogan: "Manavgat ve Antalya'da anahtar teslim güneş enerjisi santralleri",
    description: "Gespa Enerji; Manavgat/Antalya merkezli, çatı ve arazi tipi güneş enerjisi santralleri (GES) ile güneş enerjili tarımsal sulama için anahtar teslim mühendislik, kurulum, finansman ve bakım hizmeti sunar.",
    // JSON-LD foundingDate: GESPA markasının Manavgat'ta faaliyete başladığı
    // yıl. KARAR (Eyl 2026): şirket/şahıs ayrımı anlatılmaz, 2005'ten bu yana
    // TEK süregelen hikâye; hakkimizda.html de böyle yazar. Ticaret siciline
    // tescil (01.11.2022) yasal künyede (registry) durur, foundingDate'e girmez.
    foundingYear: 2005,
    // Deneyim rozeti de aynı başlangıç yılından hesaplanır.
    experienceSince: 2005,
    areaServed: ["Manavgat", "Side", "Antalya", "Alanya", "Serik", "Gazipaşa", "Akseki", "Gündoğmuş"],
    knowsAbout: ["Güneş enerjisi santrali (GES)", "Çatı GES", "Arazi tipi GES", "Güneş enerjili tarımsal sulama", "Güneş paneli", "İnverter", "Enerji depolama / batarya", "Lisanssız elektrik üretimi"],
    services: ["Çatı GES", "Arazi Tipi GES", "Güneş Enerjili Tarımsal Sulama", "Enerji Depolama (Batarya)", "Mühendislik & Projelendirme", "Finansman & Leasing", "Bakım (O&M)"],
    rating: { value: null, count: null }, // GERÇEK Google yorum ortalaması/sayısı girilince aggregateRating eklenir (uydurma değer GİRMEYİN)
    // Google Haritalar'daki işletme kaydının koordinatı (sağ tık → ilk satır).
    // LocalBusiness.geo alanına girer; yerel aramada harita eşleşmesini güçlendirir.
    geo: { lat: 36.777346, lng: 31.458277 },
    // Sosyal medya profilleri → JSON-LD `sameAs` + footer sosyal blok.
    // Google ve AI asistanları bu bağlantılarla siteyi, sosyal hesapları ve
    // Google İşletme kaydını TEK firma olarak eşleştirir. Uydurma URL GİRMEYİN.
    sameAs: [
      "https://www.facebook.com/gesmarketim/",
      "https://www.instagram.com/gespaenerji_07/",
      // NOT: kanal adı şu an "mustafa göksoy" — firma adı DEĞİL. Kanalı
      // "GESPA Enerji" olarak yeniden adlandırmak varlık eşleşmesini
      // belirgin şekilde güçlendirir (YouTube'dan tek tıkla değişir).
      "https://www.youtube.com/@mustafagoksoy6557"
    ],
    // Google İşletme Profili yorum bağlantısı (Google → "Daha fazla yorum alın").
    // data-c-review bağlantıları ve müşteri e-postası buradan beslenir.
    // Yorum KARŞILIĞINDA indirim, hediye ya da puan VERİLMEZ: Google bunu sahte
    // etkileşim sayar (yorumlar silinir, profil askıya alınabilir) ve 1 Ağustos
    // 2026'dan beri Ticari Reklam Yönetmeliği de menfaat karşılığı içeriği
    // sınırlar. İstek herkese, koşulsuz ve memnun olanları ayıklamadan yapılır.
    googleReview: "https://g.page/r/CbkHeUEAA3x9EBM/review",
    // Solar e-mağazamız (ayrı site; Google Ads trafiği alır) — vitrin/footer linkleri
    shop: { name: "GES Marketim", url: "https://www.gesmarketim.com" },
    // Aynı firmaya ait DİĞER siteler. Footer "Kurumsal" sütununa bağlantı
    // basılır (build.js SISTER:STATIC) ve JSON-LD `sameAs`a girer — arama
    // motorları iki siteyi aynı firmanın varlığı olarak eşleştirir.
    // Sosyal ikon şeridine GİRMEZ (orası yalnız sameAs'tan beslenir).
    sisterSites: [
      { label: "Solar Analiz (Fatura Analizi)", url: "https://www.solaranaliz.tr" }
    ],
    // Vitrin istatistikleri — TEK KAYNAK (build data-stat öğelerine basar)
    stats: { projects: 500, installedMw: 15, experienceYears: 20, warrantyYears: 25, satisfactionPct: 98 }
  },

  // Analitik — ID girilince yüklenir (boş = kapalı). KVKK için çerez onayı önerilir.
  analytics: {
    ga4: "G-1BLPXB0V5S"   // örn. "G-XXXXXXXXXX" (Google Analytics 4 ölçüm kimliği)
  },

  // Ziyaretçi sayacı (footer rozeti) — main.js enjekte eder, sayfalara elle eklenmez.
  // Canlı sitede (Railway) server.js /api/visitors ile GERÇEK ziyaret sayar
  // (çerezle günde 1 kez; bot filtreli). Gösterilen toplam = base + sunucu sayacı.
  // Sunucu sayacı DATA_DIR (Railway Volume) yoksa dağıtımda sıfırlanabilir —
  // o durumda base'i güncelleyerek toplamı taşıyın. API yoksa (GitHub Pages)
  // base + geçen gün × perDayEstimate ile TAHMİNİ değer gösterilir.
  visitors: {
    enabled: true,
    // taban: start tarihine kadarki toplam ziyaret. Railway'de Volume YOKKEN
    // sunucu sayacı her dağıtımda sıfırlanıyordu. 26 Eyl 2026'dan beri yeni
    // sunucu açılışta sayacı ESKİ sunucudan devralır (server.js
    // seedVisitsFromLive + railway.json healthcheck), taban artık elle
    // taşınmaz. Taşıma geçmişi: 25 Eyl 1000 → 1088 (sıfırlanmadan önce görülen
    // 1.080 + 8); 26 Eyl 1088 → 1269 (o gün iki güncellemede kaybolan en az
    // 181 ziyaret: sabah rozeti 1.269 gösteriyordu); 3 Ara 1269 → 9333
    // (Volume bağlanırken eski sunucu önce durduğu için devir yapılamadı,
    // sayaç 0'dan başladı; 1 Ara 20:53'te rozet 9.333 gösteriyordu, sonraki
    // ziyaretler kayıp — toplam olduğundan az görünür, fazla değil).
    base: 9333,
    start: "2026-12-03",     // base'in geçerli olduğu tarih (YYYY-AA-GG)
    perDayEstimate: 30,      // API yokken günlük tahmini ziyaret artışı
    showOnline: true         // "şu an sitede" canlı sayısı (yalnız API varken)
  },

  // Kullanılan markalar — her grup kendi başlığıyla listelenir
  // (hizmetler.html blokları + ana sayfa marka şeridi; boş dizi = gizli).
  brands: {
    panel: ["Arçelik", "Lexron", "Bakırlar"],
    inverter: ["Tescom", "Mexxsun", "Lexron", "Arçelik", "Deye", "TitanX"],
    // MS Teknik: BOOST MPPT şarj kontrol cihazının üreticisi. Yalnız marka ADI
    // yazılır — tedarikçinin telefonu/iletişimi siteye KONMAZ.
    mppt: ["Havensis", "MS Teknik"],
    battery: ["Orbus", "TitanX"],
    // Kendi markamız (GESPA gövde yazılı ürünler). Kategori vitrini yoktur,
    // yalnız ana sayfa "Çalıştığımız ekipman markaları" şeridine girer.
    own: ["GESPA"]
  },

  // ---- Paket ürünler (urunler.html) ----
  // TEK YER: paket gücü/özellikleri burada tanımlanır. Türetilen alanlar
  // (panel/alan/üretim ve fiyatı verilmemiş paketlerin fiyatı) assets/main.js'te
  // config.calc katsayılarından hesaplanır:
  //   fiyat ≈ kwp × calc.costPerKwp (+ battery × calc.batteryCostPerKwh)
  //   panel = ceil(kwp×1000 / calc.panelW) · alan = kwp × calc.areaPerKwp
  //   üretim ≈ kwp × (varsayılan bölge verimi)
  // Açık `price` (₺) verilirse o kullanılır (ör. bataryalı taşınabilir kitler;
  // perakende fiyatı formülle örtüşmez). `group`: ongrid | offgrid | irrigation.
  // İsim/açıklama/özellik TR kaynaktır; çeviri assets/i18n.js DICT'ten gelir
  // (eşleşmeyen metin zarifçe TR kalır).
  // USD/TRY — ASGARİ KUR (₺/$). Katalogdaki TÜM ürünler USD tutulur; ₺ fiyat
  // (kart ödemesinde tahsil edilen tutar dahil) USD × kur, kur.js `tlRound`
  // ile yuvarlanır. Canlı kur açıkken (fx.auto, Railway) sunucu TCMB kurunu
  // kullanır; TCMB bu değerin ALTINDAYSA bu değer uygulanır, fiyatlar bu
  // seviyenin altına inmez. Elle son giriş: 29 Eyl 2026 (49,2). Ürünlerin
  // yanındaki "₺… @ 49,2" notu o ürünün bu kurdaki ₺ fiyatıdır.
  usdTry: 49.2,
  // CANLI KUR — server.js + kur.js. Railway'de sunucu TCMB günlük bülteninden
  // USD "döviz satış" kurunu açılışta ve saatte bir okur; değişince fiyatları
  // ve statik sayfaları (şema, ürün akışı, llms) kendiliğinden yeniler.
  // marginPct: TCMB kuruna eklenecek pay (%), 0 = TCMB'nin aynısı.
  // auto:false → yalnız usdTry kullanılır (elle kur).
  fx: { auto: true, source: "TCMB", field: "ForexSelling", marginPct: 0 },
  // Ana sayfa hero slaytı — dönüş süresi (ms). Kısaltmak = daha hızlı döngü.
  hero: { intervalMs: 4000 },

  // Sepet indirimi (%) — vitrinde LİSTE fiyatı gösterilir, indirim sipariş
  // adımında YALNIZ havale/EFT ödemesinde uygulanır ("Havale/EFT'de %N indirim" rozeti). 0 = kapalı.
  // ORAN SABİT YAZILMAZ: sayfalardaki metinler orandan bağımsızdır, rakamı
  // yalnızca kart rozeti ve sipariş özeti config'ten okuyup yazar.
  cartDiscountPct: 3,

  // ============================================================
  // TOPTAN SATIŞ / B2B (toptan.html) — hazır stok listesi
  // KURAL: Fiyat YAZILMAZ (toptan fiyat adede göre teklifle verilir).
  // `stock` gerçek stok adedidir; stok değişince SADECE burası güncellenir,
  // ardından `node build.js` (sayfa + llms-full statik basılır).
  // `price` alanı eklenirse kartta gösterilir (istenirse ileride).
  // ============================================================
  b2b: {
    // Sevkiyat/koşul satırları (sayfada "Toptan koşullar" kutusu)
    terms: [
      "Kurumsal faturalı satış — bayi, EPC, kurulumcu, otel ve kooperatiflere",
      "Hazır stok: sipariş onayından sonra hızlı sevkiyat, Türkiye'nin her iline nakliye",
      "Adede göre kademeli toptan fiyat — teklif aynı gün iletilir",
      "Ödeme: havale/EFT (proforma fatura ile)"
    ],
    products: [
      {
        id: "b2b-arcelik-540", cat: "panel", icon: "🔆",
        brand: "Arçelik", name: "Arçelik 540 W Güneş Paneli",
        stock: 500, unit: "adet",
        specs: ["540 W güç", "Yetkili tedarik — orijinal ürün", "Palet bazında sevkiyat"]
      },
      {
        id: "b2b-aku-51v-100ah", cat: "aku", icon: "🔋",
        brand: "", name: "51,2 V 100 Ah LiFePO₄ Akü",
        stock: 50, unit: "adet",
        specs: ["51,2 V · 100 Ah — 5,12 kWh", "LiFePO₄ (lityum demir fosfat) kimya", "Ev/ticari depolama ve off-grid sistemler"]
      },
      {
        id: "b2b-inverter", cat: "inverter", icon: "⚡",
        brand: "", name: "Toptan İnverter",
        stock: null, unit: "adet",   // stok modele göre değişir — teklifle bildirilir
        specs: ["Tescom · Mexxsun · Lexron · Arçelik", "On-grid ve off-grid modeller", "Model ve güncel stok için teklif isteyin"]
      }
    ]
  },

  // Ticari koşullar — ürün kartı, paket detay sayfası ve sipariş akışı BURADAN
  // okur. Kargo/iade/stok ifadesini değiştirmek için yalnızca burayı düzenleyin.
  commerce: {
    stockLabel: "Stokta / tedarikte",   // ürün sayfasındaki durum rozeti
    shipCountry: "Türkiye",             // gönderim yapılan ülke (tüm iller)
    shipDays: "2–5",
    // KARGO ÜCRETİ (24 Kas 2026, işletme kararı): Türkiye geneli SABİT ücret, ürünün
    // `ship` sınıfına göre. Ürün fiyatına EKLENİR ve ayrı gösterilir (ürün + kargo).
    // Hesap TEK yerde yapılır: aşağıdaki GESPA.shipCalc (sepet, sunucu ve build aynı
    // işlevi çağırır). Sınıf türleri:
    //   pair/single → paneller: iki panel aynı kolide gider; tek kalan `single` öder
    //   each        → adet başına
    //   per/fee     → `per` adede kadar tek ücret (küçük ürünler: 1–5 adet aynı koli)
    // Sepet kuralları: 2+ farklı üründe kargo toplamına `multiDiscountPct` indirim;
    // ürün toplamı (liste) `freeOverTL` ve üzeriyse kargo ücretsiz; "İşyerinden teslim"
    // seçilirse kargo yok. `freeShipping: true` ürün hesaba girmez. Havale indirimi
    // kargoya UYGULANMAZ.
    shipping: {
      freeOverTL: 50000,
      multiDiscountPct: 20,
      pickup: true,
      classes: {
        "panel-buyuk": { pair: 1000, single: 700 },   // 460 W ve üzeri paneller (motor paketleri dahil)
        "panel-kucuk": { pair: 750, single: 500 },    // 460 W altı paneller
        "cihaz": { each: 250 },                       // şarj kontrol, DC-DC
        "aku-51v": { each: 700 },                     // 51,2 V lityum
        "aku": { each: 500 },                         // diğer LiFePO₄
        "kucuk": { per: 5, fee: 250 },                // ampul, armatür, kablo, konnektör
        "kit": { each: 1200 },                        // panelli güç istasyonu paketleri
        "istasyon": { each: 400 }                     // panelsiz güç istasyonu (VARSAYIM: işletme teyit edecek)
      }
    },
    // İşletme bilgisi (26 Eki 2026): kart ödemesinde 12 aya kadar taksit, vade
    // farkı MÜŞTERİYE; tüm ürünlerde 2 yıl garanti (üründe `warranty` yazılıysa
    // o geçerli: paneller 12/30 yıl); keşif taleplerine 1–3 gün içinde dönüş.
    taksitMax: 12, taksitVadeFarki: true,
    warrantyDefault: "2 yıl",
    leadReplyDays: "1–3",                    // teslim süresi (gün sayısı; birim metinde yazılı)
    returnDays: 14,                     // cayma hakkı süresi (mesafeli satış)
    // Kabul edilen ödeme yolları — LocalBusiness.paymentAccepted buradan basılır;
    // sepetteki seçeneklerle AYNI tutulur. "Kredi kartı"na build etkin kart
    // sağlayıcısının adını ekler (build.js payText) — sağlayıcı adı BURAYA yazılmaz.
    payment: ["Kredi kartı", "Havale/EFT"],
    // Serbest tutarlı link ödemesi (odeme.html → /api/pay/custom) ve admin
    // taksit aracının tutar sınırları (₺). Sunucu bu değerlerle doğrular,
    // admin "Ödeme Bağlantısı Üret" kartı da buradan okur. UYARI: iyzico
    // hesabının kendi tek işlem limiti ve müşterinin kart limiti AYRICA
    // geçerlidir; buradaki üst sınırı yükseltmek onları yükseltmez.
    payLinkMinTL: 50,
    payLinkMaxTL: 500000,
    // iyzico HESABININ tek işlem üst sınırı (₺). Bizim sınırımız değil, iyzico
    // panelindeki limittir: aşan tutarı iyzico reddeder (28 Eyl 2026: limit
    // ₺100.000 iken ₺120.000 geçmedi, iki çekime bölündü; aynı gün iyzico
    // limiti ₺350.000'e yükseltti). Sunucu kartla ödenen her tutarı (sepet +
    // link) buna göre ÖNCEDEN reddedip havale/EFT'yi önerir; admin bağlantı
    // aracı da bunu üst sınır alır. iyzico limitinizi değiştirince SADECE
    // bunu güncelleyin. 0 = sınır yok.
    cardMaxTL: 350000,
    // KART SAĞLAYICISI — "tami" (Garanti BBVA) ya da "iyzico". 16 Ara 2026
    // işletme kararı: kart ödemesi YALNIZ tami (oranları daha iyi); iyzico
    // kurulu kalır, YEDEKTİR ve müşteriye görünmez. Aynı anda YALNIZ BİRİ açılır
    // (sepet + odeme.html). Geri dönmek = burayı "iyzico" yapmak ya da Railway'de
    // CARD_PROVIDER ortam değişkeni (bunu ezer; build metinleri de ona uyar).
    // Seçilenin anahtarları yoksa sunucu ötekine düşer. Müşteriye görünen
    // sağlayıcı metinleri build.js payText() tek yardımcısından gelir.
    // tami anahtarları yalnız Railway env: TAMI_MERCHANT_NUMBER ·
    // TAMI_TERMINAL_NUMBER · TAMI_SECRET_KEY · TAMI_KID · TAMI_K · TAMI_BASE_URL.
    cardProvider: "tami",
    // tami taksit: seçenekler + tami paneli (İş Yerim) komisyonları AYNEN
    // (1 = tek çekim). Vade farkı MÜŞTERİYE yansır ve koddan türetilir:
    //   fark% = ((1 − kom[1]) / (1 − kom[n]) − 1) × 100, kuruşa yukarı
    // → işletmenin n taksitteki net'i tek çekim net'ine eşit kalır (tami.js
    // farkPct). iyzico'nun vade farkını iyzico kendi hesaplar; bu tablo yalnız
    // tami içindir. Oranlar: tami paneli, 8 Eki 2026.
    tamiTaksit: {
      secenekler: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      komisyonPct: { 1: 2.85, 2: 5.89, 3: 7.95, 4: 9.88, 5: 11.72, 6: 13.47,
        7: 15.39, 8: 17.23, 9: 18.97, 10: 20.85, 11: 22.71, 12: 24.32 }
    }
  },

  // ============================================================
  // KAMPANYA — indirimli ürünler bölümü + geri sayım (online-satis.html)
  // endsAt GEÇTİĞİNDE: geri sayım, indirim rozeti ve üstü çizili fiyat
  // KENDİLİĞİNDEN gizlenir; ürün normal fiyatıyla katalogda kalmaya devam eder.
  // Kampanyayı uzatmak/bitirmek için SADECE endsAt (ve gerekirse ürünün
  // oldPrice alanı) düzenlenir. Tarih ISO-8601 + saat dilimi olmalıdır.
  // NOT: "önceki fiyat" olarak gösterilen tutar, mevzuat gereği indirimden
  // önceki 30 gün içinde uygulanan EN DÜŞÜK fiyat olmalıdır.
  // ============================================================
  // ÜST BANT (mevsimlik, 26 Eki 2026): build.js ve main.js içinde bulunulan
  // aya göre seçer. Kampanya/teşvik iddiası YAZILMAZ (doğrulanamıyor);
  // metinler her zaman doğru mevsim çağrılarıdır. `wa: true` → bağlantı
  // ücretsiz keşif WhatsApp mesajıdır.
  topbar: {
    seasons: [
      { months: [11, 12, 1, 2], text: "☀️ Yaz güneşine şimdiden hazırlanın: kışın keşif ve proje, baharda kurulum.", short: "☀️ Kışın keşif, baharda kurulum", label: "Ücretsiz keşif →", wa: true },
      { months: [3, 4, 5, 6, 7, 8, 9, 10], text: "☀️ Yaz faturası gelmeden çatınızı güneşe çevirin.", short: "☀️ Yaz faturasına güneş çözümü", label: "Tasarrufunu hesapla →", href: "hesaplayici.html" }
    ],
    // Ücretsiz keşif WhatsApp mesajı (menü düğmesi, hero, üst bant, CTA bandı)
    kesifMsg: "Merhaba GESPA, ücretsiz keşif istiyorum. İl/ilçe: ___ · Çatı / arazi / tarla: ___"
  },
  // MAĞAZA KULLANIM SENARYOLARI (CRO FAZ 1-e, 26 Eki 2026): müşteri "MPPT mi
  // PWM mi" değil "karavanıma ne lazım" diye arar. online-satis.html'de
  // teknik kategorilerin ÜSTÜNDE senaryo kartları; bir ürün birden çok
  // senaryoda olabilir. `href` olan kart ürün değil sayfa bağlantısıdır.
  // Yeni ürün eklenince ilgili senaryoya id'sini yaz (yazmazsan yalnız
  // "Tümü" ve teknik kategoride görünür).
  shopScenarios: [
    { id: "bagevi", icon: "🏡", label: "Bağ evi & kamp", hint: "Şebekesiz küçük ev",
      ids: ["kit-285w", "kit-2x540w", "lexron-guc-1200w", "unv-trek-pro-2500", "webesten-dc-jenerator-12v", "webesten-dc-jenerator-24v", "webesten-dc-jenerator-48v", "webesten-dizel-isitici-canta", "webesten-dizel-isitici-akulu", "webesten-dizel-isitici-gold", "panel-160w", "panel-50w", "panel-240w", "panel-360w", "lexron-pwm-20a", "lexron-pwm-30a", "lexron-pwm-40a", "lexron-pwm-60a", "lexron-mppt-20a", "lexron-mppt-30a", "lexron-mppt-40a", "hero-led-ampul-10w", "kablo-solar-5m", "mc4-set"] },
    { id: "karavan", icon: "🚐", label: "Karavan & tekne", hint: "12/24 V mobil sistem",
      ids: ["lexron-guc-1200w", "unv-trek-pro-2500", "webesten-dc-jenerator-12v", "webesten-dc-jenerator-24v", "webesten-dizel-isitici-canta", "webesten-dizel-isitici-akulu", "webesten-dizel-isitici-gold", "panel-160w", "havensis-dcdc-1224-30", "havensis-dcdc-1224-40", "havensis-dcdc-1224b-40", "havensis-dcdc-2448", "panel-50w", "panel-240w", "hero-led-ampul-10w", "lexron-mppt-20a", "lexron-pwm-20a", "kablo-solar-5m", "mc4-set"] },
    { id: "arac", icon: "🛺", label: "Elektrikli araç şarjı", hint: "Triportör, golf, mini araç",
      ids: ["set-yolcu", "set-kargo", "set-golf", "set-mini", "boost-mppt", "aku-lifepo4-72v", "panel-240w", "panel-460w", "panel-700w", "kablo-solar-5m", "mc4-set"] },
    { id: "ev", icon: "🏠", label: "Ev & çatı sistemi", hint: "Büyük panel, akü, MPPT",
      ids: ["panel-460w", "panel-arcelik-540w", "panel-lexron-655w", "panel-700w", "panel-360w", "panel-240w", "aku-titanx-51v-102ah", "havensis-s30amps", "havensis-s60amps100", "havensis-s60amps150", "lexron-mppt-80a-hv", "lexron-pwm-60a", "kablo-solar-5m", "mc4-set"] },
    { id: "aydinlatma", icon: "💡", label: "Bahçe & sokak aydınlatması", hint: "Elektrik hattı gerektirmez",
      ids: ["hero-led-solar-sokak-100w", "hero-led-solar-sokak-200w", "hero-led-solar-sokak-600w", "hero-led-aplik-50w", "hero-led-bahce-50w", "hero-led-ampul-10w"] },
    { id: "toptan", icon: "📦", label: "Toptan & proje", hint: "Çok adet, kurumsal teklif", href: "toptan.html" }
  ],

  campaign: {
    endsAt: "2027-01-31T23:59:00+03:00",
    title: "İndirimli Ürünler",
    // note boş: "stoklarla sınırlıdır" gibi doğrulanamayan kıtlık/aciliyet sözü yazılmaz (25 Ara 2026).
    note: ""
  },

  packages: [
    // —— Taşınabilir & Off-Grid (lityum bataryalı) paketler —— açık perakende fiyatı
    // img: "assets/img/products/x.webp" -> kartta çizim yerine gerçek ürün fotoğrafı
    // oldPrice: üstü çizili liste fiyatı (indirim rozeti otomatik hesaplanır)
    // currency: "USD" -> $ ile gösterilir (varsayılan ₺)
    {
      id: "kit-285w", ship: "kit", icon: "🧰", tag: "Taşınabilir", group: "offgrid", kit: true,
      url: "paket-285w.html", sku: "GES-KIT-285",
      kwp: 0.24, panelW: 240, panelCount: 1, portable: true, dailyKwh: 1.4,
      img: "assets/img/products/kit-285w.webp",
      price: 487.8, currency: "USD",                      // ₺24.000 @ 49,2 (27 Eki 2026: 285 W stokta yok → 240 W panel, panel farkı ₺1.000 düşüldü)
      for: "Kamp, karavan ve küçük ihtiyaçlar",
      name: "240W Güneş Paneli Paketi",
      desc: "Komple sistem: 240 W panel, güç kutusu ve bağlantı kabloları dahil tak-çalıştır mobil kit. TV, lamba ve telefon şarjı çalıştırır; 23–25 kg.",
      features: ["TV, lambalar ve telefon şarjı çalıştırır", "Günlük ~1,4 kWh güneş üretimi", "23–25 kg — mobil taşınabilir", "Güç kutusu ve kablolar dahil"]
    },
    {
      id: "kit-2x540w", ship: "kit", icon: "🎒", tag: "Taşınabilir", group: "offgrid", kit: true,
      url: "paket-2x540w.html", sku: "GES-KIT-2X540",
      kwp: 1.08, panelW: 540, panelCount: 2, portable: true, dailyKwh: 6.5,
      img: "assets/img/products/kit-2x540w.webp",
      price: 2200, currency: "USD",
      for: "Karavan, kamp ve bağ evi",
      name: "Tam Kapsamlı Güneş Enerjisi Sistemi",
      desc: "2× 540 W güneş paneli dahil komple mobil sistem: LiFePO₄ lityum batarya ve büyük güç kutusuyla buzdolabı, TV, çamaşır ve bulaşık makinesini çalıştırır.",
      features: ["Büyük boy buzdolabı, TV, çamaşır-bulaşık makinesi ve süpürgeyi çalıştırır", "Günlük ~6,5 kWh güneş üretimi", "LiFePO₄ lityum batarya dahil", "Mobil taşınabilir, off-grid çalışma"]
    },

    // —— WEBESTEN DC portatif jeneratörler (21 Ara 2026; YENİ ÜRÜN — katalogda üstte
    // dursun diye kitlerin hemen ardında) —— AKÜ ŞARJ eden DC
    // jeneratör: 220 V prizi YOKTUR, 220 V cihazlar aküden inverter ile çalışır.
    // Değerler YALNIZ üreticinin ürün sayfalarından (webesten.com/urun/…, 21 Ara
    // 2026): maks. güç, çıkış gerilimi, maks. akım, 52–58 dB (mesafe/yük yok),
    // 50 × 30 × 46 cm, manuel/kumanda/Bluetooth, LCD, kutu içeriği. ÜRETİCİDE
    // OLMAYAN değer YAZILMAZ: yakıt türü, depo, tüketim, çalışma süresi, ağırlık,
    // motor hacmi, GARANTİ SÜRESİ, lityum/BMS uyumu, aküye göre otomatik çalışma,
    // 230 V AC çıkış. "ultra sessiz" gibi mutlak iddialar yazılmaz (dB yazılır).
    // WEBESTEN gerçek marka: foto logosu SİLİNMEZ. Sayfaları tools/urun-sayfalar.py
    // üretir (webesten_gen()). sku = üreticinin ürün sayfasındaki kod.
    // FİYAT (işletme kararı, 21 Ara 2026): liste ₺24.500 (kartla ödenen), havale/EFT
    // ₺23.000. price = 24.500 ÷ 51,4406 (21 Ara 2026 uygulanan kur, TCMB) = 476,28 USD.
    // discountPct 6.1 (ONDALIK): 24.500 × 0,939 = 23.005,5 → 50'ye yuvarlanınca 23.000.
    // Tam sayı oran 23.000'e inmez (%6 → 23.030 → 23.050). Hesap her yerde ondalığı
    // kabul eder; rozet/metin oranı YUVARLAYARAK yazar ("%6"), tutar ₺23.000'dir.
    // (@ 49,2 taban kurda ₺23.500 / havale ₺22.050.) 25 Ara 2026: 12 V ₺22.000'e indi ve
    // oldPrice aldı (aşağıda); 24 V ve 48 V'ta oldPrice/kampanya YOK.
    // warranty:false → site geneli "2 yıl" yazılmaz (süre üreticide yok; teyit
    // gelince satırı silin ya da süreyi yazın).
    // KARGO: ağırlık bilinmiyor → "aku-51v" (₺700) VARSAYIM (işletme teyit edecek).
    // shipDays "1–3" (işletme kararı, 21 Ara 2026): bu ürünler 1–3 iş günü içinde kargoya
    // verilir (bazen işletmenin kendi stoğuna girmeden satılır). Ürüne özel alan; yoksa
    // commerce.shipDays geçerlidir (build.js shipDaysOf). stock: 0 iken süre yazılmaz.
    {
      id: "webesten-dc-jenerator-12v", ship: "aku-51v", icon: "⚡", tag: "Jeneratör", group: "offgrid",
      url: "webesten-12v-dc-jenerator.html", sku: "SJTLKUP8G3",
      brand: "WEBESTEN", warranty: false, shipDays: "1–3",
      img: "assets/img/products/webesten-dc-jenerator.webp",
      price: 426.78, currency: "USD", discountPct: 6.1,     // ₺22.000 liste / havale ₺20.650 @ 51,5492 (25 Ara 2026)
      // oldPrice (USD) × 51,5492 = ₺24.500 (tlRound). Bu, ürünün bu sitede 21–25 Ara 2026 arasında
      // uygulanan liste fiyatıdır; ürün ilk kez 21 Ara 2026'da listelendi ve o günden beri en düşük
      // liste fiyatı budur — fiyat mevzuatının "önceki fiyat" (indirimden önceki 30 günün en düşük
      // fiyatı) koşulu. oldPrice USD'dir, ₺ karşılığı KURLA KAYAR (51,654 üstünde ₺24.600 görünür):
      // kur oynadığında yeniden hesapla. Üstü çizili fiyat config.campaign.endsAt geçince kendiliğinden kalkar.
      oldPrice: 474.40,
      chips: ["⚡ Maks. 1200 W", "🔋 12 V DC · maks. 85 A", "🔊 52–58 dB"],
      for: "Karavan, tekne, bağ evi ve off-grid güneş sistemlerinde 12 V akü şarjı",
      name: "WEBESTEN 12 V DC Portatif Jeneratör 1200 W (12 V Akü Doldurur)",
      desc: "12 V akü gruplarını şarj eden DC portatif jeneratör: maks. 1200 W, 12 V DC çıkış, maks. 85 A. Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V cihazlar akünüzden inverter ile çalışır.",
      features: ["Maks. 1200 W · 12 V DC çıkış · maks. 85 A", "Çalışma gürültüsü 52–58 dB (üretici değeri)", "Manuel çalıştırma · uzaktan kumanda · Bluetooth", "LCD ekran: gerilim, akım, çalışma durumu, uyarılar, enerji verisi", "220 V prizi yoktur; 220 V cihazlar aküden inverter ile çalışır"]
    },
    {
      id: "webesten-dc-jenerator-24v", ship: "aku-51v", icon: "⚡", tag: "Jeneratör", group: "offgrid",
      url: "webesten-24v-dc-jenerator.html", sku: "006",
      brand: "WEBESTEN", warranty: false, shipDays: "1–3",
      img: "assets/img/products/webesten-dc-jenerator.webp",
      price: 514.90, currency: "USD", discountPct: 6.1,     // ₺26.500 liste / havale ₺24.900 @ 51,5492 (25 Ara 2026)
      chips: ["⚡ Maks. 1800 W", "🔋 24 V DC · maks. 65 A", "🔊 52–58 dB"],
      for: "Karavan, tekne, bağ evi ve off-grid güneş sistemlerinde 24 V akü şarjı",
      name: "WEBESTEN 24 V DC Portatif Jeneratör 1800 W (24 V Akü Doldurur)",
      desc: "24 V akü gruplarını şarj eden DC portatif jeneratör: maks. 1800 W, 24 V DC çıkış, maks. 65 A. Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V cihazlar akünüzden inverter ile çalışır.",
      features: ["Maks. 1800 W · 24 V DC çıkış · maks. 65 A", "Çalışma gürültüsü 52–58 dB (üretici değeri)", "Manuel çalıştırma · uzaktan kumanda · Bluetooth", "LCD ekran: gerilim, akım, çalışma durumu, uyarılar, enerji verisi", "220 V prizi yoktur; 220 V cihazlar aküden inverter ile çalışır"]
    },
    // 48 V: HENÜZ STOKTA YOK (yakında gelecek, tarih yok) → stock: 0 = "Stokta yok" +
    // "WhatsApp'tan sor", sepete girmez. Stoğa girince `stock: 0`'ı SİL.
    {
      id: "webesten-dc-jenerator-48v", ship: "aku-51v", icon: "⚡", tag: "Jeneratör", group: "offgrid",
      url: "webesten-48v-dc-jenerator.html", sku: "007",
      brand: "WEBESTEN", warranty: false, shipDays: "1–3",
      img: "assets/img/products/webesten-dc-jenerator.webp",
      price: 553.70, currency: "USD", discountPct: 6.1, stock: 0,   // ₺28.500 liste / havale ₺26.750 @ 51,5492 (25 Ara 2026)
      chips: ["⚡ Maks. 1800 W", "🔋 48 V DC · maks. 35 A", "🔊 52–58 dB"],
      for: "Off-grid güneş sistemleri, karavan, tekne ve bağ evinde 48 V akü şarjı",
      name: "WEBESTEN 48 V DC Portatif Jeneratör 1800 W (48 V Akü Doldurur)",
      desc: "48 V akü gruplarını şarj eden DC portatif jeneratör: maks. 1800 W, 48 V DC çıkış, maks. 35 A. Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V cihazlar akünüzden inverter ile çalışır.",
      features: ["Maks. 1800 W · 48 V DC çıkış · maks. 35 A", "Çalışma gürültüsü 52–58 dB (üretici değeri)", "Manuel çalıştırma · uzaktan kumanda · Bluetooth", "LCD ekran: gerilim, akım, çalışma durumu, uyarılar, enerji verisi", "220 V prizi yoktur; 220 V cihazlar aküden inverter ile çalışır"]
    },

    // —— WEBESTEN çanta tipi dizel ısıtıcılar (21 Ara 2026; jeneratörlerin hemen ardında) ——
    // YAKITLA (dizel) çalışan taşınabilir hava ısıtıcıları: EGZOZ DIŞ ORTAMA VERİLİR — güvenlik
    // cümlesi sayfalarda KALIR (test). group "heat" = "Dizel Isıtıcı": YALNIZ online-satis
    // kataloğunda (urunler.html GROUPS'ta YOK); etiket main.js groupLabel, adres CAT_SLUG
    // "dizel-isitici", FIT kutusu build.js FIT.heat.
    // Değerler YALNIZ üreticinin üç ürün sayfasından (webesten.com/urun/…, 21 Ara 2026); sayfaları
    // tools/urun-sayfalar.py üretir (webesten_heater()). sku = üreticinin ürün kodu.
    // ÜRETİCİ SAYFALARINDAKİ ÇELİŞKİLER — değer YAZILMADI ya da iki hâli birlikte yazıldı:
    //  · Çanta tipi: model adı "5.5kW", bir tabloda "2kW - 8kW", ikinci tabloda "2kW - 5kW"
    //    → ısıtma gücü YAZILMAZ ("bize yazın").
    //  · Akülü: tabloda çalışma voltajı "12V / 220V (Tek Cihazda 3 Özellik)", ürün adı ve
    //    açıklamada 12V - 24V - 220V → teknik tabloda İKİSİ de yazılı, 24 V için teyit notu.
    //    Tabloda ölçü 29 / 37 / 25 cm, galeri görselinde 26 × 25 × 40 cm → ölçü YAZILMAZ.
    //    Tabloda renk "Antrasit Gri", fotoğraflar turkuaz → renk YAZILMAZ.
    //  · Gold: sayfa akülü modelin açıklamasını AYNEN kullanıyor, teknik tablo YOK. Gold'a
    //    özgü: ad, kod, görseller, ölçü 46 × 21 × 32 cm. Depo, tüketim, ısıtma gücü, elektrik
    //    tüketimi YAZILMAZ. Açıklamadaki akü süresi (6–40 saat) "açıklama akülü modelle ortak"
    //    notuyla aktarılır.
    // YAZILMAZ: "Türkiye'nin 1 numaralı…", "üstün", "benzersiz", "sessiz", "minimum ses /
    // maksimum verim" (rakamsız iddia); üreticinin "kapalı iç mekanlar" kullanım maddesi
    // (egzoz kuralıyla çelişir). Üreticinin telefonu/adresi ve üstü çizili fiyatları KONMAZ.
    // FİYAT (işletme: "site fiyatlarını gir", 21 Ara 2026) = üretici sitesi fiyatı, LİSTE:
    // ₺8.500 / ₺13.500 / ₺16.500. price = ₺ ÷ 51,4406 (21 Ara 2026 uygulanan kur, TCMB).
    // Havale/EFT site geneli %3 (discountPct YOK) → ₺8.250 / ₺13.100 / ₺16.000 @ 51,4406.
    // (@ 49,2 taban kurda liste ₺8.150 / ₺12.900 / ₺15.800.) oldPrice / kampanya YOK.
    // GARANTİ: üç sayfa da "2 yıl" beyan eder (Gold'da akülü modelle ortak açıklamada).
    // KARGO: ağırlık üretici sayfalarında YOK → VARSAYIM (işletme teyit edecek): aküsüz model
    // "istasyon" (₺400, benzer ölçüde taşınabilir kutu), akülü modeller "aku" (₺500, içinde
    // LiFePO₄ akü var). shipDays "1–3": jeneratörlerle aynı tedarik düzeni.
    {
      id: "webesten-dizel-isitici-canta", ship: "istasyon", icon: "🔥", tag: "Dizel Isıtıcı", group: "heat",
      url: "webesten-canta-tipi-dizel-isitici.html", sku: "ÇANTA1",
      brand: "WEBESTEN", warranty: "2 yıl", shipDays: "1–3",
      img: "assets/img/products/webesten-dizel-isitici-canta.webp",
      price: 165.24, currency: "USD",                       // ₺8.500 liste / havale ₺8.250 @ 51,4406
      chips: ["🔌 12 V · 24 V · 220 V", "⛽ 5 L yakıt deposu", "📱 Bluetooth + kumanda"],
      for: "Karavan, çadır, tekne, araç kabini ve bağ evi — 12/24 V araç aküsü ya da 220 V prizle",
      name: "WEBESTEN Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V)",
      desc: "Dizel yakıtla çalışan taşınabilir çanta tipi hava ısıtıcısı. 12 V / 24 V araç aküsünden ya da 220 V prizden beslenir; dahili aküsü yoktur. 5 litre yakıt deposu; Bluetooth, dijital panel ve uzaktan kumanda. Egzoz mutlaka dış ortama verilmelidir.",
      features: ["Çalışma voltajı 12 V / 24 V / 220 V · dahili aküsü yoktur", "5 litre yakıt deposu", "Yakıt tüketimi (üretici değeri): düşük kademede 1 litre ile 5–6 saat · yüksek kademede saatte 0,3–0,5 litre", "Bluetooth + dijital panel + uzaktan kumanda", "Yakıtla çalışır: egzoz dış ortama verilmelidir"]
    },
    {
      id: "webesten-dizel-isitici-akulu", ship: "aku", icon: "🔥", tag: "Dizel Isıtıcı", group: "heat",
      url: "webesten-akulu-dizel-isitici.html", sku: "AKÜ01",
      brand: "WEBESTEN", warranty: "2 yıl", shipDays: "1–3",
      img: "assets/img/products/webesten-dizel-isitici-akulu.webp",
      price: 262.44, currency: "USD",                       // ₺13.500 liste / havale ₺13.100 @ 51,4406
      chips: ["🔋 Dahili LiFePO₄ akü", "⏱️ Aküyle 6–40 saat (üretici)", "⛽ 3 L yakıt deposu"],
      for: "Elektrik olmayan kamp alanı, çadır, karavan, tekne ve bağ evi — dahili aküyle prizsiz",
      name: "WEBESTEN Akü Entegreli Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V · Bluetooth)",
      desc: "Dizel yakıtla çalışan, dahili aküsü olan taşınabilir çanta tipi hava ısıtıcısı: priz ya da araç aküsü olmadan çalışır (üretici değeri: en yüksek kademede 6, en düşük kademede 40 saate kadar). 3 litre yakıt deposu, Bluetooth. Egzoz mutlaka dış ortama verilmelidir.",
      features: ["Dahili akü: priz ya da araç aküsü olmadan çalışır", "Aküyle çalışma (üretici değeri): en yüksek kademede 6, en düşük kademede 40 saate kadar", "3 litre yakıt deposu · düşük kademede 1 litre ile 5–6 saat (üretici değeri)", "İlk kullanımdan önce 8 saat şarj edilmelidir", "Yakıtla çalışır: egzoz dış ortama verilmelidir"]
    },
    {
      id: "webesten-dizel-isitici-gold", ship: "aku", icon: "🔥", tag: "Dizel Isıtıcı", group: "heat",
      url: "webesten-gold-akulu-dizel-isitici.html", sku: "GOLDAKÜ",
      brand: "WEBESTEN", warranty: "2 yıl", shipDays: "1–3",
      img: "assets/img/products/webesten-dizel-isitici-gold.webp",
      price: 320.76, currency: "USD",                       // ₺16.500 liste / havale ₺16.000 @ 51,4406
      chips: ["🔋 Dahili akü", "📐 46 × 21 × 32 cm", "📱 Bluetooth"],
      for: "Elektrik olmayan kamp alanı, çadır, karavan, tekne ve bağ evi — Gold gövdeli akülü model",
      name: "WEBESTEN Gold Akü Entegreli Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V · Bluetooth)",
      desc: "Dizel yakıtla çalışan, dahili aküsü olan çanta tipi hava ısıtıcısının Gold gövdeli modeli: priz ya da araç aküsü olmadan çalışır. Üretici ölçüsü 46 × 21 × 32 cm; Bluetooth. Egzoz mutlaka dış ortama verilmelidir.",
      features: ["Dahili akü: priz ya da araç aküsü olmadan çalışır", "Ölçü (üretici): 46 × 21 × 32 cm", "Bluetooth + dijital panel + uzaktan kumanda", "İlk kullanımdan önce 8 saat şarj edilmelidir", "Yakıtla çalışır: egzoz dış ortama verilmelidir"]
    },

    // —— Elektrikli araç dönüşümü —— tekil cihaz (panel ve akü ürüne dahil değildir)
    // chips: kWp/panel üretmeyen ürünlerde kart çiplerini elle belirler
    {
      id: "boost-mppt", ship: "cihaz", icon: "🔌", tag: "Elektrikli Araç", group: "accessory",
      url: "elektrikli-arac-donusum.html", sku: "GES-EV-BOOST",
      warranty: "2 yıl",                     // sayfadaki güven satırı; künyeden
      img: "assets/img/products/ev/boost-mppt-on.webp",
      // ₺7.200 NET: noCartDiscount ile havale/EFT indirimi BİNMEZ — kartla da
      // havaleyle de aynı tutar tahsil edilir, havale satırı hiçbir yerde
      // gösterilmez. Önceden liste ₺7.600 + %5 havale indirimi idi; sepette
      // ₺7.200 yazıp kasada ₺7.600 çekildiği için net fiyata geçildi.
      // freeShipping: kargo fiyata DAHİL — alıcıdan ayrıca kargo ücreti
      // istenmez; "KDV ve kargo dahil" notu basılır.
      price: 146.34, currency: "USD", noCartDiscount: true, freeShipping: true,  // ₺7.200 net @ 49,2
      chips: ["⚙️ 24 V – 72 V akü", "🔋 Tüm akü tipleri", "📶 Bluetooth ile ayar"],
      for: "Golf aracı, hizmet aracı ve elektrikli platformlar",
      name: "MS Teknik BOOST MPPT 24-72 V Şarj Kontrol Cihazı",
      desc: "Güneş panelinden 24-72 V akü grubuna doğrudan şarj sağlayan MPPT yükseltici (boost) şarj kontrol cihazı. AGM, jel, sulu kurşun-asit ve lityum akülerle uyumlu; Bluetooth ile programlanır. Panel ve akü ürüne dahil değildir.",
      features: ["24 / 36 / 48 / 60 / 72 V akü sistemleriyle uyumlu", "AGM, jel, sulu kurşun-asit ve lityum akü desteği", "15 A sürekli çıkış · 15–60 V DC panel girişi", "Bluetooth ile programlanır · IP22 · 2 yıl garanti"]
    },

    // —— Elektrikli motor çekiş aküsü —— BAŞKA ÜRETİCİNİN markalı ürünü:
    // `brand: "europlus"` JSON-LD'ye ve ürün akışına böyle girer; foto'daki
    // etiket SİLİNMEZ (UNV / SFM kuralı). Teknik değerler: künye (kaynak belge
    // ve ham görseller assets/img/products/ev/kaynak/lifepo4-72v-30ah-aku.docx
    // + aku-72v-30ah*.png) + İŞLETMENİN verdiği değerler (Eyl 2026: nominal
    // 76,8 V, maks. şarj 87,6 V / 30 A, şarj 0–45 °C, 2.000 çevrim). İkisi
    // çelişirse işletme esastır. OLMAYAN değer (ağırlık, garanti süresi, IP
    // sınıfı) YAZILMAZ; dış ölçü paket üzerinden ölçüldü. Şarj cihazı ürüne
    // DAHİL DEĞİLDİR — künye onu "önerilen şarj aleti" olarak verir.
    {
      id: "aku-lifepo4-72v", ship: "aku", icon: "🔋", tag: "Elektrikli Araç", group: "accessory",
      url: "aku-lifepo4-72v-30ah.html", sku: "GES-EV-AKU-72V",
      brand: "europlus",
      img: "assets/img/products/ev/aku-72v-30ah.webp",
      price: 569.11, currency: "USD",                     // ₺28.000 @ 49,2
      chips: ["⚡ 72 V · 30 Ah · ~2.300 Wh", "🔁 2.000 çevrim ömrü", "🛡️ Dahili balanslı BMS"],
      for: "Elektrikli triportör, motosiklet ve 72 V hizmet araçları",
      name: "europlus 72 V 30 Ah LiFePO₄ Akü",
      desc: "Elektrikli triportör ve 72 V motorlu araçlar için LiFePO₄ (lityum demir fosfat) çekiş aküsü. 24S hücre dizilimi, 76,8 V nominal gerilim, ~2.300 Wh enerji, dahili balanslı BMS. Maksimum şarj voltajı 87,6 V, maksimum şarj akımı 30 A; doğru kullanımda 2.000 çevrim ömür. Dış ölçü yaklaşık 41 × 16 × 17 cm. Jel ve kurşun-asit akülere göre 3 kata kadar daha hafiftir ve deşarj boyunca kararlı voltaj verir — motor gücü düşmeden yol biter. Şarj cihazı ürüne dahil değildir.",
      features: ["Nominal 76,8 V (72 V sınıfı) · 30 Ah · yaklaşık 2.300 Wh", "24S hücre dizilimi · LiFePO₄ (lityum demir fosfat)", "Maks. şarj voltajı 87,6 V · deşarj kesme ~54 V", "Maks. şarj akımı 30 A · şarj sıcaklığı 0–45 °C", "Dahili balanslı koruma sistemi (BMS)", "Doğru kullanımda 2.000 çevrim ömrü", "Dış ölçü yaklaşık 41 × 16 × 17 cm", "Uygun şarj cihazı: LiFePO₄ CC/CV, 87,6 V, 6–10 A"]
    },

    // —— Tekil panel —— kampanyalı ürün (oldPrice = indirim öncesi fiyat)
    // group:"panel" olduğu için urunler.html paket vitrininde ÇIKMAZ,
    // yalnızca online-satis.html kataloğunda listelenir.
    // img: gerçek 50 W panel fotoğrafı gelince doldurulacak (şu an yer tutucu).
    {
      id: "panel-50w", ship: "panel-kucuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-50w.html",
      sku: "GES-PNL-50",
      img: "assets/img/products/panel-50w.webp",
      price: 35.57, currency: "USD",     // ₺1.750 @ 49,2 (işletme, 5 Eki 2026)
      // Fiyat NET: havale/EFT indirimi uygulanmaz, son tutar ₺1.750.
      // Eylül kampanyasının oldPrice'ı (₺2.500) KALDIRILDI: son 30 günde
      // ₺1.250'ye satıldığı için ₺2.500 "önceki fiyat" olarak gösterilemez.
      noCartDiscount: true,
      chips: ["🔆 50 W monokristal", "🔋 12 V sistem", "📦 Tek panel"],
      for: "Küçük aydınlatma, kamera ve akü şarjı",
      name: "50W Güneş Paneli",
      desc: "12 V sistemler için tekil 50 W monokristal güneş paneli. Bahçe aydınlatması, güvenlik kamerası ve akü şarjı gibi küçük yükler için uygundur; panel tek başına satılır, akü ve regülatör dahil değildir.",
      features: ["50 W monokristal hücre", "12 V akü şarjı için uygun", "Bahçe aydınlatması, kamera ve küçük yükler", "Akü ve şarj regülatörü dahil değildir"]
    },

    // —— Taşınabilir güç istasyonu —— UNV (Uniview) marka, ithal ürün.
    // Fiyat USD'dir; ₺ karşılığı config.usdTry kuruyla hesaplanır.
    // stock: GERÇEK stok adedi. Ürün sayfasında "Son N adet" yazar ve adet
    // kutusu bu sayıyı AŞAMAZ. Stok değişince SADECE bu satır güncellenir;
    // stock: 0 → "Tükendi" + sepete ekleme kapanır, stock: null → genel rozet.
    // Teknik değerler üreticinin ürün künyesinden gelir — ham görsel
    // assets/img/products/kaynak/unv-trek-pro-2500-kunye.png altındadır.
    // DİKKAT: künye görselindeki cihaz AS/NZS (Avustralya) prizlidir; Türkiye'ye
    // Schuko (Type F) sürüm tedarik edilmeden priz tipi hakkında iddia YAZILMAZ
    // (ürün sayfasındaki SSS bunu "sipariş öncesi teyit edilir" diye karşılar).
    {
      id: "unv-trek-pro-2500", ship: "kit", icon: "🔋", tag: "Taşınabilir", group: "offgrid",
      url: "unv-trek-pro-2500.html", sku: "ES-E2500-A2",
      brand: "UNV (Uniview)",          // ÜRÜNÜN markası — GESPA değil (JSON-LD brand)
      img: "assets/img/products/unv-trek-pro-2500.webp",
      price: 2495, currency: "USD", stock: 1,
      chips: ["⚡ 2500 W çıkış", "🔋 2496 Wh batarya", "🔌 4 × 230 V AC"],
      for: "Kamp, karavan, saha çalışması ve ev tipi yedek güç",
      name: "UNV Trek Pro 2500 W Taşınabilir Güç İstasyonu",
      desc: "2496 Wh kapasiteli, 2500 W sürekli çıkış veren taşınabilir güç istasyonu. Dört adet 230 V saf sinüs AC prizi, USB ve Type-C çıkışlarıyla aynı anda 14 cihaza kadar besleme yapar; 30 ms tepki süresiyle kesintisiz güç kaynağı (UPS) olarak da çalışır. Güneş paneli ürüne dahil değildir.",
      features: ["2500 W sürekli çıkış · 2496 Wh batarya kapasitesi", "4 × 230 V saf sinüs dalga AC çıkışı", "2 × USB Type-C (200 W ve 100 W) · 4 × USB-A 18 W", "12 V DC çıkışlar (maks. 15 A) · araç çakmak soketi", "30 ms tepki süreli UPS fonksiyonu", "Aynı anda 14 cihaza kadar güç verir"]
    },

    // —— Lexron 1200 W taşınabilir güç istasyonu (13 Kas 2026, işletmenin gönderdiği
    // belge: künye tablosu + tanıtım görselleri; ham kopyalar kaynak/lexron-guc-1200w-*.webp).
    // Fiyat ₺26.000. GÜNEŞ PANELİ ÜRÜNE DAHİL DEĞİLDİR: 160 W panel (`panel-160w`,
    // ₺4.000) bağlanabilir ve İSTEĞE BAĞLI ayrıca satılır — sayfada bu vurgulanır.
    // Künyede olmayan değer YAZILMAZ: ağırlık, güneş girişi gerilim/akım aralığı,
    // şarj süresi, UPS özelliği. Ölçü (280 × 260 × 250 mm) tanıtım görselindendir.
    // Marka LEXRON ürünün üstünde yazılıdır ve kalır (gerçek marka).
    {
      id: "lexron-guc-1200w", ship: "istasyon", icon: "🔋", tag: "Taşınabilir", group: "offgrid",
      url: "lexron-guc-istasyonu-1200w.html", sku: "GES-GUC-1200",
      brand: "Lexron",
      img: "assets/img/products/lexron-guc-1200w.webp",
      price: 528.46, currency: "USD",                     // ₺26.000 @ 49,2
      chips: ["⚡ 1200 W AC çıkış", "🔋 1152 Wh LiFePO₄", "🔁 2000 çevrim"],
      for: "Kamp, karavan, saha çalışması ve evde yedek güç",
      name: "Lexron 1200 W Taşınabilir Güç İstasyonu",
      desc: "1152 Wh LiFePO₄ bataryalı, 1200 W saf sinüs AC çıkışlı taşınabilir güç istasyonu; tepe değeri 2400 W. AC prizlerin yanında USB, Type-C (PD 100 W) ve 12 V DC çıkışı vardır. 160 W güneş paneli bağlanabilir; panel ürüne dahil değildir, isteğe bağlı ayrıca satın alınır.",
      features: ["1200 W saf sinüs AC çıkış · tepe 2400 W", "1152 Wh (19,2 V 60 Ah) LiFePO₄ batarya · 2000 çevrim", "AC priz, USB, Type-C PD 100 W ve 12 V DC çıkışı", "160 W güneş paneli bağlanabilir (panel ayrıca satılır)"]
    },

    // —— Tekil paneller —— TEKNİK DEĞERLER üreticinin künyesinden gelir:
    // assets/img/products/kaynak/lexron-*.pdf. Künyede OLMAYAN değer yazılmaz.
    // DİKKAT: "240W Güneş Paneli Paketi" (kit-285w, ₺24.000; Eki 2026 öncesi 285 W panelliydi) AYRI bir üründür —
    // o komple sistem, bu tek panel. Adları karıştırma.
    // 360 W panel (3 Kas 2026): Lexron 285 W üretimden kalktı, yerine geldi.
    // Künye SLR-MP-360 (işletme gönderdi); MARKA/TEDARİKÇİ YAZILMAZ, PDF repoya
    // KONMAZ. Künyede modül verimi %22,80 yazar ama ölçüden %21,7 çıkar: YAZILMAZ.
    // Hücre: künye "60 Full Cells", fotoğraf yarım kesim görünür: "yarım/tam"
    // denmez. Garanti süresi künyede yok: yazılmaz (commerce.warrantyDefault).
    {
      id: "panel-360w", ship: "panel-kucuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-360w.html",
      sku: "GES-PNL-360",
      img: "assets/img/products/panel-360w.webp",
      price: 146.34, currency: "USD",                     // ₺7.200 @ 49,2
      chips: ["🔆 360 W Mono-PERC", "⚡ 42,56 V Voc", "⚖️ 19,5 kg"],
      for: "Bağ evi, karavan, çatı ve küçük off-grid sistemler",
      name: "360 W Güneş Paneli",
      desc: "60 hücreli Mono-PERC güneş paneli, 360 W. Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A. Ölçü 1660 × 1001 × 30 mm, ağırlık 19,5 kg. IP68 bağlantı kutusu, 3 bypass diyot; 1500 V sistem gerilimi.",
      features: ["360 W · 60 hücre · Mono-PERC", "Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A", "1660 × 1001 × 30 mm · 19,5 kg", "IP68 bağlantı kutusu · 3 bypass diyot · 1500 V"]
    },
    // 160 W panel (13 Kas 2026): Lexron 1200 W güç istasyonuna bağlanabilen panel; tek
    // başına da satılır (₺4.000). Değerler işletmenin belgesinden: Voc 19,00 V · Vmp
    // 16,5 V · Isc 10,63 A · Imp 9,7 A · 1065 × 705 × 30 mm. "16BB half-cut TOPCon"
    // ibaresi belgedeki tanıtım görselindedir (künye tablosunda değil). Ağırlık yok.
    {
      id: "panel-160w", ship: "panel-kucuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-160w.html",
      sku: "GES-PNL-160",
      img: "assets/img/products/panel-160w.webp",
      price: 81.3, currency: "USD",                       // ₺4.000 @ 49,2
      chips: ["🔆 160 W", "⚡ 19 V Voc", "📏 1065 × 705 mm"],
      for: "Lexron 1200 W güç istasyonu, karavan ve 12 V sistemler",
      name: "160 W Güneş Paneli",
      desc: "160 W güneş paneli: Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A, ölçü 1065 × 705 × 30 mm. Lexron 1200 W taşınabilir güç istasyonuna bağlanabilir; 12 V akülü sistemlerde ve karavanda da kullanılır.",
      features: ["160 W · 16BB half-cut TOPCon hücre", "Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A", "1065 × 705 × 30 mm", "Lexron 1200 W güç istasyonuna bağlanabilir"]
    },
    {
      id: "panel-lexron-655w", ship: "panel-buyuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-lexron-655w.html",
      warranty: "12 yıl ürün · 30 yıl güç",                     // sayfadaki güven satırı; künyeden
      sku: "GES-PNL-655", brand: "Lexron",
      img: "assets/img/products/panel-lexron-655w.webp",
      price: 203.25, currency: "USD",                     // ₺10.000 @ 49,2
      chips: ["🔆 655 W N-type TOPCon", "📈 %24,25 verim", "🛡️ 30 yıl güç garantisi"],
      for: "Çatı ve arazi sistemleri, yüksek güç gerektiren kurulumlar",
      name: "Lexron 655 W TOPCon Güneş Paneli",
      desc: "132 yarım kesim hücreli, N-type TOPCon teknolojili monokristal güneş paneli. 655 W güçte Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A, modül verimi %24,25. Ölçü 2382 × 1134 × 35 mm, ağırlık 31 kg; 3,2 mm AR kaplamalı ısıl güçlendirilmiş cam, 35 mm anotlu alüminyum çerçeve, IP68 bağlantı kutusu. 1500 V sistem gerilimi, 2400 Pa rüzgâr ve 5400 Pa kar yükü dayanımı.",
      features: ["655 W · N-type TOPCon · 132 yarım kesim hücre", "Modül verimi %24,25 · 16 busbar · 0~+5 W tolerans", "Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A", "2382 × 1134 × 35 mm · 31 kg · IP68 · 1500 V", "2400 Pa rüzgâr · 5400 Pa kar yükü dayanımı", "12 yıl ürün · 30 yıl güç garantisi (yıllık %0,45 kayıp)"]
    },
    // 700 W bifacial (21 Eki 2026): işletmenin gönderdiği künye PDF'i
    // (700W.pdf). MARKA YAZILMAZ, PDF repoya KONMAZ (tedarikçi adı var).
    // DİKKAT: künyedeki STC tablosu 590–610 W'tır; "700 W" = 610 Wp ön yüz
    // + %15 arka yüz kazancı (701,5 W). Ad işletme kararıyla "700 W
    // Bifacial"; 610 Wp açıklamada ve teknik tabloda AÇIKÇA yazılır.
    // Ağırlık, cam ve hücre üreticisi künyede yok — YAZILMAZ.
    // Kargo motor paketinin panelidir (655 W'ın yerine, 21 Eki 2026).
    {
      id: "panel-700w", ship: "panel-buyuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-700w.html",
      warranty: "30 yıl güç (30. yılda %87,4)",                     // sayfadaki güven satırı; künyeden
      sku: "GES-PNL-700",
      img: "assets/img/products/panel-700w.webp",
      price: 176.83, currency: "USD",                     // ₺8.700 @ 49,2
      chips: ["🔆 700 W bifacial", "☀️ Ön yüz 610 Wp", "✂️ 144 yarım hücre"],
      for: "Kargo kasalı elektrikli araçlar, çatı ve arazi sistemleri",
      name: "700 W Bifacial TOPCon Güneş Paneli",
      desc: "144 yarım hücreli, N-type TOPCon teknolojili çift yüzlü (bifacial) güneş paneli. Ön yüz STC gücü 610 Wp; arka yüzden %15 ek kazançla 701,5 W'a ulaşır (%10'da 671 W, %20'de 732 W). Ön yüzde Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A, modül verimi %23,62. Ölçü 2278 × 1133 × 30 mm; 1500 V sistem gerilimi, 0~+5 W güç toleransı. Kargo kasalı motor güneş paketimizin panelidir; tek başına da satılır.",
      features: ["700 W bifacial · ön yüz 610 Wp + %15 arka yüz kazancı", "N-type TOPCon · 144 yarım hücre · modül verimi %23,62", "Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A", "2278 × 1133 × 30 mm · 1500 V · 0~+5 W tolerans", "Sıcaklık katsayısı Pmax −0,29 %/°C · çalışma −40…+85 °C"]
    },
    // 460 W ve 240 W: 3. ve 4. motor güneş paketlerinin panelleri (9 Eki
    // 2026). TEKNİK DEĞERLER üretici künyesinden (işletmenin gönderdiği iki
    // PDF, 9 Eki 2026). MARKA YAZILMAZ — işletme kararı; künye PDF'leri de bu
    // yüzden repoya KONMADI (tedarikçi adı/adresi içeriyor). 460 W
    // künyesinde ürün garantisi yılı yok, yazılmaz. 240 W: aşağıdaki nota bak.
    // Fotoğraflar kaynak/panel-*.png → tools/foto-hazirla.py.
    {
      id: "panel-460w", ship: "panel-buyuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-460w.html",
      sku: "GES-PNL-460",
      img: "assets/img/products/panel-460w.webp",
      price: 162.6, currency: "USD",                      // ₺8.000 @ 49,2
      chips: ["🔆 460 W · %23,42 verim", "✂️ 144 yarım hücre", "⚖️ 25 kg"],
      for: "Golf aracı tipi elektrikli araçlar ve küçük off-grid sistemler",
      name: "460 W Half-Cut Monokristal Güneş Paneli",
      desc: "144 yarım hücreli (half-cut), çoklu busbar teknolojili 460 W monokristal güneş paneli. Voc 51,90 V · Isc 10,84 A · Vmp 43,50 V · Imp 10,58 A, modül verimi %23,42. Ölçü 2095 × 1039 × 30 mm, ağırlık 25 kg; yansıma önleyici kaplamalı temperli cam, 30 mm anotlu alüminyum çerçeve, IP68 bağlantı kutusu (3 bypass diyot), MC4 uyumlu konnektör. 1500 V sistem gerilimi, 2400 Pa rüzgâr ve 5400 Pa kar yükü dayanımı. Golf aracı tipi motor güneş paketimizin panelidir; tek başına da satılır.",
      features: ["460 W · 144 yarım hücre (half-cut) · çoklu busbar", "Modül verimi %23,42 · 0~+5 W güç toleransı", "Voc 51,90 V · Vmp 43,50 V · Isc 10,84 A · Imp 10,58 A", "2095 × 1039 × 30 mm · 25 kg · IP68 · 1500 V", "2400 Pa rüzgâr · 5400 Pa kar yükü · 25 mm dolu dayanımı", "Sıcaklık katsayısı Pmax −0,29 %/°C · çalışma −40…+85 °C"]
    },
    {
      // 240 W (12 Eki 2026): işletmenin gönderdiği paneller.docx fotoğrafı ve
      // 48 hücreli panelin künye ekranı esastır (776 × 1320 mm). Daha önce
      // yazılan 1575 × 705 mm'lik panelin değerleri BAŞKA bir panele aitti,
      // kaldırıldı. Hücre tipi künyede yok — "TOPCon"/"mono" YAZILMAZ.
      id: "panel-240w", ship: "panel-kucuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-240w.html",
      sku: "GES-PNL-240",
      img: "assets/img/products/panel-240w.webp",
      price: 132.11, currency: "USD",                     // ₺6.500 @ 49,2
      chips: ["🔆 240 W", "🔢 48 hücre", "⚖️ 8 kg"],
      for: "Mini elektrikli otomobiller ve küçük off-grid sistemler",
      name: "240 W Güneş Paneli (48 Hücre)",
      desc: "48 hücreli 240 W güneş paneli. Voc 36,12 V · Isc 8,15 A · Vmp 30,23 V · Imp 7,94 A; maksimum sistem gerilimi 1500 V. Ölçü 1320 × 776 × 30 mm, ağırlık 8 kg; CE ve IEC belgeli. Mini elektrikli otomobil güneş paketimizin panelidir; tek başına da satılır.",
      features: ["240 W · 48 hücre", "Voc 36,12 V · Vmp 30,23 V · Isc 8,15 A · Imp 7,94 A", "1320 × 776 × 30 mm · 8 kg · 1500 V", "CE · IEC belgeli"]
    },
    // Arçelik 540 W: elimizde ÜRETİCİ KÜNYESİ YOK — güç, sınıf ve marka dışında
    // teknik değer YAZILMAZ. Künye gelirse buradan genişlet.
    {
      id: "panel-arcelik-540w", ship: "panel-buyuk", icon: "🔆", tag: "Panel", group: "panel",
      url: "panel-arcelik-540w.html",
      sku: "GES-PNL-540", brand: "Arçelik",
      img: "assets/img/products/panel-arcelik-540w.webp",
      price: 203.25, currency: "USD",                     // ₺10.000 @ 49,2
      chips: ["🔆 540 W", "🏷️ A sınıf", "🇹🇷 Arçelik"],
      for: "Çatı ve arazi kurulumları, yerli marka tercih edenler",
      name: "Arçelik 540 W Güneş Paneli",
      desc: "Arçelik marka 540 W A sınıf monokristal güneş paneli. Yetkili tedarik, orijinal ürün; çatı ve arazi tipi kurulumlar için uygundur. Ayrıntılı teknik künye ve palet bazında toptan sevkiyat için bize ulaşın.",
      features: ["540 W · A sınıf monokristal", "Arçelik — yetkili tedarik, orijinal ürün", "Çatı ve arazi tipi kurulumlara uygun", "Palet bazında toptan sevkiyat mümkün"]
    },

    // —— Enerji depolama —— group:"storage" yalnız online-satis.html kataloğunda
    // listelenir (urunler.html GROUPS listesinde yoktur).
    {
      id: "aku-titanx-51v-102ah", ship: "aku-51v", icon: "🔋", tag: "Enerji Depolama", group: "storage",
      url: "aku-titanx-51v-102ah.html",
      sku: "GES-AKU-102", brand: "TitanX",
      img: "assets/img/products/aku-titanx-51v-102ah.webp",
      price: 1491.3, currency: "USD",                     // ₺73.400 (eski ₺73.372) @ 49,2
      chips: ["🔋 5,22 kWh", "⚡ 51,2 V · 102 Ah", "♻️ 6000+ çevrim"],
      for: "Ev ve işyeri enerji depolama, off-grid ve yedek güç",
      name: "TitanX 51,2 V 102 Ah LiFePO₄ Akü",
      desc: "51,2 V 102 Ah (5,22 kWh) LiFePO₄ enerji depolama aküsü. 16S1P prizmatik hücre yapısı, dahili akıllı BMS ile aşırı şarj/deşarj, aşırı akım, kısa devre ve sıcaklık koruması. 100 A sürekli deşarj, 150 A tepe (5 sn); 6000+ çevrim ömrü (%80 DoD). CAN/RS485 ve Bluetooth veya WiFi haberleşme; 16 adede kadar paralel bağlanabilir. Ağırlık 37 kg, ölçü 560 × 150 × 380 mm, IP20, M8 terminal, 2 yıl garanti.",
      features: ["51,2 V · 102 Ah · 5,22 kWh · LiFePO₄ (16S1P prizmatik)", "Dahili akıllı BMS — aşırı şarj/deşarj, kısa devre, sıcaklık koruması", "100 A sürekli deşarj · 150 A tepe (5 sn) · 100 A şarj", "6000+ çevrim ömrü (%80 DoD, 25 °C) · 2 yıl garanti", "CAN / RS485 · Bluetooth veya WiFi · 16 adede kadar paralel", "37 kg · 560 × 150 × 380 mm · IP20 · M8 terminal"]
    },

    // —— Şarj kontrol ve DC-DC cihazları (Havensis) —— group:"charge" YALNIZ
    // online-satis.html kataloğunda listelenir (urunler.html GROUPS'ta yok).
    // KAYNAK: Havensis 02/2026 GENEL FİYAT LİSTESİ (PDF; teklif 01.02.2026,
    // geçerlilik 30.05.2026), sıra no 12 · 15 · 17 · 24 · 26 · 27 · 31.
    // Teknik değerler YALNIZ listedeki maddelerdir; listede olmayan değer
    // (garanti, ağırlık, IP sınıfı…) YAZILMAZ.
    // FİYAT: liste USD ve "Fiyatlarımıza KDV dahil değildir" der. İşletme
    // kararı (29 Eyl 2026): liste AYNEN uygulanır, yalnız %20 KDV eklenir
    // (100 USD → 120 USD); sitede KDV DAHİL gösterilir → `price` = liste ×
    // 1,20. Kâr payı EKLENMEZ. ₺ karşılığı config.usdTry ile hesaplanır.
    // Liste değişince yalnız bu satırlar güncellenir (yanında liste fiyatı).
    // MARKA: Havensis gerçek üreticidir — fotoğraftaki logo SİLİNMEZ (UNV
    // kuralı). Görseller: kaynak/havensis-*.png → tools/foto-hazirla.py.
    // ÜRÜN SAYFALARI (url): tools/havensis-sayfalar.py üretir — sayfaları
    // elle düzenleme; metni betikte değiştir, --uygula ile çalıştır.
    {
      id: "havensis-s30amps", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "havensis-mppt-30a.html", sku: "S30AMPS", brand: "Havensis",
      img: "assets/img/products/havensis-s30amps.webp",
      price: 129.22, currency: "USD",       // fatura maliyeti ₺3.924 × 1,35 (kâr %35) × 1,20 KDV = ₺6.350 (liste 108 USD, sıra 12)
      chips: ["⚡ 12/24 V · 30 A", "☀️ 100 V · 1200 W panel", "📟 LCD ekran"],
      for: "12/24 V akülü güneş sistemleri · 1200 W panele kadar",
      name: "Havensis Solar-30AMPS MPPT Şarj Kontrol Cihazı 12/24 V 30 A",
      desc: "Havensis Solar-MPS serisi MPPT şarj kontrol cihazı (Solar-30AMPS – 100|30). 12/24 V akü şarjı, 30 A şarj akımı ve 20 A yük çıkışı. Gelişmiş MPPT algoritmasıyla %98 dönüştürücü ve %99,6 MPP izleme verimi; 100 V'a kadar panel girişi, 1200 W'a kadar panel bağlantısı. LCD ekran ve LED durum göstergesi, tüm parametreler ayarlanabilir, gece-gündüz ve zaman ayarı fonksiyonu; panelden beslenerek aküsüz de çalışabilir. Cihaz boyutu 159 × 210 × 70 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 30 A şarj · 20 A yük çıkışı", "Gelişmiş MPPT · %98 dönüştürücü, %99,6 MPP izleme verimi", "Maks. 100 V panel girişi · 1200 W'a kadar panel", "LCD ekran ve LED durum göstergesi · tüm parametreler ayarlanabilir", "Gece-gündüz ve zaman ayarı · aküsüz çalışabilir", "159 × 210 × 70 mm · yerli üretim"]
    },
    {
      id: "havensis-s40amps", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "havensis-mppt-40a.html", sku: "S40AMPS", brand: "Havensis",
      img: "assets/img/products/havensis-s40amps.webp",
      price: 147.44, currency: "USD",       // maliyet ₺4.478 × 1,35 × 1,20 = ₺7.250 (liste 120 USD, sıra 13; fatura 3 Kas 2026)
      chips: ["⚡ 12/24 V · 40 A", "☀️ 100 V · 1500 W panel", "📟 LCD ekran"],
      for: "12/24 V akülü güneş sistemleri · 1500 W panele kadar",
      name: "Havensis Solar-40AMPS MPPT Şarj Kontrol Cihazı 12/24 V 40 A",
      desc: "Havensis Solar-MPS serisi MPPT şarj kontrol cihazı (Solar-40AMPS – 100|40). 12/24 V akü şarjı, 40 A şarj akımı ve 20 A yük çıkışı. Gelişmiş MPPT algoritmasıyla %98 dönüştürücü ve %99,6 MPP izleme verimi; 100 V'a kadar panel girişi, 1500 W'a kadar panel bağlantısı. LCD ekran ve LED durum göstergesi, tüm parametreler ayarlanabilir, gece-gündüz ve zaman ayarı fonksiyonu; panelden beslenerek aküsüz de çalışabilir. Cihaz boyutu 162 × 210 × 77 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 40 A şarj · 20 A yük çıkışı", "Gelişmiş MPPT · %98 dönüştürücü, %99,6 MPP izleme verimi", "Maks. 100 V panel girişi · 1500 W'a kadar panel", "LCD ekran ve LED durum göstergesi · tüm parametreler ayarlanabilir", "Gece-gündüz ve zaman ayarı · aküsüz çalışabilir", "162 × 210 × 77 mm · yerli üretim"]
    },
    {
      id: "havensis-s60amps100", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "havensis-mppt-60a.html", sku: "S60AMPS100", brand: "Havensis",
      img: "assets/img/products/havensis-s60amps100.webp",
      price: 241.87, currency: "USD",       // maliyet ₺7.346 × 1,35 × 1,20 = ₺11.900 (liste 200 USD, sıra 15)
      chips: ["⚡ 12/24 V · 60 A", "☀️ 100 V · 2500 W panel", "📟 LCD ekran"],
      for: "12/24 V akülü güneş sistemleri · 2500 W panele kadar",
      name: "Havensis Solar-60AMPS-100 MPPT Şarj Kontrol Cihazı 12/24 V 60 A",
      desc: "Havensis Solar-MPS serisi MPPT şarj kontrol cihazı (Solar-60AMPS-100 – 100|60). 12/24 V akü şarjı, 60 A şarj akımı ve 20 A yük çıkışı. Gelişmiş MPPT algoritmasıyla %98 dönüştürücü ve %99,6 MPP izleme verimi; 100 V'a kadar panel girişi, 2500 W'a kadar panel bağlantısı. LCD ekran ve LED durum göstergesi, tüm parametreler ayarlanabilir, gece-gündüz ve zaman ayarı fonksiyonu; panelden beslenerek aküsüz de çalışabilir. Cihaz boyutu 197,2 × 224 × 80 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 60 A şarj · 20 A yük çıkışı", "Gelişmiş MPPT · %98 dönüştürücü, %99,6 MPP izleme verimi", "Maks. 100 V panel girişi · 2500 W'a kadar panel", "LCD ekran ve LED durum göstergesi · tüm parametreler ayarlanabilir", "Gece-gündüz ve zaman ayarı · aküsüz çalışabilir", "197,2 × 224 × 80 mm · yerli üretim"]
    },
    {
      id: "havensis-s60amps150", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "havensis-mppt-60a-150v.html", sku: "S60AMPS", brand: "Havensis",
      img: "assets/img/products/havensis-s60amps150.webp",
      price: 330, currency: "USD",          // liste 275 USD + %20 KDV (sıra 17)
      chips: ["⚡ 12–48 V · 60 A", "☀️ 150 V · 5000 W panel", "📟 LCD ekran"],
      for: "12/24/36/48 V akülü güneş sistemleri · 5000 W panele kadar",
      name: "Havensis Solar-60AMPS 150|60 MPPT Şarj Kontrol Cihazı 12/24/36/48 V 60 A",
      desc: "Havensis Solar-MPS serisi MPPT şarj kontrol cihazı (Solar-60AMPS – 150|60). 12/24/36/48 V akü şarjı ve 60 A şarj akımı. Gelişmiş MPPT algoritmasıyla %97,5 dönüştürücü ve %99,6 MPP izleme verimi; 150 V'a kadar panel girişi, 5000 W'a kadar panel bağlantısı. LCD ekran ve LED durum göstergesi, tüm parametreler ayarlanabilir; panelden beslenerek aküsüz de çalışabilir. Cihaz boyutu 280 × 235 × 100 mm. Yerli üretim.",
      features: ["12/24/36/48 V akü şarjı · 60 A şarj akımı", "Gelişmiş MPPT · %97,5 dönüştürücü, %99,6 MPP izleme verimi", "Maks. 150 V panel girişi · 5000 W'a kadar panel", "LCD ekran ve LED durum göstergesi · tüm parametreler ayarlanabilir", "Panelden beslenir, aküsüz çalışabilir", "280 × 235 × 100 mm · yerli üretim"]
    },
    {
      id: "havensis-dcdc-1224-30", ship: "cihaz", icon: "🔋", tag: "DC-DC Şarj", group: "charge",
      url: "havensis-dcdc-30a.html", sku: "DCDC-1224-30", brand: "Havensis",
      img: "assets/img/products/havensis-dcdc-1224.webp",
      price: 198.8, currency: "USD",        // maliyet ₺6.038 × 1,35 × 1,20 = ₺9.800 (liste 165 USD, sıra 24)
      chips: ["🔋 12/24 V · 30 A", "🚐 Alternatörden şarj", "⚙️ %96,4 verim"],
      for: "Karavan: alternatörden yaşam aküsüne şarj · 12/24 V",
      name: "Havensis DCDC-1224 Tek Yönlü DC-DC Akü Şarj Cihazı 12/24 V 30 A",
      desc: "Havensis tek yönlü DC-DC akü şarj cihazı (DCDC-1224, 30 A). Alternatörden akü şarj cihazıdır; 12-12, 12-24, 24-12 ve 24-24 V şarj yapabilir. Karavanlar için özel tasarlanmıştır. 30 A şarj akımı, %96,4 dönüştürücü verimi, 10–35 V giriş ve 12–32 V çıkış gerilimi. Tüm parametreler ekranla programlanabilir; LED durum göstergesi, dijital ekran bağlantısı ve 5 m uzatma kablosu, ters akım koruması (motor kapalı tanıma). Cihaz boyutu 158 × 210 × 60 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 30 A şarj akımı", "Alternatörden akü şarjı · 12-12, 12-24, 24-12, 24-24 V", "%96,4 dönüştürücü verimi · 10–35 V giriş, 12–32 V çıkış", "Tüm parametreler ekranla programlanabilir · LED durum göstergesi", "Dijital ekran bağlantısı ve 5 m uzatma kablosu", "Ters akım koruması (motor kapalı tanıma) · 158 × 210 × 60 mm"]
    },
    {
      id: "havensis-dcdc-1224-40", ship: "cihaz", icon: "🔋", tag: "DC-DC Şarj", group: "charge",
      url: "havensis-dcdc-40a.html", sku: "DCDC-1224-40", brand: "Havensis",
      img: "assets/img/products/havensis-dcdc-1224.webp",
      price: 241.87, currency: "USD",       // maliyet ₺7.346 × 1,35 × 1,20 = ₺11.900 (liste 200 USD, sıra 26)
      chips: ["🔋 12/24 V · 40 A", "🚐 Alternatörden şarj", "⚙️ %96,4 verim"],
      for: "Karavan: alternatörden yaşam aküsüne şarj · 12/24 V",
      name: "Havensis DCDC-1224 Tek Yönlü DC-DC Akü Şarj Cihazı 12/24 V 40 A",
      desc: "Havensis tek yönlü DC-DC akü şarj cihazı (DCDC-1224, 40 A). Alternatörden akü şarj cihazıdır; 12-12, 12-24, 24-12 ve 24-24 V şarj yapabilir. Karavanlar için özel tasarlanmıştır. 40 A şarj akımı, %96,4 dönüştürücü verimi, 10–35 V giriş ve 12–32 V çıkış gerilimi. Tüm parametreler ekranla programlanabilir; LED durum göstergesi, dijital ekran bağlantısı ve 5 m uzatma kablosu, ters akım koruması (motor kapalı tanıma). Cihaz boyutu 162 × 210 × 70 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 40 A şarj akımı", "Alternatörden akü şarjı · 12-12, 12-24, 24-12, 24-24 V", "%96,4 dönüştürücü verimi · 10–35 V giriş, 12–32 V çıkış", "Tüm parametreler ekranla programlanabilir · LED durum göstergesi", "Dijital ekran bağlantısı ve 5 m uzatma kablosu", "Ters akım koruması (motor kapalı tanıma) · 162 × 210 × 70 mm"]
    },
    {
      id: "havensis-dcdc-1224b-40", ship: "cihaz", icon: "🔋", tag: "DC-DC Şarj", group: "charge",
      url: "havensis-dcdc-40a-cift-yonlu.html", sku: "DCDC-1224B-40", brand: "Havensis",
      img: "assets/img/products/havensis-dcdc-1224b.webp",
      price: 276.66, currency: "USD",       // maliyet ₺8.402 × 1,35 × 1,20 = ₺13.600 (liste 230 USD, sıra 27)
      chips: ["🔋 12/24 V · 40 A", "🔁 Çift yönlü · 10 A takviye", "⚙️ %96,4 verim"],
      for: "Karavan: çift yönlü akü şarjı (takviye modu) · 12/24 V",
      name: "Havensis DCDC-1224B Çift Yönlü DC-DC Akü Şarj Cihazı 12/24 V 40 A",
      desc: "Havensis çift yönlü DC-DC akü şarj cihazı (DCDC-1224B, 40 A). Çift yönlü akü şarjı yapabilir (takviye modu): 40 A şarj akımı ve 10 A takviye şarj akımı. 12-12, 12-24, 24-12 ve 24-24 V şarj yapabilir; karavanlar için özel tasarlanmıştır. %96,4 dönüştürücü verimi, 10–35 V giriş ve 12–32 V çıkış gerilimi. Tüm parametreler ekranla programlanabilir; dijital ekran bağlantısı ve 5 m uzatma kablosu, ters akım koruması (motor kapalı tanıma). Cihaz boyutu 162 × 210 × 70 mm. Yerli üretim.",
      features: ["12/24 V akü şarjı · 40 A şarj · 10 A takviye şarj akımı", "Çift yönlü akü şarjı (takviye modu) · 12-12, 12-24, 24-12, 24-24 V", "%96,4 dönüştürücü verimi · 10–35 V giriş, 12–32 V çıkış", "Tüm parametreler ekranla programlanabilir", "Dijital ekran bağlantısı ve 5 m uzatma kablosu", "Ters akım koruması (motor kapalı tanıma) · 162 × 210 × 70 mm"]
    },
    {
      id: "havensis-dcdc-2448", ship: "cihaz", icon: "🔋", tag: "DC-DC Şarj", group: "charge",
      url: "havensis-boost-dcdc-2448.html", sku: "DCDC-2472-20", brand: "Havensis",
      img: "assets/img/products/havensis-dcdc-2448.webp",
      price: 168, currency: "USD",          // liste 140 USD + %20 KDV (sıra 31)
      chips: ["🔋 36/48/60/72 V akü", "⚡ 12/24 V giriş · 15 A şarj", "⚙️ %95 verim"],
      for: "12/24 V girişten 36–72 V aküye şarj · karavan ve tekne",
      name: "Havensis BOOST DCDC-2448 DC-DC Akü Şarj Cihazı 36/48/60/72 V",
      desc: "Havensis BOOST DCDC-2448 yükseltici DC-DC akü şarj cihazı. 12/24 V girişle 36/48/60/72 V akü şarjı yapar: 12–32 V giriş gerilimi, en fazla 20 A giriş ve 15 A şarj akımı, %95 dönüştürücü verimi. Karavan ve tekneler için özel tasarlanmıştır. Dijital ekran bağlantısı ve 5 m uzatma kablosu, gelişmiş koruma devreleri; dahili Bluetooth desteği isteğe bağlıdır (siparişte belirtin). Cihaz boyutu 162 × 210 × 70 mm. Yerli üretim.",
      features: ["12/24 V girişle 36/48/60/72 V akü şarjı", "12–32 V giriş · maks. 20 A giriş, 15 A şarj akımı", "%95 dönüştürücü verimi · gelişmiş koruma devreleri", "Dijital ekran bağlantısı ve 5 m uzatma kablosu", "İsteğe bağlı dahili Bluetooth (siparişte belirtin)", "162 × 210 × 70 mm · yerli üretim"]
    },
    {
      id: "havensis-dcdc-2448-40", ship: "cihaz", icon: "🔋", tag: "DC-DC Şarj", group: "charge",
      url: "havensis-boost-dcdc-2448-40a.html", sku: "DCDC-2448-40", brand: "Havensis",
      img: "assets/img/products/havensis-dcdc-2448.webp",   // listede 20 A ve 40 A model aynı gövde/fotoğraf
      price: 207.08, currency: "USD",       // maliyet ₺6.289 × 1,35 × 1,20 = ₺10.200 (liste 170 USD, sıra 32; fatura 3 Kas 2026)
      chips: ["🔋 36/48 V akü", "⚡ 12/24 V giriş · 20 A şarj", "⚙️ %95 verim"],
      for: "12/24 V girişten 36/48 V aküye şarj · karavan ve tekne",
      name: "Havensis BOOST DCDC-2448 DC-DC Akü Şarj Cihazı 36/48 V 40 A",
      desc: "Havensis BOOST DCDC-2448 (40 A) yükseltici DC-DC akü şarj cihazı. 12/24 V girişle 36/48 V akü şarjı yapar: 12–32 V giriş gerilimi, en fazla 40 A giriş ve 20 A şarj akımı, %95 dönüştürücü verimi. Karavan ve tekneler için özel tasarlanmıştır. Dijital ekran bağlantısı ve 5 m uzatma kablosu, gelişmiş koruma devreleri; dahili Bluetooth desteği isteğe bağlıdır (siparişte belirtin). Cihaz boyutu 162 × 210 × 70 mm. Yerli üretim.",
      features: ["12/24 V girişle 36/48 V akü şarjı", "12–32 V giriş · maks. 40 A giriş, 20 A şarj akımı", "%95 dönüştürücü verimi · gelişmiş koruma devreleri", "Dijital ekran bağlantısı ve 5 m uzatma kablosu", "İsteğe bağlı dahili Bluetooth (siparişte belirtin)", "162 × 210 × 70 mm · yerli üretim"]
    },

    // —— Lexron şarj kontrol cihazları —— GES Marketim kataloğundan (gesmarketim1
    // data/catalog.json, 10.08.2026 Lexron listesi) aktarıldı, 5 Eki 2026.
    // price = GES Marketim'in KDV dahil saleUsd'si × 1,10 (6 Eki 2026, sahibin
    // kararı: gespaenerji'de %10 üstü fiyat).
    // Tedarikçi adı ve maliyet AKTARILMAZ. Akü gerilimleri ürün görselindeki
    // üretici etiketinden; panel girişi, yük çıkışı, koruma gibi değerler elimizde
    // YOK — yazılmaz, "bize yazın" denir (Havensis kuralı). Detay sayfaları
    // lexron-*.html: tools/lexron-sayfalar.py ÜRETİR (12 Eki 2026). 10 A PWM stokta olmadığı için alınmadı.
    {
      id: "lexron-pwm-20a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-pwm-20a.html",
      sku: "GM-20APWMSARJKONT", brand: "Lexron",
      img: "assets/img/products/lexron-pwm-20a.webp",
      price: 14.77, currency: "USD",
      chips: ["⚡ 12/24 V · 20 A", "🔆 PWM"],
      for: "12/24 V akülü küçük güneş sistemleri",
      name: "Lexron 20 A PWM Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron PWM güneş şarj kontrol cihazı: 12/24 V akü sistemlerinde panelden aküye şarjı düzenler ve aküyü aşırı şarja karşı korur. PWM teknolojisi, panel gerilimi akü gerilimine yakın küçük sistemler (bağ evi, aydınlatma, kamera) için ekonomik bir çözümdür. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "PWM şarj teknolojisi", "Ekonomik küçük sistem çözümü", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-pwm-30a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-pwm-30a.html",
      sku: "GM-30APWMSARJKONT", brand: "Lexron",
      img: "assets/img/products/lexron-pwm-30a.webp",
      price: 16.58, currency: "USD",
      chips: ["⚡ 12/24 V · 30 A", "🔆 PWM"],
      for: "12/24 V akülü küçük güneş sistemleri",
      name: "Lexron 30 A PWM Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron PWM güneş şarj kontrol cihazı: 12/24 V akü sistemlerinde panelden aküye şarjı düzenler ve aküyü aşırı şarja karşı korur. PWM teknolojisi, panel gerilimi akü gerilimine yakın küçük sistemler (bağ evi, aydınlatma, kamera) için ekonomik bir çözümdür. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "PWM şarj teknolojisi", "Ekonomik küçük sistem çözümü", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-pwm-40a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-pwm-40a.html",
      sku: "GM-40APWMSARJKONT", brand: "Lexron",
      img: "assets/img/products/lexron-pwm-40a.webp",
      price: 21.34, currency: "USD",
      chips: ["⚡ 12/24 V · 40 A", "🔆 PWM"],
      for: "12/24 V akülü küçük güneş sistemleri",
      name: "Lexron 40 A PWM Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron PWM güneş şarj kontrol cihazı: 12/24 V akü sistemlerinde panelden aküye şarjı düzenler ve aküyü aşırı şarja karşı korur. PWM teknolojisi, panel gerilimi akü gerilimine yakın küçük sistemler (bağ evi, aydınlatma, kamera) için ekonomik bir çözümdür. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "PWM şarj teknolojisi", "Ekonomik küçük sistem çözümü", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-pwm-60a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-pwm-60a.html",
      sku: "GM-60APWMSARJKONT", brand: "Lexron",
      img: "assets/img/products/lexron-pwm-60a.webp",
      price: 44.31, currency: "USD",
      chips: ["⚡ 12/24/48 V · 60 A", "🔆 PWM"],
      for: "12/24/48 V akülü güneş sistemleri",
      name: "Lexron 60 A PWM Şarj Kontrol Cihazı 12/24/48 V",
      desc: "Lexron PWM güneş şarj kontrol cihazı: 12/24/48 V akü sistemlerinde panelden aküye şarjı düzenler ve aküyü aşırı şarja karşı korur. 60 A şarj akımıyla daha büyük panel gücüne sahip PWM sistemler içindir. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24/48 V akü sistemleri", "PWM şarj teknolojisi", "60 A şarj akımı", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-mppt-20a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-mppt-20a.html",
      sku: "GM-20AMPPTSARJKON", brand: "Lexron",
      img: "assets/img/products/lexron-mppt-20a.webp",
      price: 64, currency: "USD",
      chips: ["⚡ 12/24 V · 20 A", "🔆 MPPT"],
      for: "12/24 V akülü güneş sistemleri · yüksek verim",
      name: "Lexron 20 A MPPT Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron MPPT güneş şarj kontrol cihazı: panelin maksimum güç noktasını izler; panel gerilimi akü geriliminden yüksek olduğunda PWM'e göre aküye daha fazla enerji aktarır. 12/24 V akü sistemleri için uygundur. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "MPPT şarj teknolojisi", "PWM'e göre daha yüksek verim", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-mppt-30a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-mppt-30a.html",
      sku: "GM-30AMPPTSARJKON", brand: "Lexron",
      img: "assets/img/products/lexron-mppt-30a.webp",
      price: 70.57, currency: "USD",
      chips: ["⚡ 12/24 V · 30 A", "🔆 MPPT"],
      for: "12/24 V akülü güneş sistemleri · yüksek verim",
      name: "Lexron 30 A MPPT Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron MPPT güneş şarj kontrol cihazı: panelin maksimum güç noktasını izler; panel gerilimi akü geriliminden yüksek olduğunda PWM'e göre aküye daha fazla enerji aktarır. 12/24 V akü sistemleri için uygundur. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "MPPT şarj teknolojisi", "PWM'e göre daha yüksek verim", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-mppt-40a", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-mppt-40a.html",
      sku: "GM-40AMPPTSARJKON", brand: "Lexron",
      img: "assets/img/products/lexron-mppt-40a.webp",
      price: 77.14, currency: "USD",
      chips: ["⚡ 12/24 V · 40 A", "🔆 MPPT"],
      for: "12/24 V akülü güneş sistemleri · yüksek verim",
      name: "Lexron 40 A MPPT Şarj Kontrol Cihazı 12/24 V",
      desc: "Lexron MPPT güneş şarj kontrol cihazı: panelin maksimum güç noktasını izler; panel gerilimi akü geriliminden yüksek olduğunda PWM'e göre aküye daha fazla enerji aktarır. 12/24 V akü sistemleri için uygundur. Panel giriş gerilimi ve yük çıkışı gibi ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24 V akü sistemleri", "MPPT şarj teknolojisi", "PWM'e göre daha yüksek verim", "Teknik künye için bize yazın"]
    },
    {
      id: "lexron-mppt-80a-hv", ship: "cihaz", icon: "☀️", tag: "Şarj Kontrol", group: "charge",
      url: "lexron-mppt-80a-hv.html",
      sku: "GM-80AHV15230VMPP", brand: "Lexron",
      img: "assets/img/products/lexron-mppt-80a-hv.webp",
      price: 205.14, currency: "USD",
      chips: ["⚡ 12/24/36/48 V · 80 A", "🔆 MPPT · HV"],
      for: "12/24/36/48 V akülü büyük güneş sistemleri",
      name: "Lexron 80 A HV (15~230 V) MPPT Şarj Kontrol Cihazı 12/24/36/48 V",
      desc: "Lexron 80 A HV (15~230 V) MPPT güneş şarj kontrol cihazı: 12/24/36/48 V akü sistemleri için yüksek akımlı MPPT modeli. MPPT teknolojisi panelin maksimum güç noktasını izleyerek enerjiyi aküye verimli aktarır. Ayrıntılı teknik değerler için bize yazın; üreticiden teyit edelim.",
      features: ["12/24/36/48 V akü sistemleri", "80 A şarj akımı", "MPPT şarj teknolojisi", "Teknik künye için bize yazın"]
    },

    // —— Bağlantı malzemeleri —— elektrikli motor paketlerinin (evSets)
    // tamamlayıcı kalemleri. group:"cable" YALNIZ online-satis.html
    // kataloğunda listelenir; urunler.html paket vitrininde ÇIKMAZ.
    // Fotoğraflar: ham kaynak assets/img/products/kaynak/<id>.png →
    // `tools/foto-hazirla.py` (880×660 beyaz tuval). Görselli oldukları için
    // Merchant Center akışına GİRERLER; kendi sayfaları olmadığından iniş
    // sayfası online-satis.html'dir.
    {
      // KESİT (mm2) ürün ADINDA ve çiplerde YAZILMAZ: stok durumuna göre
      // 4 mm2 ya da 6 mm2 geliyor, ikisi de bu sistemler için uygun.
      // Belirli bir kesit yazmak teslimatla çelişirdi; durum açıklamada
      // olduğu gibi söylenir.
      id: "kablo-solar-5m", ship: "kucuk", icon: "🔌", tag: "Kablo", group: "cable",
      url: "kablo-solar-5m.html",
      sku: "GES-KBL-5M",
      img: "assets/img/products/kablo-solar-5m.webp",
      price: 20.33, currency: "USD",                      // ₺1.000 @ 49,2
      chips: ["📏 5 m + 5 m", "⚫🔴 Siyah + kırmızı", "☀️ Solar kablo"],
      for: "Panel ile şarj kontrol cihazı arası bağlantı",
      name: "Solar Kablo Takımı (5 m Siyah + 5 m Kırmızı)",
      desc: "Güneş paneli ile şarj kontrol cihazı arasındaki bağlantı için 5 metre siyah + 5 metre kırmızı solar kablo takımı. Kesit stok durumuna göre 4 mm2 veya 6 mm2 gelir; bu sistemlerde ikisi de uygundur. Elektrikli motor güneş paketlerinin standart kalemidir.",
      features: ["5 m siyah + 5 m kırmızı solar kablo", "Panel – şarj kontrol cihazı bağlantısı", "Elektrikli motor güneş paketlerine dahildir"]
    },
    // —— Elektrikli motor hazır paketleri —— katalogda AYRI ÜRÜN olarak
    // listelenir ve kendi detay sayfaları vardır; müşteriye tek başına bir
    // adres gönderilebilsin diye. `parts` paketin içeriğidir (sayfadaki
    // "Pakete dahil olanlar" ve katalog kartı bundan çizilir).
    // FİYAT TUTARLILIĞI: build.js `parts` toplamını `price` ile karşılaştırır
    // ve tutmazsa UYARIR — bir kalemin fiyatı değişip paket fiyatı
    // güncellenmeden kalmasın.
    {
      id: "set-yolcu", ship: "panel-kucuk", icon: "🛺", tag: "Hazır Paket", group: "evset",
      url: "paket-motor-yolcu.html",
      sku: "GES-SET-YOLCU",
      img: "assets/img/products/ev/motor-yolcu.webp",
      price: 300.81, currency: "USD",                     // ₺14.800 @ 49,2 (26 Eki 2026: 285 W stokta yok → 240 W)
      parts: ["panel-240w", "boost-mppt", "kablo-solar-5m", "mc4-set"],
      chips: ["🔆 240 W panel", "🔌 BOOST MPPT 24–72 V", "🧰 Kablo + MC4 dahil"],
      for: "Kabinli, 2–4 kişilik yolcu triportörleri — çatı alanı dar",
      name: "Yolcu Kabinli Motor Güneş Paketi — 240 W",
      desc: "Kabinli elektrikli yolcu triportörünü güneşle şarj etmek için hazırlanmış komple paket: 240 W (48 hücre) güneş paneli, BOOST MPPT 24–72 V şarj kontrol cihazı, 5 m siyah + 5 m kırmızı solar kablo ve MC4 konnektör takımı. Dar çatı alanına sığan panel gücü seçilmiştir; hangi parçanın uyduğunu araştırmanıza gerek kalmaz.",
      features: ["240 W güneş paneli (1320 × 776 mm, dar çatıya uygun)", "BOOST MPPT 24–72 V şarj kontrol cihazı — tüm akü tipleriyle", "5 m siyah + 5 m kırmızı solar kablo", "MC4 konnektör takımı (erkek + dişi)", "Panel, cihaz ve kablolama birbiriyle uyumlu seçilmiştir"]
    },
    {
      id: "set-kargo", ship: "panel-buyuk", icon: "🚚", tag: "Hazır Paket", group: "evset",
      url: "paket-motor-kargo.html",
      sku: "GES-SET-KARGO",
      img: "assets/img/products/ev/motor-kargo.webp",
      price: 345.53, currency: "USD",                     // ₺17.000 @ 49,2 (21 Eki 2026: 655 W → 700 W)
      parts: ["panel-700w", "boost-mppt", "kablo-solar-5m", "mc4-set"],
      chips: ["🔆 700 W bifacial TOPCon panel", "🔌 BOOST MPPT 24–72 V", "🧰 Kablo + MC4 dahil"],
      for: "Açık kasa veya tenteli yük triportörleri — çatı alanı geniş",
      name: "Kargo Kasalı Motor Güneş Paketi — 700 W",
      desc: "Kargo kasalı elektrikli triportörü güneşle şarj etmek için hazırlanmış komple paket: 700 W bifacial (çift yüzlü) N-type TOPCon güneş paneli (ön yüz 610 Wp), BOOST MPPT 24–72 V şarj kontrol cihazı, 5 m siyah + 5 m kırmızı solar kablo ve MC4 konnektör takımı. Geniş kasa/tente çatısının kaldırabileceği en verimli panel gücü seçilmiştir.",
      features: ["700 W bifacial TOPCon güneş paneli (ön yüz 610 Wp, geniş çatı için)", "BOOST MPPT 24–72 V şarj kontrol cihazı — tüm akü tipleriyle", "5 m siyah + 5 m kırmızı solar kablo", "MC4 konnektör takımı (erkek + dişi)", "Panel, cihaz ve kablolama birbiriyle uyumlu seçilmiştir"]
    },

    // 3. ve 4. paketler (9 Eki 2026, elektrikli_motor.docx): belgedeki
    // toplamlar MC4'süzdür (₺16.200 / ₺14.700); 1. ve 2. paketlerdeki gibi
    // MC4 takımı (₺100) eklendi → ₺16.300 / ₺14.800.
    {
      id: "set-golf", ship: "panel-buyuk", icon: "🚙", tag: "Hazır Paket", group: "evset",
      url: "paket-motor-golf.html",
      sku: "GES-SET-GOLF",
      img: "assets/img/products/ev/motor-golf.webp",
      price: 331.3, currency: "USD",                      // ₺16.300 @ 49,2
      parts: ["panel-460w", "boost-mppt", "kablo-solar-5m", "mc4-set"],
      chips: ["🔆 460 W half-cut panel", "🔌 BOOST MPPT 24–72 V", "🧰 Kablo + MC4 dahil"],
      for: "Tavanlı, golf aracı tipi elektrikli yolcu araçları",
      name: "Golf Aracı Tipi Motor Güneş Paketi — 460 W",
      desc: "Tavanlı, golf aracı tipi elektrikli yolcu aracını güneşle şarj etmek için hazırlanmış komple paket: 460 W yarım hücre (half-cut) monokristal güneş paneli, BOOST MPPT 24–72 V şarj kontrol cihazı, 5 m siyah + 5 m kırmızı solar kablo ve MC4 konnektör takımı. Panel, bu araçların düz tavanına göre seçilmiştir; hangi parçanın uyduğunu araştırmanıza gerek kalmaz.",
      features: ["460 W yarım hücre (half-cut) monokristal güneş paneli", "BOOST MPPT 24–72 V şarj kontrol cihazı — tüm akü tipleriyle", "5 m siyah + 5 m kırmızı solar kablo", "MC4 konnektör takımı (erkek + dişi)", "Panel, cihaz ve kablolama birbiriyle uyumlu seçilmiştir"]
    },
    {
      id: "set-mini", ship: "panel-kucuk", icon: "🚗", tag: "Hazır Paket", group: "evset",
      url: "paket-motor-mini.html",
      sku: "GES-SET-MINI",
      img: "assets/img/products/ev/motor-mini.webp",
      price: 300.81, currency: "USD",                     // ₺14.800 @ 49,2
      parts: ["panel-240w", "boost-mppt", "kablo-solar-5m", "mc4-set"],
      chips: ["🔆 240 W panel", "🔌 BOOST MPPT 24–72 V", "🧰 Kablo + MC4 dahil"],
      for: "Kapalı kabinli mini elektrikli otomobiller — tavan alanı küçük",
      name: "Mini Elektrikli Otomobil Güneş Paketi — 240 W",
      desc: "Kapalı kabinli mini elektrikli otomobili güneşle şarj etmek için hazırlanmış komple paket: 240 W (48 hücre) güneş paneli, BOOST MPPT 24–72 V şarj kontrol cihazı, 5 m siyah + 5 m kırmızı solar kablo ve MC4 konnektör takımı. Küçük tavan alanına göre panel gücü seçilmiştir; hangi parçanın uyduğunu araştırmanıza gerek kalmaz.",
      features: ["240 W güneş paneli (48 hücre, küçük tavana uygun)", "BOOST MPPT 24–72 V şarj kontrol cihazı — tüm akü tipleriyle", "5 m siyah + 5 m kırmızı solar kablo", "MC4 konnektör takımı (erkek + dişi)", "Panel, cihaz ve kablolama birbiriyle uyumlu seçilmiştir"]
    },

    {
      id: "mc4-set", ship: "kucuk", icon: "🔗", tag: "Konnektör", group: "cable",
      url: "mc4-set.html",
      sku: "GES-MC4-1",
      img: "assets/img/products/mc4-set.webp",
      price: 2.03, currency: "USD",                       // ₺100 @ 49,2
      chips: ["🔗 1 takım", "⚡ Erkek + dişi", "☀️ Panel bağlantısı"],
      for: "Panel kablosu ile solar kablonun birleştirilmesi",
      name: "MC4 Konnektör Takımı",
      desc: "Güneş paneli çıkış kablosu ile solar kabloyu birleştiren erkek-dişi MC4 konnektör takımı. Elektrikli motor güneş paketlerine 1 takım dahildir.",
      features: ["1 takım erkek + dişi MC4 konnektör", "Panel kablosu – solar kablo bağlantısı", "Elektrikli motor güneş paketlerine dahildir"]
    },

    // —— Aydınlatma —— Hero LED (16 Eki 2026, işletmenin gönderdiği
    // aydinlatma_2.rtf). Değerler üreticinin ürün afişlerinden; afişte
    // olmayan değer (duy tipi, akü kapasitesi, şarj süresi) YAZILMAZ.
    // HERO LED gerçek üretici markasıdır, fotoğraftaki logo SİLİNMEZ.
    // FİYAT: belgede ₺130 ve ₺1.215. ₺1.215, ≥₺1.000 tutarlar 50'ye
    // yuvarlandığı için yazılamaz; en yakın ₺1.200 seçildi.
    {
      id: "hero-led-ampul-10w", ship: "kucuk", icon: "💡", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-ampul-10w.html",
      sku: "HL-7020", brand: "Hero LED",
      img: "assets/img/products/hero-led-ampul-10w.webp",
      price: 2.64, currency: "USD",                       // ₺130 @ 49,2
      // %3 havale indirimi 50'ye yuvarlanınca ₺130'da sıfırlanıyor; rozet
      // "indirim" deyip indirim vermesin diye fiyat NET tutulur.
      noCartDiscount: true,
      chips: ["💡 10 W · 850 lm", "⚡ 12–60 V AC/DC", "⚪ 6500 K beyaz"],
      for: "Karavan, tekne, bağ evi ve akülü güneş sistemleri",
      name: "Hero LED 10 W 12 V DC LED Ampul (12–60 V AC/DC)",
      desc: "12–60 V AC/DC geniş gerilim aralığında çalışan 10 W LED ampul: 850 lümen, 6500 K beyaz ışık. 12 V ve 24 V akülü güneş sistemlerinde, karavanda, teknede ve bağ evinde doğrudan aküden çalışır. Ölçü 60 × 118 mm, çalışma sıcaklığı −20 ~ +55 °C, enerji sınıfı F (10 kWh/1000 saat); ultraviyole ışın içermez.",
      features: ["10 W · 850 lümen · 6500 K beyaz ışık", "12–60 V AC/DC geniş gerilim aralığı", "12 V / 24 V akü sistemlerinde doğrudan kullanım", "60 × 118 mm · −20 ~ +55 °C", "Enerji sınıfı F · 10 kWh/1000 saat · UV içermez"]
    },
    {
      id: "hero-led-solar-sokak-100w", ship: "kucuk", icon: "🌙", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-solar-sokak-100w.html",
      sku: "HL-5151", brand: "Hero LED",
      img: "assets/img/products/hero-led-solar-sokak-100w.webp",
      price: 24.7, currency: "USD",                       // ₺1.200 @ 49,2
      chips: ["☀️ Güneş panelli", "🚶 Hareket sensörü", "💧 IP65"],
      for: "Bahçe, sokak, site, otopark ve fabrika aydınlatması",
      name: "Hero LED 100 W Solar Sokak Armatürü (Sensörlü, Kumandalı)",
      desc: "Güneş paneliyle şarj olup gece çalışan 100 W solar sokak armatürü (HL-5151): elektrik hattı çekmeden aydınlatma sağlar. SMD LED, 6500 K beyaz ışık, hareket sensörüyle otomatik yanma, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Bahçe, sokak, site, otopark ve fabrika aydınlatması için.",
      features: ["Güneş panelli — elektrik hattı gerektirmez", "SMD LED · 6500 K beyaz ışık", "Hareket sensörüyle otomatik yanma", "Uzaktan kumanda", "IP65 suya dayanıklı · 30.000 saat ömür"]
    },

    // —— 5'Lİ ALIM FİYATLI Hero LED ürünleri (16 Eki 2026; aydinlatma.rtf,
    // aydinlatma3.rtf, aydin4.rtf, aydin5.rtf). Belgedeki fiyat 5 adet ve
    // üzeri alımın ADET fiyatıdır (`bulk`); tek alımda %10 fazlası (`price`).
    // Kural main.js pkgUnit(p, qty) ve server.js pkgListTL(p, cfg, qty)'de
    // AYNIDIR. Belge → site (yuvarlama): aplik ₺755 → ₺760 / tekli ₺830;
    // bahçe ₺705 → ₺710 / ₺780; 200 W ₺2.025 → ₺2.050 / ₺2.250;
    // 600 W ₺2.430 → ₺2.450 / ₺2.650.
    {
      id: "hero-led-aplik-50w", ship: "kucuk", icon: "🏮", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-aplik-50w.html",
      sku: "HL-5181", brand: "Hero LED",
      img: "assets/img/products/hero-led-aplik-50w.webp",
      price: 16.88, currency: "USD",                      // ₺830 @ 49,2 (tekli)
      bulk: { min: 5, price: 15.35 },                     // ₺760 @ 49,2 (5+ adet)
      chips: ["☀️ Güneş enerjili", "🌈 3 renk + RGB", "💧 IP65"],
      for: "Duvar, giriş kapısı, bahçe duvarı ve teras aydınlatması",
      name: "Hero LED 50 W Solar LED Aplik (Kumandalı, 3 Renk + RGB)",
      desc: "Üstündeki güneş paneliyle gündüz şarj olup gece çalışan 50 W solar duvar apliği (HL-5181): elektrik hattı gerektirmez. 4000 lümen, 3200 K / 4000 K / 6500 K ve RGB ışık seçeneği, 60° ışık açısı, uzaktan kumanda, IP65 suya dayanıklılık ve 15.000 saat ömür. Şarj süresi 6 saat, çalışma süresi 8 saat; ölçü 160 × 160 × 213 mm.",
      features: ["Güneş enerjili — elektrik hattı gerektirmez", "50 W · 4000 lümen · 60° ışık açısı", "3200 K / 4000 K / 6500 K + RGB ışık seçeneği", "Uzaktan kumanda · duvar tipi montaj", "IP65 suya dayanıklı · 15.000 saat ömür", "Şarj 6 saat · çalışma 8 saat"]
    },
    {
      id: "hero-led-bahce-50w", ship: "kucuk", icon: "🏡", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-bahce-50w.html",
      sku: "HL-5180", brand: "Hero LED",
      img: "assets/img/products/hero-led-bahce-50w.webp",
      price: 15.76, currency: "USD",                      // ₺780 @ 49,2 (tekli)
      bulk: { min: 5, price: 14.33 },                     // ₺710 @ 49,2 (5+ adet)
      chips: ["☀️ Güneş enerjili", "🌈 3 renk + RGB", "💧 IP65"],
      for: "Bahçe duvarı, set, kolon başı ve giriş aydınlatması",
      name: "Hero LED 50 W Solar Set Üstü Bahçe Armatürü (Kumandalı, 3 Renk + RGB)",
      desc: "Bahçe duvarı, set ve kolon başına takılan 50 W solar bahçe armatürü (HL-5180); duvara da monte edilebilir. Üstündeki güneş paneliyle şarj olur, elektrik hattı gerektirmez. 4000 lümen, 3200 K / 4000 K / 6500 K ve RGB ışık seçeneği, 60° ışık açısı, uzaktan kumanda, IP65 suya dayanıklılık ve 15.000 saat ömür. Şarj süresi 6 saat, çalışma süresi 8 saat; ölçü 160 × 160 × 213 mm.",
      features: ["Güneş enerjili — elektrik hattı gerektirmez", "50 W · 4000 lümen · 60° ışık açısı", "3200 K / 4000 K / 6500 K + RGB ışık seçeneği", "Uzaktan kumanda · set üstü / duvar tipi montaj", "IP65 suya dayanıklı · 15.000 saat ömür", "Şarj 6 saat · çalışma 8 saat"]
    },
    {
      id: "hero-led-solar-sokak-200w", ship: "kucuk", icon: "🌙", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-solar-sokak-200w.html",
      sku: "HL-5153", brand: "Hero LED",
      img: "assets/img/products/hero-led-solar-sokak-200w.webp",
      price: 45.27, currency: "USD",                      // ₺2.250 @ 49,2 (tekli)
      bulk: { min: 5, price: 41.16 },                     // ₺2.050 @ 49,2 (5+ adet)
      chips: ["☀️ Güneş panelli", "🚶 Hareket sensörü", "💧 IP65"],
      for: "Bahçe, sokak, site, otopark ve fabrika aydınlatması",
      name: "Hero LED 200 W Solar Sokak Armatürü (Sensörlü, Kumandalı)",
      desc: "Güneş paneliyle şarj olup gece çalışan 200 W solar sokak armatürü (HL-5153): elektrik hattı çekmeden aydınlatma sağlar. SMD LED, 6500 K beyaz ışık, hareket sensörüyle otomatik yanma, sabit yanma zaman ayarı, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Armatür ölçüsü 188 × 586 mm. Bahçe, sokak, site, otopark ve fabrika aydınlatması için.",
      features: ["Güneş panelli — elektrik hattı gerektirmez", "SMD LED · 6500 K beyaz ışık", "Hareket sensörü · sabit yanma zaman ayarı", "Uzaktan kumanda", "IP65 suya dayanıklı · 30.000 saat ömür", "Armatür 188 × 586 mm"]
    },
    {
      id: "hero-led-solar-sokak-600w", ship: "kucuk", icon: "🌙", tag: "Aydınlatma", group: "lighting",
      url: "hero-led-solar-sokak-600w.html",
      sku: "HL-5157", brand: "Hero LED",
      img: "assets/img/products/hero-led-solar-sokak-600w.webp",
      price: 54.33, currency: "USD",                      // ₺2.650 @ 49,2 (tekli)
      bulk: { min: 5, price: 49.39 },                     // ₺2.450 @ 49,2 (5+ adet)
      chips: ["☀️ Güneş panelli", "📡 Radar sensör", "💧 IP65"],
      for: "Geniş bahçe, sokak, site, otopark ve fabrika sahası",
      name: "Hero LED 600 W Solar Sokak Armatürü (Radar Sensörlü, Kumandalı)",
      desc: "Geniş alanlar için 600 W solar sokak armatürü (HL-5157): ayrı güneş paneliyle şarj olur, elektrik hattı ve elektrik faturası gerektirmez. SMD LED, 6500 K beyaz ışık, radar hareket sensörü, sabit yanma zaman ayarı, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Kutu bilgisine göre sensör modunda 24–36 saat, sabit yanmada 6–8 saat çalışır. Armatür ölçüsü 29,8 × 46,5 cm.",
      features: ["Ayrı güneş paneli — elektrik hattı gerektirmez", "SMD LED · 6500 K beyaz ışık", "Radar hareket sensörü · sabit yanma zaman ayarı", "Sensör modunda 24–36 saat · sabit yanmada 6–8 saat", "Uzaktan kumanda · IP65 · 30.000 saat ömür", "Armatür 29,8 × 46,5 cm"]
    },

  ],

  // ============================================================
  // ELEKTRİKLİ MOTOR PAKETLERİ — elektrikli-arac-donusum.html
  // "Motorunu seç → paketini gör → sepete at". Müşteri hangi panelin
  // aracına uyduğunu bilmediği için satış burada takılıyordu.
  // Seçici yalnızca ARAÇ TİPİNİ sorar; paketin kendisi `pkg` ile
  // config.packages'teki GERÇEK ÜRÜNE bağlanır (fiyat, içerik ve detay
  // sayfası oradan gelir). Böylece paketin kendi kartı, kendi adresi ve
  // sepette kendi satırı olur.
  // GÖRSELLER: araçlar BAŞKA ÜRETİCİLERE aittir (CSN, SFM, ARORA). Marka
  // yazıları SİLİNMEZ (UNV kuralının aynısı) ve sayfada "araç tipi
  // örneği" diye etiketlenir — o araçları biz satmıyoruz.
  evSets: [
    {
      id: "yolcu",
      img: "assets/img/products/ev/motor-yolcu.webp",
      // proof: paket kutusunun SOL görseli — seçilen araca göre değişir.
      // İkisi de 4:3 kadrajdır (tools/motor-foto.py); farklı oranda olsalar
      // kart değiştikçe kutunun yüksekliği zıplardı.
      proof: "assets/img/products/ev/motor-yolcu-kurulum.webp",
      title: "Yolcu kabinli triportör",
      hint: "Kabinli, 2–4 kişilik yolcu araçları — çatı alanı dar",
      pkg: "set-yolcu"
    },
    {
      id: "kargo",
      img: "assets/img/products/ev/motor-kargo.webp",
      proof: "assets/img/products/ev/motor-kargo-kurulum.webp",
      title: "Kargo kasalı triportör",
      hint: "Açık kasa veya tenteli yük araçları — çatı alanı geniş",
      pkg: "set-kargo"
    },
    {
      id: "golf",
      img: "assets/img/products/ev/motor-golf.webp",
      proof: "assets/img/products/ev/motor-golf-kurulum.webp",
      title: "Golf aracı tipi",
      hint: "Tavanlı, golf aracı tipi yolcu araçları — düz tavan",
      pkg: "set-golf"
    },
    {
      id: "mini",
      img: "assets/img/products/ev/motor-mini.webp",
      // Panelli kurulum fotoğrafı YOK: sol görsel aracın yan görünüşüdür,
      // seçici altyazısı "Araç tipi örneği" olur (main.js proofKind).
      proof: "assets/img/products/ev/motor-mini-kurulum.webp", proofKind: "vehicle",
      title: "Mini elektrikli otomobil",
      hint: "Kapalı kabinli mini otomobiller — tavan alanı küçük",
      pkg: "set-mini"
    }
  ],
  // Sette `proof` yoksa kullanılacak yedek görsel.
  evSetProof: "assets/img/products/ev/motor-panel-takili.webp",


  // ============================================================
  // SİSTEM KURUCU (sistem-kur.html) — "ihtiyaçtan siparişe" sihirbazı
  // Kullanıcı cihazlarını seçer → ihtiyaç (panel/akü/inverter) hesaplanır →
  // önerilen sistem gösterilir → isterse ürünleri değiştirir → sipariş özeti
  // (mağaza ürünleri sepete, sistemin tamamı WhatsApp'a).
  // KURAL: builder.js'e hiçbir sayı/fiyat gömülmez; tümü buradan okunur.
  // TEK FİYAT KAYNAĞI: mağazada satılan kalem `pkg` ile config.packages'e
  // bağlanır; ad, marka, fiyat, havale tutarı ve stok ORADAN gelir (main.js
  // pkgUnit kuralı). Admin panelinin paket fiyatı değişikliği de böylece
  // kurucuya yansır. Mağazada karşılığı olan ürüne burada İKİNCİ BİR FİYAT
  // YAZILMAZ; eskiden yazılıyordu ve kurucu mağazadan farklı fiyat gösteriyordu.
  // `pkg`'siz kalem mağazada satılmayan, TEKLİFLE fiyatlanan kalemdir:
  // `price` tahmini liste fiyatıdır (KDV dahil), arayüzde "tahmini" diye
  // ayrı gösterilir, sepete eklenmez ve havale indirimi almaz.
  // ============================================================
  builder: {
    // Boyutlandırma katsayıları
    sizing: {
      sunHours: 4.5,        // saat/gün — tasarım günü (kış ortalaması, Akdeniz)
      systemEff: 0.75,      // panel→akü→yük toplam sistem verimi (off-grid)
      simultaneity: 0.7,    // eşzamanlılık: tüm cihazlar aynı anda çalışmaz
      surgeMargin: 1.3,     // inverter kalkış (sürge) payı
      dod: 0.9,             // lityum deşarj derinliği
      invEff: 0.92,         // inverter verimi
      autonomyDays: 1,      // güneşsiz gün özerkliği (varsayılan)
      minInverterKw: 1,     // seçilebilir en küçük inverter (kW)
      cableMetersPerPanel: 4 // panel başına tahmini DC kablo (m)
    },

    // Kullanım senaryoları — seçilince cihaz listesi ön-doldurulur ({cihazId: adet})
    // prefer: { tür: katalog kimliği } → öneri bu modelle başlar (karavan
    //   tavanına 2,4 m'lik panel sığmaz, kompakt panel önerilir).
    // tip: senaryoya özel yönlendirme; 3. adımda bilgi kutusu olarak çıkar.
    //   Metin ve bağlantı etiketi i18n DICT'ten çevrilir (3 dil ekle).
    presets: [
      { id: "bagevi", icon: "🏡", label: "Bağ Evi", desc: "Hafta sonu kullanımı, temel konfor",
        items: { buzdolabi: 1, tv: 1, led: 6, telefon: 2, wifi: 1, su_pompasi: 1 } },
      { id: "karavan", icon: "🚐", label: "Karavan / Kamp", desc: "Mobil kullanım, düşük tüketim",
        items: { buzdolabi_mini: 1, led: 4, telefon: 2, laptop: 1 },
        prefer: { panel: "pnl-240" } },
      { id: "mustakil", icon: "🏠", label: "Müstakil Ev", desc: "Tam zamanlı yaşam",
        items: { buzdolabi: 1, tv: 2, led: 12, telefon: 4, wifi: 1, camasir: 1, bulasik: 1, su_pompasi: 1, klima: 1 } },
      { id: "tarla", icon: "🌾", label: "Tarla / Sulama", desc: "Pompa ağırlıklı sezonluk",
        items: { dalgic_pompa: 1, led: 2, kamera: 2 },
        tip: { text: "Sulama pompası gündüz doğrudan güneşten çalışabilir; aküsüz güneşli pompa sistemi çoğu zaman çok daha ekonomiktir.",
               link: "Sulama pompası hesabı →", href: "tarimsal-sulama.html" } },
      { id: "isyeri", icon: "🏪", label: "Dükkân / Ofis", desc: "Gündüz ağırlıklı işletme",
        items: { led: 15, bilgisayar: 3, klima: 2, buzdolabi: 1, wifi: 1, yazarkasa: 1 },
        tip: { text: "Şebekeye bağlı bir işyerinde faturayı düşüren şebeke bağlantılı çatı GES'i çoğu zaman daha ekonomiktir.",
               link: "Faturaya göre hesapla →", href: "hesaplayici.html" } }
    ],

    // Cihaz kataloğu — w: çalışma gücü (W), h: varsayılan günlük çalışma (saat),
    // surge: kalkış akımı çarpanı (motorlu cihazlarda >1), group: arayüz grubu
    appliances: [
      { id: "led",           icon: "💡", name: "LED Lamba",            w: 10,   h: 5,  surge: 1,   group: "temel" },
      { id: "telefon",       icon: "📱", name: "Telefon Şarjı",        w: 15,   h: 3,  surge: 1,   group: "temel" },
      { id: "wifi",          icon: "📶", name: "Modem / Wi-Fi",        w: 15,   h: 24, surge: 1,   group: "temel" },
      { id: "tv",            icon: "📺", name: "Televizyon (LED)",     w: 90,   h: 5,  surge: 1,   group: "temel" },
      { id: "laptop",        icon: "💻", name: "Dizüstü Bilgisayar",   w: 65,   h: 4,  surge: 1,   group: "temel" },
      { id: "bilgisayar",    icon: "🖥️", name: "Masaüstü Bilgisayar",  w: 200,  h: 8,  surge: 1,   group: "temel" },
      { id: "buzdolabi_mini",icon: "🧊", name: "Mini Buzdolabı",       w: 60,   h: 8,  surge: 3,   group: "beyaz" },
      { id: "buzdolabi",     icon: "🧊", name: "Buzdolabı (A+)",       w: 120,  h: 8,  surge: 3,   group: "beyaz" },
      { id: "derin_dondurucu",icon: "❄️", name: "Derin Dondurucu",     w: 150,  h: 8,  surge: 3,   group: "beyaz" },
      { id: "camasir",       icon: "🧺", name: "Çamaşır Makinesi",     w: 500,  h: 1,  surge: 2.5, group: "beyaz" },
      { id: "bulasik",       icon: "🍽️", name: "Bulaşık Makinesi",    w: 900,  h: 1,  surge: 2,   group: "beyaz" },
      { id: "firin",         icon: "🔥", name: "Elektrikli Fırın",     w: 2000, h: 0.5,surge: 1,   group: "beyaz" },
      { id: "su_isitici",    icon: "🚿", name: "Termosifon / Şofben",  w: 1500, h: 1,  surge: 1,   group: "beyaz" },
      { id: "klima",         icon: "🌬️", name: "Klima (12.000 BTU)",   w: 1100, h: 6,  surge: 2.5, group: "iklim" },
      { id: "isitici",       icon: "🔌", name: "Elektrikli Isıtıcı",   w: 1500, h: 3,  surge: 1,   group: "iklim" },
      { id: "vantilator",    icon: "🌀", name: "Vantilatör",           w: 60,   h: 6,  surge: 1.5, group: "iklim" },
      { id: "su_pompasi",    icon: "💧", name: "Hidrofor / Su Pompası",w: 750,  h: 1,  surge: 3,   group: "pompa" },
      { id: "dalgic_pompa",  icon: "⛲", name: "Dalgıç Pompa (1.5 kW)",w: 1500, h: 6,  surge: 3,   group: "pompa" },
      { id: "kamera",        icon: "🎥", name: "Güvenlik Kamerası",    w: 12,   h: 24, surge: 1,   group: "temel" },
      { id: "yazarkasa",     icon: "🧾", name: "Yazarkasa / POS",      w: 40,   h: 10, surge: 1,   group: "temel" }
    ],

    // Cihaz grubu başlıkları (arayüz)
    groups: [
      { id: "temel", label: "Temel & Elektronik" },
      { id: "beyaz", label: "Beyaz Eşya" },
      { id: "iklim", label: "Isıtma & Soğutma" },
      { id: "pompa", label: "Pompa & Bahçe" }
    ],

    // Ürün kataloğu — `pkg` = config.packages kimliği (ad/marka/fiyat/stok
    // mağazadan gelir); burada yalnız boyutlandırma verisi durur.
    //   panel.w: panel gücü (W) · battery.kwh: nominal enerji (kWh)
    //   battery.dod: kullanılabilir kapasite oranı — akü adedi buna göre hesaplanır
    //   v: sistem gerilimi (V). Akü ile inverter AYNI gerilimde olmalıdır;
    //      kurucu yalnız uyumlu modeli önerir, uyumsuz seçimde uyarır.
    // Mağazada satılmayan model buraya YAZILMAZ; kaldırılan uydurma modeller:
    // Lexron 550 W, Arçelik 560 W, Bakırlar 450 W, 12/24 V aküler ve inverterler
    // (48 V aküyle çalışmayan 12/24 V inverter öneriliyordu).
    catalog: {
      panel: [
        { id: "pnl-lexron-655", pkg: "panel-lexron-655w", w: 655 },
        { id: "pnl-arcelik-540", pkg: "panel-arcelik-540w", w: 540 },
        { id: "pnl-360", pkg: "panel-360w", w: 360 },
        { id: "pnl-240", pkg: "panel-240w", w: 240 }
      ],
      battery: [
        { id: "bat-titanx-51-102", pkg: "aku-titanx-51v-102ah", kwh: 5.22, dod: 0.9, v: 48 }
      ],
      // İnverter mağazada satılmıyor → TEKLİFLE satılır, sepete girmez.
      // Fiyatlar İŞLETMENİN liste fiyatıdır (26 Eyl 2026): `firm: true` =
      // tahmini DEĞİL, arayüz yanına "tahmini" yazmaz. `firm`'süz teklifle
      // kalem (pano, konstrüksiyon, işçilik) tahmindir.
      // Gerilim: 6,2 ve 11 kW sınıfı tek faz inverterler 48 V akü sistemidir
      // (işletmeden teyit bekleniyor). Gereken güç tek cihazı aşarsa kurucu
      // paralel adet önerir; en ucuz birleşim seçilir (8 kW → 1 × 11 kW).
      inverter: [
        { id: "inv-lexron-6-2", brand: "Lexron", name: "6,2 kW İnverter", kw: 6.2, v: 48, price: 28000, firm: true },
        { id: "inv-lexron-11", brand: "Lexron", name: "11 kW İnverter", kw: 11, v: 48, price: 50000, firm: true }
      ],
      // Yardımcı kalemler — qty: hesaplanan miktar kuralı
      //   perPanel  : panel adedi kadar · perSystem: 1 adet · perKwp: kurulu güç
      //   perCableSet: toplam DC kablo (panel × sizing.cableMetersPerPanel)
      //                ÷ takımdaki kablo metresi (`meters`), yukarı yuvarlanır
      // `pkg` olan kalem mağaza ürünüdür (adet tam sayı, sepete eklenebilir).
      extras: [
        { id: "ext-mc4", pkg: "mc4-set", unit: "takım", qty: "perPanel", on: true },
        { id: "ext-dckablo", pkg: "kablo-solar-5m", unit: "takım", qty: "perCableSet", meters: 10, on: true },
        { id: "ext-box", name: "Hazır Bağlantı Panosu (DC/AC koruma)", unit: "adet", qty: "perSystem", price: 8500, on: true },
        { id: "ext-konstruksiyon", name: "Montaj Konstrüksiyonu (alüminyum)", unit: "panel", qty: "perPanel", price: 1450, on: true },
        { id: "ext-iscilik", name: "Kurulum İşçiliği ve Devreye Alma", unit: "kWp", qty: "perKwp", price: 6500, on: true },
        { id: "ext-nakliye", name: "Nakliye ve Sigorta", unit: "adet", qty: "perSystem", price: 4500, on: false },
        { id: "ext-izleme", name: "Uzaktan İzleme Modülü (Wi-Fi)", unit: "adet", qty: "perSystem", price: 5900, on: false }
      ]
    }
  },

  // ---- PV Güneş Su Isıtıcı (su-isitici.html) ----
  // Modeller ve fiyatlar TEK YER. Fiyatlar ₺; admin panelinden düzenlenebilir
  // (admin yalnızca tarayıcıda önizler; kalıcı/herkese yansıması için buradaki
  // değerler güncellenip yayınlanmalıdır — admin "Yayınla" ile dosya üretir).
  heater: {
    name: "Solar Su Isıtma Sistemi",
    // false = tabloda ve şemada fiyat GÖSTERİLMEZ, yerine "Teklif alın" çıkar.
    // Fiyatları yeniden yayınlamak için true yapıp build çalıştırmak yeterli.
    showPrices: false,
    // mount: "Yatay" (60–100 L, kompakt/balkon) | "Dikey" (120–200 L, yüksek tüketim)
    // pv/dim/ac null = katalogda belirtilmemiş (tabloda "—"); price null = "Teklif alın"
    models: [
      { cap: 60,  mount: "Yatay", pv: 550,  dim: "430 × 745",  ac: "1,5 – 2", tank: "Emaye", price: 18900 },
      { cap: 80,  mount: "Yatay", pv: 600,  dim: "430 × 893",  ac: "1,5 – 2", tank: "Emaye", price: 22900 },
      { cap: 100, mount: "Yatay", pv: 700,  dim: "470 × 1140", ac: "2 – 2,5", tank: "Emaye", price: 27900 },
      { cap: 120, mount: "Dikey", pv: 900,  dim: "470 × 1251", ac: "2 – 2,5", tank: "Emaye", price: 32900 },
      { cap: 150, mount: "Dikey", pv: 1200, dim: "480 × 1380", ac: "2,5",     tank: "Emaye", price: 38900 },
      { cap: 200, mount: "Dikey", pv: null, dim: null,          ac: null,      tank: "Emaye", price: null }
    ]
  },

  // AI Cankurtaran (ai-cankurtaran-destek-sistemi.html) — sitede yalnızca aylık
  // "çapa" rakam ve lansman kontenjanı yayınlanır; tam fiyat listesi SİTEYE KONMAZ.
  pool: {
    monthlyFrom: 299,          // aylık hizmet planı başlangıcı
    monthlyCurrency: "USD",
    launchSlots: 5,            // lansman koşullarından yararlanacak tesis sayısı
    launchYear: 2026,
    nextSeason: 2027
  },

  // Admin paneli şifresi BURADA DEĞİL: yalnız Railway ortam değişkeni
  // ADMIN_PASS (bu dosya her ziyaretçiye servis edilir, repo herkese açık).

  // Soru & Cevap: makale altındaki herkese açık, ONAYLI soru-cevap bölümü.
  // Sunucu yalnız burada listelenen sayfalara gönderi kabul eder; sayfada
  // <!-- QA:STATIC --> işaretleri ve data-qa-page olmalı (docs/soru-cevap.md).
  qa: {
    pages: ["gunes-paneli-kacak-elektrik-cezasi"],
    expertName: "GESPA Uzmanı"   // firmanın cevaplarındaki rozet
  },

  // Hesaplayıcı katsayıları — TEK YER (koda hardcode edilmez)
  calc: {
    panelW: 550,            // Wp — tek panel gücü
    areaPerKwp: 6,          // m² / kWp — yaklaşık alan
    costPerKwp: 28000,      // ₺ / kWp — tahmini kurulum maliyeti
    co2PerKwh: 0.45,        // kg CO₂ / kWh — şebeke emisyon faktörü
    treeKg: 22,             // kg CO₂ / ağaç / yıl
    years: 25,              // ekonomik ömür (yıl)
    defaultUnitPrice: 2.5,  // ₺ / kWh — varsayılan elektrik fiyatı
    degradation: 0.5,       // %/yıl — panel verim kaybı
    defaultInflation: 0,    // %/yıl — varsayılan elektrik zammı (temkinli; kullanıcı senaryo girebilir)
    co2PerCarKm: 0.12,      // kg CO₂ / km — ortalama binek araç
    defaultSelfConsumption: 70, // % — anlık öz tüketim oranı (kalanı şebekeye)
    feedInFactor: 0.5,      // şebekeye verilen fazlanın birim fiyata oranı (mahsuplaşma)
    batterySelfConsumption: 90, // % — batarya ile yükselen öz tüketim oranı
    batteryCostPerKwh: 9000,    // ₺/kWh — tahmini batarya maliyeti
    batteryFraction: 0.3,   // batarya boyutu = günlük ortalama üretim × bu oran (kWh)
    regions: [
      { label: "Akdeniz / GAP (çok yüksek)", yield: 1750 },
      { label: "İç Anadolu / Ege (yüksek)", yield: 1600, default: true },
      { label: "Marmara (orta)", yield: 1450 },
      { label: "Karadeniz (düşük)", yield: 1300 }
    ],
    orientations: [
      { label: "Güney (ideal)", factor: 1.0, default: true },
      { label: "Güneydoğu / Güneybatı", factor: 0.95 },
      { label: "Doğu / Batı", factor: 0.85 },
      { label: "Kuzey", factor: 0.65 }
    ],
    // Tarımsal sulama yöntemi için varsayılan girdiler
    irrigation: { defaultPumpKw: 7.5, defaultHours: 8, defaultMonths: 5 },
    // Solar sulama pompası seçim aracı katsayıları
    pump: { pumpEfficiency: 0.40, pvOversize: 1.3, hpPerKw: 1.341, defaultWater: 50, defaultHead: 40, defaultSun: 7 },

    // ---- Alet çantası (mühendislik araçları) katsayıları ----
    // Panel fiziksel ölçüsü (m) — ~550 Wp panel ≈ 2279 × 1134 mm
    panelDims: { short: 1.134, long: 2.279 },
    layoutGap: 0.02,                                  // m — paneller arası montaj boşluğu
    layoutMargin: 0.3,                                // m — çatı kenar boşluğu (setback) varsayılanı
    // İnverter boyutlandırma — DC/AC güç oranı
    inverterRatio: { min: 1.1, def: 1.2, max: 1.3 },
    // DC kablo kesiti / gerilim düşümü
    cable: {
      rhoCu: 0.0175,                                  // Ω·mm²/m — bakır özdirenci
      sections: [4, 6, 10, 16, 25],                   // mm² — standart kesitler
      targetDropPct: 1.0,                             // % — hedef maks. gerilim düşümü
      defV: 600, defI: 11, defLen: 30                 // tipik DC string varsayılanları
    },
    // Batarya / depolama boyutlandırma (batteryCostPerKwh yukarıda)
    storage: { dod: 0.9, sysEff: 0.9, defDailyKwh: 15, defAutonomy: 1 },
    // Sıra aralığı / gölgelenme (kış gündönümü öğle güneşine göre)
    shading: { declination: 23.45, defTilt: 30, defLat: 37 },

    // ---- Elektrikçi Çantası (elektrikci-cantasi.html · assets/usta.js) ----
    // KURAL: burada standart tablosu (akım taşıma, sigorta katsayısı vb.) TUTULMAZ.
    // Yalnız tanım sabitleri, "pratik kural" diye etiketlenen katsayı ve örnek girdiler.
    // Ortak katsayılar yeniden yazılmaz: cable.rhoCu/sections/targetDropPct,
    // shading.declination/defLat, pump.hpPerKw, builder.sizing.invEff oradan okunur.
    usta: {
      seasonTiltDelta: 15,  // ° — PRATİK KURAL: yaz eğimi = enlem − 15, kış eğimi = enlem + 15
      stcTempC: 25,         // °C — STC hücre sıcaklığı (künyedeki Voc bu sıcaklıkta verilir; tanım)
      // AWG tanımı: d(mm) = d36 × ratio^((36 − n) / steps); 36 AWG = 0,005 inç = 0,127 mm
      awg: { d36: 0.127, ratio: 92, steps: 39, ref: 36, min: -3, max: 30 },
      // Şemada çizilen en çok eleman (fazlası "…" notuyla anlatılır; hesap sınırsızdır)
      diagram: { maxSeries: 6, maxParallel: 4 },
      // AC anma gerilimleri (V): tek faz faz-nötr, üç faz faz-faz. Araçta değiştirilebilir açılış değeri.
      acV: { one: 230, three: 400 },
      // AC kablo aracı kesit listesi (mm², anma kesit basamakları). Yalnız seçim listesidir;
      // akım taşıma kapasitesi DEĞİLDİR ve öyle sunulmaz.
      acSections: [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50],
      // NOCT tanım koşulları: ortam 20 °C, ışınım 800 W/m² (Thücre = Tortam + (NOCT − 20) / 800 × G)
      noct: { ambC: 20, irr: 800 },
      // Araç sayfalarındaki "hızlı başvuru" örneklerinin GİRDİLERİ (sonuçlar formülden hesaplanır, tabloya elle yazılmaz):
      // 1 kW / 1 kVA / 100 Ah soruları, akü bankası hedef gerilimleri, AWG tablosunda gösterilecek numaralar.
      ref: { kw: 1, kva: 1, ah: 100, ahV: [12, 24, 48], bankV: [24, 48], awgTable: [18, 16, 14, 12, 10, 8, 6, 4, 2, 1, 0, -1, -2, -3],
             kwList: [1, 2, 3, 5, 10] },   // cep kartındaki kW → A tablosunun satırları (yuvarlak güçler; akımlar formülden)
      // Enlem hazır listesi (° kuzey, 0,1°'ye yuvarlı şehir merkezi)
      cities: [
        { name: "Manavgat", lat: 36.8 }, { name: "Antalya", lat: 36.9 }, { name: "Adana", lat: 37.0 },
        { name: "Konya", lat: 37.9 }, { name: "İzmir", lat: 38.4 }, { name: "Ankara", lat: 39.9 },
        { name: "Bursa", lat: 40.2 }, { name: "İstanbul", lat: 41.0 }
      ],
      // Araçların açılış girdileri. Ürün değeri iddiası DEĞİLDİR; "künye" yazanlar
      // sitedeki ürün sayfasında aynen yer alan değerlerdir, diğerleri yuvarlak örnektir.
      defaults: {
        cable: { v: 48, i: 15, len: 5, section: 4 },                    // örnek hat
        // Dizi hesabı: alanlar BOŞ açılır; bu değerler "Örnek değerleri doldur" düğmesi
        // ve sayfadaki örnek hesap içindir (yuvarlak, gerçek bir ürünün değerleri değil)
        string: { voc: 40, vmp: 33, isc: 10, beta: -0.30, tmin: -10, vmax: 150, mpptMin: 60 },
        array: { v: 34.98, a: 10.30, series: 2, parallel: 2 },          // 360 W panel künyesi: Vmp, Imp (panel-360w.html)
        bank: { v: 12, ah: 100, series: 2, parallel: 2 },               // örnek akü
        fuse: { strings: 4, isc: 11.37, maxFuse: 30 },                  // 360 W panel künyesi: Isc, maks. seri sigorta
        conv: { w: 1000, v: 12, ah: 100, hp: 1, awg: 10, mm2: 6 },      // örnek çevirici girdileri
        // 2. tur araçları — hepsi yuvarlak ÖRNEK girdidir (ürün ya da standart değeri değil).
        // DoD, inverter verimi, güneş saati ve sistem verimi buraya YAZILMAZ: builder.sizing'ten okunur.
        ac: { i: 16, len: 25, section: 2.5, cos: 0.9 },                 // örnek AC hat (cosφ örnek varsayım)
        current: { p: 3000, cos: 0.9, dcV: 48 },                        // örnek yük
        ohm: { v: 12, i: 5 },
        controller: { w: 1440, v: 24 },                                 // örnek: 4 × 360 W dizi, 24 V akü
        runtime: { v: 12, ah: 100, load: 200 },
        refill: { ah: 100, w: 360, v: 12 },
        crate: { ah: 100, c: 0.5 },
        daily: { w: 1440 },
        temp: { pmax: 400, gamma: -0.35, tcell: 60, tamb: 30, noct: 45, g: 1000 },  // γ, NOCT: örnek; etiketten girilir
        shadow: { h: 1, season: "winter" },
        slope: { deg: 30, pct: 50 },
        load: { w: 100, h: 5, n: 1 },
        // 3. tur araçları
        loadlist: { preset: "karavan", v: 12 },      // açılış satırları builder.presets + builder.appliances'tan gelir (W/saat orada)
        motor: { hp: 2, eff: 0.85, cos: 0.85 },      // ÖRNEK; verim ve cosφ motor etiketinden girilir
        coord: { ib: 18, in: 20, iz: 24 },           // ÖRNEK sayılar (alanlar boş açılır); Iz üretici tablosundan okunur
        usage: { w: 1000, h: 2, days: 30 },          // birim fiyat calc.defaultUnitPrice'tan (düzenlenebilir örnek)
        dailyLoad: 100,                              // W — "bu üretim şu yükü kaç saat çalıştırır" örnek yükü
        // "Cihaz güneşle çalışır mı?" aracı: açılış cihazı builder.appliances'tan bir kimliktir (W / saat / kalkış katsayısı
        // ORADAN okunur, buraya yazılmaz); v = açılışta seçili akü gerilimi (ref.ahV listesinden bir ÖRNEK seçim).
        device: { id: "buzdolabi", v: 24 }
      }
    }
  }
};

/* Türetilen alanlar — elle yazılmaz.
   Deneyim yılı, faaliyet başlangıcından (experienceSince) hesaplanır; böylece
   yıl dönümünde eskimez ve tescil tarihiyle çelişmez. */
(function (c) {
  if (!c) return;
  if (c.experienceSince) {
    c.stats = c.stats || {};
    c.stats.experienceYears = new Date().getFullYear() - c.experienceSince;
  } else if (c.stats) {
    delete c.stats.experienceYears;
  }
})(window.GESPA.config.company);

/* KARGO HESABI — tek kaynak. Sepet (main.js), sunucu (server.js: tahsil edilen tutar)
   ve build.js (ürün sayfası, şema, ürün akışı) AYNI işlevi çağırır; kuralı burada değiştir.
   items: [{id, qty}] · opts: {pickup, listTL (sepetin liste toplamı ₺)}
   Döner: {total, base, disc, pct, free: null|"pickup"|"esik"|"dahil", parts:[{cls, qty, fee}]} */
(function (G) {
  var cfg = G.config;
  function classFee(c, n) {
    if (!c || n <= 0) return 0;
    if (c.pair != null) return Math.floor(n / 2) * c.pair + (n % 2) * c.single;
    if (c.per) return Math.ceil(n / c.per) * c.fee;
    return n * (c.each || 0);
  }
  function shipCalc(items, opts) {
    opts = opts || {};
    var sh = (cfg.commerce || {}).shipping || {}, classes = sh.classes || {};
    var byCls = {}, kinds = 0, any = false;
    (items || []).forEach(function (it) {
      var p = null, i;
      for (i = 0; i < cfg.packages.length; i++) if (cfg.packages[i].id === it.id) { p = cfg.packages[i]; break; }
      var q = +it.qty || 0;
      if (!p || q <= 0) return;
      any = true;
      if (p.freeShipping || !classes[p.ship]) return;
      byCls[p.ship] = (byCls[p.ship] || 0) + q; kinds++;
    });
    var parts = [], base = 0;
    Object.keys(byCls).forEach(function (k) { var f = classFee(classes[k], byCls[k]); parts.push({ cls: k, qty: byCls[k], fee: f }); base += f; });
    var out = { total: 0, base: base, disc: 0, pct: 0, free: null, parts: parts };
    if (opts.pickup && sh.pickup) { out.free = "pickup"; return out; }
    if (any && base === 0) { out.free = "dahil"; return out; }
    if (sh.freeOverTL && +opts.listTL >= sh.freeOverTL) { out.free = "esik"; return out; }
    if (kinds >= 2 && sh.multiDiscountPct) { out.pct = sh.multiDiscountPct; out.disc = Math.round(base * out.pct / 100); }
    out.total = base - out.disc;
    return out;
  }
  G.shipCalc = shipCalc;
  // Sunucu ve build yalnız config nesnesini alır: işlev ona da (sayılmayan alan olarak) iliştirilir.
  Object.defineProperty(cfg, "shipCalc", { enumerable: false, value: shipCalc });
})(window.GESPA);
