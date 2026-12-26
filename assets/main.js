/* ============================================================
   GESPA Enerji — Etkileşimler
   ============================================================ */
(function () {
  "use strict";
  var doc = document;
  // Sayfanın main.js adresindeki sürüm (`?v=`, build.js versionAssets) —
  // sonradan yüklenen chatbot.js de aynı sürümle istenir (uzun önbellek).
  var ASSET_V = (function () { try { var m = /[?&]v=([0-9a-f]+)/.exec(doc.currentScript.src); return m ? m[1] : ""; } catch (e) { return ""; } })();
  var REDUCED = false;
  try { REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  function L(tr, en, de, ru) { var l = (window.GESPA && GESPA.lang) || "tr"; return l === "en" ? en : (l === "de" ? de : (l === "ru" ? ru : tr)); }

  // ---- tami kart formu + taksit tablosu (sepet ve odeme.html ORTAK) ----
  // Kart sağlayıcısı tami iken (/api/pay/status → provider) kart bu sitede
  // alınır ve sunucuya yalnız ödeme isteğinde gider (server.js tamiStart);
  // hiçbir yerde saklanmaz. Kartın ilk 8 hanesiyle taksit yapılabilirliği
  // sorulur. Vade farkı % sunucudan gelir (status.taksit.farkPct); tutar
  // formülü server.js → tami.js taksitTutar ile AYNI (kuruşa yuvarlı).
  // o: { total: fn → taksitsiz ₺, cfg: {secenekler, farkPct}, only: 0 | 1 | N }
  function tamiCard(host, o) {
    var cfg = o.cfg || { secenekler: [], farkPct: {} };
    var only = +o.only || 0;
    var st = { bin: "", info: null, n: only > 1 ? only : 1, busy: false };
    var money = function (n) { return "₺" + Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var tutar = function (n) {
      var base = +o.total() || 0, pct = n > 1 ? (+(cfg.farkPct || {})[n] || 0) : 0;
      var fark = Math.round(base * pct) / 100;
      return Math.round((base + fark) * 100) / 100;
    };
    host.className = "ord-tckn ord-card";
    host.innerHTML =
      '<label for="tkAd"></label><input id="tkAd" maxlength="30" autocomplete="cc-name" />' +
      '<label for="tkNo"></label><input id="tkNo" inputmode="numeric" maxlength="23" autocomplete="cc-number" placeholder="0000 0000 0000 0000" />' +
      '<div class="ord-card-row"><div><label for="tkSkt"></label><input id="tkSkt" inputmode="numeric" maxlength="7" autocomplete="cc-exp" /></div>' +
      '<div><label for="tkCvv">CVV *</label><input id="tkCvv" inputmode="numeric" maxlength="4" autocomplete="cc-csc" placeholder="123" /></div></div>' +
      '<div class="ord-taksit-info" hidden></div><div class="ord-taksit" hidden></div>' +
      '<p class="pd-note ord-card-note"></p>';
    var q = function (s) { return host.querySelector(s); };
    var ad = q("#tkAd"), no = q("#tkNo"), skt = q("#tkSkt"), cvv = q("#tkCvv");
    var box = q(".ord-taksit"), info = q(".ord-taksit-info");
    function texts() {
      q('label[for="tkAd"]').textContent = L("Kart üzerindeki ad *", "Name on card *", "Name auf der Karte *", "Имя на карте *");
      q('label[for="tkNo"]').textContent = L("Kart numarası *", "Card number *", "Kartennummer *", "Номер карты *");
      q('label[for="tkSkt"]').textContent = L("Son kullanma *", "Expiry *", "Gültig bis *", "Срок действия *");
      skt.placeholder = L("AA/YY", "MM/YY", "MM/JJ", "ММ/ГГ");
      q(".ord-card-note").textContent = "🔒 " + L("Kart bilgileriniz saklanmaz; yalnız ödeme için bankaya iletilir. Ödeme bankanızın 3D Secure onayıyla tamamlanır.",
        "Your card details are not stored; they are only sent to the bank for this payment. The payment is completed with your bank's 3D Secure approval.",
        "Ihre Kartendaten werden nicht gespeichert; sie werden nur für diese Zahlung an die Bank übermittelt. Die Zahlung wird mit 3D Secure Ihrer Bank abgeschlossen.",
        "Данные карты не сохраняются; они передаются в банк только для этого платежа. Оплата подтверждается через 3D Secure вашего банка.");
    }
    function render() {
      texts();
      var bin8 = no.value.replace(/\D/g, "").slice(0, 8);
      if (bin8.length < 8 || !cfg.secenekler || !cfg.secenekler.length && only < 2) { box.hidden = true; info.hidden = true; return; }
      info.hidden = false;
      if (st.busy) { info.textContent = L("Taksit seçenekleri sorgulanıyor…", "Checking instalment options…", "Ratenoptionen werden geprüft…", "Проверяем варианты рассрочки…"); box.hidden = true; return; }
      if (!st.info) { info.textContent = L("Taksit bilgisi alınamadı; tek çekim ödenir.", "Instalment info unavailable; single payment.", "Rateninfo nicht verfügbar; Einmalzahlung.", "Нет данных о рассрочке; разовый платёж."); box.hidden = true; return; }
      var head = [st.info.banka, st.info.program, st.info.tip].filter(Boolean).join(" · ");
      if (!st.info.taksit) {
        info.textContent = (head ? head + " — " : "") + L("bu kartla taksit yapılamıyor; tek çekim.", "no instalments with this card; single payment.", "mit dieser Karte keine Raten; Einmalzahlung.", "рассрочка по этой карте недоступна; разовый платёж.");
        box.hidden = true; return;
      }
      info.textContent = head;
      var list = only ? [only] : [1].concat(cfg.secenekler || []);
      box.innerHTML = list.map(function (n) {
        var t = tutar(n);
        return '<label><input type="radio" name="tkTaksit" value="' + n + '"' + (st.n === n ? " checked" : "") + " />" +
          "<span>" + (n === 1 ? L("Tek çekim", "Single payment", "Einmalzahlung", "Разовый платёж") : n + " " + L("taksit", "instalments", "Raten", "платежей")) + "</span>" +
          '<span class="tk-sum">' + (n > 1 ? "<small>" + n + " × " + money(Math.floor(t / n * 100) / 100) + " = </small>" : "") + "<b>" + money(t) + "</b></span></label>";
      }).join("");
      box.hidden = false;
    }
    box.addEventListener("change", function (e) { if (e.target.name === "tkTaksit") { st.n = +e.target.value || 1; render(); } });
    no.addEventListener("input", function () {
      var bin8 = no.value.replace(/\D/g, "").slice(0, 8);
      if (bin8.length < 8) { st.bin = ""; st.info = null; st.n = only > 1 ? only : 1; render(); return; }
      if (bin8 === st.bin) return;
      st.bin = bin8; st.info = null; st.busy = true; st.n = only > 1 ? only : 1; render();
      fetch("/api/pay/tami/taksit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bin: bin8 }) })
        .then(function (r) { return r.json(); }).catch(function () { return null; })
        .then(function (j) { if (st.bin !== bin8) return; st.busy = false; st.info = j && j.ok ? j : null; render(); });
    });
    render();
    return {
      active: function (on) { host.hidden = !on; [ad, no, skt, cvv].forEach(function (i) { i.required = !!on; }); },
      refresh: render,
      // → { card, taksit } ya da { error, el }
      read: function () {
        var num = no.value.replace(/\D/g, ""), m = /^\s*(\d{1,2})\s*\/?\s*(\d{2}|\d{4})\s*$/.exec(skt.value);
        if (ad.value.trim().length < 3) return { el: ad, error: L("Kart üzerindeki adı yazın.", "Enter the name on the card.", "Geben Sie den Namen auf der Karte ein.", "Введите имя на карте.") };
        if (num.length < 12 || num.length > 19) return { el: no, error: L("Kart numarasını kontrol edin.", "Check the card number.", "Prüfen Sie die Kartennummer.", "Проверьте номер карты.") };
        if (!m) return { el: skt, error: L("Son kullanma tarihini AA/YY biçiminde yazın.", "Enter the expiry date as MM/YY.", "Ablaufdatum als MM/JJ eingeben.", "Введите срок действия в формате ММ/ГГ.") };
        if (!/^\d{3,4}$/.test(cvv.value.trim())) return { el: cvv, error: L("CVV'yi kontrol edin (kartın arkasındaki 3 hane).", "Check the CVV (3 digits on the back).", "Prüfen Sie die CVV (3 Ziffern auf der Rückseite).", "Проверьте CVV (3 цифры на обороте).") };
        if (st.n > 1 && !(st.info && st.info.taksit)) return { el: no, error: L("Bu kartla taksit yapılamıyor.", "Instalments are not available with this card.", "Mit dieser Karte sind keine Raten möglich.", "Рассрочка по этой карте недоступна.") };
        return { taksit: st.n, total: tutar(st.n), card: { holderName: ad.value.trim(), number: num, expireMonth: +m[1], expireYear: +m[2], cvv: cvv.value.trim() } };
      },
      clear: function () { [ad, no, skt, cvv].forEach(function (i) { i.value = ""; }); st.bin = ""; st.info = null; render(); }
    };
  }
  window.GESPA = window.GESPA || {};
  window.GESPA.tamiCard = tamiCard;

  /* ---- Yıl ---- */
  var yil = $("#yil");
  if (yil) yil.textContent = new Date().getFullYear();

  /* ---- Breadcrumb JSON-LD (kırıntıdan üretilir; build statik gömdüyse atla) ---- */
  (function () {
    var c = $(".crumbs"); if (!c) return;
    if ($('script[data-gld="breadcrumblist"]')) return; // build.js statik BreadcrumbList üretti
    var items = [], pos = 1;
    $$("a", c).forEach(function (a) { items.push({ "@type": "ListItem", position: pos++, name: a.textContent.trim(), item: a.href }); });
    var last = c.textContent.split("/").pop().trim();
    if (last) items.push({ "@type": "ListItem", position: pos++, name: last, item: location.href.split("#")[0] });
    if (items.length < 2) return;
    try {
      var s = doc.createElement("script"); s.type = "application/ld+json";
      s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items });
      doc.head.appendChild(s);
    } catch (e) {}
  })();

  /* ============================================================
     TEK KAYNAK ENJEKSİYONU (assets/config.js)
     İletişim, markalar, hesaplayıcı katsayıları ve JSON-LD buradan basılır.
     ============================================================ */
  var CFG = (window.GESPA && window.GESPA.config) || {};
  function setText(sel, v) { var e = $(sel); if (e && v != null) e.textContent = v; }
  // Admin panelinden kaydedilen fiyat override'larını uygula (yalnızca bu tarayıcı)
  // Anahtar sürümlü: fiyatlar 29 Eyl 2026'da USD'ye geçti; eski anahtardaki
  // değerler TL'dir ve USD diye okunursa fiyatı ~50 katına çıkarırdı.
  // PRICE_OV: bu tarayıcıda paket fiyatı önizlemesi var. Sepet tutarı o zaman
  // sunucununkinden farklıdır; ödeme kur denetimine (expectTL) sokulmaz.
  var PRICE_OV = false;
  (function applyPriceOverrides() {
    var ov; try { ov = JSON.parse(localStorage.getItem("gespa-prices-usd") || "null"); } catch (e) { ov = null; }
    if (!ov) return;
    var any = false;
    if (ov.packages && CFG.packages) CFG.packages.forEach(function (p) { if (ov.packages[p.id] != null && ov.packages[p.id] !== "") { p.price = +ov.packages[p.id]; PRICE_OV = true; any = true; } });
    if (ov.heater && CFG.heater && CFG.heater.models) CFG.heater.models.forEach(function (m) { if (ov.heater[m.cap] != null && ov.heater[m.cap] !== "") { m.price = +ov.heater[m.cap]; any = true; } });
    // Önizleme açıkken bunu SAYFADA söyle: admin "Kaydet" yalnız bu tarayıcıya
    // yazar; masaüstünde yeni, telefonda (ve tüm müşterilerde) eski fiyat
    // görünüyordu ve fiyat yayınlanmış sanıldı (4 Eki 2026).
    if (!any || !doc.body) return;
    var bar = doc.createElement("div");
    bar.className = "price-ov-bar";
    bar.setAttribute("role", "status");
    bar.innerHTML = "<span>⚠️ " + L(
      "Fiyat ÖNİZLEMESİ: yalnız bu cihazda. Müşteriler ve ödeme yayındaki fiyatı görür.",
      "Price PREVIEW: this device only. Customers and checkout see the published price.",
      "Preis-VORSCHAU: nur dieses Gerät. Kunden und Kasse sehen den veröffentlichten Preis.",
      "ПРЕДПРОСМОТР цен: только это устройство. Покупатели и оплата видят опубликованную цену.") +
      '</span><button type="button">' + L("Önizlemeyi kapat", "Close preview", "Vorschau beenden", "Закрыть просмотр") + "</button>";
    bar.querySelector("button").addEventListener("click", function () {
      try { localStorage.removeItem("gespa-prices-usd"); } catch (e) {}
      location.reload();
    });
    // Sayfa en üstteyken ekle ve en üstte kal: tarayıcının kaydırma
    // sabitlemesi (scroll anchoring) aksi hâlde sayfayı şerit kadar aşağı
    // itip uyarıyı ekran dışında bırakıyordu.
    var atTop = (window.pageYOffset || 0) === 0;
    doc.body.insertBefore(bar, doc.body.firstChild);
    if (atTop) window.scrollTo(0, 0);
  })();
  (function fillFromConfig() {
    var c = CFG.company;
    if (c) {
      var val = function (p) { return p.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, c); };
      $$("[data-c-text]").forEach(function (el) { var v = val(el.getAttribute("data-c-text")); if (v != null) el.textContent = v; });
      // data-cfg-text: config KÖKÜNDEN noktalı yol (ör. "commerce.returnDays") —
      // yasal sayfalardaki süre/koşul sayıları config ile tek kaynaktan gelsin diye
      $$("[data-cfg-text]").forEach(function (el) {
        var v = el.getAttribute("data-cfg-text").split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, CFG);
        if (v != null) el.textContent = v;
      });
      if (c.phone) {
        $$("[data-c-tel]").forEach(function (el) { el.setAttribute("href", "tel:" + c.phone.tel); });
        $$("[data-c-wa]").forEach(function (el) { el.setAttribute("href", "https://wa.me/" + c.phone.wa); });
      }
      $$("[data-c-mailto]").forEach(function (el) { el.setAttribute("href", "mailto:" + c.email); });
      // Google yorum bağlantısı (company.googleReview); tanımlı değilse kutusu gizlenir
      $$("[data-c-review]").forEach(function (el) {
        if (c.googleReview) { el.setAttribute("href", c.googleReview); return; }
        (el.closest("[data-review-box]") || el).hidden = true;
      });
      // Sosyal medya: config.sameAs'ten üretilir; boşsa blok gizlenir (ölü "#" linki kalmaz)
      $$(".socials").forEach(function (w) {
        var links = (c.sameAs || []).filter(Boolean);
        if (!links.length) { if (w.parentNode) w.parentNode.removeChild(w); return; }
        w.innerHTML = "";
        links.forEach(function (u) {
          var t = /linkedin\./i.test(u) ? ["in", "LinkedIn"]
            : /instagram\./i.test(u) ? ["ig", "Instagram"]
            : /(twitter\.|(^|\/\/)(www\.)?x\.com)/i.test(u) ? ["X", "X"]
            : /facebook\./i.test(u) ? ["f", "Facebook"]
            : /(youtube\.|youtu\.be)/i.test(u) ? ["yt", "YouTube"] : ["🌐", "Web"];
          var a = doc.createElement("a");
          a.href = u; a.target = "_blank"; a.rel = "noopener";
          a.textContent = t[0]; a.setAttribute("aria-label", t[1]);
          w.appendChild(a);
        });
      });
      // LocalBusiness JSON-LD (her sayfada) — build.js statik gömdüyse (data-gld)
      // yeniden enjekte etme (AI botları için statik sürüm esastır)
      if (!$('script[data-gld="localbusiness"]')) try {
        var d = {
          "@context": "https://schema.org", "@type": "LocalBusiness",
          name: c.brandName, legalName: c.legalName, url: c.web,
          telephone: c.phone && c.phone.tel, email: c.email,
          image: c.web + "/assets/img/gespa-icon.png",
          address: { "@type": "PostalAddress", streetAddress: c.address.line, addressLocality: c.address.district, addressRegion: c.address.city, addressCountry: c.address.country }
        };
        // Opsiyonel zenginleştirmeler — yalnızca config'te değer varsa eklenir
        if (c.description) d.description = c.description;
        if (c.slogan) d.slogan = c.slogan;
        if (c.openingHours) d.openingHours = c.openingHours;
        if (c.priceRange) d.priceRange = c.priceRange;
        if (c.areaServed && c.areaServed.length) d.areaServed = c.areaServed;
        if (c.knowsAbout && c.knowsAbout.length) d.knowsAbout = c.knowsAbout;
        if (c.foundingYear) d.foundingDate = String(c.foundingYear);
        if (c.registry) {
          if (c.registry.taxNo) { d.taxID = c.registry.taxNo; d.vatID = c.registry.taxNo; }
          if (c.registry.mersis) d.identifier = { "@type": "PropertyValue", propertyID: "MERSIS", value: c.registry.mersis };
        }
        if (c.services && c.services.length) {
          d.hasOfferCatalog = {
            "@type": "OfferCatalog", name: "Hizmetler",
            itemListElement: c.services.map(function (sv) { return { "@type": "Offer", itemOffered: { "@type": "Service", name: sv } }; })
          };
        }
        if (c.rating && c.rating.value && c.rating.count) {
          d.aggregateRating = { "@type": "AggregateRating", ratingValue: c.rating.value, reviewCount: c.rating.count };
        }
        if (c.sameAs && c.sameAs.length) d.sameAs = c.sameAs;
        if (c.geo && c.geo.lat != null && c.geo.lng != null) {
          d.geo = { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng };
        }
        var s = doc.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(d); doc.head.appendChild(s);
      } catch (e) {}
    }
    var b = CFG.brands;
    if (b) {
      var fill = function (sel, arr) { var w = $(sel); if (!w || !arr || w.children.length) return; arr.forEach(function (n) { var sp = doc.createElement("span"); sp.textContent = n; w.appendChild(sp); }); };
      fill("#brandPanels", b.panel);
      fill("#brandInverters", b.inverter);
      fill("#brandMppt", b.mppt);
      fill("#brandBatteries", b.battery);
      // Ana sayfa şeridi: tüm grupların tekrarsız birleşimi
      var all = [];
      ["panel", "inverter", "mppt", "battery", "own"].forEach(function (g) {
        (b[g] || []).forEach(function (n) { if (all.indexOf(n) < 0) all.push(n); });
      });
      fill("#brandAll", all);
    }
    var k = CFG.calc;
    if (k) {
      var sel = $("#city");
      if (sel && !sel.options.length && k.regions) {
        k.regions.forEach(function (r) { var o = doc.createElement("option"); o.value = r.yield; o.textContent = r.label; if (r.default) o.selected = true; sel.appendChild(o); });
      }
      var orient = $("#orient");
      if (orient && !orient.options.length && k.orientations) {
        k.orientations.forEach(function (r) { var o = doc.createElement("option"); o.value = r.factor; o.textContent = r.label; if (r.default) o.selected = true; orient.appendChild(o); });
      }
      var price = $("#price"); if (price && !price.value && k.defaultUnitPrice != null) price.value = k.defaultUnitPrice;
      var infl = $("#infl"); if (infl && !infl.value && k.defaultInflation != null) infl.value = k.defaultInflation;
      var selfI = $("#self"); if (selfI && !selfI.value && k.defaultSelfConsumption != null) selfI.value = k.defaultSelfConsumption;
      var ir = k.irrigation || {};
      var pkI = $("#pumpKw"); if (pkI && !pkI.value && ir.defaultPumpKw != null) pkI.value = ir.defaultPumpKw;
      var phI = $("#pumpHours"); if (phI && !phI.value && ir.defaultHours != null) phI.value = ir.defaultHours;
      var pmI = $("#pumpMonths"); if (pmI && !pmI.value && ir.defaultMonths != null) pmI.value = ir.defaultMonths;
      var nf = new Intl.NumberFormat("tr-TR");
      if (k.panelW != null) setText("#aPanelW", k.panelW + " Wp");
      if (k.areaPerKwp != null) setText("#aArea", k.areaPerKwp + " m²/kWp");
      if (k.costPerKwp != null) setText("#aCost", "₺" + nf.format(k.costPerKwp) + "/kWp");
      if (k.co2PerKwh != null) setText("#aCo2", new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(k.co2PerKwh) + " kg/kWh");
    }
    // ============================================================
    // SEPET — localStorage "gespa-cart" = { paketId: adet }
    // Ürün verisi config.packages'ten okunur; birim fiyat kuralı vitrinle
    // AYNIDIR: havale fiyatı birim başına en yakın 50 ₺'ye yuvarlanır.
    // ============================================================
    // İndirim oranı: ürüne `discountPct` yazıldıysa O, yoksa site geneli
    // config.cartDiscountPct. TÜM fiyat noktaları bu yardımcıyı kullanır.
    function pkgPct(p) {
      return (p && p.discountPct != null ? p.discountPct : CFG.cartDiscountPct) || 0;
    }
    // İndirim rozeti: indirim YALNIZ havale/EFT ödemesinde uygulanır; rozet de öyle
    // yazar (eski "sepette indirim" yazısı kartla ödeyeni yanıltıyordu). Oran config'ten gelir.
    // Oran metni: hesap ondalık oranla yapılır (ör. 6.1 → tam ₺23.000), METİN
    // yuvarlanmış oranı yazar ("%6"); "%6.1" basılmaz. build.js pctTxt ile AYNI.
    function pctTxt(x) { return Math.round(x); }
    function havaleBadge(pct) {
      pct = pctTxt(pct);
      return L("Havale/EFT'de %" + pct + " indirim", pct + "% off by bank transfer", pct + " % Rabatt bei Überweisung", "−" + pct + " % при банковском переводе");
    }
    // Fiyat notu: kargo sabit ücretlidir ve ürüne eklenir; `freeShipping: true`
    // üründe kargo fiyata DAHİLDİR.
    // TEK KURAL — vitrin kartı, katalog kartı ve ürün sayfası bunu kullanır;
    // build.js `vatNote()` aynısını statik çıktıya basar.
    // Tek adet kargo ücreti — config.js GESPA.shipCalc (sepet ve sunucuyla aynı işlev).
    // {free: null|"dahil"|"esik", one, two (panelde 2 adet; yoksa null)}
    function shipFee(p) {
      if (!p || !window.GESPA || !GESPA.shipCalc) return { free: "dahil", one: 0, two: null };
      var tl = pkgUnit(p, 1).list || 0;
      var a = GESPA.shipCalc([{ id: p.id, qty: 1 }], { listTL: tl });
      if (a.free) return { free: a.free, one: 0, two: null };
      var c = (((CFG.commerce || {}).shipping || {}).classes || {})[p.ship];
      var b = c && c.pair != null ? GESPA.shipCalc([{ id: p.id, qty: 2 }], { listTL: tl * 2 }) : null;
      return { free: null, one: a.total, two: b && !b.free ? b.total : null };
    }
    function vatNote(p) {
      var sf = shipFee(p), nfS = new Intl.NumberFormat("tr-TR");
      return sf.free === "dahil"
        ? L("KDV ve kargo dahil", "VAT & shipping included", "Inkl. MwSt. & Versand", "НДС и доставка включены")
        : sf.free
          ? L("KDV dahil · kargo ücretsiz", "VAT included · free shipping", "Inkl. MwSt. · Versand kostenlos", "НДС включён · доставка бесплатно")
          : L("KDV dahil · kargo ₺", "VAT included · shipping ₺", "Inkl. MwSt. · Versand ₺", "НДС включён · доставка ₺") + nfS.format(sf.one);
    }
    // JS ile çizilen ürün/paket adını DICT'ten çevirir (yoksa zarifçe TR kalır).
    function TD(t) {
      var lang = (window.GESPA && GESPA.lang) || "tr";
      if (lang === "tr") return t;
      try { var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[lang]; return (d && d[t]) || t; }
      catch (e) { return t; }
    }
    // Ürünü kimliğinden bulur. Hazır paketler (set-yolcu / set-kargo) de
    // config.packages içinde GERÇEK ÜRÜNDÜR — ayrı bir sanal katman yoktur.
    function rawPkgOf(id) { var f = null; (CFG.packages || []).forEach(function (x) { if (x.id === id) f = x; }); return f; }
    // Paketin içindekiler (`parts`) — ürün nesneleri olarak.
    function partsOf(p) {
      return ((p && p.parts) || []).map(rawPkgOf).filter(Boolean);
    }
    // ₺ FİYAT KURALI — kur.js `tlRound` ile BİREBİR aynı (sunucu ve build onu
    // kullanır; test üçünü karşılaştırır). Katalog fiyatları USD'dir; ₺ = USD ×
    // CFG.usdTry. Canlı kur açıkken sunucu config.js'i uygulanan kurla gönderir.
    // 10.000 ₺ ve üstü 100'e, 1.000 ₺ ve üstü 50'ye, altı 10'a yuvarlanır.
    function tlRound(v) { var s = v >= 10000 ? 100 : v >= 1000 ? 50 : 10; return Math.round(v / s) * s; }
    function usdToTl(v) { return tlRound((+v || 0) * (CFG.usdTry || 0)); }
    // Birim fiyatlar (₺): list = liste, cart = havale/EFT, usd = yaklaşık $
    // ADET FİYATI (`bulk: {min, price}`): sepetteki adet `min`'e ulaşınca
    // birim fiyat `bulk.price` olur (ör. 5'li alım). qty verilmezse tekli
    // fiyat döner — kart, ürün sayfası ve akış tekli fiyatı gösterir.
    // server.js pkgListTL(p, cfg, qty) ile AYNI kural.
    function bulkOn(p, qty) { return !!(p.bulk && p.bulk.price != null && qty >= (p.bulk.min || 0)); }
    function pkgUnit(p, qty) {
      var RATE = CFG.usdTry || 0, pct = pkgPct(p);
      // priceOnRequest: fiyat girilmemis urun — tutar URETILMEZ, cagiran
      // "Teklif alin" gosterir ve urun sepete eklenmez.
      if (p.price == null) return { list: null, cart: null, usd: 0, poa: true };
      var base = bulkOn(p, qty) ? p.bulk.price : p.price;
      var tl = p.currency === "USD" ? usdToTl(base) : base;
      return {
        list: tl,
        // noCartDiscount: fiyat zaten net (ör. kampanya fiyatı) — üstüne
        // havale/EFT indirimi BİNMEZ. TÜM fiyat noktaları bu kuralı izler.
        // Min(): ucuz üründe 50'ye yuvarlama havale fiyatını listenin ÜSTÜNE
        // çıkarabiliyordu (₺130 → ₺150). Havale hiçbir zaman listeyi geçmez.
        cart: p.noCartDiscount ? tl : Math.min(tl, Math.round(tl * (100 - pct) / 100 / 50) * 50),
        // yalnız "≈ $" gösterimi için; kuruşlu USD fiyat (KDV'li) yuvarlanır
        usd: p.currency === "USD" ? Math.round(base) : (RATE ? Math.round(base / RATE) : 0),
        bulk: bulkOn(p, qty)
      };
    }
    // Ürünün 5'li (bulk) birim fiyatı ₺; yoksa null.
    function bulkTL(p) {
      if (!p.bulk || p.bulk.price == null) return null;
      return p.currency === "USD" ? usdToTl(p.bulk.price) : p.bulk.price;
    }
    var cart = (function () {
      var KEY = "gespa-cart";
      function pkgOf(id) { return rawPkgOf(id); }
      // Sepette yalnız SATIŞTAKİ ürün durur: config'te olan, fiyatı belli
      // (priceOnRequest değil) ve adedi pozitif. Tarayıcıda eski bir ürün
      // kimliği kalabiliyordu (kaldırılan paketler, eski "set:<id>" anahtarı):
      // sepet listesi onu göstermiyor ama üst menü rozeti sayıyordu, 1 ürünlü
      // sepette "2" yazıyordu. Rozet, liste ve ödeme artık AYNI süzgeci okur.
      function sellable(id) { var p = pkgOf(id); return !!(p && p.price != null && p.stock !== 0); }   // stock:0 = tükendi, satılamaz
      // Adet tavanı: 99, ürünün `stock` adedi sayıysa o ("Son 1 adet" üründen 2 tane
      // sepete girmez). server.js basketLines AYNI tavanı uygular.
      function maxQty(id) { var p = pkgOf(id); return (p && typeof p.stock === "number" && p.stock > 0) ? Math.min(99, p.stock) : 99; }
      function clean(c) {
        var out = {};
        if (c && typeof c === "object" && !Array.isArray(c)) Object.keys(c).forEach(function (id) {
          var q = Math.floor(+c[id]);
          if (q > 0 && sellable(id)) out[id] = Math.min(maxQty(id), q);
        });
        return out;
      }
      function stored() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } }
      function read() { return clean(stored()); }
      function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} badge(); }
      function count() { var c = read(), n = 0; Object.keys(c).forEach(function (k) { n += c[k]; }); return n; }
      // Sepete ekleme olayı (anonim sayaç; GESPA.track aşağıdaki sayaç betiğinde tanımlıdır)
      function track(id) { try { if (window.GESPA && GESPA.track) GESPA.track("cart", id); } catch (e) {} }
      function badge() { var n = count(); $$(".cart-count").forEach(function (b) { b.textContent = n; b.hidden = !n; }); }
      // Açılışta kayıt bir kez temizlenir; geçersiz satır depoda birikmesin.
      (function () { var s = stored(), c = clean(s); if (JSON.stringify(s) !== JSON.stringify(c)) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} } })();
      return {
        read: read, count: count, badge: badge, pkgOf: pkgOf, max: maxQty,
        clear: function () { write({}); },
        add: function (id, qty) { if (!sellable(id)) return; var c = read(); c[id] = Math.max(1, Math.min(maxQty(id), (c[id] || 0) + (qty || 1))); write(c); track(id); },
        setQty: function (id, qty) { var c = read(), before = c[id] || 0; if (qty > 0 && sellable(id)) c[id] = Math.min(maxQty(id), Math.floor(qty)); else delete c[id]; write(c); if (c[id] > before) track(id); },
        remove: function (id) { var c = read(); delete c[id]; write(c); }
      };
    })();
    // Üst menüye sepet simgesi — istemci tarafı özellik olduğundan JS ile
    // enjekte edilir (sayfalara elle eklenmez); rozet toplam adedi gösterir.
    (function () {
      var acts = $(".nav-actions"); if (!acts) return;
      var a = doc.createElement("a");
      a.className = "cart-btn"; a.href = "sepet.html";
      a.setAttribute("aria-label", L("Sepet", "Cart", "Warenkorb", "Корзина"));
      a.innerHTML = '<span aria-hidden="true">🛒</span><b class="cart-count" hidden>0</b>';
      acts.insertBefore(a, $("#themeToggle", acts) || acts.firstChild);
      cart.badge();
      window.addEventListener("storage", function (e) { if (e.key === "gespa-cart") cart.badge(); });
    })();
    // Sistem Kurucu (builder.js) fiyatı KENDİSİ hesaplamaz: mağaza ürününün
    // birim fiyatı (pkgUnit), havale oranı ve sepet buradan okunur. Kurucu
    // eskiden ayrı fiyat listesi tutuyordu ve mağazayla çelişiyordu.
    window.GESPA = window.GESPA || {};
    window.GESPA.shop = { pkg: rawPkgOf, unit: pkgUnit, pct: pkgPct, cart: cart };
    // "Sepete eklendi" onayı: Sepete git / Alışverişe devam et
    function cartPop(name) {
      var old = $(".cart-pop"); if (old) old.parentNode.removeChild(old);
      var d = doc.createElement("div");
      d.className = "cart-pop";
      d.innerHTML = '<div class="cart-pop-box" role="dialog" aria-modal="true">' +
        '<p class="cart-pop-ok">✅ <b>' + name + "</b> " + L("sepete eklendi.", "added to cart.", "wurde in den Warenkorb gelegt.", "добавлен в корзину.") + "</p>" +
        '<div class="cart-pop-btns">' +
        '<a class="btn" href="sepet.html">🛒 ' + L("Sepete git", "Go to cart", "Zum Warenkorb", "В корзину") + " (" + cart.count() + ")</a>" +
        '<button class="btn btn-ghost" type="button" data-close>← ' + L("Alışverişe devam et", "Continue shopping", "Weiter einkaufen", "Продолжить покупки") + "</button>" +
        "</div></div>";
      doc.body.appendChild(d);
      var close = function () { if (d.parentNode) d.parentNode.removeChild(d); };
      d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) close(); });
      doc.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { close(); doc.removeEventListener("keydown", esc); } });
    }

    // ---- Paket detay sayfası (paket-*.html) — fiyat, sipariş akışı, Product LD ----
    (function () {
      var host = document.querySelector("[data-pkg-detail]");
      if (!host || !CFG.packages) return;
      var p = null;
      CFG.packages.forEach(function (x) { if (x.id === host.getAttribute("data-pkg-detail")) p = x; });
      if (!p || p.price == null) return;
      var nf = new Intl.NumberFormat("tr-TR");
      var RATE = CFG.usdTry || 0;
      var pct = p.noCartDiscount ? 0 : pkgPct(p);          // ürüne özel oran
      var tlOf = function (v) { return p.currency === "USD" ? usdToTl(v) : v; };
      var usdOf = function (v) { return p.currency === "USD" ? Math.round(v) : (RATE ? Math.round(v / RATE) : 0); };
      // Birim tutarlar (adet ile çarpılır) — kural sepet/vitrinle AYNI (pkgUnit)
      var unit = pkgUnit(p);
      // 5'li (bulk) adet fiyatı satırı: `[data-pkg-bulk]` ürün sayfası betiğinin
      // bıraktığı boş yer tutucudur; dil değişince yeniden yazılır.
      var bulkEl = document.querySelector("[data-pkg-bulk]");
      var bT = bulkTL(p);
      var applyBulk = function () {
        if (!bulkEl || bT == null) return;
        var n = p.bulk.min;
        bulkEl.textContent = "📦 " + L(n + " adet ve üzeri alımda adet fiyatı ₺" + nf.format(bT),
          "Buy " + n + " or more: ₺" + nf.format(bT) + " per unit",
          "Ab " + n + " Stück: ₺" + nf.format(bT) + " pro Stück",
          "От " + n + " шт.: ₺" + nf.format(bT) + " за штуку");
        bulkEl.hidden = false;
      };
      applyBulk();
      document.addEventListener("gespa:lang", applyBulk);
      var unitList = unit.list, unitCart = unit.cart;
      var qty = 1;                                                          // adet (adet kutusu değiştirir)
      var set = function (sel, txt) { document.querySelectorAll(sel).forEach(function (el) { el.textContent = txt; }); };
      set("[data-pkg-price]", "₺" + nf.format(unitList));
      // İndirimli ürün: üstü çizili önceki fiyat + −%N rozeti (build.js OLDPRICE bloğu).
      // Yalnız kampanya SÜRERKEN gösterilir; süre dolduysa statik blok silinir.
      (function () {
        var end = (CFG.campaign || {}).endsAt ? new Date(CFG.campaign.endsAt).getTime() : 0;
        var on = end > 0 && Date.now() < end && p.oldPrice > p.price && tlOf(p.oldPrice) > unitList;
        var olds = document.querySelectorAll("[data-pkg-old],[data-pkg-off]");
        if (!on) { olds.forEach(function (el) { el.remove(); }); return; }
        var pr = document.querySelector(".pd-price [data-pkg-price]");
        if (!olds.length && pr) {
          pr.insertAdjacentHTML("afterend", ' <s class="pd-old" data-pkg-old></s> <b class="pd-off" data-pkg-off></b>');
        }
        set("[data-pkg-old]", "₺" + nf.format(tlOf(p.oldPrice)));
        set("[data-pkg-off]", "−%" + Math.round((1 - p.price / p.oldPrice) * 100));
      })();
      if (usdOf(p.price)) set("[data-pkg-alt]", "≈ $" + nf.format(usdOf(p.price)));
      if (p.sku) set("[data-pkg-sku]", p.sku);
      // Stok: config'teki `stock` GERÇEK adettir; az kalanda "Son N adet" yazar.
      // Yazılmamışsa sayfadaki commerce.stockLabel rozeti olduğu gibi kalır.
      var maxQty = 99;
      if (p.stock != null) {
        maxQty = Math.max(0, p.stock);
        // Dil, main.js çalışırken henüz "tr" olabilir; i18n sayı içeren metni
        // DICT'te bulamaz. Bu yüzden etiket gespa:lang olayında YENİDEN yazılır.
        var stockText = function () {
          return p.stock === 0
            ? L("Tükendi", "Out of stock", "Ausverkauft", "Нет в наличии")
            : p.stock <= 3
              ? L("Son " + p.stock + " adet", "Only " + p.stock + " left", "Nur noch " + p.stock + " Stück", "Осталось " + p.stock + " шт.")
              : L("Stokta: " + p.stock + " adet", p.stock + " in stock", p.stock + " auf Lager", "В наличии: " + p.stock + " шт.");
        };
        var applyStock = function () { set("[data-pkg-stock]", stockText()); };
        applyStock();
        document.addEventListener("gespa:lang", applyStock);
      }
      // KDV/kargo notu ve kargo bilgi satırı — config'teki freeShipping'e göre.
      // Build statik basar; burada dil değişiminde yeniden yazılır.
      var applyShip = function () {
        set("[data-pkg-vat]", p.freeShipping
          ? L("KDV ve kargo dahil fiyattır.", "Price includes VAT and shipping.",
              "Preis inkl. MwSt. und Versand.", "Цена включает НДС и доставку.")
          : L("KDV dahil fiyattır.", "Price includes VAT.", "Preis inkl. MwSt.", "Цена включает НДС."));
        var sf = shipFee(p);
        var rule = L("Kargo ücreti ürün fiyatına eklenir ve sepette ayrıca gösterilir; birden fazla üründe kargoda indirim uygulanır.",
          "The shipping fee is added to the product price and shown separately in the cart; a shipping discount applies when you order several products.",
          "Die Versandkosten kommen zum Produktpreis hinzu und werden im Warenkorb separat ausgewiesen; bei mehreren Produkten gibt es Versandrabatt.",
          "Стоимость доставки добавляется к цене товара и показывается в корзине отдельно; при заказе нескольких товаров действует скидка на доставку.");
        set("[data-pkg-ship]", sf.free === "dahil"
          ? L("Türkiye'nin her yerine ücretsiz kargo ile gönderilir; kargo ücreti fiyata dahildir.",
              "Free shipping to anywhere in Türkiye; shipping is included in the price.",
              "Kostenloser Versand in die ganze Türkei; der Versand ist im Preis enthalten.",
              "Бесплатная доставка по всей Турции; доставка включена в цену.")
          : sf.free
            ? L("Türkiye'nin her yerine ücretsiz kargo ile gönderilir.", "Free shipping to anywhere in Türkiye.", "Kostenloser Versand in die ganze Türkei.", "Бесплатная доставка по всей Турции.")
            : L("Türkiye'nin her yerine kargo ile gönderilir. ", "Ships to anywhere in Türkiye. ", "Versand in die ganze Türkei. ", "Доставка по всей Турции. ") + rule);
        // Fiyat kutusundaki kargo satırı: canlı kurla "ürün + kargo" yeniden yazılır
        var rowEl = document.querySelector("[data-pkg-shiprow]");
        if (rowEl && !sf.free) {
          var bs = rowEl.querySelectorAll("b"), one = pkgUnit(p, 1).list;
          if (bs.length && one) bs[bs.length - 1].textContent = "₺" + nf.format(one + sf.one);
        }
      };
      applyShip();
      document.addEventListener("gespa:lang", applyShip);
      if (!pct) document.querySelectorAll(".pd-havale").forEach(function (el) { el.hidden = true; });
      if (pct) {
        set("[data-pkg-cart]", "🛒 " + havaleBadge(pct));
        set("[data-pkg-havale]", "₺" + nf.format(unitCart));
        var pctS = pctTxt(pct);
        set("[data-pkg-cta]", "🛒 " + L("Sepete ekle — havale/EFT'de %" + pctS + " indirim", "Add to cart — " + pctS + "% off by bank transfer", "In den Warenkorb — " + pctS + " % Rabatt bei Überweisung", "В корзину — скидка " + pctS + " % при переводе"));
      }
      // WhatsApp bilgi linkleri — ürün adı + kod + adet + sayfa adresi (CRO FAZ 2)
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      var waHref = function (msg) { return "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg); };
      var pageUrl = ((CFG.company && CFG.company.web) || "") + "/" + (p.url || "");
      var applyWa = function () {
        if (!wa) return;
        var tag = p.sku ? " (" + p.sku + ")" : "";
        document.querySelectorAll("[data-pkg-wa]").forEach(function (el) {
          el.href = waHref(L("Merhaba GESPA, \"" + p.name + "\"" + tag + " hakkında bilgi almak istiyorum. Adet: " + qty + ". " + pageUrl,
            "Hello GESPA, I would like information about \"" + p.name + "\"" + tag + ". Quantity: " + qty + ". " + pageUrl,
            "Hallo GESPA, ich interessiere mich für \"" + p.name + "\"" + tag + ". Menge: " + qty + ". " + pageUrl,
            "Здравствуйте, GESPA, интересует «" + p.name + "»" + tag + ". Количество: " + qty + ". " + pageUrl));
          el.target = "_blank"; el.rel = "noopener";
        });
        document.querySelectorAll("[data-pkg-review]").forEach(function (el) {
          el.href = waHref(L("Merhaba GESPA, \"" + p.name + "\"" + tag + " ürünü için yorumum: ",
            "Hello GESPA, my review of \"" + p.name + "\"" + tag + ": ",
            "Hallo GESPA, meine Bewertung zu \"" + p.name + "\"" + tag + ": ",
            "Здравствуйте, GESPA, мой отзыв о «" + p.name + "»" + tag + ": "));
        });
      };
      applyWa();
      document.addEventListener("gespa:lang", applyWa);
      // Taksit satırı: kart ödemesi açıksa görünür; tami'de en yüksek taksit sayısı yazılır.
      var tkEl = document.querySelector("[data-pay-taksit]");
      if (tkEl) fetch("/api/pay/status").then(function (r) { return r.json(); }).then(function (st) {
        if (!st || !st.enabled) { tkEl.hidden = true; return; }
        if (tkEl.textContent.trim().length > 10 && (CFG.commerce || {}).taksitMax) return;   // statik metin (config) yeterli
        var n = st.taksit && st.taksit.secenekler && st.taksit.secenekler.length ? Math.max.apply(null, st.taksit.secenekler) : 0;
        var sp = tkEl.querySelector("span");
        var write = function () {
          if (sp) sp.textContent = n
            ? L("Kredi kartına " + n + " taksite kadar — ödeme sayfasında seçilir", "Up to " + n + " instalments by card — chosen on the payment page", "Bis zu " + n + " Raten per Karte — auf der Zahlungsseite wählbar", "До " + n + " платежей картой — выбирается на странице оплаты")
            : L("Kredi kartına taksit — ödeme sayfasında seçilir", "Card instalments — chosen on the payment page", "Ratenzahlung per Karte — auf der Zahlungsseite wählbar", "Рассрочка картой — выбирается на странице оплаты");
        };
        write(); tkEl.hidden = false; document.addEventListener("gespa:lang", write);
      }).catch(function () {});
      // Adet kutusu (− n +) — seçilen adet "Sepete ekle" ile sepete geçer
      var qtyIn = document.querySelector("[data-qty-input]");
      // Üst sınır stoktur: stokta 1 varsa müşteri 5 adet sipariş edemez.
      // 5'li (bulk) üründe adet `bulk.min`'e ulaşınca fiyat ve havale tutarı
      // adet fiyatına döner; sepet aynı kuralı pkgUnit(p, qty) ile uygular.
      var showUnit = function () {
        if (bT == null) return;
        var uq = pkgUnit(p, qty);
        set("[data-pkg-price]", "₺" + nf.format(uq.list));
        if (pct) set("[data-pkg-havale]", "₺" + nf.format(uq.cart));
        if (bulkEl) bulkEl.classList.toggle("is-on", !!uq.bulk);
      };
      var setQty = function (n) { qty = Math.max(1, Math.min(maxQty || 1, Math.round(n) || 1)); if (qtyIn) qtyIn.value = qty; showUnit(); applyWa(); };
      document.querySelectorAll(".buy-row [data-q]").forEach(function (b) {
        b.addEventListener("click", function () { setQty(qty + (+b.getAttribute("data-q"))); });
      });
      if (qtyIn) qtyIn.addEventListener("input", function () { setQty(parseInt(qtyIn.value, 10)); });
      // TÜKENDİ (stock: 0): satın alma düğmeleri kapanır, müşteri WhatsApp'tan sorabilir.
      var soldOut = p.stock === 0;
      if (soldOut) {
        var markSold = function () {
          document.querySelectorAll("[data-add-cart], [data-add-cart-go]").forEach(function (b) {
            b.setAttribute("aria-disabled", "true"); b.classList.add("is-soldout");
            b.textContent = b.hasAttribute("data-add-cart")
              ? "⛔ " + L("Stokta yok", "Out of stock", "Nicht vorrätig", "Нет в наличии")
              : L("Stok bilgisi için WhatsApp →", "Ask on WhatsApp →", "Per WhatsApp anfragen →", "Спросить в WhatsApp →");
          });
        };
        markSold(); document.addEventListener("gespa:lang", markSold);
      }
      // "Sepete ekle": ürünü ekler, onay penceresi açar (Sepete git / Alışverişe devam)
      document.querySelectorAll("[data-add-cart]").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          if (soldOut) return;
          cart.add(p.id, qty);
          cartPop(p.name);
        });
      });
      // Alt banttaki CTA: sepette yoksa ekler, doğrudan sepete götürür
      document.querySelectorAll("[data-add-cart-go]").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          if (soldOut) { var w = document.querySelector("[data-pkg-wa]"); if (w && w.href) window.open(w.href, "_blank"); return; }
          if (!cart.read()[p.id]) cart.add(p.id, qty);
          location.href = "sepet.html";
        });
      });
      // Product JSON-LD (liste fiyatı, orijinal para birimi)
      if (!document.querySelector('script[data-gld="product"]')) {
        var web = (CFG.company && CFG.company.web) || "";
        var ld = { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.desc,
          image: p.img ? web + "/" + p.img : undefined, sku: p.sku || undefined,
          brand: { "@type": "Brand", name: "GESPA Enerji" }, url: web + "/" + (p.url || "") };
        ld.offers = { "@type": "Offer", price: p.price, priceCurrency: p.currency || "TRY", availability: "https://schema.org/InStock" };
        var sc = document.createElement("script"); sc.type = "application/ld+json"; sc.textContent = JSON.stringify(ld);
        document.head.appendChild(sc);
      }
    })();

    // ---- Motor seçici + hazır paket (elektrikli-arac-donusum.html) ----------
    // Müşteri hangi panelin aracına uyduğunu bilmediği için satış burada
    // takılıyordu: araç tipini seçiyor, uygun panel + şarj kontrol cihazı +
    // kablo hazır paket olarak çıkıyor ve tek düğmeyle sepete giriyor.
    // PAKETİN KENDİ FİYATI YOK — toplam, config.evSets[].items ürünlerinin
    // pkgUnit() değerlerinden toplanır. İkinci bir fiyat kaynağı doğmaz.
    (function () {
      var host = $("#motorSets");
      if (!host || !CFG.evSets || !CFG.evSets.length || !CFG.packages) return;
      var nf = new Intl.NumberFormat("tr-TR");
      var tl = function (n) { return "₺" + nf.format(n); };
      // JS ile çizilen ürün adı/metni DICT'ten çevrilir (yoksa TR kalır).
      function T(t) {
        var lang = (window.GESPA && GESPA.lang) || "tr";
        if (lang === "tr") return t;
        try { var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[lang]; return (d && d[t]) || t; }
        catch (e) { return t; }
      }
      function esc(t) {
        return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) {
          return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
        });
      }
      // Seçici yalnızca araç tipini sorar; FİYAT VE İÇERİK bağlı olduğu
      // gerçek üründen (`st.pkg`) gelir. Ürün yoksa/fiyatsızsa o kart hiç
      // gösterilmez — eksik paket satılmasın.
      function setOf(st) {
        var pk = cart.pkgOf(st.pkg);
        if (!pk || pk.price == null) return null;
        var u = pkgUnit(pk);
        var lines = partsOf(pk).map(function (m) {
          var mu = pkgUnit(m);
          return { p: m, list: mu.list, cart: mu.cart };
        });
        if (!lines.length) return null;
        return { st: st, pk: pk, lines: lines, listT: u.list, cartT: u.cart, allFree: !!pk.freeShipping };
      }
      var sets = [];
      CFG.evSets.forEach(function (st) { var d = setOf(st); if (d) sets.push(d); });
      if (!sets.length) return;

      var secili = 0;
      // MÜŞTERİYE GÖNDERİLEN BAĞLANTI: ?set=<id> o paketi seçili açar.
      // Kart değiştikçe adres çubuğu da güncellenir (replaceState), böylece
      // adresi kopyalamak "bu paketi al" bağlantısını verir.
      var qs = /[?&]set=([a-z0-9_-]+)/i.exec(location.search);
      if (qs) sets.forEach(function (d, i) { if (d.st.id === qs[1].toLowerCase()) secili = i; });
      function adres(i) { return location.pathname + "?set=" + sets[i].st.id + "#paketler"; }
      function ciz() {
        var h = '<div class="mset-pick" role="tablist">';
        sets.forEach(function (d, i) {
          h += '<button type="button" class="mset-card' + (i === secili ? " on" : "") + '"'
            + ' role="tab" aria-selected="' + (i === secili) + '" data-set="' + i + '">'
            + (d.st.img ? '<span class="mset-media"><img src="' + esc(d.st.img) + '" alt="' + esc(T(d.st.title)) + '" width="424" height="341" loading="lazy" /></span>' : "")
            + '<span class="mset-txt"><b>' + esc(T(d.st.title)) + "</b>"
            + '<em>' + esc(T(d.st.hint)) + "</em>"
            + '<span class="mset-sum">' + tl(d.listT) + " <small>"
            + L("set fiyatı", "set price", "Set-Preis", "цена комплекта") + "</small></span></span></button>";
        });
        h += "</div>";

        var d = sets[secili];
        h += '<div class="mset-detail">';
        // Sol görsel SEÇİLEN ARACIN kurulum kadrajıdır; sette yoksa yedeğe düşer.
        // `proofKind: "vehicle"`: elimizde panelli kurulum fotoğrafı yoksa sol
        // görsel aracın kendisidir; "Panel montaj örneği" demek yanıltırdı.
        var proof = d.st.proof || CFG.evSetProof;
        var aracFoto = d.st.proof && d.st.proofKind === "vehicle";
        if (proof) {
          h += '<div class="mset-proof"><img src="' + esc(proof) + '" alt="'
            + esc(T(d.st.title))
            + (aracFoto ? "" : " — " + esc(L("çatıya monte güneş paneli", "solar panel mounted on the roof",
                    "auf dem Dach montiertes Solarmodul", "солнечная панель на крыше")))
            + '" width="408" height="306" loading="lazy" data-zoom /><span>'
            + (aracFoto
              ? L("Araç tipi örneği", "Vehicle type example", "Fahrzeugtyp-Beispiel", "Пример типа транспорта")
              : L("Panel montaj örneği", "Panel mounting example", "Beispiel für die Modulmontage", "Пример монтажа панели")) + "</span></div>";
        }
        h += '<div class="mset-body"><h3>' + esc(TD(d.pk.name)) + "</h3>";
        h += '<ul class="mset-items">';
        d.lines.forEach(function (l) {
          var ad = esc(T(l.p.name));
          h += "<li><span>" + (l.p.url ? '<a href="' + esc(l.p.url) + '">' + ad + "</a>" : ad)
            + "</span><b>" + tl(l.list) + "</b></li>";
        });
        h += "</ul>";
        h += '<p class="mset-total"><span>' + L("Set toplamı", "Set total", "Set-Summe", "Итого за комплект")
          + "</span><strong>" + tl(d.listT) + "</strong></p>";
        // Havale satırı yalnız GERÇEKTEN indirim varsa yazılır (BOOST net fiyatlı).
        if (d.cartT < d.listT) {
          h += '<p class="mset-havale">💰 ' + L("Havale/EFT ile: ", "By bank transfer: ", "Per Überweisung: ", "Банковским переводом: ")
            + "<b>" + tl(d.cartT) + "</b></p>";
        }
        h += '<p class="mset-note">' + vatNote(d.pk) + "</p>";
        h += '<div class="mset-cta"><button type="button" class="btn" data-mset-add>🛒 '
          + L("Paketi sepete ekle", "Add set to cart", "Set in den Warenkorb", "Добавить комплект в корзину") + "</button>"
          + (d.pk.url ? '<a class="btn btn-ghost" href="' + esc(d.pk.url) + '">📄 '
              + L("Ürün sayfası", "Product page", "Produktseite", "Страница товара") + "</a>" : "")
          + '<a class="btn btn-ghost" data-c-wa href="#" target="_blank" rel="noopener">💬 '
          + L("Aracıma uyar mı?", "Will it fit my vehicle?", "Passt es zu meinem Fahrzeug?", "Подойдёт ли моему транспорту?") + "</a>"
          + "</div>";
        // Satıcı bağlantıları: biri paketi ANLATAN sayfa, diğeri müşteriyi
        // doğrudan sepete götüren hızlı sipariş adresi.
        h += '<p class="mset-links">'
          + '<button type="button" class="mset-share" data-mset-link="sayfa">🔗 '
          + L("Sayfa bağlantısı", "Page link", "Seiten-Link", "Ссылка на страницу") + "</button>"
          + '<button type="button" class="mset-share" data-mset-link="sepet">🛒 '
          + L("Hızlı sipariş bağlantısı", "Quick-order link", "Schnellbestell-Link", "Ссылка для быстрого заказа") + "</button></p>";
        h += '<p class="mset-fine">' + L(
          "Fotoğraftaki araçlar yalnızca tip örneğidir — araç satışa dahil değildir; satışa konu olan yukarıda listelenen ürünlerdir.",
          "The vehicles shown are type examples only — the vehicle is not included; what is sold is the products listed above.",
          "Die gezeigten Fahrzeuge sind nur Typbeispiele — das Fahrzeug ist nicht enthalten; verkauft werden die oben aufgeführten Produkte.",
          "Показанные транспортные средства — только примеры типа; сам транспорт не продаётся, продаются перечисленные выше товары.") + "</p>";
        h += "</div></div>";
        host.innerHTML = h;

        $$(".mset-card", host).forEach(function (b) {
          b.addEventListener("click", function () {
            secili = +b.getAttribute("data-set") || 0;
            try { history.replaceState(null, "", adres(secili)); } catch (e) {}
            ciz();
          });
        });
        var add = $("[data-mset-add]", host);
        if (add) add.addEventListener("click", function () {
          // Paket GERÇEK ÜRÜNDÜR: sepete tek satır olarak kendi kimliğiyle
          // girer (fiyat, iyzico, dekont ve akış hep bu kimliği görür).
          var pk = sets[secili].pk;
          cart.add(pk.id, 1);
          cartPop(TD(pk.name));
        });
        // Paket bağlantıları: mutlak adres, müşteriye doğrudan gönderilebilir.
        // "sayfa" paketi anlatır, "sepet" tek tıkla sepete atıp sepete götürür.
        var kok = location.pathname.replace(/[^/]*$/, "");
        $$("[data-mset-link]", host).forEach(function (lnk) {
          lnk.addEventListener("click", function () {
            // "sayfa" = paketin KENDİ ürün sayfası (müşteriye gönderilen
            // bağımsız adres), "sepet" = tek tıkla sepete atan hızlı sipariş.
            var pk = sets[secili].pk;
            var url = lnk.getAttribute("data-mset-link") === "sepet"
              ? location.origin + kok + "sepet.html?ekle=" + pk.id
              : location.origin + kok + (pk.url || "");
            var ok = function () {
              var esk = lnk.innerHTML;
              lnk.innerHTML = "✓ " + L("Kopyalandı", "Copied", "Kopiert", "Скопировано");
              setTimeout(function () { lnk.innerHTML = esk; }, 2200);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, yedek);
            else yedek();
            function yedek() {
              var t = doc.createElement("textarea");
              t.value = url; doc.body.appendChild(t); t.select();
              try { doc.execCommand("copy"); ok(); } catch (e) {}
              doc.body.removeChild(t);
            }
          });
        });
        // WhatsApp bağlantısını seçili pakete göre doldur (numara config'ten).
        var wa = $(".mset-cta [data-c-wa]", host);
        var no = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
        if (wa && no) {
          wa.href = "https://wa.me/" + no + "?text=" + encodeURIComponent(
            L("Merhaba, ", "Hello, ", "Hallo, ", "Здравствуйте, ") + T(d.st.title)
            + L(" için güneş paketi hakkında bilgi almak istiyorum.", " — I would like information about the solar set.",
                " — ich hätte gerne Informationen zum Solar-Set.", " — хочу узнать о солнечном комплекте."));
        }
      }
      ciz();
      // ?set= ile gelindiyse bölüme kaydır: bölüm JS ile çizildiği için
      // tarayıcının kendi #paketler çapası yükleme anında tutmaz.
      if (qs) setTimeout(function () {
        var sec = $("#paketler");
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: "start", behavior: "smooth" });
      }, 120);
      // Dil değişince yeniden çiz — metinler JS ile üretiliyor. Olay
      // `document` üzerinde gönderiliyor (bubbles:false) — window'da dinlenmez.
      doc.addEventListener("gespa:lang", function () { ciz(); });
    })();

    // ---- Online satış kataloğu (online-satis.html) — e-ticaret kart ızgarası ----
    // TÜM veri config.packages'ten gelir; ürün sayısı arttıkça ızgara kendiliğinden
    // büyür ve kategori süzgeci config'teki group alanlarından üretilir.
    (function () {
      var grid = $("#shopGrid");
      if (!grid || !CFG.packages) return;
      var nf = new Intl.NumberFormat("tr-TR");
      var shopWa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      var items = (CFG.packages || []).filter(function (p) { return p.price != null || p.priceOnRequest; });
      // Tükenen ürün (stock: 0) listede kalır ama EN SONA iner; müşteri önce
      // satın alabileceği ürünü görsün (27 Eki 2026).
      items = items.filter(function (p) { return p.stock !== 0; }).concat(items.filter(function (p) { return p.stock === 0; }));
      // Kampanya: bitiş tarihi config.campaign.endsAt'ten okunur (tek kaynak).
      var camp = CFG.campaign || {};
      var campEnd = camp.endsAt ? new Date(camp.endsAt).getTime() : 0;
      function saleLive() { return campEnd > 0 && Date.now() < campEnd; }
      // L() aktif dili çağrı anında okur; dil değişince yeniden çağrılır
      function groupLabel(g) {
        return ({
          offgrid: L("Taşınabilir & Off-Grid", "Portable & Off-Grid", "Tragbar & Off-Grid", "Портативные и off-grid"),
          ongrid: L("Çatı / On-Grid", "Rooftop / On-Grid", "Aufdach / On-Grid", "Крышные / On-grid"),
          irrigation: L("Tarımsal Sulama", "Agricultural Irrigation", "Bewässerung", "Аграрный полив"),
          accessory: L("Elektrikli Araç", "Electric Vehicle", "E-Fahrzeug", "Электромобиль"),
          panel: L("Panel & Ekipman", "Panels & Equipment", "Module & Zubehör", "Панели и оборудование"),
          cable: L("Kablo & Bağlantı", "Cable & Wiring", "Kabel & Anschluss", "Кабели и подключение"),
          evset: L("Elektrikli Motor Paketleri", "E-Vehicle Solar Sets", "Solar-Sets für E-Fahrzeuge", "Комплекты для электротранспорта"),
          storage: L("Enerji Depolama", "Energy Storage", "Energiespeicher", "Накопители энергии"),
          charge: L("Şarj Kontrol & DC-DC", "Charge Controllers & DC-DC", "Laderegler & DC-DC", "Контроллеры заряда и DC-DC"),
          lighting: L("Aydınlatma", "Lighting", "Beleuchtung", "Освещение"),
          heat: L("Dizel Isıtıcı", "Diesel Heaters", "Dieselheizungen", "Дизельные обогреватели")
        })[g] || g;
      }
      // Katalog süzgecinde üst kategoriye katılan gruplar. config.packages[].group
      // DEĞİŞMEZ: urunler.html vitrininde "evset" kendi başlığıyla ayrı kalır;
      // birleştirme yalnız bu sayfanın çiplerinde ve süzmesinde geçerlidir.
      // Elektrikli motor güneş paketleri müşterinin aradığı "Elektrikli Araç"
      // ürünleridir; ayrı çip aynı ihtiyacı ikiye bölüyordu (3 Eki 2026).
      var CAT_MERGE = { evset: "accessory" };
      function catOf(p) { var g = p.group || "ongrid"; return CAT_MERGE[g] || g; }
      function tName(t) {
        var lang = (window.GESPA && GESPA.lang) || "tr";
        if (lang === "tr") return t;
        try { var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[lang]; return (d && d[t]) || t; }
        catch (e) { return t; }
      }
      // İndirim yalnızca kampanya SÜRERKEN iddia edilir; süre dolunca rozet ve
      // üstü çizili fiyat kaybolur, ürün normal fiyatıyla katalogda kalır.
      function saleOf(p) {
        if (!saleLive() || !p.oldPrice || p.oldPrice <= p.price) return 0;
        return Math.round((1 - p.price / p.oldPrice) * 100);
      }
      function tile(p) {
        var u = pkgUnit(p);
        var cardPct = p.noCartDiscount ? 0 : pkgPct(p);      // ürüne özel oran
        var poa = !!u.poa;                                   // fiyat girilmemis: "Teklif alin"
        // "≈ $" yaklaşık gösterimdir: KDV'li USD fiyat kuruşlu olabilir
        // (Havensis 108 × 1,20 = 129,6); statik liste ve llms-full gibi yuvarlanır.
        var usd = poa ? 0 : (p.currency === "USD" ? Math.round(p.price) : (CFG.usdTry ? Math.round(p.price / CFG.usdTry) : 0));
        var off = saleOf(p);
        var oldTL = p.oldPrice && (p.currency === "USD" ? usdToTl(p.oldPrice) : p.oldPrice);
        var href = p.url || "";
        var media = '<span class="sh-tag">' + tName(p.tag || "") + "</span>" +
          (off ? '<span class="sh-off">−%' + off + "</span>" : "") +
          (p.img ? '<img src="/' + p.img + '" alt="" loading="lazy" decoding="async" />'
                 : '<span class="sh-noimg" aria-hidden="true">🔆</span>');
        // .reveal YOK: süzgeç her tıklamada ızgarayı yeniden çizer ve yeni düğümler
        // IntersectionObserver'a kayıtlı olmadığından gizli kalırdı.
        return '<article class="sh-card' + (off ? " is-sale" : "") + '" data-group="' + (p.group || "ongrid") + '" id="sh-' + p.id + '">' +
          (href ? '<a class="sh-media" href="' + href + '">' + media + "</a>"
                : '<span class="sh-media">' + media + "</span>") +
          '<div class="sh-body">' +
            "<h3>" + (href ? '<a href="' + href + '">' + tName(p.name) + "</a>" : tName(p.name)) + "</h3>" +
            (p.for ? '<p class="sh-for">' + tName(p.for) + "</p>" : "") +
            (poa
              ? '<div class="sh-price"><strong class="sh-poa">' +
                  L("Teklif alın", "Request a quote", "Angebot anfragen", "Запросить предложение") + "</strong></div>" +
                '<p class="sh-vat">' + L("Güncel fiyat için bize ulaşın", "Contact us for current pricing",
                  "Aktuelle Preise auf Anfrage", "Актуальные цены — по запросу") + "</p>"
              : '<div class="sh-price"><strong>₺' + nf.format(u.list) + "</strong>" +
                (off ? '<s class="sh-old">₺' + nf.format(oldTL) + "</s>" : "") +
                (usd ? '<span class="sh-usd">≈ $' + nf.format(usd) + "</span>" : "") + "</div>" +
              (cardPct && u.cart < u.list ? '<p class="sh-hav">💰 ' + L("Havale/EFT ile:", "By bank transfer:", "Per Überweisung:", "Банковским переводом:") +
                " <b>₺" + nf.format(u.cart) + "</b></p>" : "") +
              (bulkTL(p) != null ? '<p class="sh-bulk">📦 ' + L(p.bulk.min + "+ adet:", p.bulk.min + "+ pcs:", "ab " + p.bulk.min + " Stk.:", "от " + p.bulk.min + " шт.:") +
                " <b>₺" + nf.format(bulkTL(p)) + "</b> " + L("/adet", "/unit", "/Stk.", "/шт.") + "</p>" : "") +
              '<p class="sh-vat">' + vatNote(p) + "</p>") +
            '<div class="sh-act">' +
              (href ? '<a class="btn btn-ghost btn-sm" href="' + href + '">' +
                L("Detay", "Details", "Details", "Подробнее") + "</a>" : "") +
              (poa
                ? (shopWa ? '<a class="btn btn-sm" href="https://wa.me/' + shopWa + "?text=" +
                    encodeURIComponent(L(
                      "Merhaba, \"" + p.name + "\" ürünü için fiyat teklifi almak istiyorum.",
                      "Hello, I'd like a price quote for the \"" + p.name + "\" product.",
                      "Hallo, ich hätte gerne ein Preisangebot für \"" + p.name + "\".",
                      "Здравствуйте, хочу получить цену на «" + p.name + "».")) +
                    '" target="_blank" rel="noopener">💬 ' +
                    L("Fiyat sor", "Ask for price", "Preis anfragen", "Узнать цену") + "</a>" : "")
                : p.stock === 0
                  ? '<button class="btn btn-sm is-soldout" type="button" disabled>⛔ ' + L("Stokta yok", "Out of stock", "Nicht vorrätig", "Нет в наличии") + "</button>"
                  : '<button class="btn btn-sm" type="button" data-sh-add="' + p.id + '">🛒 ' +
                  L("Sepete ekle", "Add to cart", "In den Warenkorb", "В корзину") + "</button>") +
            "</div>" +
          "</div></article>";
      }
      // İndirimli ürünler bölümü + geri sayım. Süre dolunca bölüm tamamen gizlenir.
      var saleBox = $("#saleSection");
      var tickTimer = null;
      function two(n) { return (n < 10 ? "0" : "") + n; }
      function renderSale() {
        if (!saleBox) return;
        var deals = saleLive() ? items.filter(function (p) { return saleOf(p) > 0; }) : [];
        if (!deals.length) {
          saleBox.hidden = true; saleBox.innerHTML = "";
          syncSaleLink();
          if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
          return;
        }
        saleBox.hidden = false;
        syncSaleLink();
        saleBox.innerHTML =
          '<div class="sale-head">' +
            "<h2>🔥 " + (tName(camp.title) || L("İndirimli Ürünler", "Deals", "Angebote", "Скидки")) + "</h2>" +
            '<div class="sale-count" role="timer" aria-live="off">' +
              '<span class="sale-count-lbl">' + L("Kampanyanın bitmesine", "Campaign ends in",
                "Aktion endet in", "До конца акции") + "</span>" +
              '<span class="sale-clock" id="saleClock">—</span>' +
            "</div>" +
          "</div>" +
          '<div class="sh-grid sale-grid">' + deals.map(tile).join("") + "</div>" +
          (camp.note ? '<p class="sale-note">' + tName(camp.note) + "</p>" : "");
        tick();
        if (tickTimer) clearInterval(tickTimer);
        tickTimer = setInterval(tick, 1000);
      }
      function tick() {
        var el = $("#saleClock"); if (!el) return;
        var ms = campEnd - Date.now();
        if (ms <= 0) { renderSale(); render(active); return; }   // süre doldu: rozetler kalksın
        var sec = Math.floor(ms / 1000);
        var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600),
            m = Math.floor(sec % 3600 / 60), s2 = sec % 60;
        el.textContent = (d ? d + L("g ", "d ", "T ", "д ") : "") + two(h) + ":" + two(m) + ":" + two(s2);
      }

      // Kullanım senaryosu (config.shopScenarios): kategori süzgecinin üstünde,
      // ikisi birlikte çalışır (senaryo → sonra teknik kategori).
      var SCEN = CFG.shopScenarios || [], scen = "all";
      function inScen(p) { if (scen === "all") return true; var s = SCEN.filter(function (x) { return x.id === scen; })[0]; return !!(s && (s.ids || []).indexOf(p.id) >= 0); }
      function render(filter) {
        var list = (filter && filter !== "all"
          ? items.filter(function (p) { return catOf(p) === filter; })
          : items).filter(inScen);
        grid.innerHTML = list.length
          ? list.map(tile).join("")
          : '<p class="sh-empty">' + L("Bu kategoride şu an ürün yok.", "No products in this category yet.",
              "In dieser Kategorie gibt es derzeit keine Produkte.", "В этой категории пока нет товаров.") + "</p>";
        // #shopCount "Tümü" çipinin üzerindedir: süzülmüş sayı DEĞİL, toplam
        // ürün sayısını gösterir. Süzülmüş sayıyı yazmak "Tümü (1)" gibi
        // kendisiyle çelişen bir etiket üretiyordu.
        var c = $("#shopCount");
        if (c) c.textContent = items.length;
      }
      // kategori süzgeci — config'teki group değerlerinden üretilir
      var bar = $("#shopFilters");
      var active = "all";
      var seen = [];
      items.forEach(function (p) { var g = catOf(p); if (seen.indexOf(g) < 0) seen.push(g); });
      // PAYLAŞILABİLİR KATEGORİ ADRESİ: çip seçilince adres
      // `online-satis.html?kategori=aydinlatma` olur (replaceState: sayfa
      // yenilenmez, geri tuşu geçmişi şişmez); bu adresle açılınca kategori
      // seçili gelir. "Tümü" parametreyi siler. Slug yoksa grup anahtarı.
      var CAT_SLUG = { offgrid: "tasinabilir", ongrid: "cati", irrigation: "sulama", accessory: "elektrikli-arac",
        panel: "panel", cable: "kablo", evset: "motor-paketleri", storage: "enerji-depolama",
        charge: "sarj-kontrol", lighting: "aydinlatma", heat: "dizel-isitici" };
      var slugOf = function (g) { return CAT_SLUG[g] || g; };
      var catParam = function () { try { return new URLSearchParams(location.search).get("kategori"); } catch (e) { return null; } };
      (function () {
        var want = catParam(); if (!want) return;
        seen.forEach(function (g) { if (slugOf(g) === want || g === want) active = g; });
      })();
      var setCatUrl = function (g) {
        try {
          var u = new URL(location.href);
          if (g === "all") u.searchParams.delete("kategori"); else u.searchParams.set("kategori", slugOf(g));
          history.replaceState(history.state, "", u.pathname + u.search + u.hash);
        } catch (e) { /* eski tarayıcı: adres değişmez, süzgeç yine çalışır */ }
      };
      function buildFilters() {
        if (!bar) return;
        var html = '<button type="button" class="sh-chip' + (active === "all" ? " is-on" : "") + '" data-f="all">' +
          L("Tümü", "All", "Alle", "Все") + ' (<span id="shopCount">' + items.length + "</span>)</button>";
        seen.forEach(function (g) {
          // Kategoride TEK ürün varsa ve onun kendi sayfası varsa çip bir
          // BAĞLANTIDIR: tek kartlık ara ızgarayı atlar, doğrudan ürün
          // sayfasına götürür (orada galeri, künye ve paketler var).
          // Kategoriye ikinci ürün girdiğinde kendiliğinden süzgece döner.
          var inG = items.filter(function (p) { return catOf(p) === g; });
          var solo = inG.length === 1 && inG[0].url ? inG[0] : null;
          if (solo) {
            html += '<a class="sh-chip sh-chip-go" href="' + String(solo.url).replace(/"/g, "&quot;") + '">' +
              groupLabel(g) + '<span aria-hidden="true">→</span></a>';
          } else {
            html += '<button type="button" class="sh-chip' + (active === g ? " is-on" : "") + '" data-f="' + g + '">' +
              groupLabel(g) + "</button>";
          }
        });
        bar.innerHTML = html;
      }
      if (bar) bar.addEventListener("click", function (e) {
        var b = e.target.closest("[data-f]"); if (!b) return;
        active = b.getAttribute("data-f");
        $$(".sh-chip", bar).forEach(function (x) { x.classList.toggle("is-on", x === b); });
        render(active);
        setCatUrl(active);
        // Mobilde çip şeridi tek satır kayar: seçilen çip görünür alana gelsin.
        // scrollBy yalnız şeridi kaydırır (scrollIntoView sayfayı da oynatırdı).
        if (bar.scrollWidth > bar.clientWidth) {
          var br = b.getBoundingClientRect(), fr = bar.getBoundingClientRect();
          bar.scrollBy({ left: (br.left + br.width / 2) - (fr.left + fr.width / 2), behavior: "smooth" });
        }
        // Liste ortasından süzüldüyse yeni listenin başına dön — yapışkan
        // şeridin altında kalmasın diye şerit + başlık yüksekliği kadar pay bırakılır.
        var stick = bar.closest(".sh-bar");
        var gap = (stick && getComputedStyle(stick).position === "sticky" ? stick.offsetHeight : 0) +
          (parseFloat(getComputedStyle(doc.documentElement).getPropertyValue("--hdr-h")) || 0) + 8;
        var gTop = grid.getBoundingClientRect().top;
        if (gTop < gap) window.scrollTo({ top: window.pageYOffset + gTop - gap, behavior: "smooth" });
      });
      // Senaryo kartları
      var scenBar = $("#shopScenarios");
      var scenParam = function () { try { return new URLSearchParams(location.search).get("senaryo"); } catch (e) { return null; } };
      function buildScen() {
        if (!scenBar || !SCEN.length) return;
        var html = '<button type="button" class="sh-scard' + (scen === "all" ? " is-on" : "") + '" data-s="all"><span class="sh-scard-ico" aria-hidden="true">🧰</span><b>' + L("Tüm ürünler", "All products", "Alle Produkte", "Все товары") + "</b><small>" + items.length + " " + L("ürün", "products", "Produkte", "товаров") + "</small></button>";
        SCEN.forEach(function (s) {
          var n = s.href ? 0 : items.filter(function (p) { return (s.ids || []).indexOf(p.id) >= 0; }).length;
          if (!s.href && !n) return;
          var inner = '<span class="sh-scard-ico" aria-hidden="true">' + s.icon + "</span><b>" + tName(s.label) + "</b><small>" + (s.href ? tName(s.hint) : tName(s.hint)) + "</small>";
          html += s.href ? '<a class="sh-scard sh-scard-go" href="' + s.href + '">' + inner + "</a>"
                         : '<button type="button" class="sh-scard' + (scen === s.id ? " is-on" : "") + '" data-s="' + s.id + '">' + inner + "</button>";
        });
        scenBar.innerHTML = html;
      }
      (function () { var w = scenParam(); if (w && SCEN.some(function (s) { return s.id === w && !s.href; })) scen = w; })();
      if (scenBar) scenBar.addEventListener("click", function (e) {
        var b = e.target.closest("[data-s]"); if (!b) return;
        scen = b.getAttribute("data-s");
        $$(".sh-scard", scenBar).forEach(function (x) { x.classList.toggle("is-on", x === b); });
        render(active);
        try { var u = new URL(location.href); if (scen === "all") u.searchParams.delete("senaryo"); else u.searchParams.set("senaryo", scen); history.replaceState(history.state, "", u.pathname + u.search + u.hash); } catch (err) {}
      });
      buildScen();
      buildFilters();
      renderSale();
      render(active);
      doc.addEventListener("gespa:lang", function () { buildScen(); });
      // sepete ekle — onay penceresi paket sayfalarıyla ortak
      function bindAdd(root) {
        if (!root) return;
        root.addEventListener("click", function (e) {
          var b = e.target.closest("[data-sh-add]"); if (!b) return;
          var id = b.getAttribute("data-sh-add");
          var p = cart.pkgOf(id); if (!p || p.price == null) return;   // fiyatsiz urun sepete girmez
          cart.add(id, 1);
          cartPop(p.name);
        });
      }
      bindAdd(grid);
      bindAdd(saleBox);
      // Dil değişince çipler ve kartlar yeniden çizilir (seçili süzgeç korunur).
      doc.addEventListener("gespa:lang", function () { buildFilters(); renderSale(); render(active); });
    })();

    // ---- Sepet sayfası (sepet.html) — kalemler + sipariş özeti + WhatsApp siparişi ----
    (function () {
      var wrap = $("#cartItems");
      if (!wrap || !CFG.packages) return;
      // HIZLI SİPARİŞ BAĞLANTISI — sepet.html?ekle=<id>
      // Müşteriye gönderilen "bunu al" bağlantısı: ürünü/paketi sepete atar
      // ve doğrudan bu sayfada açar. `ekle=yolcu` önce hazır paket
      // ("set-yolcu"), bulunamazsa ürün kimliğinin kendisi olarak denenir.
      // Sepette ZATEN VARSA adet artırılmaz ve adres temizlenir — sayfayı
      // yenileyen müşteri ikinci kez eklemiş olmasın.
      (function () {
        var m = /[?&]ekle=([A-Za-z0-9:_-]+)/.exec(location.search);
        if (!m) return;
        var raw = decodeURIComponent(m[1]);
        var id = cart.pkgOf("set-" + raw) ? "set-" + raw : raw;
        if (cart.pkgOf(id) && !cart.read()[id]) cart.add(id, 1);
        try { history.replaceState(null, "", location.pathname); } catch (e) {}
      })();
      var nf = new Intl.NumberFormat("tr-TR");
      var side = $("#cartSide"), empty = $("#cartEmpty"), form = $("#cartForm");
      var coBar = null, ordDoneState = false;   // telefon alt çubuğu / onay ekranı açık mı
      // Kalemlerin oranı farklı olabilir (ürüne özel discountPct). Tek bir
      // "%N" yazmak yanıltıcı olur; oran ancak indirime giren TÜM kalemlerde
      // aynıysa yazılır, farklıysa yalnızca tutar gösterilir.
      function pctOfLines(ls) {
        var rates = [], karisik = false;
        ls.forEach(function (l) {
          if (l.sumCart < l.sumList) {
            // Hazır paketin içindeki kalemlerin oranı farklı olabilir
            // (BOOST net, panel %3) — tek bir "%N" yazmak yanıltıcı olur.
            if (l.p.parts) { karisik = true; return; }
            var r = pkgPct(l.p);
            if (rates.indexOf(r) < 0) rates.push(r);
          }
        });
        return (!karisik && rates.length === 1) ? rates[0] : null;
      }
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      var set = function (sel, txt) { $$(sel).forEach(function (el) { el.textContent = txt; }); };
      // Sepet kalemleri: {p, qty, unit, sumList, sumCart} — fiyat kuralı pkgUnit ile ortak
      function lines() {
        // Sepet anahtarları üzerinden dönülür (config.packages sırası değil):
        // müşterinin eklediği sırayı korur.
        var c = cart.read(), out = [];
        Object.keys(c).forEach(function (id) {
          var p = cart.pkgOf(id);
          if (!p || p.price == null || !c[id]) return;
          var u = pkgUnit(p, c[id]);
          out.push({ p: p, qty: c[id], unit: u, sumList: u.list * c[id], sumCart: u.cart * c[id] });
        });
        return out;
      }
      function submitLabel(method) {
        return method === "kart"
          ? L("💳 Güvenli ödemeye geç", "💳 Proceed to secure payment", "💳 Weiter zur sicheren Zahlung", "💳 Перейти к безопасной оплате")
          : L("🛒 Siparişi tamamla", "🛒 Complete order", "🛒 Bestellung abschließen", "🛒 Оформить заказ");
      }
      function totals() {
        var ls = lines(), listT = 0, cartT = 0;
        ls.forEach(function (l) { listT += l.sumList; cartT += l.sumCart; });
        var method = (form && form.odeme && form.odeme.value) || "havale";
        // KARGO (24 Kas 2026): sabit ücret, config.commerce.shipping + GESPA.shipCalc
        // (sunucu aynı işlevle tahsil eder). Ürün tutarına EKLENİR; havale indirimi
        // kargoya uygulanmaz. "İşyerinden teslim" seçilirse kargo yoktur.
        var pickup = !!(form && form.teslim && form.teslim.value === "isyeri");
        var sh = (window.GESPA && GESPA.shipCalc)
          ? GESPA.shipCalc(ls.map(function (l) { return { id: l.p.id, qty: l.qty }; }), { pickup: pickup, listTL: listT })
          : { total: 0, base: 0, disc: 0, pct: 0, free: "dahil" };
        var shipT = sh.total, allFree = sh.free === "dahil";
        set("[data-ord-list]", "₺" + nf.format(listT));
        if (method === "havale") {
          // Sepette indirime giren kalem yoksa (hepsi net fiyatlı) "−₺0 (%N)" yazma
          var uniq = pctOfLines(ls);
          set("[data-ord-disc]", listT > cartT
            ? "−₺" + nf.format(listT - cartT) + (uniq != null ? " (%" + pctTxt(uniq) + ")" : "")
            : L("Net fiyatlı üründe uygulanmaz", "Not applied to net-priced products",
                "Bei Nettopreis-Produkten nicht anwendbar", "К товарам по нетто-цене не применяется"));
          set("[data-ord-total]", "₺" + nf.format(cartT + shipT));
        } else {
          // Kart: havale indirimi uygulanmaz, liste fiyatı tahsil edilir.
          set("[data-ord-disc]", listT > cartT
            ? L("Kart ödemesinde uygulanmaz", "Not applied for card payments", "Bei Kartenzahlung nicht anwendbar", "При оплате картой не применяется")
            : L("Net fiyatlı üründe uygulanmaz", "Not applied to net-priced products", "Bei Nettopreis-Produkten nicht anwendbar", "К товарам по нетто-цене не применяется"));
          set("[data-ord-total]", "₺" + nf.format(listT + shipT));
        }
        // Kargo satırı ve altındaki açıklama (indirim / ücretsiz eşiğine kalan tutar)
        set("[data-ord-ship]", sh.free === "pickup" ? L("İşyerinden teslim — ücretsiz", "Pick-up at our premises — free", "Abholung bei uns — kostenlos", "Самовывоз — бесплатно")
          : sh.free === "esik" ? L("Ücretsiz", "Free", "Kostenlos", "Бесплатно")
          : sh.free === "dahil" ? L("Ücretsiz — fiyata dahil", "Free — included in the price", "Kostenlos — im Preis enthalten", "Бесплатно — включено в цену")
          : "₺" + nf.format(shipT));
        var freeOver = +(((CFG.commerce || {}).shipping || {}).freeOverTL) || 0;
        var hint = "";
        if (sh.free === "esik") hint = "🎉 " + L("₺" + nf.format(freeOver) + " ve üzeri siparişte kargo bizden.", "Free shipping on orders of ₺" + nf.format(freeOver) + " and over.", "Kostenloser Versand ab ₺" + nf.format(freeOver) + ".", "Бесплатная доставка при заказе от ₺" + nf.format(freeOver) + ".");
        else if (!sh.free) {
          if (sh.disc) hint = "✓ " + L("Birden fazla ürün: kargoda %" + sh.pct + " indirim (−₺" + nf.format(sh.disc) + "). ", "Several products: " + sh.pct + "% off shipping (−₺" + nf.format(sh.disc) + "). ", "Mehrere Produkte: " + sh.pct + " % Versandrabatt (−₺" + nf.format(sh.disc) + "). ", "Несколько товаров: скидка " + sh.pct + " % на доставку (−₺" + nf.format(sh.disc) + "). ");
          if (freeOver > listT) hint += L("₺" + nf.format(freeOver - listT) + " daha ekleyin, kargo ücretsiz olsun.", "Add ₺" + nf.format(freeOver - listT) + " more for free shipping.", "Noch ₺" + nf.format(freeOver - listT) + " bis zum kostenlosen Versand.", "Добавьте ещё на ₺" + nf.format(freeOver - listT) + " для бесплатной доставки.");
        }
        var hintEl = $("[data-ord-ship-hint]");
        if (hintEl) { hintEl.hidden = !hint; hintEl.textContent = hint; }
        // iyzico hesabının tek işlem limiti (commerce.cardMaxTL): kartla
        // liste fiyatı + kargo çekilir, toplam limiti aşarsa iyzico reddeder.
        // tami'ye uygulanmaz: o iyzico hesabının limitidir.
        var cardMax = +((CFG.commerce || {}).cardMaxTL) || 0;
        var overCard = method === "kart" && cardMax > 0 && listT + shipT > cardMax && payProv !== "tami";
        lastListT = listT + shipT;
        if (tamiForm) tamiForm.refresh();
        var cmEl = $("#payCardMax");
        if (cmEl) {
          cmEl.hidden = !overCard;
          if (overCard) {
            var lim = "₺" + nf.format(cardMax);
            cmEl.textContent = "⚠️ " + L("Kartla tek işlemde en fazla " + lim + " ödenebilir. Bu sepet için Havale/EFT'yi seçin ya da bizimle iletişime geçin.",
              "Card payments are limited to " + lim + " per transaction. Please choose bank transfer for this cart or contact us.",
              "Kartenzahlungen sind auf " + lim + " pro Transaktion begrenzt. Bitte wählen Sie für diesen Warenkorb die Überweisung oder kontaktieren Sie uns.",
              "Оплата картой ограничена суммой " + lim + " за одну операцию. Для этой корзины выберите банковский перевод или свяжитесь с нами.") + " ";
            // Tek dokunuşla havaleye geç: eskiden mesaj yalnız "havaleyi seçin" diyordu.
            var hb = doc.createElement("button");
            hb.type = "button"; hb.className = "btn btn-sm ord-switch"; hb.setAttribute("data-pay-switch", "havale");
            hb.textContent = "🏦 " + L("Havale/EFT ile öde", "Pay by bank transfer", "Per Überweisung zahlen", "Оплатить переводом");
            cmEl.appendChild(hb);
          }
        }
        // Telefonun alt çubuğu: ödenecek tutar (seçilen yönteme göre)
        var barSum = $("[data-co-total]");
        if (barSum) barSum.textContent = "₺" + nf.format((method === "havale" ? cartT : listT) + shipT);
        if (coBar) coBar.hidden = !ls.length || ordDoneState;
        // Gönder düğmesi seçilen yönteme göre yazar: kartta WhatsApp'a değil
        // güvenli ödemeye gidilir (eskiden kartta da "WhatsApp ile" yazıyordu).
        var sb = form && form.querySelector('button[type="submit"]');
        if (sb && !ordSending) sb.textContent = submitLabel(method);
        return { ls: ls, listT: listT, cartT: cartT, method: method, overCard: overCard, allFree: allFree, ship: sh, shipT: shipT, pickup: pickup };
      }
      function render() {
        var ls = lines();
        if (empty) empty.hidden = !!ls.length;
        if (side) side.hidden = !ls.length;
        wrap.innerHTML = ls.map(function (l) {
          // Görsel yolu mutlaktır ki /en /de /ru altındaki sepette de çözülsün
          var img = l.p.img ? '<img src="/' + l.p.img + '" alt="' + l.p.name + '" loading="lazy" decoding="async" />' : "";
          // Hazır paket TEK SATIRDIR: içindekiler (`parts`) ad olarak
          // listelenir, kalem kalem FİYAT GÖSTERİLMEZ — set tek fiyatlıdır.
          var par = partsOf(l.p);
          var icerik = par.length
            ? '<ul class="cart-set-list">' + par.map(function (m) {
                return "<li>" + TD(m.name) + "</li>";
              }).join("") + "</ul>"
            : "";
          return '<div class="cart-item' + (par.length ? " cart-item-set" : "") + '" data-id="' + l.p.id + '">' +
            '<a class="cart-item-media" href="' + (l.p.url || "urunler.html") + '">' + img + "</a>" +
            '<div class="cart-item-body">' +
              '<p class="cart-item-name"><a href="' + (l.p.url || "urunler.html") + '">' + l.p.name + "</a></p>" +
              icerik +
              '<p class="cart-item-unit">₺' + nf.format(l.unit.list) + (l.unit.usd ? " (≈ $" + nf.format(l.unit.usd) + ")" : "") + " × " + l.qty + " " + L("adet", "pcs", "Stk.", "шт.") + "</p>" +
              // 5'li fiyat: uygulandıysa rozet, uygulanmadıysa kaç adet eksik olduğunu söyler.
              (bulkTL(l.p) != null
                ? '<p class="cart-item-bulk">' + (l.unit.bulk
                    ? "📦 " + L(l.p.bulk.min + "'li alım fiyatı uygulandı", l.p.bulk.min + "-unit price applied", l.p.bulk.min + "er-Preis angewendet", "Применена цена от " + l.p.bulk.min + " шт.")
                    : "📦 " + L(l.p.bulk.min + " adet ve üzeri: ₺" + nf.format(bulkTL(l.p)) + "/adet", l.p.bulk.min + "+ pcs: ₺" + nf.format(bulkTL(l.p)) + "/unit",
                                "ab " + l.p.bulk.min + " Stk.: ₺" + nf.format(bulkTL(l.p)) + "/Stk.", "от " + l.p.bulk.min + " шт.: ₺" + nf.format(bulkTL(l.p)) + "/шт.")) + "</p>"
                : "") +
              '<div class="qbox"><button type="button" data-q="-1" aria-label="' + L("Adet azalt", "Decrease quantity", "Menge verringern", "Уменьшить количество") + '">−</button>' +
              '<input type="text" inputmode="numeric" value="' + l.qty + '" aria-label="' + L("Adet", "Quantity", "Menge", "Количество") + '" />' +
              '<button type="button" data-q="1" aria-label="' + L("Adet artır", "Increase quantity", "Menge erhöhen", "Увеличить количество") + '">+</button></div>' +
              (typeof l.p.stock === "number" && l.qty >= cart.max(l.p.id)
                ? '<p class="cart-item-max">' + L("Stokta " + cart.max(l.p.id) + " adet var", cart.max(l.p.id) + " in stock", cart.max(l.p.id) + " auf Lager", "В наличии " + cart.max(l.p.id) + " шт.") + "</p>" : "") +
            "</div>" +
            '<div class="cart-item-right"><b class="cart-item-sum">₺' + nf.format(l.sumList) + "</b>" +
            '<button type="button" class="cart-remove">🗑 ' + L("Kaldır", "Remove", "Entfernen", "Убрать") + "</button></div>" +
          "</div>";
        }).join("");
        totals();
      }
      // Adet değişimi / kaldırma — satırdaki kutudan
      wrap.addEventListener("click", function (e) {
        var row = e.target.closest(".cart-item"); if (!row) return;
        var id = row.getAttribute("data-id");
        var q = e.target.closest("[data-q]");
        if (q) { cart.setQty(id, Math.max(1, (cart.read()[id] || 1) + (+q.getAttribute("data-q")))); render(); return; }
        if (e.target.closest(".cart-remove")) { cart.remove(id); render(); }
      });
      wrap.addEventListener("input", function (e) {
        var row = e.target.closest(".cart-item");
        if (!row || e.target.tagName !== "INPUT") return;
        var n = parseInt(e.target.value, 10);
        if (n >= 1) {
          var qid = row.getAttribute("data-id");
          cart.setQty(qid, Math.min(99, n));
          if ((cart.read()[qid] || 0) !== n) { render(); return; }   // stok tavanına takıldı: satır gerçek adetle yeniden yazılır
          totals();
        }
      });
      if (form) {
        Array.prototype.forEach.call(form.querySelectorAll('input[name="odeme"]'), function (r) { r.addEventListener("change", function () { totals(); syncTckn(); }); });
        Array.prototype.forEach.call(form.querySelectorAll('input[name="teslim"]'), function (r) { r.addEventListener("change", function () { totals(); }); });
        // Kart ödemesi (iyzico): sunucuda anahtar tanımlıysa seçenek açılır.
        // API yoksa (GitHub Pages) veya kapalıysa "çok yakında" olarak kalır.
        var cardOpt = document.getElementById("payCardOpt");
        // Kart sağlayıcısı (iyzico | tami) /api/pay/status'tan gelir; tami'de
        // kart formu (tamiForm) bu sayfada açılır.
        var payProv = "", tamiForm = null, lastListT = 0;
        var tcknRow = document.getElementById("payTcknRow");
        var epostaHint = document.getElementById("epostaHint");
        // Kart ödemesinde TCKN (fatura) ve E-POSTA zorunludur: ödeme onayı ve
        // yazdırılabilir dekont müşteriye e-postayla gider, adres yoksa
        // gönderilemez. Havale/EFT siparişinde ikisi de isteğe bağlı kalır.
        // Kimlik alanı 11 hane TCKN (şahıs) ya da 10 hane VKN (şirket) alır;
        // 10 hanede firma unvanı ve vergi dairesi alanları açılıp zorunlu olur.
        var corpRow = document.getElementById("payCorpRow");
        function syncCorp() {
          var isCard = form.odeme && form.odeme.value === "kart";
          var no = form.tckn ? String(form.tckn.value).replace(/\D/g, "") : "";
          var corp = isCard && no.length === 10;
          if (corpRow) corpRow.hidden = !corp;
          ["firma", "vd"].forEach(function (n) { if (form[n]) form[n].required = corp; });
        }
        if (form.tckn) form.tckn.addEventListener("input", syncCorp);
        function syncTckn() {
          var isCard = form.odeme && form.odeme.value === "kart";
          if (tamiForm) tamiForm.active(isCard);
          if (tcknRow) { tcknRow.hidden = !isCard; var inp = tcknRow.querySelector("input"); if (inp) inp.required = isCard; }
          // Kimlik numarası neden isteniyor? Fatura için. Kart numarası iyzico'da bu
          // sayfada DEĞİL sağlayıcının sayfasında girilir; tami'de kart formu bu
          // sayfadadır, o cümle yazılmaz.
          var th = doc.getElementById("payTcknHelp");
          if (th) th.textContent = L("Fatura düzenleyebilmemiz için zorunludur.", "Required so that we can issue your invoice.", "Erforderlich, damit wir Ihre Rechnung ausstellen können.", "Необходимо для оформления счёта.") +
            (payProv === "tami" ? "" : " " + L("Kart bilgileriniz bu sayfada değil, ödeme kuruluşunun güvenli ödeme sayfasında girilir.", "Your card details are not entered here but on the payment provider's secure page.", "Ihre Kartendaten werden nicht hier, sondern auf der sicheren Seite des Zahlungsanbieters eingegeben.", "Данные карты вводятся не здесь, а на защищённой странице платёжного провайдера."));
          syncCorp();
          if (form.eposta) form.eposta.required = isCard;
          if (epostaHint) {
            epostaHint.hidden = !isCard;
            epostaHint.textContent = "* " + L("dekontunuz bu adrese gönderilir",
              "your receipt is sent to this address", "Ihr Beleg wird an diese Adresse gesendet",
              "квитанция придёт на этот адрес");
          }
        }
        if (cardOpt) {
          fetch("/api/pay/status").then(function (r) { return r.json(); }).then(function (st) {
            if (!st || !st.enabled) return;
            payProv = st.provider || "iyzico";
            cardOpt.classList.remove("ord-soon"); cardOpt.classList.add("pay-enabled");
            // tami: kart bu sayfada alınır (3D Secure); kutu TCKN satırının altına.
            if (payProv === "tami" && window.GESPA.tamiCard && tcknRow) {
              var host = document.createElement("div");
              tcknRow.parentNode.insertBefore(host, tcknRow.nextSibling);
              tamiForm = window.GESPA.tamiCard(host, { total: function () { return lastListT; }, cfg: st.taksit });
              syncTckn(); totals();
            }
            // Kart seçeneği metni: statik hâli build'de etkin sağlayıcıyla basılır
            // (build.js payText); sunucu yedeğe düştüyse burada düzeltilir.
            var onTxt = cardOpt.querySelector(".pay-card-on");
            if (onTxt) onTxt.textContent = payProv === "tami"
              ? L("Garanti BBVA tami güvencesiyle kart ve taksit (3D Secure); liste fiyatı uygulanır.",
                "Card and instalments secured by Garanti BBVA tami (3D Secure); list price applies.",
                "Karte und Raten über Garanti BBVA tami (3D Secure); es gilt der Listenpreis.",
                "Карта и рассрочка через Garanti BBVA tami (3D Secure); действует прайс-цена.")
              : L("iyzico güvencesiyle kart ve taksit; liste fiyatı uygulanır.",
                "Card & instalments secured by iyzico; list price applies.",
                "Karte & Raten über iyzico; es gilt der Listenpreis.",
                "Карта и рассрочка через iyzico; действует цена по прайсу.");
            var radio = cardOpt.querySelector("input"); if (radio) radio.disabled = false;
            var soon = cardOpt.querySelector(".pay-card-soon"), on = cardOpt.querySelector(".pay-card-on");
            if (soon) soon.hidden = true;
            if (on) on.hidden = false;
          }).catch(function () {});
        }
        var ibanBtn = form.querySelector("[data-copy-iban]");
        if (ibanBtn && CFG.company && CFG.company.bank) ibanBtn.addEventListener("click", function () {
          var raw = CFG.company.bank.iban.replace(/\s+/g, "");
          var done = function () { ibanBtn.textContent = "✓ " + L("Kopyalandı", "Copied", "Kopiert", "Скопировано"); setTimeout(function () { ibanBtn.textContent = "📋 " + L("Kopyala", "Copy", "Kopieren", "Копировать"); }, 2000); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(raw).then(done, function () {});
        });
        var ordSending = false, openedAt = Date.now();
        // Yerleşik tarayıcı balonu yerine her alanın ALTINDA açıklama gösterilir
        // (balon telefonda çoğu kez ekran dışında kalıyordu).
        form.noValidate = true;
        var v = function (n) { return (form[n] && typeof form[n].value === "string" && form[n].value.trim()) || ""; };
        var act = function (id) { try { if (window.GESPA && GESPA.track) GESPA.track("act", id); } catch (e) {} };
        var submitNow = function () {
          if (form.requestSubmit) form.requestSubmit();
          else form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        };
        var mk = function (tag, cls, txt) { var n = doc.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
        // ---- Yazılanlar sayfa yenilenince kaybolmasın (yalnız bu sekme: sessionStorage).
        // Hiçbir yere gönderilmez; sipariş kaydedilince silinir. T.C. kimlik / vergi no,
        // firma bilgisi ve kart alanları BİLEREK saklanmaz.
        var MEM = "gespa-ord-form", MEMF = ["ad", "tel", "eposta", "il", "adres", "not"];
        function memSave() {
          try {
            var o = {};
            MEMF.forEach(function (n) { if (form[n]) o[n] = String(form[n].value).slice(0, 600); });
            if (form.teslim) o.teslim = form.teslim.value;
            sessionStorage.setItem(MEM, JSON.stringify(o));
          } catch (e) {}
        }
        (function () {
          try {
            var o = JSON.parse(sessionStorage.getItem(MEM) || "null");
            if (!o || typeof o !== "object") return;
            MEMF.forEach(function (n) { if (form[n] && typeof o[n] === "string" && !form[n].value) form[n].value = o[n].slice(0, 600); });
            if (o.teslim === "isyeri") { var r = form.querySelector('input[name="teslim"][value="isyeri"]'); if (r) r.checked = true; }
          } catch (e) {}
        })();
        // ---- Alan altı hata metinleri ----
        function errBox(el) {
          var box = el.parentNode.querySelector('.ord-err[data-for="' + el.name + '"]');
          if (!box) {
            box = mk("small", "ord-err"); box.setAttribute("data-for", el.name); box.id = "ordErr-" + el.name;
            box.setAttribute("role", "alert"); box.hidden = true;
            el.parentNode.insertBefore(box, el.nextSibling);
            el.setAttribute("aria-describedby", box.id);
          }
          return box;
        }
        function setErr(el, msg) {
          var box = errBox(el);
          box.hidden = !msg; box.textContent = msg || "";
          if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
        }
        function fieldMsg(n) {
          var isCard = !!(form.odeme && form.odeme.value === "kart"), val = v(n), dg = val.replace(/\D/g, "");
          var idNo = v("tckn").replace(/\D/g, "");
          if (n === "ad") return val.length < 2 ? L("Adınızı ve soyadınızı yazın.", "Enter your full name.", "Bitte Vor- und Nachnamen eingeben.", "Укажите имя и фамилию.") : "";
          if (n === "tel") return dg.length < 10 ? L("Telefon numarası en az 10 haneli olmalı (ör. 05xx xxx xx xx).", "The phone number must have at least 10 digits.", "Die Telefonnummer muss mindestens 10 Ziffern haben.", "Номер телефона должен содержать не менее 10 цифр.") : "";
          if (n === "eposta") {
            if (!val) return isCard ? L("Kart ödemesinde e-posta gerekli: dekontunuz bu adrese gönderilir.", "E-mail is required for card payments: your receipt is sent there.", "Für Kartenzahlung ist eine E-Mail nötig: Ihr Beleg wird dorthin gesendet.", "Для оплаты картой нужен e-mail: на него придёт квитанция.") : "";
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? "" : L("E-posta adresi geçersiz görünüyor (ör. ad@eposta.com).", "This e-mail address looks invalid.", "Diese E-Mail-Adresse scheint ungültig zu sein.", "Похоже, e-mail указан неверно.");
          }
          if (n === "il") return val.length < 2 ? L("İl ve ilçeyi yazın (ör. Antalya / Manavgat).", "Enter your province and district.", "Bitte Provinz und Bezirk eingeben.", "Укажите область и район.") : "";
          if (n === "adres") return val.length < 5 ? L("Teslimat adresini yazın (mahalle, sokak, no).", "Enter the delivery address.", "Bitte die Lieferadresse eingeben.", "Укажите адрес доставки.") : "";
          if (n === "tckn") {
            if (!isCard) return "";
            return (/^[\d\s]+$/.test(val) && (dg.length === 10 || dg.length === 11)) ? ""
              : L("11 haneli T.C. kimlik numarası ya da 10 haneli vergi numarası yazın (yalnız rakam).", "Enter an 11-digit Turkish ID number or a 10-digit tax number (digits only).", "Bitte 11-stellige T.C.-Kimlik-Nr. oder 10-stellige Steuernummer eingeben (nur Ziffern).", "Введите 11-значный номер T.C. или 10-значный налоговый номер (только цифры).");
          }
          if (n === "firma") return (isCard && idNo.length === 10 && !val) ? L("Vergi numarasıyla ödemede firma unvanı gerekli.", "The company name is required with a tax number.", "Mit Steuernummer ist der Firmenname erforderlich.", "При оплате по налоговому номеру нужно название фирмы.") : "";
          if (n === "vd") return (isCard && idNo.length === 10 && !val) ? L("Vergi numarasıyla ödemede vergi dairesi gerekli.", "The tax office is required with a tax number.", "Mit Steuernummer ist das Finanzamt erforderlich.", "При оплате по налоговому номеру нужна налоговая инспекция.") : "";
          return "";
        }
        var CHECK = ["tckn", "firma", "vd", "ad", "tel", "eposta", "il", "adres"];   // sayfadaki sırayla
        function validate() {
          var first = null;
          CHECK.forEach(function (n) {
            var el = form[n]; if (!el) return;
            var m = fieldMsg(n); setErr(el, m);
            if (m && !first) first = el;
          });
          return first;
        }
        function showBad(el) {
          if (!el) return;
          if (el.scrollIntoView) el.scrollIntoView({ block: "center" });
          try { el.focus({ preventScroll: true }); } catch (err) { try { el.focus(); } catch (e2) {} }
        }
        form.addEventListener("input", function (e) {
          var el = e.target;
          if (el && el.name && el.getAttribute("aria-invalid")) setErr(el, fieldMsg(el.name));
          memSave();
        });
        form.addEventListener("change", memSave);
        // Huninin istemci adımları (anonim sayaç)
        Array.prototype.forEach.call(form.querySelectorAll('input[name="odeme"]'), function (r) {
          r.addEventListener("change", function () { if (r.checked) act("pay_method_" + (r.value === "kart" ? "kart" : "havale")); CHECK.forEach(function (n) { if (form[n] && form[n].getAttribute("aria-invalid")) setErr(form[n], fieldMsg(n)); }); });
        });
        // Dolu sepetin açılışı sekme başına BİR kez sayılır (yenileme sayacı şişirmesin).
        setTimeout(function () {
          if (!lines().length) return;
          try { if (sessionStorage.getItem("gespa-ev-v-checkout")) return; sessionStorage.setItem("gespa-ev-v-checkout", "1"); } catch (e) {}
          act("checkout_open");
        }, 1200);
        // Kart limiti uyarısındaki "Havale/EFT ile öde" düğmesi
        form.addEventListener("click", function (e) {
          var sw = e.target.closest && e.target.closest("[data-pay-switch]");
          if (!sw) return;
          var r = form.querySelector('input[name="odeme"][value="havale"]');
          if (r) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); if (r.scrollIntoView) r.scrollIntoView({ block: "center" }); }
        });
        // ---- Telefonun alt çubuğu (yalnız sepet): iletişim çubuğunun yerine tutar + siparişi tamamla
        coBar = mk("div", "co-bar"); coBar.hidden = true;
        var coSum = mk("span", "co-bar-sum");
        coSum.appendChild(mk("small", "", L("Ödenecek", "Total due", "Zu zahlen", "К оплате")));
        var coAmt = mk("b", ""); coAmt.setAttribute("data-co-total", ""); coSum.appendChild(coAmt);
        var coBtn = mk("button", "btn co-bar-btn", L("Siparişi tamamla", "Complete order", "Bestellung abschließen", "Оформить заказ")); coBtn.type = "button";
        coBar.appendChild(coSum); coBar.appendChild(coBtn);
        doc.body.appendChild(coBar);
        coBtn.addEventListener("click", function () {
          // Form henüz hiç doldurulmadıysa hata göstermeden forma götür.
          if (!v("ad") && !v("tel") && form.ad) { showBad(form.ad); return; }
          submitNow();
        });
        // ---- WhatsApp metni (isteğe bağlı ikinci kanal / sunucuya ulaşılamazsa yedek) ----
        function waText(t, no) {
          var msg = ["🛒 " + (no ? "SİPARİŞ " + no : "YENİ SİPARİŞ") + " — Sepet (" + t.ls.length + " ürün)"];
          t.ls.forEach(function (l, i) {
            msg.push((i + 1) + ") " + l.p.name + (l.p.sku ? " [" + l.p.sku + "]" : "") + " × " + l.qty + " = ₺" + nf.format(l.sumList));
            // Hazır pakette ne sevk edileceği belli olsun diye içerik de yazılır.
            partsOf(l.p).forEach(function (m) { msg.push("     · " + m.name); });
          });
          msg.push("Liste toplamı: ₺" + nf.format(t.listT));
          var uniqPct = pctOfLines(t.ls);
          msg.push("Ödeme: Havale/EFT" + (uniqPct != null ? " (havale/EFT'de %" + pctTxt(uniqPct) + " indirim)" : " (indirimli)"));
          msg.push("Ürün tutarı: ₺" + nf.format(t.cartT));
          msg.push(t.pickup ? "Teslimat: İşyerinden teslim (kargo yok)"
            : t.ship.free === "esik" ? "Kargo: Ücretsiz (₺" + nf.format(((CFG.commerce || {}).shipping || {}).freeOverTL) + " üzeri)"
            : t.ship.free === "dahil" ? "Kargo: Ücretsiz (fiyata dahil)"
            : "Kargo: ₺" + nf.format(t.shipT) + (t.ship.disc ? " (çoklu ürün indirimi −₺" + nf.format(t.ship.disc) + ")" : ""));
          msg.push("Ödenecek: ₺" + nf.format(t.cartT + t.shipT));
          if (CFG.company && CFG.company.bank) msg.push("Hesap: " + CFG.company.bank.accountHolder + " · " + CFG.company.bank.iban);
          msg.push("— Teslimat —", "Ad: " + v("ad"), "Tel: " + v("tel"));
          if (v("eposta")) msg.push("E-posta: " + v("eposta"));
          msg.push("İl/İlçe: " + v("il"), "Adres: " + v("adres"));
          if (v("not")) msg.push("Not: " + v("not"));
          return msg.join("\n");
        }
        function copyBtn(text) {
          var b = mk("button", "iban-copy", "📋 " + L("Kopyala", "Copy", "Kopieren", "Копировать")); b.type = "button";
          b.addEventListener("click", function () {
            var done = function () { b.textContent = "✓ " + L("Kopyalandı", "Copied", "Kopiert", "Скопировано"); setTimeout(function () { b.textContent = "📋 " + L("Kopyala", "Copy", "Kopieren", "Копировать"); }, 2000); };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
          });
          return b;
        }
        // ---- Onay ekranı: sipariş SUNUCUDA kaydedildikten sonra gösterilir ----
        // d: { no, totalTL, items: ["Ad × adet"], pickup }. Kişisel veri içermez; sayfa
        // yenilenirse numara ve hesap bilgisi kaybolmasın diye bu sekmede saklanır.
        var LAST = "gespa-ord-last";
        function showConfirm(d) {
          ordDoneState = true;
          var grid = $(".cart-grid"); if (grid) grid.hidden = true;
          if (coBar) coBar.hidden = true;
          var old = $("#ordConfirm"); if (old) old.parentNode.removeChild(old);
          var bank = (CFG.company && CFG.company.bank) || {};
          var amount = "₺" + nf.format(d.totalTL);
          var box = mk("section", "ord-confirm"); box.id = "ordConfirm"; box.setAttribute("aria-live", "polite"); box.tabIndex = -1;
          box.appendChild(mk("h2", "", "✅ " + L("Siparişiniz alındı", "Your order has been received", "Ihre Bestellung ist eingegangen", "Ваш заказ принят")));
          box.appendChild(mk("p", "ord-confirm-lead", L("Siparişiniz kaydedildi. Aşağıdaki tutarı şirket hesabımıza havale/EFT ile gönderdiğinizde siparişiniz işleme alınır.",
            "Your order is recorded. It is processed once you transfer the amount below to our company account.",
            "Ihre Bestellung ist gespeichert. Sie wird bearbeitet, sobald Sie den folgenden Betrag auf unser Firmenkonto überweisen.",
            "Заказ сохранён. Он будет обработан после перевода указанной суммы на счёт компании.")));
          var rows = mk("div", "ord-confirm-rows");
          var row = function (label, value, extra, cls) {
            var r = mk("div", cls || ""); r.appendChild(mk("span", "", label));
            var st = mk("strong", "", value); r.appendChild(st);
            if (extra) st.appendChild(doc.createTextNode(" ")), st.appendChild(extra);
            rows.appendChild(r); return st;
          };
          row(L("Sipariş numaranız", "Your order number", "Ihre Bestellnummer", "Номер заказа"), d.no, copyBtn(d.no), "ord-confirm-no").setAttribute("data-ord-no", d.no);
          row(L("Havale/EFT ile ödenecek tutar", "Amount to transfer", "Zu überweisender Betrag", "Сумма перевода"), amount, null, "ord-confirm-sum");
          if (bank.accountHolder) row(L("Hesap sahibi", "Account holder", "Kontoinhaber", "Владелец счёта"), bank.accountHolder);
          if (bank.name) row(L("Banka", "Bank", "Bank", "Банк"), bank.name);
          if (bank.iban) row("IBAN", bank.iban, copyBtn(String(bank.iban).replace(/\s+/g, "")), "ord-iban-row");
          box.appendChild(rows);
          box.appendChild(mk("p", "ord-confirm-desc", "✍️ " + L("Havale/EFT açıklamasına sipariş numaranızı yazın: ", "Write your order number in the transfer description: ", "Bitte geben Sie im Verwendungszweck Ihre Bestellnummer an: ", "В назначении платежа укажите номер заказа: ") + d.no));
          // Ürüne özel kargoya veriliş süresi (config `shipDays`): sepetteki TÜM ürünlerde
          // aynıysa o, değilse site değeri (build.js shipDaysOf ile aynı kaynak).
          var days = d.days || (CFG.commerce || {}).shipDays;
          if (d.pickup) box.appendChild(mk("p", "pd-note", "🏢 " + L("Teslimat: Manavgat'taki işyerimizden teslim.", "Delivery: pick-up at our premises in Manavgat.", "Lieferung: Abholung in unserem Betrieb in Manavgat.", "Доставка: самовывоз из нашего офиса в Манавгате.")));
          else if (days) box.appendChild(mk("p", "pd-note", "🚚 " + L("Ödemenin hesabımıza geçmesinden itibaren ürün " + days + " iş günü içinde kargoya verilir.", "The product is handed to the courier within " + days + " business days after the payment reaches our account.", "Die Ware wird innerhalb von " + days + " Werktagen nach Zahlungseingang dem Versand übergeben.", "Товар передаётся в доставку в течение " + days + " рабочих дней после поступления оплаты.")));
          if (d.items && d.items.length) {
            var ul = mk("ul", "ord-confirm-items");
            d.items.forEach(function (x) { ul.appendChild(mk("li", "", x)); });
            box.appendChild(ul);
          }
          var acts = mk("div", "ord-confirm-acts");
          if (wa) {
            var w = mk("a", "btn btn-wa", "💬 " + L("WhatsApp'tan da bildir (isteğe bağlı)", "Also notify us on WhatsApp (optional)", "Zusätzlich per WhatsApp melden (optional)", "Сообщить также в WhatsApp (необязательно)"));
            w.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(d.waText || ("Merhaba, " + d.no + " numaralı siparişi verdim. Havale/EFT tutarı: " + amount + "."));
            w.target = "_blank"; w.rel = "noopener"; acts.appendChild(w);
          }
          var more = mk("a", "btn btn-ghost", L("Alışverişe devam et", "Continue shopping", "Weiter einkaufen", "Продолжить покупки")); more.href = "urunler.html"; acts.appendChild(more);
          box.appendChild(acts);
          box.appendChild(mk("p", "pd-note", L("Sipariş numaranızı not alın; bu sekmeyi kapatınca sayfa yeniden gösterilmez.", "Note your order number; this page is not shown again once you close the tab.", "Notieren Sie Ihre Bestellnummer; nach dem Schließen des Tabs wird diese Seite nicht erneut angezeigt.", "Запишите номер заказа: после закрытия вкладки эта страница больше не откроется.")));
          if (grid) grid.parentNode.insertBefore(box, grid); else form.parentNode.appendChild(box);
          window.scrollTo(0, 0);
          try { box.focus({ preventScroll: true }); } catch (e) {}
        }
        // Sunucuya ulaşılamadı: sipariş KAYDEDİLMEDİ — açıkça söylenir, sepet ve form
        // yerinde kalır; WhatsApp yedek kanal olarak sunulur.
        function showFallback(t, serverMsg) {
          var done = $("#ordDone"); if (!done) return;
          done.hidden = false; done.textContent = ""; done.className = "pd-note ord-fail"; done.setAttribute("role", "alert");
          done.appendChild(mk("strong", "", "⚠️ " + L("Siparişiniz kaydedilemedi.", "Your order could not be recorded.", "Ihre Bestellung konnte nicht gespeichert werden.", "Не удалось сохранить заказ.")));
          done.appendChild(doc.createTextNode(" " + (serverMsg ? serverMsg + " " : "") + L("Sepetiniz ve yazdıklarınız duruyor. Siparişi şimdi WhatsApp'tan gönderebilir ya da biraz sonra tekrar deneyebilirsiniz; WhatsApp mesajını göndermeden sipariş bize ulaşmış olmaz.",
            "Your cart and details are still here. You can send the order via WhatsApp now or try again shortly; the order does not reach us until you send the WhatsApp message.",
            "Warenkorb und Angaben bleiben erhalten. Sie können die Bestellung jetzt per WhatsApp senden oder es gleich erneut versuchen; ohne gesendete WhatsApp-Nachricht erreicht uns die Bestellung nicht.",
            "Корзина и введённые данные сохранены. Отправьте заказ через WhatsApp или повторите попытку позже; пока сообщение WhatsApp не отправлено, заказ к нам не поступил.")));
          var acts = mk("span", "ord-fail-acts");
          if (wa) {
            var w = mk("a", "btn btn-wa", "💬 " + L("Siparişi WhatsApp ile gönder", "Send the order via WhatsApp", "Bestellung per WhatsApp senden", "Отправить заказ через WhatsApp"));
            w.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(waText(t, "")); w.target = "_blank"; w.rel = "noopener";
            w.setAttribute("data-ord-fallback", "wa"); acts.appendChild(w);
          }
          var again = mk("button", "btn btn-ghost", "↻ " + L("Tekrar dene", "Try again", "Erneut versuchen", "Повторить")); again.type = "button";
          again.addEventListener("click", submitNow); acts.appendChild(again);
          done.appendChild(acts);
          if (done.scrollIntoView) done.scrollIntoView({ block: "center" });
        }
        // Sayfa yenilendi ve sepet boş: bu sekmede verilmiş son siparişin onayı geri gelir.
        (function () {
          try {
            var d = JSON.parse(sessionStorage.getItem(LAST) || "null");
            if (d && d.no && d.totalTL >= 0 && !lines().length) showConfirm(d);
          } catch (e) {}
        })();
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          if (ordSending) return;                    // çift gönderimi engelle
          var t = totals();
          if (!t.ls.length) return;
          act("submit_try");
          if (t.overCard) {
            var cm = $("#payCardMax");
            if (cm && cm.scrollIntoView) cm.scrollIntoView({ block: "center" });
            return;
          }
          var warnEl = $("#ordWarn"), doneEl = $("#ordDone");
          var btn = form.querySelector('button[type="submit"]');
          // Eksik/hatalı alan: sebep ALANIN ALTINA yazılır, alan ekrana getirilir.
          var bad = validate();
          if (bad) {
            act("form_error");
            showBad(bad);
            if (warnEl) {
              warnEl.hidden = false;
              warnEl.textContent = L("Eksik veya hatalı alan var — kırmızı açıklamalı alanı düzeltip tekrar deneyin.",
                "A field is missing or invalid — fix the field marked in red and try again.",
                "Ein Feld fehlt oder ist ungültig — korrigieren Sie das rot markierte Feld und versuchen Sie es erneut.",
                "Поле не заполнено или неверно — исправьте поле, отмеченное красным, и повторите.");
            }
            return;
          }
          var kart = null;
          if (t.method === "kart" && tamiForm) {
            kart = tamiForm.read();
            if (kart.error) {
              act("form_error");
              if (warnEl) { warnEl.hidden = false; warnEl.textContent = kart.error; }
              if (kart.el) { kart.el.scrollIntoView({ block: "center", behavior: "smooth" }); try { kart.el.focus({ preventScroll: true }); } catch (err) {} }
              return;
            }
          }
          if (warnEl) warnEl.hidden = true;
          if (doneEl) { doneEl.hidden = true; doneEl.className = "pd-note"; }
          ordSending = true;
          if (t.method === "kart") {
            if (btn) { btn.disabled = true; btn.textContent = L("Ödeme sayfası açılıyor…", "Opening payment page…", "Zahlungsseite wird geöffnet…", "Открываем страницу оплаты…"); }
            fetch("/api/pay/checkout", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                items: t.ls.map(function (l) { return { id: l.p.id, qty: l.qty }; }),
                // Görülen tutar: sunucu kendi hesabıyla kıyaslar; kur bu arada
                // değiştiyse ödemeyi başlatmaz, sayfa güncel fiyatla yenilenir.
                expectTL: PRICE_OV ? 0 : t.listT + t.shipT,
                teslim: t.pickup ? "isyeri" : "kargo",
                buyer: { ad: v("ad"), tel: v("tel"), eposta: v("eposta"), il: v("il"), adres: v("adres"), tckn: v("tckn"), firma: v("firma"), vd: v("vd") },
                // tami: kart + taksit (iyzico'da yok; kart iyzico sayfasında girilir)
                card: kart ? kart.card : undefined, tkTaksit: kart ? kart.taksit : undefined
              })
            }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
              .then(function (out) {
                if (out.ok && out.j && out.j.url) { if (tamiForm) tamiForm.clear(); location.href = out.j.url; return; }
                if (out.j && out.j.reload) {
                  if (doneEl) { doneEl.hidden = false; doneEl.textContent = L("Fiyatlar güncel döviz kuruna göre değişti. Sayfa yenileniyor; lütfen yeni tutarı kontrol edip tekrar deneyin.",
                    "Prices were updated to the current exchange rate. Reloading; please check the new total and try again.",
                    "Die Preise wurden an den aktuellen Wechselkurs angepasst. Die Seite wird neu geladen; bitte prüfen Sie den neuen Betrag und versuchen Sie es erneut.",
                    "Цены обновлены по текущему курсу. Страница перезагружается; проверьте новую сумму и повторите попытку."); }
                  setTimeout(function () { location.reload(); }, 2500);
                  return;
                }
                ordSending = false;
                if (btn) { btn.disabled = false; btn.textContent = submitLabel("kart"); }
                if (doneEl) { doneEl.hidden = false; doneEl.className = "pd-note ord-fail"; doneEl.textContent = (out.j && out.j.error) || L("Ödeme başlatılamadı; lütfen tekrar deneyin.", "Payment could not be started; please try again.", "Zahlung konnte nicht gestartet werden; bitte erneut versuchen.", "Не удалось начать оплату; попробуйте ещё раз."); }
              })
              .catch(function () {
                ordSending = false;
                if (btn) { btn.disabled = false; btn.textContent = submitLabel("kart"); }
                if (doneEl) { doneEl.hidden = false; doneEl.className = "pd-note ord-fail"; doneEl.textContent = L("Bağlantı hatası; lütfen tekrar deneyin.", "Connection error; please try again.", "Verbindungsfehler; bitte erneut versuchen.", "Ошибка соединения; попробуйте ещё раз."); }
              });
            return;
          }
          // ---- Havale/EFT: sipariş ÖNCE sunucuya kaydedilir (/api/order/havale).
          // Tutarı sunucu hesaplar; buradan yalnız kalemler ve teslimat bilgisi gider.
          // Sepet ancak sunucu numarayı döndürünce boşaltılır.
          if (btn) { btn.disabled = true; btn.textContent = L("Siparişiniz kaydediliyor…", "Saving your order…", "Bestellung wird gespeichert…", "Сохраняем заказ…"); }
          var unlock = function () { ordSending = false; if (btn) { btn.disabled = false; btn.textContent = submitLabel("havale"); } };
          fetch("/api/order/havale", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: t.ls.map(function (l) { return { id: l.p.id, qty: l.qty }; }),
              teslim: t.pickup ? "isyeri" : "kargo",
              buyer: { ad: v("ad"), tel: v("tel"), eposta: v("eposta"), il: v("il"), adres: v("adres") },
              not: v("not"), lang: (doc.documentElement.lang || "tr").slice(0, 2),
              website: v("website"), ms: Date.now() - openedAt
            })
          }).then(function (r) { return r.json().then(function (j) { return { st: r.status, j: j }; }); })
            .then(function (out) {
              var j = out.j || {};
              if (out.st === 200 && j.ok && j.no) {
                var own = t.ls.map(function (l) { return l.p.shipDays || ""; });
                var d = { no: String(j.no), totalTL: +j.totalTL, pickup: t.pickup, at: Date.now(),
                  days: own.length && own[0] && own.every(function (x) { return x === own[0]; }) ? own[0] : "",
                  items: t.ls.map(function (l) { return l.p.name + " × " + l.qty; }) };
                try { sessionStorage.setItem(LAST, JSON.stringify(d)); sessionStorage.removeItem(MEM); } catch (e) {}
                d.waText = waText(t, d.no);          // kişisel bilgi içerir: saklanmaz, yalnız bu ekranda
                cart.clear();
                ordSending = false;
                showConfirm(d);
                return;
              }
              unlock();
              // Sunucu bir alanı reddetti: sebep o alanın altına yazılır.
              if (out.st === 400 && j.field && form[j.field] && form[j.field].name) { act("form_error"); setErr(form[j.field], j.error || ""); showBad(form[j.field]); return; }
              if (out.st === 400 && j.retry) { if (warnEl) { warnEl.hidden = false; warnEl.textContent = j.error || ""; } return; }
              showFallback(t, out.st === 429 ? (j.error || "") : "");
            })
            .catch(function () { unlock(); showFallback(t, ""); });
        });
      }
      render();
      // Dil değişince özet satırları (kargo, indirim) yeni dilde yeniden yazılır.
      document.addEventListener("gespa:lang", function () { totals(); });
    })();

    // ---- Toptan / B2B (toptan.html) — kartlar build'de statik basılır;
    //      burada yalnız adet kutusu, dile göre WhatsApp mesajı ve form canlanır ----
    (function () {
      var grid = $("#b2bGrid");
      if (!grid || !CFG.b2b) return;
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      var waHref = function (msg) { return "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg); };
      function b2bOf(id) { var f = null; (CFG.b2b.products || []).forEach(function (x) { if (x.id === id) f = x; }); return f; }
      // Kart: adet değişince WhatsApp teklif mesajını güncelle (dil dahil)
      $$(".b2b-card", grid).forEach(function (card) {
        var p = b2bOf(card.getAttribute("data-b2b")); if (!p) return;
        var input = $(".b2b-qty input", card), cta = $(".b2b-cta", card);
        var sync = function () {
          var n = Math.max(1, Math.min(100000, parseInt(input.value, 10) || 1));
          input.value = n;
          if (wa && cta) cta.href = waHref(L(
            "Merhaba, toptan teklif istiyorum: " + p.name + " × " + n + " " + (p.unit || "adet") + ".",
            "Hello, I would like a wholesale quote: " + p.name + " × " + n + " pcs.",
            "Hallo, ich bitte um ein Großhandelsangebot: " + p.name + " × " + n + " Stk.",
            "Здравствуйте, прошу оптовое предложение: " + p.name + " × " + n + " шт."));
        };
        $$("[data-q]", card).forEach(function (b) {
          b.addEventListener("click", function () { input.value = (parseInt(input.value, 10) || 1) + (+b.getAttribute("data-q")); sync(); });
        });
        input.addEventListener("input", sync);
        sync();
      });
      // Toptan teklif formu → WhatsApp
      var form = $("#b2bForm");
      if (form) form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (n) { return (form[n] && form[n].value.trim()) || ""; };
        if (!v("firma") || !v("ad") || !v("tel") || !v("il") || !v("liste")) return;
        var msg = ["🏭 TOPTAN TEKLİF TALEBİ", "Firma: " + v("firma"), "Yetkili: " + v("ad"), "Tel: " + v("tel")];
        if (v("eposta")) msg.push("E-posta: " + v("eposta"));
        msg.push("İl/İlçe: " + v("il"));
        if (v("faaliyet")) msg.push("Faaliyet: " + v("faaliyet"));
        msg.push("— İhtiyaç listesi —", v("liste"));
        if (v("not")) msg.push("Not: " + v("not"));
        if (wa) window.open(waHref(msg.join("\n")), "_blank");
        var done = $("#b2bDone");
        if (done) {
          done.hidden = false;
          done.textContent = L("Teşekkürler! Talebiniz WhatsApp üzerinden iletiliyor; aynı gün proforma teklifle dönüş yapacağız.",
            "Thank you! Your request is being sent via WhatsApp; we will reply with a proforma quote the same day.",
            "Danke! Ihre Anfrage wird per WhatsApp übermittelt; wir antworten noch am selben Tag mit einem Proforma-Angebot.",
            "Спасибо! Запрос отправляется через WhatsApp; в тот же день пришлём проформу с ценами.");
        }
      });
    })();

    // ---- Paket ürünler (urunler.html) — config.packages + config.calc'tan türetilir ----
    (function renderPackages() {
      var grid = $("#packageGrid");
      if (!grid || !CFG.packages || !CFG.calc) return;
      var kk = CFG.calc;
      var PANEL_W = kk.panelW || 550, COST = kk.costPerKwp || 28000, AREA = kk.areaPerKwp || 6, BAT_COST = kk.batteryCostPerKwh || 9000;
      var defYield = 1500;
      if (kk.regions && kk.regions.length) { var dr = kk.regions.filter(function (r) { return r.default; })[0] || kk.regions[0]; defYield = dr.yield || 1500; }
      var nf = new Intl.NumberFormat("tr-TR");
      var nf1 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 });
      var WA = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      var ld = [];
      function priceOf(p) { return p.price != null ? p.price : Math.round(p.kwp * COST + (p.battery ? p.battery * BAT_COST : 0)); }
      // Kompakt özellik çipleri — kart başına en fazla 3 (taranabilirlik)
      function chipsOf(p) {
        if (p.chips && p.chips.length) return p.chips.slice(0, 3);   // kWp'siz ürünler (cihaz/aksesuar)
        var pw = p.panelW || PANEL_W;
        var panels = p.panelCount || Math.ceil((p.kwp * 1000) / pw);
        var panelChip = p.panelCount
          ? "🔆 " + p.panelCount + "× " + pw + " W " + L("panel", "panel", "Modul", "панель")
          : "🔆 ~" + nf.format(panels) + " " + L("panel", "panels", "Module", "панелей");
        var arr = ["⚡ " + nf1.format(p.kwp) + " kWp", panelChip];
        if (p.group === "irrigation" && p.pumpKw) {
          arr.push("💧 " + L("Pompa", "Pump", "Pumpe", "Насос") + " ~" + nf1.format(p.pumpKw) + " kW");
        } else if (p.battery) {
          arr.push("🔋 " + nf.format(p.battery) + " kWh " + L("batarya", "battery", "Batterie", "аккумулятор"));
        } else {
          var dk = p.dailyKwh != null ? p.dailyKwh : Math.round(p.kwp * defYield / 365);
          arr.push("☀️ ~" + nf1.format(dk) + " kWh/" + L("gün", "day", "Tag", "день"));
        }
        return arr;
      }
      // Ürün görseli — e-ticaret tarzı şematik çizim (panel ×adet, inverter, batarya/pompa)
      function mediaSvg(p, panels) {
        var s = '<svg viewBox="0 0 300 200" role="img" aria-label="' + p.name + '">';
        // podyum
        s += '<ellipse cx="150" cy="178" rx="108" ry="12" fill="var(--line)" opacity=".65"/>';
        // güneş paneli + hücre çizgileri
        s += '<rect x="54" y="24" width="112" height="124" rx="8" fill="#0d2b47" stroke="#1d4a75" stroke-width="2.5"/>';
        var gx, gy;
        for (gx = 1; gx < 3; gx++) s += '<line x1="' + (54 + gx * 37.3).toFixed(1) + '" y1="26" x2="' + (54 + gx * 37.3).toFixed(1) + '" y2="146" stroke="#29527e" stroke-width="2"/>';
        for (gy = 1; gy < 5; gy++) s += '<line x1="56" y1="' + (24 + gy * 24.8).toFixed(1) + '" x2="164" y2="' + (24 + gy * 24.8).toFixed(1) + '" stroke="#29527e" stroke-width="2"/>';
        // panel adedi rozeti
        s += '<circle cx="57" cy="30" r="17" fill="#13211c"/><text x="57" y="35" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff" font-family="inherit">×' + panels + "</text>";
        // inverter (kit'lerde yerine güç kutusu çizilir)
        if (!p.kit) {
          s += '<rect x="176" y="62" width="60" height="86" rx="9" fill="#f6f8f7" stroke="#c9d6cf" stroke-width="2.5"/>' +
               '<rect x="186" y="75" width="40" height="13" rx="3" fill="#0a6e4f"/>' +
               '<circle cx="192" cy="102" r="3.5" fill="#9fb2aa"/><circle cx="206" cy="102" r="3.5" fill="#9fb2aa"/>' +
               '<line x1="186" y1="126" x2="226" y2="126" stroke="#c9d6cf" stroke-width="3"/><line x1="186" y1="134" x2="226" y2="134" stroke="#c9d6cf" stroke-width="3"/>';
        }
        if (p.kit) {
          // komple sistem kiti: güç kutusu (ekran + priz + fan) + kablo rulosu
          s += '<rect x="176" y="52" width="62" height="96" rx="8" fill="#eef1ef" stroke="#c9d6cf" stroke-width="2.5"/>' +
               '<rect x="186" y="64" width="30" height="12" rx="3" fill="#0a6e4f"/>' +
               '<circle cx="228" cy="70" r="6" fill="#2c6db3"/>' +
               '<circle cx="192" cy="90" r="4" fill="#13211c"/><rect x="204" y="86" width="26" height="8" rx="2" fill="#c9d6cf"/>' +
               '<circle cx="207" cy="124" r="12" fill="none" stroke="#9fb2aa" stroke-width="2.5"/>' +
               '<line x1="199" y1="124" x2="215" y2="124" stroke="#9fb2aa" stroke-width="2"/>' +
               '<line x1="207" y1="116" x2="207" y2="132" stroke="#9fb2aa" stroke-width="2"/>' +
               '<ellipse cx="118" cy="158" rx="34" ry="13" fill="none" stroke="#c0392b" stroke-width="5"/>' +
               '<ellipse cx="118" cy="152" rx="34" ry="13" fill="none" stroke="#d94f3d" stroke-width="5"/>' +
               '<ellipse cx="118" cy="146" rx="34" ry="13" fill="none" stroke="#13211c" stroke-width="3" opacity=".55"/>';
          return s + "</svg>";
        }
        if (p.group === "irrigation") {
          // dalgıç pompa + sola çıkan boru + damlalar (açık zeminde görünür)
          s += '<rect x="88" y="138" width="62" height="30" rx="15" fill="#2c6db3" stroke="#245a94" stroke-width="2.5"/>' +
               '<rect x="46" y="148" width="44" height="9" rx="4" fill="#2c6db3"/>' +
               '<rect x="42" y="138" width="9" height="19" rx="3" fill="#2c6db3"/>' +
               '<circle cx="46" cy="128" r="5" fill="#4aa3e0"/><circle cx="37" cy="117" r="3.5" fill="#4aa3e0" opacity=".85"/>';
        } else {
          // lityum batarya + şimşek
          s += '<rect x="82" y="128" width="88" height="42" rx="8" fill="#e8f1fb" stroke="#b9d2ec" stroke-width="2.5"/>' +
               '<rect x="170" y="140" width="6" height="16" rx="2" fill="#b9d2ec"/>' +
               '<polygon points="130,134 118,152 126,152 122,164 136,146 128,146" fill="#f7b500"/>';
        }
        return s + "</svg>";
      }
      function card(p) {
        // priceOnRequest: fiyat girilmediyse "Teklif alın"; admin/config fiyat girerse gösterilir
        var price = (p.priceOnRequest && p.price == null) ? null : priceOf(p);
        var pw = p.panelW || PANEL_W;
        var panels = p.kwp ? (p.panelCount || Math.ceil((p.kwp * 1000) / pw)) : 0;
        var chips = chipsOf(p).map(function (s) { return "<span>" + s + "</span>"; }).join("");
        var feat = (p.features || []).map(function (f) { return "<li>" + f + "</li>"; }).join("");
        // Açık fiyat = net paket fiyatı; türetilen = yaklaşık başlangıç
        var priceLbl = p.price == null
          ? L("Yaklaşık başlangıç", "Approx. from", "Ca. ab", "Прибл. от")
          : p.kwp
            ? L("Paket fiyatı", "Package price", "Paketpreis", "Цена пакета")
            : L("Ürün fiyatı", "Product price", "Produktpreis", "Цена товара");
        var href = "iletisim.html";
        if (WA) {
          // kWp'siz ürünlerde (cihaz/aksesuar) güç bilgisi ve "paket" sözcüğü yazılmaz
          var kwpTxt = p.kwp ? " (" + nf1.format(p.kwp) + " kWp)" : "";
          var msg = p.kwp ? L(
            "Merhaba, \"" + p.name + "\"" + kwpTxt + " paketi için teklif almak istiyorum.",
            "Hello, I'd like a quote for the \"" + p.name + "\"" + kwpTxt + " package.",
            "Hallo, ich möchte ein Angebot für das Paket \"" + p.name + "\"" + kwpTxt + ".",
            "Здравствуйте, хочу получить КП на пакет «" + p.name + "»" + kwpTxt + "."
          ) : L(
            "Merhaba, \"" + p.name + "\" ürünü hakkında bilgi almak istiyorum.",
            "Hello, I'd like information about the \"" + p.name + "\" product.",
            "Hallo, ich hätte gerne Informationen zum Produkt \"" + p.name + "\".",
            "Здравствуйте, хочу узнать о товаре «" + p.name + "»."
          );
          href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
        }
        var ldItem = { "@type": "Product", name: p.name, category: p.tag, description: p.desc };
        if (price != null) ldItem.offers = { "@type": "Offer", price: price, priceCurrency: p.currency || "TRY", availability: "https://schema.org/InStock" };
        ld.push(ldItem);
        // TEK FORMAT: ana fiyat TL (USD ürünlerde kurla), yanında yaklaşık USD.
        var RATE = CFG.usdTry || 0;
        var tlOf = function (v) { return p.currency === "USD" ? usdToTl(v) : v; };
        var usdOf = function (v) { return p.currency === "USD" ? Math.round(v) : (RATE ? Math.round(v / RATE) : 0); };
        // vitrin LISTE fiyati gosterir; havale/EFT indirimli tutar altta yazar
        // (yuvarlama paket detay sayfasiyla AYNI: en yakin 50 TL)
        var cartPct = pkgPct(p);                                 // ürüne özel oran
        var priceHtml;
        if (price != null) {
          var listTL = tlOf(price);
          var netPrice = !!p.noCartDiscount;                       // fiyat zaten net
          var havTL = netPrice ? listTL : Math.min(listTL, Math.round(listTL * (100 - cartPct) / 100 / 50) * 50);
          var showHav = cartPct && !netPrice;
          priceHtml = '<div class="pkg-price"><span class="pkg-price-lbl">' + priceLbl +
            (showHav ? ' <em class="pkg-disc">🛒 ' + havaleBadge(cartPct) + "</em>" : "") + "</span>" +
            '<span class="pkg-price-row"><strong>₺' + nf.format(listTL) + "</strong>" +
            (usdOf(price) ? '<span class="pkg-alt">≈ $' + nf.format(usdOf(price)) + "</span>" : "") + "</span></div>" +
            (showHav ? '<p class="pkg-havale">💰 ' + L("Havale/EFT ile:", "By bank transfer:", "Per Überweisung:", "Банковским переводом:") +
              " <b>₺" + nf.format(havTL) + "</b> (" +
              L("%" + pctTxt(cartPct) + " indirimli", pctTxt(cartPct) + "% off", pctTxt(cartPct) + " % Rabatt", "скидка " + pctTxt(cartPct) + " %") + ")</p>" : "") +
            '<p class="pkg-price-note">' + vatNote(p) + "</p>";
        } else {
          priceHtml = '<div class="pkg-price"><span class="pkg-price-lbl">' + L("Fiyat", "Price", "Preis", "Цена") + '</span><strong class="pkg-poa">' + L("Teklif alın", "Get a quote", "Angebot", "По запросу") + "</strong></div>";
        }
        // Güven satırları — kargo TÜM Türkiye'ye; kurulum Antalya bölgesinde isteğe bağlı
        var trust = '<ul class="pkg-trust">' +
          "<li>🚚 " + L("Türkiye'nin her yerine kargo ile gönderim", "Shipped to anywhere in Türkiye", "Versand in die ganze Türkei", "Доставка по всей Турции") + "</li>" +
          "<li>💬 " + L("Sipariş öncesi ücretsiz danışmanlık", "Free pre-order consultation", "Kostenlose Beratung vor der Bestellung", "Бесплатная консультация до заказа") + "</li>" +
          "<li>🔧 " + L("Antalya bölgesinde isteğe bağlı yerinde kurulum", "Optional on-site installation in the Antalya region", "Optionale Vor-Ort-Montage in der Region Antalya", "Опциональный монтаж на месте в регионе Анталья") + "</li>" +
          "</ul>";
        return '<article class="pkg-card reveal' + (p.popular ? " popular" : "") + '" id="pkg-' + p.id + '">' +
          (p.url ? '<a class="pkg-media-link" href="' + p.url + '">' : "") +
          '<div class="pkg-media' + (p.img ? " has-img" : "") + '">' +
            (p.popular ? '<span class="pkg-badge">' + L("En Popüler", "Most Popular", "Beliebt", "Популярный") + "</span>" : "") +
            '<span class="pkg-cat">' + p.tag + "</span>" +
            (p.img ? '<img src="/' + p.img + '" alt="' + p.name + '" loading="lazy" decoding="async" />' : mediaSvg(p, panels)) +
          "</div>" +
          (p.url ? "</a>" : "") +
          '<div class="pkg-body">' +
            '<h3 class="pkg-name">' + (p.url ? '<a href="' + p.url + '">' + p.name + "</a>" : p.name) + "</h3>" +
            (p.for ? '<p class="pkg-for">👤 <span>Kimin için:</span> <span>' + p.for + "</span></p>" : "") +
            '<div class="pkg-chips">' + chips + "</div>" +
            '<ul class="pkg-features ticks">' + feat + "</ul>" +
            '<div class="pkg-buy">' +
              priceHtml +
              (p.url ? '<a class="btn btn-ghost btn-block" style="margin-bottom:8px" href="' + p.url + '">' + L("Detayları gör →", "View details →", "Details ansehen →", "Подробнее →") + "</a>" : "") +
              '<a class="btn btn-block" href="' + href + '"' + (WA ? ' target="_blank" rel="noopener"' : "") + ">" + (p.kwp
                ? L("Bu paket için teklif al", "Get a quote", "Angebot anfordern", "Запросить КП")
                : L("Bu ürün için bilgi al", "Ask about this product", "Zum Produkt anfragen", "Узнать о товаре")) + "</a>" +
              trust +
            "</div>" +
          "</div>" +
          "</article>";
      }
      var GROUPS = [
        { id: "ongrid", title: L("Çatı / On-Grid Paketler", "Rooftop / On-Grid Packages", "Aufdach- / On-Grid-Pakete", "Крышные / On-grid пакеты"), desc: L("Şebeke bağlantılı konut, villa ve ticari sistemler.", "Grid-tied residential, villa and commercial systems.", "Netzgekoppelte Wohn-, Villa- und Gewerbesysteme.", "Сетевые системы для домов, вилл и бизнеса.") },
        { id: "offgrid", title: L("Taşınabilir & Off-Grid Paketler", "Portable & Off-Grid Packages", "Tragbare & Off-Grid-Pakete", "Портативные и off-grid пакеты"), desc: L("Lityum bataryalı, şebekeden bağımsız; bağ evi, karavan ve kulübe için hazır kitler.", "Lithium-battery, off-grid ready kits for cabins, caravans and huts.", "Lithium-Batterie, netzunabhängige Fertigsets für Gartenhäuser, Wohnmobile und Hütten.", "Готовые автономные комплекты с литиевым аккумулятором для дач, караванов и хижин.") },
        { id: "irrigation", title: L("Tarımsal Sulama Paketleri", "Agricultural Irrigation Packages", "Pakete für landwirtschaftliche Bewässerung", "Пакеты для аграрного полива"), desc: L("Mazotsuz, şebekesiz güneş enerjili sulama pompa sistemleri.", "Diesel-free, off-grid solar irrigation pump systems.", "Dieselfreie, netzunabhängige solare Bewässerungspumpensysteme.", "Солнечные насосные системы полива без дизеля и без сети.") },
        { id: "accessory", title: L("Elektrikli Araç Dönüşüm Ürünleri", "EV Solar Conversion Products", "Produkte für die E-Fahrzeug-Umrüstung", "Продукты для солнечной конверсии электромобилей"), desc: L("Güneş panelinden elektrikli araç aküsüne şarj için kontrol cihazları.", "Charge controllers that feed an EV battery pack straight from a solar panel.", "Laderegler, die den Akku eines E-Fahrzeugs direkt vom Solarmodul laden.", "Контроллеры заряда, питающие батарею электромобиля напрямую от солнечной панели.") },
        { id: "evset", title: L("Elektrikli Motor Güneş Paketleri", "E-Vehicle Solar Sets", "Solar-Sets für E-Fahrzeuge", "Солнечные комплекты для электротранспорта"), desc: L("Araç tipine göre hazırlanmış komple paketler: panel + şarj kontrol cihazı + kablo ve MC4.", "Complete sets matched to the vehicle type: panel + charge controller + cable and MC4.", "Komplettsets passend zum Fahrzeugtyp: Modul + Laderegler + Kabel und MC4.", "Готовые комплекты по типу транспорта: панель + контроллер заряда + кабель и MC4.") }
      ];
      // "Hangisi size uygun?" rehberi — kullanım yeri çipi -> ilgili karta kaydır + vurgula
      var out = "";
      if (CFG.packageGuide && CFG.packageGuide.length) {
        out += '<div class="pkg-guide reveal"><h3>Hangisi size uygun?</h3><p>Kullanım yerinizi seçin, sizi doğru pakete götürelim:</p><div class="pkg-guide-chips">' +
          CFG.packageGuide.map(function (g) {
            return '<a class="pkg-jump" href="#pkg-' + g.target + '" data-target="pkg-' + g.target + '"><em aria-hidden="true">' + (g.icon || "☀️") + "</em><span>" + g.label + "</span></a>";
          }).join("") + "</div></div>";
      }
      GROUPS.forEach(function (g) {
        var items = CFG.packages.filter(function (p) { return (p.group || "ongrid") === g.id; });
        if (!items.length) return;
        out += '<div class="pkg-group" id="grp-' + g.id + '">' +
          '<div class="pkg-group-head reveal"><h2>' + g.title + "</h2><p>" + g.desc + "</p></div>" +
          '<div class="pkg-grid' + (items.length === 1 ? " pkg-grid-solo" : "") + '">' + items.map(card).join("") + "</div></div>";
      });
      grid.innerHTML = out;
      // Rehber çipi: hedef kartı kısa süre vurgula (kaydırmayı genel smooth-scroll yapar)
      $$(".pkg-jump", grid).forEach(function (a) {
        a.addEventListener("click", function () {
          var t = doc.getElementById(a.getAttribute("data-target"));
          if (!t) return;
          $$(".pkg-card.hl", grid).forEach(function (c) { c.classList.remove("hl"); });
          t.classList.add("hl");
          setTimeout(function () { t.classList.remove("hl"); }, 2600);
        });
      });
      if (!$('script[data-gld="itemlist"]')) try {
        var s = doc.createElement("script"); s.type = "application/ld+json";
        s.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", name: "GESPA Enerji", itemListElement: ld.map(function (o, i) { return { "@type": "ListItem", position: i + 1, item: o }; }) });
        doc.head.appendChild(s);
      } catch (e) {}
    })();
    // ---- PV Su Isıtıcı model tablosu (su-isitici.html) ----
    (function renderHeater() {
      var tb = $("#heaterRows");
      if (!tb || !CFG.heater || !CFG.heater.models) return;
      var nf = new Intl.NumberFormat("tr-TR");
      var showPrice = CFG.heater.showPrices !== false; // config kapalıysa fiyat yerine "Teklif alın"
      tb.innerHTML = CFG.heater.models.map(function (m) {
        var tank = L("Emaye", "Enamel", "Email", "Эмаль");
        var mount = m.mount === "Dikey" ? L("Dikey", "Vertical", "Vertikal", "Вертик.") : L("Yatay", "Horizontal", "Horizontal", "Горизонт.");
        var price = showPrice && m.price ? '<span class="spec-price">₺' + nf.format(m.price) + "</span>"
          : '<a href="iletisim.html" class="spec-quote">' + L("Teklif alın", "Get a quote", "Angebot", "По запросу") + "</a>";
        return "<tr><td>" + m.cap + " L</td><td>" + mount + "</td><td>" + (m.pv != null ? m.pv + " W" : "—") + "</td><td>" + (m.dim || "—") + "</td><td>" + (m.ac != null ? m.ac + " kW" : "—") + "</td><td>" + tank + "</td><td>" + price + "</td></tr>";
      }).join("");
      var prices = showPrice ? CFG.heater.models.map(function (m) { return m.price; }).filter(Boolean) : [];
      var fromEl = $("#heaterFrom");
      if (fromEl) {
        if (prices.length) {
          var mn = "₺" + nf.format(Math.min.apply(null, prices));
          fromEl.textContent = L(mn + "'dan başlayan fiyatlarla", "from " + mn, "ab " + mn, "от " + mn);
        } else {
          fromEl.textContent = L("Güncel fiyat için bize ulaşın", "Contact us for current pricing",
            "Aktuelle Preise auf Anfrage", "Актуальные цены — по запросу");
        }
      }
      // Product JSON-LD — fiyat aralığı config'ten (tek kaynak);
      // build.js statik gömdüyse yeniden enjekte etme
      if (!$('script[data-gld="product"]')) try {
        var web = (CFG.company && CFG.company.web) || "";
        var d = {
          "@context": "https://schema.org", "@type": "Product",
          name: (CFG.heater.name || "Solar Su Isıtma Sistemi") + " — Fotovoltaik Güneş Enerjili Su Isıtıcı",
          image: web + "/assets/img/products/pv-su-isitici-ana.webp",
          description: "Monokristal güneş panelleriyle suyu doğrudan güneş enerjisiyle ısıtan fotovoltaik su ısıtıcı. Akıllı GF-20 kontrol, bulutlu havada otomatik şebeke (AC) desteği, emaye iç tank. 60–200 L kapasite seçenekleri (yatay/dikey).",
          brand: { "@type": "Brand", name: (CFG.company && CFG.company.brandName) || "GESPA Enerji" },
          category: "Solar Water Heater"
        };
        if (prices.length) {
          d.offers = {
            "@type": "AggregateOffer", priceCurrency: "TRY",
            lowPrice: Math.min.apply(null, prices), highPrice: Math.max.apply(null, prices),
            offerCount: prices.length, availability: "https://schema.org/InStock"
          };
        }
        var s = doc.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(d); doc.head.appendChild(s);
      } catch (e) {}
    })();
    if (window.GESPA && GESPA.applyLang) GESPA.applyLang(GESPA.lang || "tr");
  })();

  /* ---- Analitik (yalnızca config'te ID varsa — GA4) + KVKK çerez onayı ----
     Analitik, ziyaretçi çerez bildiriminde "Kabul et" demeden YÜKLENMEZ.
     Tercih localStorage 'gespa-consent' anahtarında tutulur (granted/denied);
     cerez-politikasi.html'deki #cookieReset düğmesi tercihi sıfırlar. ---- */
  (function () {
    var KEY = "gespa-consent";
    var id = CFG.analytics && CFG.analytics.ga4;

    // Çerez politikası sayfası: tercihi sıfırlama düğmesi
    var reset = $("#cookieReset");
    if (reset) reset.addEventListener("click", function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      var n = $("#cookieResetNote");
      if (n) n.textContent = L("Tercihiniz sıfırlandı; bir sonraki sayfada yeniden sorulacak.", "Your choice was reset; you'll be asked again on the next page.", "Ihre Auswahl wurde zurückgesetzt; Sie werden erneut gefragt.", "Ваш выбор сброшен; вопрос появится снова на следующей странице.");
    });

    if (!id) return; // ID yoksa hiçbir analitik script yüklenmez, bildirim de gösterilmez

    var gaLoaded = false;
    function loadGA() {
      if (gaLoaded) return;
      gaLoaded = true;
      var s = doc.createElement("script"); s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      doc.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      function gtag() { window.dataLayer.push(arguments); }
      window.gtag = gtag;
      gtag("js", new Date());
      gtag("config", id, { anonymize_ip: true });
      // AI görünürlük ölçümü: ziyaretçi bir yapay zekâ asistanından geldiyse
      // kaynağı yazar. Bu GÖZLENEN referrer'dır — her AI atfının kanıtı değildir
      // (asistan bağlantıyı gizleyebilir). Referrer'ın yalnızca ALAN ADI okunur,
      // sorgu/yol KAYDEDİLMEZ; özel sohbet adresleri analitiğe sızmaz.
      var aiSources = {
        "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt",
        "perplexity.ai": "perplexity", "claude.ai": "claude",
        "copilot.microsoft.com": "copilot", "gemini.google.com": "gemini",
        "you.com": "you", "poe.com": "poe", "grok.com": "grok",
        "search.brave.com": "brave-ai", "duckduckgo.com": "duckduckgo"
      };
      try {
        var refHost = new URL(doc.referrer).hostname.toLowerCase().replace(/^www\./, "");
        var aiSource = aiSources[refHost];
        if (aiSource) gtag("event", "ai_referral", { ai_source: aiSource, landing_path: location.pathname });
      } catch (e) {}
      // Dönüşüm olayları: hangi sayfadan iletişime geçiliyor?
      doc.addEventListener("click", function (event) {
        var a = event.target.closest && event.target.closest("a[href]");
        if (!a) return;
        var href = a.getAttribute("href") || "";
        var method = /^tel:/i.test(href) ? "phone" : /^mailto:/i.test(href) ? "email" : /https:\/\/(?:wa\.me|api\.whatsapp\.com)\//i.test(href) ? "whatsapp" : null;
        if (method) gtag("event", "contact_click", { contact_method: method, page_path: location.pathname });
        else if (/iletisim\.html(?:[?#]|$)/.test(href)) gtag("event", "quote_cta_click", { page_path: location.pathname });
      });
    }

    var choice = null;
    try { choice = localStorage.getItem(KEY); } catch (e) {}
    if (choice === "granted") { loadGA(); return; }
    if (choice === "denied") return;

    // Henüz seçim yapılmadı: çerez bildirimi göster
    var bar = doc.createElement("div");
    bar.className = "cookie-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", L("Çerez bildirimi", "Cookie notice", "Cookie-Hinweis", "Уведомление о cookie"));
    bar.innerHTML =
      "<p>" + L("Deneyiminizi iyileştirmek için isteğe bağlı analitik çerezler kullanmak istiyoruz. Ayrıntı: ",
                "We'd like to use optional analytics cookies to improve your experience. Details: ",
                "Wir möchten optionale Analyse-Cookies verwenden, um Ihr Erlebnis zu verbessern. Details: ",
                "Мы хотели бы использовать необязательные аналитические cookie. Подробнее: ") +
      '<a href="/cerez-politikasi.html">' + L("Çerez Politikası", "Cookie Policy", "Cookie-Richtlinie", "Политика cookie") + "</a></p>" +
      '<div class="cookie-actions">' +
      '<button type="button" class="btn btn-sm" data-consent="granted">' + L("Kabul et", "Accept", "Akzeptieren", "Принять") + "</button>" +
      '<button type="button" class="btn btn-ghost btn-sm" data-consent="denied">' + L("Reddet", "Reject", "Ablehnen", "Отклонить") + "</button>" +
      "</div>";
    doc.body.appendChild(bar);
    bar.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-consent]");
      if (!b) return;
      var v = b.getAttribute("data-consent");
      try { localStorage.setItem(KEY, v); } catch (err) {}
      bar.remove();
      if (v === "granted") { loadGA(); if (window.GESPA && GESPA.geo) GESPA.geo(); }
    });
  })();

  /* ---- Sabit mobil CTA çubuğu (her sayfada) ---- */
  (function () {
    var c = CFG.company; if (!c || !c.phone) return;
    if ($(".mobile-cta")) return;
    var bar = doc.createElement("div");
    bar.className = "mobile-cta";
    bar.setAttribute("aria-label", L("Hızlı iletişim", "Quick contact", "Schnellkontakt", "Быстрая связь"));
    // ÜRÜN SAYFASINDA (CRO FAZ 2): fiyat + Sepete ekle + WhatsApp. "Ücretsiz Keşif"
    // satışı GES hunisine saptırıyordu. Tükenen üründe WhatsApp'tan sor.
    var host = $("[data-pkg-detail]"), shop = window.GESPA && GESPA.shop;
    var pp = host && shop && shop.pkg(host.getAttribute("data-pkg-detail"));
    if (pp && pp.price != null) {
      var nf = new Intl.NumberFormat("tr-TR"), u = shop.unit(pp);
      var waEl = $("[data-pkg-wa]");
      bar.classList.add("mobile-cta-prod");
      bar.innerHTML = '<span class="mcta-price">₺' + nf.format(u.list) + "</span>" +
        (pp.stock === 0
          ? '<a class="mcta mcta-quote" href="' + (waEl ? waEl.href : "https://wa.me/" + c.phone.wa) + '" target="_blank" rel="noopener">💬 ' + L("Stok için sor", "Ask about stock", "Verfügbarkeit anfragen", "Спросить о наличии") + "</a>"
          : '<button type="button" class="mcta mcta-quote" data-mcta-add>🛒 ' + L("Sepete ekle", "Add to cart", "In den Warenkorb", "В корзину") + "</button>") +
        '<a class="mcta mcta-wa mcta-ico" href="' + (waEl ? waEl.href : "https://wa.me/" + c.phone.wa) + '" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a>';
      doc.body.appendChild(bar);
      bar.addEventListener("click", function (e) {
        if (e.target.closest("[data-mcta-add]")) { var btn = $(".buy-box [data-add-cart]"); if (btn) btn.click(); }
      });
      return;
    }
    bar.innerHTML =
      '<a class="mcta mcta-call" href="tel:' + c.phone.tel + '">📞 ' + L("Hemen Ara", "Call now", "Anrufen", "Позвонить") + '</a>' +
      '<a class="mcta mcta-wa" href="https://wa.me/' + c.phone.wa + '" target="_blank" rel="noopener">💬 WhatsApp</a>' +
      '<a class="mcta mcta-quote" href="iletisim.html" data-wa-kesif target="_blank" rel="noopener">' + L("Ücretsiz Keşif", "Free Survey", "Beratung", "Бесплатно") + '</a>';
    doc.body.appendChild(bar);
  })();

  /* ---- Ücretsiz keşif WhatsApp düğmeleri + mevsimlik üst bant (26 Eki 2026) ----
     [data-wa-kesif] bağlantıları config.topbar.kesifMsg ile (dil değişince o
     dilde) yazılır. Üst bant: build'in seçtiği mevsim ay değişince burada
     yenilenir. */
  (function () {
    var tb = CFG.topbar || {}, wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
    function kesifHref() {
      var msg = L(tb.kesifMsg || "Merhaba GESPA, ücretsiz keşif istiyorum.",
        "Hello GESPA, I would like a free site survey. City/district: ___ · Roof / land / field: ___",
        "Hallo GESPA, ich möchte eine kostenlose Besichtigung. Stadt/Bezirk: ___ · Dach / Grundstück / Feld: ___",
        "Здравствуйте, GESPA, хочу бесплатный осмотр. Город/район: ___ · Крыша / участок / поле: ___");
      return wa ? "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg) : "iletisim.html";
    }
    function applyKesif() { $$("[data-wa-kesif]").forEach(function (a) { a.href = kesifHref(); }); }
    function applyTopbar() {
      var bar = $(".topbar[data-topbar]"), seasons = tb.seasons || [];
      if (!bar || !seasons.length) return;
      var mo = new Date().getMonth() + 1;
      var s = seasons.filter(function (x) { return (x.months || []).indexOf(mo) >= 0; })[0] || seasons[0];
      var span = $("span", bar), a = $("a", bar), sh = $(".tb-s", bar);   // tb-s: telefonda görünen kısa metin
      var tr = function (t) { try { var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[(window.GESPA && GESPA.lang) || "tr"]; return (d && d[t]) || t; } catch (e) { return t; } };
      if (span && span.textContent !== tr(s.text)) span.textContent = tr(s.text);
      if (sh && s.short && sh.textContent !== tr(s.short)) sh.textContent = tr(s.short);
      if (a) {
        if (a.textContent !== tr(s.label)) a.textContent = tr(s.label);
        if (s.wa) { a.setAttribute("data-wa-kesif", ""); a.href = kesifHref(); a.target = "_blank"; a.rel = "noopener"; }
        else { a.removeAttribute("data-wa-kesif"); a.href = s.href || "iletisim.html"; a.removeAttribute("target"); }
      }
    }
    applyTopbar(); applyKesif();
    doc.addEventListener("gespa:lang", function () { applyTopbar(); applyKesif(); });
  })();

  /* ---- Akıllı asistan (sohbet botu) yükle ---- */
  (function () {
    if (window.__gchatLoaded) return;
    var sub = /^\/(en|de|ru)\//.test(location.pathname);
    var s = doc.createElement("script"); s.defer = true;
    s.src = (sub ? "/assets/" : "assets/") + "chatbot.js" + (ASSET_V ? "?v=" + ASSET_V : "");
    doc.body.appendChild(s);
  })();

  /* ---- Tema (açık/koyu) ---- */
  var themeToggle = $("#themeToggle");
  var saved = null;
  try { saved = localStorage.getItem("gespa-theme"); } catch (e) {}
  if (saved) doc.documentElement.setAttribute("data-theme", saved);
  function syncThemeBtn() { if (themeToggle) themeToggle.setAttribute("aria-pressed", doc.documentElement.getAttribute("data-theme") === "dark" ? "true" : "false"); }
  syncThemeBtn();
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var cur = doc.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      doc.documentElement.setAttribute("data-theme", cur);
      try { localStorage.setItem("gespa-theme", cur); } catch (e) {}
      syncThemeBtn();
    });
  }

  /* ---- Mobil menü ---- */
  var hamburger = $("#hamburger");
  var menu = $("#menu");
  // Dar ekranda (≤560 px, CSS .menu-lang) dil seçici çekmece menünün başına
  // taşınır: başlıkta dil + sepet + tema + ☰ 448 px istiyordu ve 390 px'lik
  // telefonda hamburger düğmesi ekranın dışında kalıyordu. Kopya aynı
  // .lang-switch sınıfını taşır; i18n.js tıklamayı belge düzeyinde yakalar.
  var langSw = $(".nav-actions .lang-switch");
  if (langSw && menu && !$(".menu-lang", menu)) {
    var langCopy = langSw.cloneNode(true);
    langCopy.classList.add("menu-lang");
    menu.insertBefore(langCopy, menu.firstChild);
  }
  // Başlık yüksekliği → --hdr-h (mobilde yapışkan kategori şeridi bunun
  // hemen altına yapışır; başlık yüksekliği ekran genişliğine göre değişir).
  var siteHeader = $(".site-header");
  function setHdrH() {
    if (siteHeader) doc.documentElement.style.setProperty("--hdr-h", siteHeader.offsetHeight + "px");
  }
  setHdrH();
  window.addEventListener("resize", setHdrH);
  if (hamburger && menu) {
    // Çekmece başlığın içinde konumlanır (backdrop-filter kapsayıcı blok
    // oluşturur): ekrandaki üst kenarı = başlığın üstü + menünün `top` değeri.
    // --menu-top ile max-height ekrana sığar, uzun menü kendi içinde kayar.
    var setMenuTop = function () {
      var top = (siteHeader ? siteHeader.getBoundingClientRect().top : 0) + (parseFloat(getComputedStyle(menu).top) || 0);
      doc.documentElement.style.setProperty("--menu-top", Math.max(0, Math.round(top)) + "px");
    };
    var setMenu = function (open) {
      if (open) setMenuTop();
      menu.classList.toggle("open", open);
      hamburger.classList.toggle("open", open);
      hamburger.setAttribute("aria-expanded", open ? "true" : "false");
      doc.documentElement.classList.toggle("menu-locked", open);   // arka sayfa kaymasın
    };
    hamburger.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
    $$("a", menu).forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); hamburger.focus(); }
    });
    // Telefon yan çevrilince çekmece açıksa yüksekliği yeniden hesapla;
    // masaüstü genişliğine geçilirse kilit kalmasın.
    window.addEventListener("resize", function () {
      if (!menu.classList.contains("open")) return;
      if (getComputedStyle(hamburger).display === "none") setMenu(false); else setMenuTop();
    });
  }

  /* ---- Nav açılır grubu (Havuz Teknolojileri) ---- */
  $$(".menu-group").forEach(function (mg) {
    var mp = $(".menu-parent", mg);
    if (!mp) return;
    mp.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = mg.classList.toggle("open");
      mp.setAttribute("aria-expanded", open ? "true" : "false");
    });
    doc.addEventListener("click", function (e) {
      if (!mg.contains(e.target)) { mg.classList.remove("open"); mp.setAttribute("aria-expanded", "false"); }
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (mg.contains(doc.activeElement)) mp.focus(); // focus-within kuralı da kapansın
      mg.classList.remove("open"); mp.setAttribute("aria-expanded", "false");
    });
  });

  /* ---- Scroll progress + başa dön ---- */
  var progress = $("#scrollProgress");
  var backTop = $("#backTop");
  function onScroll() {
    var st = doc.documentElement.scrollTop || doc.body.scrollTop;
    var h = doc.documentElement.scrollHeight - doc.documentElement.clientHeight;
    if (progress) progress.style.width = (h > 0 ? (st / h) * 100 : 0) + "%";
    if (backTop) backTop.classList.toggle("show", st > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---- Yumuşak kaydırma ---- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (ev) {
      var id = a.getAttribute("href");
      if (id.length > 1) {
        var t = doc.querySelector(id);
        if (t) { ev.preventDefault(); t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); }
      }
    });
  });

  /* ---- Reveal on scroll ---- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Sayaç animasyonu ---- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    if (REDUCED) { el.textContent = prefix + target + suffix; return; }
    var dur = 1400, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---- Anonim kullanım sayacı — /api/ev ----
     Sayfa açıldı, ürün sayfası incelendi, sepete eklendi olaylarını sunucuya gönderir;
     sunucu YALNIZ günlük toplamları tutar (kişi/IP/çerez kimliği saklanmaz). Çerez
     bildiriminde "Reddet" diyen ziyaretçi sayılmaz; şehir yalnız "Kabul et" diyenlerden alınır.
     Admin → "Ürün ilgisi ve trafik". */
  (function () {
    if (!window.fetch || /(^|\/)admin\.html$/.test(location.pathname)) return;
    try { if (localStorage.getItem("gespa-consent") === "denied") return; } catch (e) {}
    function send(o) {
      try { fetch("/api/ev", { method: "POST", body: JSON.stringify(o), headers: { "Content-Type": "text/plain" }, keepalive: true, credentials: "omit" }).catch(function () {}); } catch (e) {}
    }
    var first = false;
    try { first = !sessionStorage.getItem("gespa-s"); sessionStorage.setItem("gespa-s", "1"); } catch (e) {}
    var o = { t: "pv", path: location.pathname };
    if (first) {
      o.s = 1;
      try { o.ref = new URL(document.referrer).hostname; } catch (e) {}
      try { var u = new URLSearchParams(location.search).get("utm_source"); if (u) o.utm = u; } catch (e) {}
    }
    send(o);
    var host = $("[data-pkg-detail]");
    if (host) {
      var id = host.getAttribute("data-pkg-detail"), k = "gespa-ev-v-" + id, seen = false;
      try { seen = !!sessionStorage.getItem(k); sessionStorage.setItem(k, "1"); } catch (e) {}
      if (!seen) send({ t: "view", id: id });
    }
    window.GESPA = window.GESPA || {};
    GESPA.track = function (t, id) { send({ t: t, id: id }); };
    // Dönüşüm hunisi: WhatsApp ve telefon bağlantılarına tıklama (admin "Ürün ilgisi ve trafik")
    doc.addEventListener("click", function (e) {
      var l = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!l) return;
      var h = l.getAttribute("href") || "";
      if (/wa\.me\/|api\.whatsapp\.com/.test(h)) send({ t: "act", id: "wa" });
      else if (/^tel:/.test(h)) send({ t: "act", id: "tel" });
    }, true);
    // Şehir: IP'nin şehir servisine gitmesi YALNIZ çerez bildiriminde "Kabul et" diyenler
    // için ve oturum başına bir kez ("Kabul et"e basıldığı anda da çağrılır).
    GESPA.geo = function () {
      try {
        if (localStorage.getItem("gespa-consent") !== "granted" || sessionStorage.getItem("gespa-g")) return;
        sessionStorage.setItem("gespa-g", "1");
      } catch (e) { return; }
      send({ t: "geo" });
    };
    GESPA.geo();
  })();

  /* ---- Ziyaretçi sayacı (footer rozeti) — ayarlar config.visitors ----
     Canlı sitede server.js /api/visitors gerçek sayar; gösterilen toplam =
     base + sunucu sayacı. API yoksa (statik yayın) base + günlük tahmin. */
  (function () {
    var v = CFG.visitors;
    if (!v || !v.enabled) return;
    var host = $(".footer-bottom");
    if (!host) return;
    var nf = new Intl.NumberFormat("tr-TR");
    var p = doc.createElement("p");
    p.className = "visit-counter";
    host.appendChild(p);
    // day: son 24 saatteki tekil ziyaretçi. Sunucu 24 saatlik kesintisiz veri
    // biriktirmeden day=null + recent/recentHours gönderir; rozet o zaman
    // "son N saatte X" yazar (süre açık, eksik veri "24 saat" diye sunulmaz)
    // hours: day'in kapsadığı saat (24 ya da veri kısaysa 1–23, "son N saatte")
    function render(total, online, day, hours) {
      var html = '<span class="visit-total"><span aria-hidden="true">👥</span> <b>' + nf.format(total) + "</b> " +
        L("ziyaretçi", "visitors", "Besucher", "посетителей") + "</span>";
      if (day > 0) {
        var d = "<b>" + nf.format(day) + "</b>", h = hours || 24;
        html += ' <span class="visit-day">· ' + L("son " + h + " saatte " + d, d + " in the last " + h + " h", d + " in den letzten " + h + " Std.", d + " за последние " + h + " ч") + "</span>";
      }
      if (v.showOnline && online > 0) {
        html += ' <span class="visit-online">· <span class="visit-dot" aria-hidden="true"></span> ' + nf.format(online) + " " +
          L("kişi şu an sitede", "online now", "gerade online", "сейчас на сайте") + "</span>";
      }
      p.innerHTML = html;
    }
    function estimate() {
      var t0 = Date.parse((v.start || "2026-01-01") + "T00:00:00");
      var days = Math.max(0, (Date.now() - t0) / 864e5);
      return Math.round((v.base || 0) + days * (v.perDayEstimate || 0));
    }
    render(estimate(), 0); // önce tahmini bas (API yanıtı gelirse üzerine yazar)
    try {
      fetch("/api/visitors", { cache: "no-store" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          var full = d.day != null;   // 24 saatlik kesintisiz veri var mı
          render((v.base || 0) + (+d.total || 0), +d.online || 0, full ? +d.day || 0 : +d.recent || 0, full ? 24 : +d.recentHours || 0);
        })
        .catch(function () {});
    } catch (e) {}
  })();

  /* ---- Tasarruf hesaplayıcı (çok yöntemli: fatura / tüketim / çatı alanı) ---- */
  (function () {
    var city = $("#city"), price = $("#price");
    var bill = $("#bill"), cons = $("#cons"), area = $("#area");
    var pumpKw = $("#pumpKw"), pumpHours = $("#pumpHours"), pumpMonths = $("#pumpMonths");
    if (!city && !bill) return; // bu sayfada hesaplayıcı yoksa çık

    var k = (window.GESPA && window.GESPA.config && window.GESPA.config.calc) || {};
    var PANEL_W = k.panelW || 550;            // Wp panel gücü
    var AREA_PER_KWP = k.areaPerKwp || 6;     // m² / kWp
    var COST_PER_KWP = k.costPerKwp || 28000; // ₺ / kWp
    var CO2_PER_KWH = k.co2PerKwh || 0.45;    // kg CO2 / kWh
    var TREE_KG = k.treeKg || 22;             // kg CO2 / ağaç / yıl
    var YEARS = k.years || 25;
    var method = "bill";

    function fmt(n) { return new Intl.NumberFormat("tr-TR").format(Math.round(n)); }
    function fmt1(n) { return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(n); }
    function set(sel, val) { var el = $(sel); if (el) el.textContent = val; }

    var methodBtns = $$(".calc-methods button");
    var groups = $$(".calc-input-group");
    methodBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        method = b.getAttribute("data-method");
        methodBtns.forEach(function (x) { x.classList.toggle("active", x === b); });
        groups.forEach(function (g) { g.classList.toggle("active", g.getAttribute("data-group") === method); });
        calc();
      });
    });

    var orient = $("#orient"), infl = $("#infl");
    var DEG = (k.degradation || 0) / 100;            // yıllık verim kaybı
    var CO2_PER_CAR_KM = k.co2PerCarKm || 0.12;      // kg CO2 / km
    var chartEl = $("#calcChart"), chartNote = $("#chartNote"), waBtn = $("#calcWa");
    var lastCalc = null, leadOpened = Date.now();
    var WA = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
    var selfEl = $("#self"), batteryEl = $("#battery"), printBtn = $("#calcPrint");
    var FEED = k.feedInFactor != null ? k.feedInFactor : 0.5;
    var BAT_SELF = k.batterySelfConsumption || 90;
    var BAT_COST_KWH = k.batteryCostPerKwh || 9000;
    var BAT_FRAC = k.batteryFraction || 0.3;

    function renderChart(cum, cost) {
      if (!chartEl) return;
      var n = cum.length, max = Math.max(cum[n - 1], cost) * 1.05 || 1;
      var W = 520, H = 200, base = H - 22, pad = 3, bw = (W - (n - 1) * pad) / n, s = "";
      for (var i = 0; i < n; i++) {
        var h = (cum[i] / max) * (base - 6), x = i * (bw + pad), y = base - h;
        s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 0).toFixed(1) + '" rx="2" fill="' + (cum[i] >= cost ? "#0a6e4f" : "#bcd9cd") + '"/>';
      }
      var cy = base - (cost / max) * (base - 6);
      s += '<line x1="0" y1="' + cy.toFixed(1) + '" x2="' + W + '" y2="' + cy.toFixed(1) + '" stroke="#f7b500" stroke-width="2" stroke-dasharray="5 4"/>';
      s += '<text x="' + (W - 4) + '" y="' + (cy - 5).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="700" fill="var(--muted)">' + L("Yatırım", "Investment", "Investition", "Инвестиция") + '</text>';
      var yrLbl = L(". yıl", "y", ". J.", " г.");
      for (var j = 5; j <= n; j += 5) { var lx = (j - 1) * (bw + pad) + bw / 2; s += '<text x="' + lx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="var(--muted)">' + j + yrLbl + '</text>'; }
      chartEl.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="25 yıllık kümülatif tasarruf grafiği">' + s + '</svg>';
    }

    function calc() {
      var unit = parseFloat(price && price.value) || k.defaultUnitPrice || 2.5;
      var yieldPerKwp = parseFloat(city && city.value) || 1500;
      var oFac = parseFloat(orient && orient.value) || 1;
      var inflR = (parseFloat(infl && infl.value) || 0) / 100;
      var kwp = 0;
      if (method === "area") {
        kwp = (parseFloat(area && area.value) || 0) / AREA_PER_KWP;
      } else if (method === "cons") {
        kwp = ((parseFloat(cons && cons.value) || 0) * 12) / (yieldPerKwp * oFac);
      } else if (method === "tarim") {
        var annualKwh = (parseFloat(pumpKw && pumpKw.value) || 0) * (parseFloat(pumpHours && pumpHours.value) || 0) * (parseFloat(pumpMonths && pumpMonths.value) || 0) * 30;
        kwp = annualKwh / (yieldPerKwp * oFac);
      } else {
        kwp = (((parseFloat(bill && bill.value) || 0) / unit) * 12) / (yieldPerKwp * oFac);
      }

      var prod = kwp * yieldPerKwp * oFac;           // 1. yıl üretim (kWh)
      var panels = Math.ceil((kwp * 1000) / PANEL_W);
      var reqArea = kwp * AREA_PER_KWP;
      var monthly = prod / 12;

      // Öz tüketim + mahsuplaşma (+ batarya)
      var hasBattery = !!(batteryEl && batteryEl.checked);
      // 0 geçerli bir öz tüketim değeridir; yalnız boş/geçersiz girişte varsayılana dön
      var selfVal = parseFloat(selfEl && selfEl.value);
      var selfPct = hasBattery ? BAT_SELF : (isFinite(selfVal) ? selfVal : (k.defaultSelfConsumption != null ? k.defaultSelfConsumption : 100));
      selfPct = Math.max(0, Math.min(100, selfPct));
      var selfR = selfPct / 100;
      var effFactor = selfR + (1 - selfR) * FEED;
      var batteryKwh = 0, batteryCost = 0;
      if (hasBattery) { batteryKwh = Math.round((prod / 365) * BAT_FRAC); batteryCost = batteryKwh * BAT_COST_KWH; }

      var save = prod * unit * effFactor;            // 1. yıl tasarruf
      var cost = kwp * COST_PER_KWP + batteryCost;

      // 25 yıllık projeksiyon (degradasyon + elektrik zammı)
      var lifeProd = 0, lifeSave = 0, cum = [], running = 0, payback = 0;
      for (var y = 0; y < YEARS; y++) {
        var py = prod * Math.pow(1 - DEG, y);
        var pr = unit * Math.pow(1 + inflR, y);
        lifeProd += py;
        var sy = py * pr * effFactor;
        lifeSave += sy;
        running += sy;
        cum.push(running);
        if (payback === 0 && running >= cost && cost > 0) {
          var prev = running - sy;
          payback = y + (cost - prev) / sy;          // ara değer (kesirli yıl)
        }
      }
      var net = lifeSave - cost;
      var roi = cost > 0 ? (net / cost) * 100 : 0;
      var co2 = (prod * CO2_PER_KWH) / 1000;         // ton/yıl
      var co225 = (lifeProd * CO2_PER_KWH) / 1000;   // ton (25 yıl)
      var trees = (prod * CO2_PER_KWH) / TREE_KG;
      var carKm = (lifeProd * CO2_PER_KWH) / CO2_PER_CAR_KM;

      var ok = kwp > 0 && isFinite(kwp);
      var u = (window.GESPA && GESPA.units && GESPA.units[GESPA.lang]) || (window.GESPA && GESPA.units && GESPA.units.tr) || {};
      set("#rSize", ok ? fmt1(kwp) + " kWp" : "—");
      set("#rPanels", ok ? fmt(panels) + " " + (u.adet || "adet") : "—");
      set("#rArea", ok ? fmt(reqArea) + " m²" : "—");
      set("#rProd", ok ? fmt(prod) + " kWh/" + (u.year || "yıl") : "—");
      set("#rMonthly", ok ? fmt(monthly) + " kWh" : "—");
      set("#rPayback", ok && payback > 0 ? fmt1(payback) + " " + (u.yil || "yıl") : (ok ? (u.yilPlus || "25+ yıl") : "—"));
      set("#rSave", ok ? "₺" + fmt(save) + "/" + (u.year || "yıl") : "—");
      set("#rMonthlySave", ok ? "₺" + fmt(save / 12) + "/" + (u.ay || "ay") : "—");
      set("#rCost", ok ? "₺" + fmt(cost) : "—");
      set("#rSave25", ok ? "₺" + fmt(lifeSave) : "—");
      set("#rNet", ok ? "₺" + fmt(net) : "—");
      set("#rRoi", ok ? "%" + fmt(roi) : "—");
      set("#rCo2", ok ? fmt1(co2) + " " + (u.ton || "ton") + "/" + (u.year || "yıl") : "—");
      set("#rCo225", ok ? fmt(co225) + " " + (u.ton || "ton") : "—");
      set("#rTrees", ok ? fmt(trees) + " " + (u.agac || "ağaç") : "—");
      set("#rCarKm", ok ? fmt(carKm) + " " + (u.km || "km") : "—");
      set("#rBattery", ok ? (hasBattery ? fmt(batteryKwh) + " kWh · ₺" + fmt(batteryCost) : (u.added || "Eklenmedi")) : "—");

      if (ok) {
        renderChart(cum, cost);
        if (chartNote) chartNote.textContent = payback > 0
          ? L("Yatırım yaklaşık " + fmt1(payback) + ". yılda geri ödenir; sonraki yıllar net kazanç (sarı çizgi = yatırım tutarı).",
              "The investment pays back in about " + fmt1(payback) + " years; net gain afterwards (yellow line = investment).",
              "Die Investition amortisiert sich in ca. " + fmt1(payback) + " Jahren; danach Nettogewinn (gelbe Linie = Investition).",
              "Инвестиция окупается примерно за " + fmt1(payback) + " лет; далее чистая прибыль (жёлтая линия = инвестиция).")
          : L("Seçilen değerlerle yatırım 25 yıl içinde geri ödenmiyor; girdileri güncelleyin.",
              "With these values it doesn't pay back within 25 years; adjust the inputs.",
              "Mit diesen Werten amortisiert sich die Anlage nicht in 25 Jahren; bitte Eingaben anpassen.",
              "При этих значениях окупаемость не достигается за 25 лет; измените параметры.");
        lastCalc = { kwp: fmt1(kwp), panels: fmt(panels), save: fmt(save), cost: fmt(cost), pb: payback > 0 ? fmt1(payback) + " " + (u.yil || "yıl") : (u.yilPlus || "25+ yıl") };
        if (waBtn && WA) {
          var pb = payback > 0 ? fmt1(payback) + " " + (u.yil || "yıl") : (u.yilPlus || "25+ yıl");
          var msg = L(
            "Merhaba, GESPA Enerji hesaplayıcısından sonuç aldım:\n• Sistem: " + fmt1(kwp) + " kWp (" + fmt(panels) + " panel)\n• Yıllık tasarruf: ₺" + fmt(save) + "\n• Geri ödeme: " + pb + "\nÜcretsiz keşif talep ediyorum.",
            "Hello, here is my result from the GESPA calculator:\n• System: " + fmt1(kwp) + " kWp (" + fmt(panels) + " panels)\n• Annual savings: ₺" + fmt(save) + "\n• Payback: " + pb + "\nI'd like a free site survey.",
            "Hallo, mein Ergebnis vom GESPA-Rechner:\n• Anlage: " + fmt1(kwp) + " kWp (" + fmt(panels) + " Module)\n• Jährliche Ersparnis: ₺" + fmt(save) + "\n• Amortisation: " + pb + "\nIch möchte eine kostenlose Beratung.",
            "Здравствуйте, мой результат из калькулятора GESPA:\n• Система: " + fmt1(kwp) + " кВт (" + fmt(panels) + " панелей)\n• Годовая экономия: ₺" + fmt(save) + "\n• Окупаемость: " + pb + "\nХочу бесплатный выезд."
          );
          waBtn.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
        }
      } else if (chartEl) {
        chartEl.innerHTML = ""; if (chartNote) chartNote.textContent = "";
      }
    }

    [bill, cons, area, city, price, orient, infl, selfEl, pumpKw, pumpHours, pumpMonths].forEach(function (el) {
      if (el) el.addEventListener("input", calc);
    });
    if (orient) orient.addEventListener("change", calc);
    if (batteryEl) batteryEl.addEventListener("change", calc);
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
    // LEAD HUNİSİ (CRO FAZ 1-d, 26 Eki 2026): sonuç → ad/telefon/ilçe → sunucuya
    // kayıt (/api/lead: leads.json + işletme e-postası) → WhatsApp ön-dolu mesaj
    // → teşekkür. Sunucu yoksa/hata verirse WhatsApp yine açılır (lead kaybolmasın).
    var leadForm = $("#leadForm");
    if (leadForm) leadForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = function (n) { return (leadForm[n] && String(leadForm[n].value || "").trim()) || ""; };
      var done = $("#leadDone"), btn = $("#leadSend");
      var warn = function (t) { if (done) { done.hidden = false; done.className = "lead-done is-warn"; done.textContent = t; } };
      if (!lastCalc) return warn(L("Önce yukarıdaki alanlara değerlerinizi girin.", "Enter your values above first.", "Bitte zuerst oben Ihre Werte eingeben.", "Сначала введите значения выше."));
      if (v("ad").length < 2 || v("tel").replace(/\D/g, "").length < 10 || !(leadForm.kvkk && leadForm.kvkk.checked)) {
        if (leadForm.reportValidity) leadForm.reportValidity();
        return warn(L("Ad, telefon ve onay kutusu gerekli.", "Name, phone and the consent box are required.", "Name, Telefon und Zustimmung sind erforderlich.", "Нужны имя, телефон и согласие."));
      }
      var ilce = v("ilce");
      var msg = L("Merhaba GESPA, hesaplayıcı sonucum: " + lastCalc.kwp + " kWp · yıllık ≈ ₺" + lastCalc.save + " · geri ödeme " + lastCalc.pb + (ilce ? " · " + ilce : "") + ". Ücretsiz keşif istiyorum. Adım: " + v("ad"),
        "Hello GESPA, my calculator result: " + lastCalc.kwp + " kWp · ≈ ₺" + lastCalc.save + "/year · payback " + lastCalc.pb + (ilce ? " · " + ilce : "") + ". I would like a free site survey. Name: " + v("ad"),
        "Hallo GESPA, mein Rechner-Ergebnis: " + lastCalc.kwp + " kWp · ≈ ₺" + lastCalc.save + "/Jahr · Amortisation " + lastCalc.pb + (ilce ? " · " + ilce : "") + ". Ich möchte eine kostenlose Besichtigung. Name: " + v("ad"),
        "Здравствуйте, GESPA, мой результат: " + lastCalc.kwp + " кВт · ≈ ₺" + lastCalc.save + "/год · окупаемость " + lastCalc.pb + (ilce ? " · " + ilce : "") + ". Хочу бесплатный осмотр. Имя: " + v("ad"));
      var openWa = function () { if (WA) window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank"); };
      var thanks = function () {
        if (done) { done.hidden = false; done.className = "lead-done";
          var rd = (CFG.commerce && CFG.commerce.leadReplyDays) || "1–3";
          done.textContent = L("Aldık, " + v("ad") + ". " + rd + " gün içinde " + v("tel") + " numaranızı arayacağız. WhatsApp penceresi açılmadıysa alttaki yeşil düğmeyi kullanın.",
            "Thank you, " + v("ad") + ". We will call " + v("tel") + " within " + rd + " days. If WhatsApp did not open, use the green button below.",
            "Danke, " + v("ad") + ". Wir rufen Sie innerhalb von " + rd + " Tagen unter " + v("tel") + " an. Falls WhatsApp nicht geöffnet wurde, nutzen Sie den grünen Button unten.",
            "Спасибо, " + v("ad") + ". Мы позвоним на " + v("tel") + " в течение " + rd + " дней. Если WhatsApp не открылся, используйте зелёную кнопку ниже."); }
        if (btn) { btn.disabled = true; btn.textContent = L("Gönderildi ✓", "Sent ✓", "Gesendet ✓", "Отправлено ✓"); }
        try { if (window.gtag) { gtag("event", "lead_form", { page_path: location.pathname }); gtag("event", "lead_whatsapp", { page_path: location.pathname }); } } catch (err) {}
      };
      if (btn) { btn.disabled = true; btn.textContent = L("Gönderiliyor…", "Sending…", "Wird gesendet…", "Отправка…"); }
      var body = { ad: v("ad"), tel: v("tel"), ilce: ilce, kwp: lastCalc.kwp, panels: lastCalc.panels, save: lastCalc.save, cost: lastCalc.cost, payback: lastCalc.pb,
        lang: (window.GESPA && GESPA.lang) || "tr", path: location.pathname, ms: Date.now() - leadOpened, website: v("website") };
      var finish = function () { openWa(); thanks(); };
      try {
        fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (j) { if (j && j.error && j.retry) { if (btn) { btn.disabled = false; btn.textContent = L("Sonucu WhatsApp'a gönder, keşif planla", "Send result to WhatsApp, plan a survey", "Ergebnis per WhatsApp senden, Besichtigung planen", "Отправить результат в WhatsApp, запланировать осмотр"); } return warn(j.error); } finish(); })
          .catch(finish);
      } catch (err) { finish(); }
    });
    document.addEventListener("gespa:lang", calc);
    // URL ile yöntem seçimi (ör. hesaplayici.html#tarim)
    var hashM = (location.hash || "").replace("#", "");
    if (["bill", "cons", "area", "tarim"].indexOf(hashM) >= 0) {
      var hb = document.querySelector('.calc-methods button[data-method="' + hashM + '"]');
      if (hb) hb.click();
    }
    calc();
  })();

  /* ---- Solar sulama pompası seçim aracı ---- */
  (function () {
    var w = $("#pumpWater"); if (!w) return;
    var head = $("#pumpHead"), sun = $("#pumpSun");
    var k = (window.GESPA && window.GESPA.config && window.GESPA.config.calc) || {};
    var P = k.pump || {};
    var EFF = P.pumpEfficiency || 0.4, OVER = P.pvOversize || 1.3, HP = P.hpPerKw || 1.341;
    var PANEL_W = k.panelW || 550, COST = k.costPerKwp || 28000;
    if (!w.value && P.defaultWater != null) w.value = P.defaultWater;
    if (head && !head.value && P.defaultHead != null) head.value = P.defaultHead;
    if (sun && !sun.value && P.defaultSun != null) sun.value = P.defaultSun;
    function nf(n) { return new Intl.NumberFormat("tr-TR").format(Math.round(n)); }
    function f1(n) { return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(n); }
    function st(sel, v) { var e = $(sel); if (e) e.textContent = v; }
    st("#pAEff", "%" + Math.round(EFF * 100));
    st("#pAOver", f1(OVER) + "×");
    function calcPump() {
      var u = (window.GESPA && GESPA.units && GESPA.units[GESPA.lang]) || {};
      var vol = parseFloat(w.value) || 0, H = parseFloat(head && head.value) || 0, hrs = parseFloat(sun && sun.value) || 0;
      var Q = hrs > 0 ? vol / hrs : 0;            // m³/saat
      var hyd = Q * H * 0.002725;                 // kW (ρg/3.6e6)
      var pkw = EFF > 0 ? hyd / EFF : 0;           // kW pompa elektriksel
      var kwp = pkw * OVER;
      var panels = Math.ceil((kwp * 1000) / PANEL_W);
      var cost = kwp * COST;
      var ok = vol > 0 && H > 0 && pkw > 0 && isFinite(pkw);
      var hr = L("saat", "h", "Std.", "ч");
      st("#rFlow", ok ? f1(Q) + " m³/" + hr : "—");
      st("#rPump", ok ? f1(pkw) + " kW" : "—");
      st("#rPumpHp", ok ? f1(pkw * HP) + " HP" : "—");
      st("#rPumpKwp", ok ? f1(kwp) + " kWp" : "—");
      st("#rPumpPanels", ok ? nf(panels) + " " + (u.adet || "adet") : "—");
      st("#rPumpCost", ok ? "₺" + nf(cost) : "—");
    }
    [w, head, sun].forEach(function (el) { if (el) el.addEventListener("input", calcPump); });
    document.addEventListener("gespa:lang", calcPump);
    calcPump();
  })();

  /* ---- Alet çantası (mühendislik araçları) ---- */
  (function () {
    var box = $(".toolbox"); if (!box) return;
    var k = (window.GESPA && window.GESPA.config && window.GESPA.config.calc) || {};
    var PANEL_W = k.panelW || 550, COST = k.costPerKwp || 28000;
    var nf = function (n) { return new Intl.NumberFormat("tr-TR").format(Math.round(n)); };
    var f1 = function (n) { return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(n); };
    var f2 = function (n) { return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n); };
    var set = function (sel, v) { var e = $(sel); if (e) e.textContent = v; };

    // Aktif aracın sonucunu WhatsApp'tan gönderme
    var summaries = {}, activeTool = "layout";
    var WA = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
    var waBtn = $("#toolWa");
    function updateWa() {
      if (!waBtn) return;
      var sm = summaries[activeTool];
      if (!WA || !sm) { waBtn.style.display = "none"; return; }
      waBtn.style.display = "";
      var msg = L("Merhaba, GESPA hesaplayıcı aracından sonuç:", "Hello, here is a result from the GESPA tool:", "Hallo, hier ein Ergebnis aus dem GESPA-Tool:", "Здравствуйте, результат из инструмента GESPA:")
        + "\n" + sm + "\n"
        + L("Ücretsiz keşif talep ediyorum.", "I'd like a free site survey.", "Ich möchte eine kostenlose Beratung.", "Хочу бесплатный выезд.");
      waBtn.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);
    }
    var printBtn = $("#toolPrint");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    // Sekme geçişi
    var tabs = $$(".tool-tabs button", box), panels = $$(".tool-panel", box);
    tabs.forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tool");
        activeTool = t;
        tabs.forEach(function (x) { x.classList.toggle("active", x === b); });
        panels.forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-toolpanel") === t); });
        updateWa();
      });
    });

    // Varsayılan bölge verimi (yıllık özgül üretim) — yerleşim üretim tahmini için
    var defYield = 1500;
    if (k.regions && k.regions.length) { var dr = k.regions.filter(function (r) { return r.default; })[0] || k.regions[0]; defYield = dr.yield || 1500; }

    /* 1) Panel yerleşim planlayıcı (kenar boşluğu + engel desteği) */
    (function () {
      var W = $("#roofW"), D = $("#roofD"), O = $("#panelOrient"), G = $("#layoutGap"), M = $("#roofMargin");
      if (!W) return;
      var P = k.panelDims || { short: 1.134, long: 2.279 };
      var ObsOn = $("#obsOn"), obsFields = $("#obsFields");
      var oX = $("#obsX"), oY = $("#obsY"), oW = $("#obsW"), oH = $("#obsH");
      if (G && !G.value && k.layoutGap != null) G.value = k.layoutGap;
      if (M && !M.value && k.layoutMargin != null) M.value = k.layoutMargin;
      var viz = $("#lyViz");
      set("#lyDims", L("Panel ölçüsü: ", "Panel size: ", "Modulmaß: ", "Размер панели: ") + f2(P.short) + " × " + f2(P.long) + " m");

      // Panel hücresi (px,py,pw,ph) engel diktörtgeniyle çakışıyor mu
      function hits(px, py, pw, ph, ob) {
        if (!ob) return false;
        return !(px + pw <= ob.x || px >= ob.x + ob.w || py + ph <= ob.y || py >= ob.y + ob.h);
      }

      function calc() {
        var rw = parseFloat(W.value) || 0, rd = parseFloat(D.value) || 0;
        var gap = parseFloat(G && G.value) || 0;
        var mar = parseFloat(M && M.value) || 0;
        var portrait = !O || O.value === "portrait";
        var pw = portrait ? P.short : P.long;   // satır boyunca genişlik
        var ph = portrait ? P.long : P.short;   // derinlik boyunca yükseklik
        if (obsFields) obsFields.hidden = !(ObsOn && ObsOn.checked);
        var ob = (ObsOn && ObsOn.checked) ? {
          x: parseFloat(oX && oX.value) || 0, y: parseFloat(oY && oY.value) || 0,
          w: parseFloat(oW && oW.value) || 0, h: parseFloat(oH && oH.value) || 0
        } : null;
        if (ob && (ob.w <= 0 || ob.h <= 0)) ob = null;

        // Kullanılabilir alan (kenar boşluğu çıkarılır), yerleşim mar ofsetiyle başlar
        var uw = Math.max(0, rw - 2 * mar), ud = Math.max(0, rd - 2 * mar);
        var cols = Math.max(0, Math.floor((uw + gap) / (pw + gap)));
        var rows = Math.max(0, Math.floor((ud + gap) / (ph + gap)));

        var placed = 0, cells = [];
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
          var px = mar + c * (pw + gap), py = mar + r * (ph + gap);
          var blocked = hits(px, py, pw, ph, ob);
          if (!blocked) placed++;
          cells.push({ x: px, y: py, blocked: blocked });
        }
        var total = placed;
        var kwp = total * PANEL_W / 1000;
        var used = total * pw * ph;
        var fill = (rw * rd) > 0 ? used / (rw * rd) * 100 : 0;
        var prod = kwp * defYield;
        var ok = total > 0;
        set("#lyPanels", ok ? nf(total) + " " + L("adet", "pcs", "Stk.", "шт.") : "—");
        set("#lyGrid", ok ? cols + " × " + rows + (ob ? " − " + L("engel", "obstacle", "Hindernis", "препятствие") : "") : "—");
        set("#lyKwp", ok ? f1(kwp) + " kWp" : "—");
        set("#lyArea", ok ? nf(used) + " m²" : "—");
        set("#lyFill", ok ? "%" + nf(fill) : "—");
        set("#lyProd", ok ? nf(prod) + " kWh/" + L("yıl", "yr", "Jahr", "год") : "—");
        summaries.layout = ok ? ("Panel yerleşim: " + nf(total) + " panel" + (ob ? " (engelli)" : "") + ", " + f1(kwp) + " kWp, ~" + nf(prod) + " kWh/yıl") : "";
        updateWa();
        renderViz(rw, rd, pw, ph, cells, ob);
      }

      function renderViz(rw, rd, pw, ph, cells, ob) {
        if (!viz) return;
        if (!(rw > 0 && rd > 0) || !cells.length) { viz.innerHTML = ""; return; }
        var VW = 320, scale = VW / rw, VH = rd * scale;
        var s = '<svg viewBox="0 0 ' + VW.toFixed(1) + ' ' + VH.toFixed(1) + '" width="100%" role="img" aria-label="Panel yerleşim planı">';
        s += '<rect x="0" y="0" width="' + VW.toFixed(1) + '" height="' + VH.toFixed(1) + '" fill="none" stroke="#9aa" stroke-width="1.5" rx="3"/>';
        var cw = pw * scale, ch = ph * scale;
        cells.forEach(function (cell) {
          var x = cell.x * scale, y = cell.y * scale;
          var fill = cell.blocked ? "#cbd5d0" : "#0a6e4f";
          var op = cell.blocked ? "0.5" : "0.82";
          s += '<rect x="' + (x + 1).toFixed(1) + '" y="' + (y + 1).toFixed(1) + '" width="' + Math.max(cw - 1, 0).toFixed(1) + '" height="' + Math.max(ch - 1, 0).toFixed(1) + '" fill="' + fill + '" opacity="' + op + '" rx="1"/>';
        });
        if (ob) {
          s += '<rect x="' + (ob.x * scale).toFixed(1) + '" y="' + (ob.y * scale).toFixed(1) + '" width="' + (ob.w * scale).toFixed(1) + '" height="' + (ob.h * scale).toFixed(1) + '" fill="#c0392b" opacity="0.7" rx="1"/>';
        }
        s += '</svg>';
        viz.innerHTML = s;
      }
      [W, D, G, M, oX, oY, oW, oH].forEach(function (e) { if (e) e.addEventListener("input", calc); });
      if (O) O.addEventListener("change", calc);
      if (ObsOn) ObsOn.addEventListener("change", calc);
      document.addEventListener("gespa:lang", calc);
      calc();
    })();

    /* 2) İnverter boyutlandırma */
    (function () {
      var Kwp = $("#invKwp"), R = $("#invRatio"); if (!Kwp) return;
      var IR = k.inverterRatio || { min: 1.1, def: 1.2, max: 1.3 };
      if (R && !R.value && IR.def != null) R.value = IR.def;
      function calc() {
        var kwp = parseFloat(Kwp.value) || 0;
        var ratio = parseFloat(R && R.value) || IR.def || 1.2;
        var ok = kwp > 0 && ratio > 0;
        var rec = kwp / ratio;
        var lo = kwp / (IR.max || 1.3), hi = kwp / (IR.min || 1.1);
        set("#invRec", ok ? f1(rec) + " kW" : "—");
        set("#invRange", ok ? f1(lo) + " – " + f1(hi) + " kW" : "—");
        set("#invPanels", ok ? nf(Math.ceil(kwp * 1000 / PANEL_W)) + " " + L("adet", "pcs", "Stk.", "шт.") : "—");
        set("#invDcac", ok ? f2(ratio) : "—");
        summaries.inverter = ok ? ("İnverter: ~" + f1(rec) + " kW (sistem " + f1(kwp) + " kWp, DC/AC " + f2(ratio) + ")") : "";
        updateWa();
      }
      [Kwp, R].forEach(function (e) { if (e) e.addEventListener("input", calc); });
      document.addEventListener("gespa:lang", calc);
      calc();
    })();

    /* 3) DC kablo kesiti / gerilim düşümü */
    (function () {
      var I = $("#cbI"), V = $("#cbV"), Len = $("#cbLen"); if (!I) return;
      var C = k.cable || {};
      var RHO = C.rhoCu || 0.0175, SECTIONS = C.sections || [4, 6, 10, 16, 25], TARGET = C.targetDropPct != null ? C.targetDropPct : 1.0;
      if (!I.value && C.defI != null) I.value = C.defI;
      if (V && !V.value && C.defV != null) V.value = C.defV;
      if (Len && !Len.value && C.defLen != null) Len.value = C.defLen;
      set("#cbTarget", "%" + f1(TARGET));
      function calc() {
        var i = parseFloat(I.value) || 0, v = parseFloat(V && V.value) || 0, l = parseFloat(Len && Len.value) || 0;
        var ok = i > 0 && v > 0 && l > 0;
        var rec = null, rows = "";
        SECTIONS.forEach(function (S) {
          var drop = 2 * i * l * RHO / S;          // volt
          var pct = v > 0 ? drop / v * 100 : 0;
          var good = pct <= TARGET;
          if (good && rec === null) rec = S;
          rows += '<div class="cable-row' + (good ? " ok" : "") + '"><span>' + S + ' mm²</span><span>' + (ok ? f2(drop) + " V" : "—") + '</span><span>' + (ok ? "%" + f2(pct) : "—") + '</span></div>';
        });
        var head = '<div class="cable-row cable-head"><span>' + L("Kesit", "Section", "Querschnitt", "Сечение") + '</span><span>' + L("Düşüm", "Drop", "Abfall", "Падение") + '</span><span>%</span></div>';
        $("#cbTable").innerHTML = ok ? head + rows : "";
        set("#cbRec", ok ? (rec ? rec + " mm²" : L("≥ 25 mm² gerekli", "≥ 25 mm² needed", "≥ 25 mm² nötig", "нужно ≥ 25 мм²")) : "—");
        summaries.cable = ok ? ("DC kablo: önerilen " + (rec ? rec + " mm²" : "≥25 mm²") + " (I=" + i + "A, L=" + l + "m, V=" + v + "V)") : "";
        updateWa();
      }
      [I, V, Len].forEach(function (e) { if (e) e.addEventListener("input", calc); });
      document.addEventListener("gespa:lang", calc);
      calc();
    })();

    /* 4) Batarya / depolama boyutlandırma */
    (function () {
      var Daily = $("#btDaily"), Days = $("#btDays"), Dod = $("#btDod"); if (!Daily) return;
      var S = k.storage || {};
      var SYS = S.sysEff || 0.9, BCOST = k.batteryCostPerKwh || 9000;
      if (!Daily.value && S.defDailyKwh != null) Daily.value = S.defDailyKwh;
      if (Days && !Days.value && S.defAutonomy != null) Days.value = S.defAutonomy;
      if (Dod && !Dod.value && S.dod != null) Dod.value = Math.round(S.dod * 100);
      function calc() {
        var d = parseFloat(Daily.value) || 0, days = parseFloat(Days && Days.value) || 0;
        var dod = (parseFloat(Dod && Dod.value) || 90) / 100;
        dod = Math.max(0.1, Math.min(1, dod));
        var need = d * days;
        var kwh = (dod * SYS) > 0 ? need / (dod * SYS) : 0;
        var ok = need > 0;
        set("#btNeed", ok ? f1(need) + " kWh" : "—");
        set("#btKwh", ok ? f1(kwh) + " kWh" : "—");
        set("#btCost", ok ? "₺" + nf(kwh * BCOST) : "—");
        summaries.battery = ok ? ("Batarya: " + f1(kwh) + " kWh, ~₺" + nf(kwh * BCOST)) : "";
        updateWa();
      }
      [Daily, Days, Dod].forEach(function (e) { if (e) e.addEventListener("input", calc); });
      document.addEventListener("gespa:lang", calc);
      calc();
    })();

    /* 5) Sıra aralığı / gölgelenme */
    (function () {
      var T = $("#rsTilt"), Lat = $("#rsLat"), Len = $("#rsLen"); if (!T) return;
      var SH = k.shading || { declination: 23.45, defTilt: 30, defLat: 37 };
      var DECL = SH.declination || 23.45;
      var modLong = (k.panelDims && k.panelDims.long) || 2.279;
      if (!T.value && SH.defTilt != null) T.value = SH.defTilt;
      if (Lat && !Lat.value && SH.defLat != null) Lat.value = SH.defLat;
      if (Len && !Len.value) Len.value = modLong;
      var rad = function (d) { return d * Math.PI / 180; };
      function calc() {
        var beta = parseFloat(T.value) || 0, lat = parseFloat(Lat && Lat.value) || 0, Lm = parseFloat(Len && Len.value) || 0;
        var alpha = 90 - lat - DECL;                 // kış gündönümü öğle güneş yüksekliği (°)
        var feasible = alpha > 0 && Lm > 0;
        var H = Lm * Math.sin(rad(beta));            // dikey yükseklik
        var base = Lm * Math.cos(rad(beta));         // yatay izdüşüm
        var gap = feasible ? H / Math.tan(rad(alpha)) : 0;
        var pitch = base + gap;
        var gcr = pitch > 0 ? Lm / pitch * 100 : 0;
        set("#rsAlt", alpha > 0 ? f1(alpha) + "°" : L("Bu enlemde uygun değil", "Not feasible at this latitude", "Bei diesem Breitengrad nicht möglich", "Невозможно на этой широте"));
        set("#rsGap", feasible ? f2(gap) + " m" : "—");
        set("#rsPitch", feasible ? f2(pitch) + " m" : "—");
        set("#rsGcr", feasible ? "%" + nf(gcr) : "—");
        summaries.row = feasible ? ("Sıra aralığı: boşluk " + f2(gap) + " m, pitch " + f2(pitch) + " m, GCR %" + nf(gcr) + " (eğim " + nf(beta) + "°, enlem " + f1(lat) + "°)") : "";
        updateWa();
      }
      [T, Lat, Len].forEach(function (e) { if (e) e.addEventListener("input", calc); });
      document.addEventListener("gespa:lang", calc);
      calc();
    })();

    updateWa();
  })();

  /* ---- Proje filtreleri ---- */
  var filters = $$(".filter");
  var projects = $$(".project");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.getAttribute("data-filter");
      projects.forEach(function (p) {
        var show = f === "all" || p.getAttribute("data-cat") === f;
        p.classList.toggle("hide", !show);
      });
    });
  });

  /* ---- Galeri lightbox ---- */
  var galleries = $$(".gallery");
  var zoomables = $$("img[data-zoom]");
  if (galleries.length || zoomables.length) {
    var lb = doc.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", L("Görsel büyütme", "Image zoom", "Bildvergrößerung", "Просмотр изображения"));
    lb.innerHTML = '<button class="lightbox-close" aria-label="' + L("Kapat", "Close", "Schließen", "Закрыть") + '">×</button><img alt="" />';
    doc.body.appendChild(lb);
    var lbImg = lb.querySelector("img");
    var lbClose = lb.querySelector(".lightbox-close");
    var lbOpener = null;
    function openLb(img) {
      lbOpener = img;
      lbImg.src = img.getAttribute("data-full") || img.src; // küçük resim yerine tam boyut
      lbImg.alt = img.alt || "";
      lb.classList.add("open");
      lbClose.focus();
    }
    function closeLb() {
      if (!lb.classList.contains("open")) return;
      lb.classList.remove("open");
      if (lbOpener) { lbOpener.focus(); lbOpener = null; }
    }
    function bindZoom(img) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(img); }
      });
    }
    galleries.forEach(function (g) {
      $$("img", g).forEach(bindZoom);
      g.addEventListener("click", function (e) { if (e.target.tagName === "IMG") openLb(e.target); });
    });
    // Galeri dışındaki tekil büyütülebilir görseller (ör. ürün galerisi ana görseli)
    zoomables.forEach(function (img) {
      if (img.closest(".gallery")) return;
      bindZoom(img);
      img.addEventListener("click", function () { openLb(img); });
    });
    lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLb(); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  }

  /* ---- Ürün galerisi (küçük resim → ana görsel) ---- */
  var pgMain = $("#pgMain"), pgThumbs = $(".prod-thumbs");
  if (pgMain && pgThumbs) {
    var pgCap = $("#pgCap");
    pgThumbs.addEventListener("click", function (e) {
      var a = e.target.closest(".prod-thumb");
      if (!a) return;
      e.preventDefault(); // JS yokken bağlantı görseli açar; varken yerinde değiştir
      var thumbImg = $("img", a);
      pgMain.src = a.getAttribute("href");
      pgMain.alt = (thumbImg && thumbImg.alt) || pgMain.alt;
      if (pgCap) pgCap.textContent = a.getAttribute("data-cap") || "";
      $$(".prod-thumb", pgThumbs).forEach(function (t) { t.classList.toggle("is-on", t === a); });
    });
  }

  /* ---- Ürün sekmeleri (paket detay: açıklama / içerik / teknik / kargo) ---- */
  var ptabs = $(".ptabs");
  if (ptabs) {
    var ptabBtns = $$("button", ptabs), ptabPanels = $$(".ptab-panel");
    ptabs.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-ptab]");
      if (!b) return;
      var t = b.getAttribute("data-ptab");
      ptabBtns.forEach(function (x) {
        var on = x === b;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      ptabPanels.forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-ptabpanel") === t); });
    });
  }

  // Kenar çubuğundaki "İndirimli Ürünler" bağlantısı HER sayfada bulunabilir
  // (katalog + toptan). Katalogda kampanya bölümüne, diğerlerinde
  // online-satis.html'e çapalıdır. Kampanya bitince ya da indirimli ürün
  // kalmayınca GİZLENİR — yoksa hiçbir yere götürmeyen bir satır kalır.
  function syncSaleLink() {
    var link = document.querySelector("#saleLink");
    if (!link) return;
    var camp = CFG.campaign || {};
    var end = camp.endsAt ? new Date(camp.endsAt).getTime() : 0;
    var live = end > 0 && Date.now() < end;
    var has = live && (CFG.packages || []).filter(function (p) {
      return p.price != null && p.oldPrice && p.oldPrice > p.price;
    }).length > 0;
    link.hidden = !has;
    if (!has) return;
    var lang = (window.GESPA && GESPA.lang) || "tr", title = camp.title || "";
    if (lang !== "tr" && title) {
      try {
        var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[lang];
        if (d && d[title]) title = d[title];
      } catch (e) { /* çeviri yoksa TR kalır */ }
    }
    var b = link.querySelector("b");
    if (b) b.textContent = title || L("İndirimli Ürünler", "Deals", "Angebote", "Скидки");
  }

  /* ---- Mağaza kenar çubuğu: kampanya bağlantısı ----
     Katalog dışındaki sayfalarda (ör. toptan.html) renderSale() hiç çalışmaz;
     bağlantının görünürlüğünü bu çağrı üstlenir. Katalogda renderSale() aynı
     yardımcıyı çağırır, iki yer de tek kuralı izler. */
  syncSaleLink();
  doc.addEventListener("gespa:lang", syncSaleLink);

  /* ---- data-pkg-name: ürün adını config.packages'ten tazeler ----
     HTML'deki metin SSR/JS'siz yedeğidir; tek doğru kaynak yine config. */
  (function () {
    // config'teki ad TR kaynaktır; aktif dilde DICT karşılığı varsa o yazılır
    // (yoksa zarifçe TR kalır). Dil değişince yeniden uygulanır.
    function tr2lang(txt) {
      var lang = (window.GESPA && GESPA.lang) || "tr";
      if (lang === "tr") return txt;
      try {
        var d = GESPA.i18nData && GESPA.i18nData.DICT && GESPA.i18nData.DICT[lang];
        return (d && d[txt]) || txt;
      } catch (e) { return txt; }
    }
    function applyNames() {
      $$("[data-pkg-name]").forEach(function (el) {
        var id = el.getAttribute("data-pkg-name"), hit = null;
        (CFG.packages || []).forEach(function (x) { if (x.id === id) hit = x; });
        if (hit && hit.name) el.textContent = tr2lang(hit.name);
      });
    }
    applyNames();
    doc.addEventListener("gespa:lang", applyNames);
  })();

  /* ---- data-pkg-list: çapraz satış kartında ürünün LİSTE fiyatı ----
     build.js aynı değeri statik basar; burada config'ten (canlı kur, admin
     önizlemesi) tazelenir. Kural sepetle aynı: GESPA.shop.unit = pkgUnit. */
  (function () {
    var shop = window.GESPA && GESPA.shop; if (!shop) return;
    var nf = new Intl.NumberFormat("tr-TR");
    $$("[data-pkg-list]").forEach(function (el) {
      var p = shop.pkg(el.getAttribute("data-pkg-list")); if (!p) return;
      var u = shop.unit(p);
      if (u && u.list != null) el.textContent = "₺" + nf.format(u.list);
    });
  })();

  /* ---- Ana sayfa hero vitrini — tam genişlik dönen tanıtım (hero2) ---- */
  (function () {
    var show = $("#heroShow"); if (!show) return;
    var slides = $$(".hero2-slide, .hero-slide", show);
    // HIZ (24 Eki 2026): 2.+ slaytların görselleri `data-src`/`data-srcset`
    // ile ertelenir — gizli slaytlar da ekranın içinde sayıldığı için
    // loading="lazy" onları durdurmuyordu ve açılışta ~700 KB iniyordu.
    // Sayfa yüklendikten sonra boşta indirilir; slayt gösterilmeden önce de.
    function loadSlide(s) {
      if (!s) return;
      $$("[data-srcset]", s).forEach(function (el) { el.srcset = el.getAttribute("data-srcset"); el.removeAttribute("data-srcset"); });
      $$("[data-src]", s).forEach(function (el) { el.src = el.getAttribute("data-src"); el.removeAttribute("data-src"); });
    }
    function loadAll() { slides.forEach(loadSlide); }
    if (doc.readyState === "complete") setTimeout(loadAll, 1500);
    else window.addEventListener("load", function () { setTimeout(loadAll, 1500); });
    var dotsWrap = $(".hero-dots", show);
    if (slides.length < 2 || !dotsWrap) return;
    // Azaltılmış harekette SMIL simülasyonu da durdurulur
    if (REDUCED) $$("svg", show).forEach(function (sv) { if (sv.pauseAnimations) sv.pauseAnimations(); });
    var idx = 0, timer = null;
    slides.forEach(function (_, i) {
      var b = doc.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", L("Tanıtım", "Slide", "Folie", "Слайд") + " " + (i + 1));
      if (i === 0) b.className = "is-on";
      b.addEventListener("click", function () { go(i); restart(); });
      dotsWrap.appendChild(b);
    });
    var dots = $$("button", dotsWrap);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      loadSlide(slides[idx]);
      slides.forEach(function (s, j) { s.classList.toggle("is-on", j === idx); });
      dots.forEach(function (d, j) { d.classList.toggle("is-on", j === idx); });
    }
    var ms = (CFG.hero && CFG.hero.intervalMs) || 5000;
    // 1. slayt yeniden tam ekran hero fotoğrafı (LCP adayı) olduğu için otomatik
    // döngü açılışta başlayabilir; sonraki slaytlar ondan büyük boyama üretmiyor.
    function start() { if (!REDUCED && !timer) timer = setInterval(function () { go(idx + 1); }, ms); }
    function stop() { clearInterval(timer); timer = null; }
    function restart() { stop(); start(); }
    $$(".hero2-arrow", show).forEach(function (b) {
      b.addEventListener("click", function () { go(idx + (b.classList.contains("next") ? 1 : -1)); restart(); });
    });
    show.addEventListener("mouseenter", stop);
    show.addEventListener("mouseleave", start);
    show.addEventListener("focusin", stop);
    show.addEventListener("focusout", start);
    start();
  })();

  /* ---- Müşteri yorumları slider ---- */
  var track = $("#testiTrack");
  var dotsWrap = $("#testiDots");
  if (track && dotsWrap) {
    var slides = $$(".testi", track);
    var idx = 0, timer;
    slides.forEach(function (_, i) {
      var d = doc.createElement("button");
      d.setAttribute("aria-label", L("Yorum ", "Review ", "Bewertung ", "Отзыв ") + (i + 1));
      if (i === 0) d.classList.add("active");
      d.addEventListener("click", function () { go(i); reset(); });
      dotsWrap.appendChild(d);
    });
    var dots = $$("button", dotsWrap);
    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = "translateX(" + -idx * 100 + "%)";
      dots.forEach(function (d, di) { d.classList.toggle("active", di === idx); });
    }
    function next() { go(idx + 1); }
    function reset() { clearInterval(timer); if (!REDUCED) timer = setInterval(next, 5000); }
    var wrap = track.parentNode;
    wrap.addEventListener("mouseenter", function () { clearInterval(timer); });
    wrap.addEventListener("mouseleave", reset);
    wrap.addEventListener("focusin", function () { clearInterval(timer); });
    wrap.addEventListener("focusout", reset);
    reset();
  }

  /* ---- SSS akordeon ---- */
  $$(".faq-item").forEach(function (item, fi) {
    var q = $(".faq-q", item);
    var a = $(".faq-a", item);
    if (!q || !a) return;
    if (!a.id) a.id = "faq-a-" + fi;
    q.setAttribute("aria-expanded", "false");
    q.setAttribute("aria-controls", a.id);
    a.setAttribute("aria-hidden", "true");
    q.addEventListener("click", function () {
      var open = item.classList.toggle("open");
      q.setAttribute("aria-expanded", open ? "true" : "false");
      a.setAttribute("aria-hidden", open ? "false" : "true");
      a.style.maxHeight = open ? a.scrollHeight + "px" : null;
    });
  });

  /* ---- İletişim formu ---- */
  var form = $("#contactForm");
  if (form) {
    // ?tip=<anahtar>: yapay zekâ ürünleri kartlarındaki "Teklif isteyin"
    // bağlantısı proje tipini seçili açar. Anahtar option'ın data-k'sidir;
    // metin değil, çünkü dil kopyasında seçenek metni çevrilir.
    var tipKey = (location.search.match(/[?&]tip=([a-z0-9-]+)/) || [])[1];
    var tipOpt = tipKey && form.tip && form.tip.querySelector('option[data-k="' + tipKey + '"]');
    if (tipOpt) tipOpt.selected = true;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = $("#form-note");
      var ad = form.ad.value.trim();
      var tel = form.tel.value.trim();
      if (!ad || !tel) {
        if (note) { note.setAttribute("role", "alert"); note.style.color = "#c0392b"; note.textContent = L("Lütfen ad ve telefon alanlarını doldurun.", "Please fill in your name and phone.", "Bitte Name und Telefon ausfüllen.", "Пожалуйста, заполните имя и телефон."); }
        var bad = !ad ? form.ad : form.tel;
        bad.setAttribute("aria-invalid", "true"); bad.focus();
        return;
      }
      if (form.kvkkOnay && !form.kvkkOnay.checked) {
        if (note) { note.style.color = "#c0392b"; note.textContent = L("Devam etmek için KVKK aydınlatma metnini onaylayın.", "Please accept the privacy notice to continue.", "Bitte akzeptieren Sie die Datenschutzerklärung.", "Подтвердите согласие на обработку данных."); }
        return;
      }
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      if (wa) {
        var m = L("Yeni teklif talebi", "New quote request", "Neue Angebotsanfrage", "Новая заявка") + ":\n"
          + "Ad: " + ad + "\nTel: " + tel
          + (form.eposta && form.eposta.value ? "\nE-posta: " + form.eposta.value : "")
          + (form.tip && form.tip.value ? "\nTip: " + form.tip.value : "")
          + (form.sehir && form.sehir.value ? "\nŞehir: " + form.sehir.value : "")
          + (form.mesaj && form.mesaj.value ? "\n" + form.mesaj.value : "");
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(m), "_blank");
      }
      if (note) {
        note.style.color = "var(--green)";
        note.textContent = L("Teşekkürler " + ad + "! Talebiniz WhatsApp üzerinden iletiliyor.", "Thank you " + ad + "! Your request is being sent via WhatsApp.", "Danke " + ad + "! Ihre Anfrage wird über WhatsApp gesendet.", "Спасибо, " + ad + "! Ваш запрос отправляется через WhatsApp.");
      }
      form.reset();
    });
  }

  /* ---- Tarımsal sulama teklif formu (kampanya) ---- */
  var irrForm = $("#irrigationForm");
  if (irrForm) {
    irrForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = $("#irrigation-note");
      var ad = irrForm.ad.value.trim(), tel = irrForm.tel.value.trim();
      if (!ad || !tel) {
        if (note) { note.setAttribute("role", "alert"); note.style.color = "#c0392b"; note.textContent = L("Lütfen ad ve telefon alanlarını doldurun.", "Please fill in your name and phone.", "Bitte Name und Telefon ausfüllen.", "Пожалуйста, заполните имя и телефон."); }
        var bad2 = !ad ? irrForm.ad : irrForm.tel;
        bad2.setAttribute("aria-invalid", "true"); bad2.focus();
        return;
      }
      if (irrForm.kvkkOnay && !irrForm.kvkkOnay.checked) {
        if (note) { note.style.color = "#c0392b"; note.textContent = L("Devam etmek için KVKK aydınlatma metnini onaylayın.", "Please accept the privacy notice to continue.", "Bitte akzeptieren Sie die Datenschutzerklärung.", "Подтвердите согласие на обработку данных."); }
        return;
      }
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      if (wa) {
        var val = function (n) { return irrForm[n] && irrForm[n].value ? irrForm[n].value : ""; };
        var m = "🌾 " + L("Tarımsal sulama teklif talebi", "Agricultural irrigation quote request", "Anfrage Solarbewässerung", "Заявка на солнечное орошение") + ":\n"
          + "Ad: " + ad + "\nTel: " + tel
          + (val("pompa") ? "\nPompa: " + val("pompa") : "")
          + (val("enerji") ? "\nMevcut enerji: " + val("enerji") : "")
          + (val("su") ? "\nGünlük su: " + val("su") + " m³" : "")
          + (val("derinlik") ? "\nBasma yüksekliği: " + val("derinlik") + " m" : "")
          + (val("donum") ? "\nTarla: " + val("donum") + " dönüm" : "")
          + (val("lokasyon") ? "\nLokasyon: " + val("lokasyon") : "");
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(m), "_blank");
      }
      if (note) { note.style.color = "var(--green)"; note.textContent = L("Teşekkürler " + ad + "! Talebiniz WhatsApp üzerinden iletiliyor.", "Thank you " + ad + "! Your request is being sent via WhatsApp.", "Danke " + ad + "! Ihre Anfrage wird über WhatsApp gesendet.", "Спасибо, " + ad + "! Ваш запрос отправляется через WhatsApp."); }
      irrForm.reset();
    });
  }

  /* ---- AI Cankurtaran keşif/pilot teklif formu ---- */
  var poolForm = $("#poolForm");
  if (poolForm) {
    poolForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = $("#pool-note");
      var val = function (n) { return poolForm[n] && poolForm[n].value ? poolForm[n].value.trim() : ""; };
      if (!val("ad") || !val("tesis") || !val("tel")) {
        if (note) { note.style.color = "#ffb3a6"; note.textContent = L("Lütfen zorunlu (*) alanları doldurun.", "Please fill in the required (*) fields.", "Bitte Pflichtfelder (*) ausfüllen.", "Пожалуйста, заполните обязательные поля (*)."); }
        return;
      }
      if (poolForm.kvkkOnay && !poolForm.kvkkOnay.checked) {
        if (note) { note.style.color = "#ffb3a6"; note.textContent = L("Devam etmek için KVKK aydınlatma metnini onaylayın.", "Please accept the privacy notice to continue.", "Bitte akzeptieren Sie die Datenschutzerklärung.", "Подтвердите согласие на обработку данных."); }
        return;
      }
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      if (wa) {
        var m = "🏊 " + L("AI Cankurtaran — ücretsiz keşif ve pilot teklifi talebi", "AI Lifeguard — free site survey & pilot request", "AI-Rettungsschwimmer — Anfrage Vor-Ort-Analyse & Pilot", "AI-спасатель — заявка на выезд и пилот") + ":\n"
          + "Ad: " + val("ad") + "\nTesis: " + val("tesis")
          + (val("gorev") ? "\nGörev: " + val("gorev") : "")
          + "\nTel: " + val("tel") + "\nE-posta: " + val("eposta") + "\nŞehir: " + val("sehir")
          + "\nHavuz sayısı: " + val("havuzSayisi") + "\nHavuz tipi: " + val("havuzTipi")
          + (val("mesaj") ? "\n" + val("mesaj") : "");
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(m), "_blank");
      }
      if (note) {
        note.style.color = "#7fd6e8";
        note.textContent = L("Talebiniz alındı. Ekibimiz 1 iş günü içinde belirttiğiniz telefondan size ulaşacak.",
          "Your request has been received. Our team will call you within 1 business day.",
          "Ihre Anfrage ist eingegangen. Unser Team ruft Sie innerhalb von 1 Werktag an.",
          "Ваша заявка получена. Наша команда свяжется с вами в течение 1 рабочего дня.");
      }
      poolForm.reset();
    });
  }

  /* ---- Bülten formu ---- */
  var news = $("#newsForm");
  if (news) {
    news.addEventListener("submit", function (e) {
      e.preventDefault();
      var n = $("#newsNote");
      // Statik sitede backend yok: abonelik talebi WhatsApp lead kanalından işletmeye iletilir
      var email = (news.querySelector('input[type="email"]') || {}).value || "";
      var wa = (CFG.company && CFG.company.phone && CFG.company.phone.wa) || "";
      if (wa && email.trim()) {
        var m = L("Bülten aboneliği talebi", "Newsletter subscription request", "Newsletter-Anmeldung", "Заявка на рассылку") + ": " + email.trim();
        window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(m), "_blank");
      }
      if (n) n.textContent = L("Aboneliğiniz alındı, teşekkürler!", "You're subscribed, thank you!", "Anmeldung erhalten, danke!", "Подписка оформлена, спасибо!");
      news.reset();
    });
  }
})();
