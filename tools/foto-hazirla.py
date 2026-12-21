#!/usr/bin/env python3
"""Tedarikciden gelen urun fotograflarini siteye hazirlar.

Kaynak fotograflar `assets/img/products/kaynak/` altinda tutulur (repoda).
Betik: kenar artefaktlarini kirpar, govde uzerindeki OEM marka yazisini
(ornegin EcoSunHome) silip ayni konum/aci/renkte GESPA yazar, istenirse
sitenin 4:3 kart oranina BEYAZ TUVALE ortalar (`canvas`) ve .webp
turevlerini uretir.

    python3 tools/foto-hazirla.py                          # yalniz rapor (DRY-RUN)
    python3 tools/foto-hazirla.py --uygula                 # tum dosyalari yazar
    python3 tools/foto-hazirla.py --uygula mc4-set.webp    # yalniz verilen ciktilari yazar

Cikti adi verilirse diger isler yine bellekte calisir (`from` zinciri
bozulmaz) ama diske yalniz verilenler yazilir; mevcut webp'ler bosuna
yeniden sikistirilmaz.

Gereksinim: pillow, numpy
"""
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_ml = __import__("importlib").machinery.SourceFileLoader(
    "marka_logo", os.path.join(os.path.dirname(os.path.abspath(__file__)), "marka-logo.py")
).load_module()

SRC = "assets/img/products/kaynak/"
OUT = "assets/img/products/"

JOBS = [
    {
        # Panel + yatay tank, stüdyo çekimi. Sag kenardaki yuvarlak arayuz
        # artefakti kirpilir; tank govdesine GESPA yazisi eklenir.
        "src": "panel-tank.png",
        "out": "pv-su-isitici-urun.webp",
        "crop": (0, 0, 850, 783),
        "erase": [(500, 712, 572, 730)],          # okunmayan fabrika yazisi
        "mark": {"cx": 300, "cy": 522, "w": 116, "ang": -2.0, "tone": 0.62},
        "quality": 86,
    },
    {
        # Ana sayfa "Güneşten Bedava Sıcak Su" seridi: yayin dosyasindan
        # 1.3:1 manzara kirpma (feature-img object-fit:cover ile calisir).
        # NOT: `from` isi, kendinden ONCE uretilen isin BELLEKTEKI sonucunu
        # okur (webp'yi yeniden acmaz — cift sikistirma olmaz).
        "from": "pv-su-isitici-urun.webp",
        "out": "pv-su-isitici-ana.webp",
        "crop": (0, 129, 850, 783),
        "quality": 86,
    },
    {
        # Banyoda duvara monte tank. Ust kenardaki siyah serit kirpilir;
        # govdedeki OEM yazi markasi silinip yerine GESPA yazilir.
        "src": "banyo-duvar.png",
        "out": "pv-su-isitici-banyo.webp",
        "crop": (0, 9, 853, 878),
        "swap": {"box": (385, 351, 556, 404), "k": 0.15, "ratio": 0.85, "h": 0.175, "q": 0.2},
        "quality": 84,
    },
    {
        # MC4 konnektor takimi (erkek + disi + pinler), beyaz zemin. Urun
        # sinir kutusu (61,145)-(494,562); 12 px payla kirpilip katalogun
        # 880x660 kart tuvaline ortalanir. Govdedeki kabartma yazi okunmaz,
        # OEM marka yok: swap/mark GEREKMEZ.
        "src": "mc4-set.png",
        "out": "mc4-set.webp",
        "crop": (49, 133, 506, 574),
        "canvas": (880, 660),
        "pad": 36,
        "quality": 86,
    },
    {
        # Solar kablo takimi: siyah + kirmizi kablo, uclari MC4'lu. Sinir
        # kutusu (129,151)-(729,603). Kilif baskisi (kesit dahil) bu
        # cozunurlukte okunmaz — KESIT YAZILMAZ kurali fotografla celismez.
        "src": "kablo-solar-5m.png",
        "out": "kablo-solar-5m.webp",
        "crop": (117, 139, 741, 615),
        "canvas": (880, 660),
        "pad": 30,
        "quality": 86,
    },
    # —— Havensis şarj kontrol ve DC-DC cihazları ——
    # Kaynak: Havensis 02/2026 genel fiyat listesindeki (PDF) ürün görselleri;
    # saydamlık maskesiyle beyaz zemine oturtulup kaynak/havensis-*.png
    # olarak saklandı. HAVENSIS logosu GERÇEK ÜRETİCİ markasıdır: swap/mark
    # YAPILMAZ (UNV kuralı). Kırpma = ürün sınır kutusu + 12 px pay.
    # s60amps150 kaynağında gövde dışındaki 4 px'lik leke beyazla silindi.
    {"src": "havensis-s30amps.png", "out": "havensis-s30amps.webp",
     "crop": (147, 2, 513, 466), "canvas": (880, 660), "pad": 30, "quality": 86},
    {"src": "havensis-s60amps100.png", "out": "havensis-s60amps100.webp",
     "crop": (36, 23, 469, 511), "canvas": (880, 660), "pad": 30, "quality": 86},
    # Solar-40AMPS (20 Kas 2026): fiyat listesi sayfa 8'in ilk görseli (saydamlık maskesiyle beyaza oturtuldu).
    {"src": "havensis-s40amps.png", "out": "havensis-s40amps.webp",
     "crop": (60, 8, 400, 460), "canvas": (880, 660), "pad": 30, "quality": 86},
    {"src": "havensis-s60amps150.png", "out": "havensis-s60amps150.webp",
     "crop": (142, 112, 582, 511), "canvas": (880, 660), "pad": 30, "quality": 86},
    # DCDC-1224 30 A ve 40 A aynı gövdedir; listede de aynı fotoğraf kullanılır.
    {"src": "havensis-dcdc-1224.png", "out": "havensis-dcdc-1224.webp",
     "crop": (49, 11, 376, 433), "canvas": (880, 660), "pad": 30, "quality": 86},
    {"src": "havensis-dcdc-1224b.png", "out": "havensis-dcdc-1224b.webp",
     "crop": (48, 11, 370, 427), "canvas": (880, 660), "pad": 30, "quality": 86},
    # BOOST DCDC-2448: listedeki görselde cihaz ve dijital ekran yan yana.
    {"src": "havensis-dcdc-2448.png", "out": "havensis-dcdc-2448.webp",
     "crop": (39, 69, 479, 427), "canvas": (880, 660), "pad": 30, "quality": 86},
    # 460 W ve 240 W paneller (9 Eki 2026, işletmenin gönderdiği ön görünüm
    # fotoğrafları). Kırpma = alüminyum çerçeve; altındaki ayak/gölge dışarıda.
    # Üretici markası fotoğrafta YOK ve siteye de yazılmaz (işletme kararı).
    # Hero LED (16 Eki 2026, işletmenin gönderdiği aydinlatma_2.rtf). HERO LED
    # GERÇEK ÜRETİCİ markasıdır: swap/mark YAPILMAZ (UNV kuralı). Kart
    # görselleri tanıtım afişlerinden kırpılır; tam afişler galeriye girer.
    {"src": "hero-led-ampul-1.png", "out": "hero-led-ampul-10w.webp",
     "crop": (430, 20, 936, 452), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "hero-led-ampul-1.png", "out": "hero-led-ampul-10w-afis.webp",
     "crop": (0, 0, 936, 460), "quality": 86},
    {"src": "hero-led-ampul-2.png", "out": "hero-led-ampul-10w-kullanim.webp",
     "crop": (0, 0, 379, 463), "quality": 86},
    {"src": "hero-led-ampul-3.png", "out": "hero-led-ampul-10w-teknik.webp",
     "crop": (0, 0, 961, 422), "quality": 86},
    {"src": "hero-led-solar-sokak.png", "out": "hero-led-solar-sokak-100w.webp",
     "crop": (266, 504, 480, 860), "canvas": (880, 660), "pad": 20, "quality": 86},
    {"src": "hero-led-solar-sokak.png", "out": "hero-led-solar-sokak-100w-afis.webp",
     "crop": (0, 0, 1766, 442), "quality": 86},
    {"src": "hero-led-solar-sokak.png", "out": "hero-led-solar-sokak-100w-detay.webp",
     "crop": (0, 446, 1766, 885), "quality": 86},
    # Hero LED aydınlatma 2. parti (16 Eki 2026: aydinlatma.rtf, aydinlatma3.rtf,
    # aydin4.rtf, aydin5.rtf). Kart = ürün kırpımı, afişler galeriye.
    {"src": "hero-led-aplik-50w.png", "out": "hero-led-aplik-50w.webp",
     "crop": (430, 188, 965, 650), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "hero-led-aplik-50w.png", "out": "hero-led-aplik-50w-afis.webp",
     "crop": (0, 0, 975, 892), "quality": 86},
    {"src": "hero-led-aplik-50w.png", "out": "hero-led-aplik-50w-teknik.webp",
     "crop": (975, 0, 1783, 892), "quality": 86},
    {"src": "hero-led-bahce-50w-1.png", "out": "hero-led-bahce-50w.webp",
     "crop": (640, 10, 1110, 485), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "hero-led-bahce-50w-1.png", "out": "hero-led-bahce-50w-afis.webp",
     "crop": (0, 0, 1398, 505), "quality": 86},
    {"src": "hero-led-bahce-50w-2.png", "out": "hero-led-bahce-50w-renk.webp",
     "crop": (0, 0, 960, 890), "quality": 86},
    {"src": "hero-led-bahce-50w-2.png", "out": "hero-led-bahce-50w-teknik.webp",
     "crop": (960, 0, 1768, 890), "quality": 86},
    {"src": "hero-led-solar-sokak-200w.png", "out": "hero-led-solar-sokak-200w.webp",
     "crop": (240, 555, 455, 890), "canvas": (880, 660), "pad": 20, "quality": 86},
    {"src": "hero-led-solar-sokak-200w.png", "out": "hero-led-solar-sokak-200w-afis.webp",
     "crop": (0, 0, 1784, 525), "quality": 86},
    {"src": "hero-led-solar-sokak-200w.png", "out": "hero-led-solar-sokak-200w-detay.webp",
     "crop": (0, 525, 1784, 907), "quality": 86},
    {"src": "hero-led-solar-sokak-600w.png", "out": "hero-led-solar-sokak-600w.webp",
     "crop": (555, 12, 905, 522), "canvas": (880, 660), "pad": 20, "quality": 86},
    {"src": "hero-led-solar-sokak-600w.png", "out": "hero-led-solar-sokak-600w-afis.webp",
     "crop": (0, 0, 1772, 525), "quality": 86},
    {"src": "hero-led-solar-sokak-600w.png", "out": "hero-led-solar-sokak-600w-detay.webp",
     "crop": (0, 525, 1772, 891), "quality": 86},
    {"src": "panel-460w.png", "out": "panel-460w.webp",
     "crop": (7, 6, 264, 524), "canvas": (880, 660), "pad": 30, "quality": 86},
    # 240 W: 12 Eki 2026'da gelen paneller.docx fotoğrafı (48 hücre, 776 ×
    # 1320 mm). Sol üst köşedeki 3 px'lik beyaz leke silinir.
    {"src": "panel-240w.png", "out": "panel-240w.webp",
     "crop": (7, 12, 305, 452), "erase": [(8, 4, 13, 9)],
     "canvas": (880, 660), "pad": 30, "quality": 86},
    # 700 W bifacial (21 Eki 2026): işletmenin gönderdiği künye PDF'inin ön
    # sayfa fotoğrafı. Kaynak PNG ZATEN TEMİZDİR: üretici etiketini örten
    # kırmızı kutu, alttaki hücre sıralarının kopyasıyla; sol üst köşe logosu
    # inpaint ile silindi (marka yazılmaz kuralı).
    {"src": "panel-700w.png", "out": "panel-700w.webp",
     "crop": (745, 282, 1198, 1108), "canvas": (880, 660), "pad": 30, "quality": 86},
    # WEBESTEN DC portatif jeneratörler (21 Ara 2026). WEBESTEN GERÇEK MARKADIR:
    # logo SİLİNMEZ (swap/mark YOK, marka-logo.py çalıştırılmaz). Kaynaklar:
    # işletmenin yüklediği foto (-isletme) ve üreticinin ürün sayfası görselleri
    # (webesten.com/urun/...). Ana foto üç modelde ortaktır (üretici de öyle
    # kullanır); "12V" yazılı ölçü çizimi ve beş kontrol modu görseli (LCD
    # karesinde "12V" yazar) YALNIZ 12 V sayfasında kullanılır.
    {"src": "webesten-dc-jenerator-foto-isletme.webp", "out": "webesten-dc-jenerator.webp",
     "crop": (0, 0, 906, 832), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dc-jenerator-12v-olcu.jpeg", "out": "webesten-dc-jenerator-12v-olcu.webp",
     "crop": (0, 0, 800, 800), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dc-jenerator-12v-kontrol-isletme.png", "out": "webesten-dc-jenerator-12v-kontrol.webp",
     "crop": (0, 0, 1009, 821), "canvas": (880, 660), "pad": 0, "quality": 86},
    # WEBESTEN çanta tipi dizel ısıtıcılar (21 Ara 2026). Kaynak: üreticinin ürün sayfası
    # görselleri (webesten.com/urun/...). WEBESTEN GERÇEK MARKADIR: logo SİLİNMEZ.
    # Akülü model ana foto: alt kenardaki kamera tarih damgası kırpılır (y > 1200).
    # YAYINLANMAYAN ham görseller (kaynak/ altında durur):
    #   -akulu-5-olcu.jpeg → "Parking heater 26 × 25 × 40 cm" çizimi üreticinin kendi
    #                         tablosundaki ölçüyle (29 / 37 / 25 cm) ÇELİŞİYOR;
    #   -gold-2.jpeg       → sağ alt köşesinde "豆包AI生成" (yapay zekâ üretimi) damgası var;
    #                         damga kırpılıp gerçek fotoğraf gibi sunulmaz, görsel yayınlanmaz.
    {"src": "webesten-dizel-isitici-canta.webp", "out": "webesten-dizel-isitici-canta.webp",
     "crop": (0, 0, 720, 720), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dizel-isitici-akulu-2.jpeg", "out": "webesten-dizel-isitici-akulu.webp",
     "crop": (0, 0, 1280, 1200), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dizel-isitici-akulu-3.jpeg", "out": "webesten-dizel-isitici-akulu-depo.webp",
     "crop": (0, 0, 1280, 1280), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dizel-isitici-akulu-1.jpeg", "out": "webesten-dizel-isitici-akulu-on.webp",
     "crop": (0, 0, 1280, 1280), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dizel-isitici-akulu-4.jpeg", "out": "webesten-dizel-isitici-akulu-yan.webp",
     "crop": (0, 0, 1280, 1280), "canvas": (880, 660), "pad": 0, "quality": 86},
    {"src": "webesten-dizel-isitici-gold-1.jpeg", "out": "webesten-dizel-isitici-gold.webp",
     "crop": (0, 0, 1254, 1254), "canvas": (880, 660), "pad": 0, "quality": 86},
]


DONE = {}


def erase(arr, box):
    x0, y0, x1, y1 = box
    pad = 10
    a, b = max(0, y0 - pad), min(arr.shape[0], y1 + pad)
    c, d = max(0, x0 - pad), min(arr.shape[1], x1 + pad)
    m = np.zeros(arr.shape[:2], bool)
    m[y0:y1, x0:x1] = True
    reg, mm = arr[a:b, c:d], m[a:b, c:d]
    arr[a:b, c:d] = np.dstack([_ml.diffuse(reg[:, :, k], mm) for k in range(3)])
    return arr


def stamp(arr, cx, cy, w, ang, tone):
    """Verilen merkeze, verilen acida GESPA yazar (tone = koyuluk orani)."""
    h = max(4, int(round(w / 5.2)))
    lay = _ml.wordmark(w, h).rotate(-ang, expand=True, resample=Image.BICUBIC)
    a = np.asarray(lay, dtype=np.float64) / 255.0
    px, py = int(round(cx - lay.width / 2)), int(round(cy - lay.height / 2))
    dst = arr[py:py + lay.height, px:px + lay.width]
    for k in range(3):
        dst[:, :, k] = dst[:, :, k] * (1 - a * (1 - tone))
    arr[py:py + lay.height, px:px + lay.width] = dst
    return arr


def run(job, write):
    if "from" in job:
        label, base = job["from"], DONE[job["from"]]
    else:
        label, base = job["src"], Image.open(SRC + job["src"]).convert("RGB")
    im = base.crop(job["crop"])
    arr = np.asarray(im, dtype=np.float64).copy()
    for b in job.get("erase", []):
        arr = erase(arr, b)
    if "mark" in job:
        m = job["mark"]
        arr = stamp(arr, m["cx"], m["cy"], m["w"], m["ang"], m["tone"])
        print(f"  GESPA yazildi: merkez=({m['cx']},{m['cy']}) genislik={m['w']}px aci={m['ang']}")
    if "swap" in job:
        s = job["swap"]
        arr, info = swap(arr, s)
        print(f"  OEM yazi degistirildi: {info}")
    res = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    if "canvas" in job:
        res = fit(res, job["canvas"], job.get("pad", 0))
    DONE[job["out"]] = res
    print(f"{label} -> {job['out']}  {res.size}")
    if write:
        res.save(OUT + job["out"], "WEBP", quality=job["quality"], method=6)
    return res


def fit(im, canvas, pad):
    """Fotoyu oranini bozmadan beyaz tuvale ortalar (kirpmaz)."""
    cw, ch = canvas
    h = ch - 2 * pad
    w = max(1, round(im.width * h / im.height))
    if w > cw - 2 * pad:                      # genis foto: genislige sigdir
        w = cw - 2 * pad
        h = max(1, round(im.height * w / im.width))
    tuval = Image.new("RGB", (cw, ch), (255, 255, 255))
    tuval.paste(im.resize((w, h), Image.LANCZOS), ((cw - w) // 2, (ch - h) // 2))
    return tuval


def swap(arr, s):
    """Kutudaki mevcut yazi markasini bulur, siler ve yerine GESPA yazar.
    Renk/koyuluk orijinal yazidan kanal bazinda alinir (yesil logo yesil kalir)."""
    lum = arr.mean(2)
    box = s["box"]
    mask_sub, center, ang, length, _ = _ml.detect(lum, box, s["k"])
    full = np.zeros(lum.shape, bool)
    full[box[1]:box[3], box[0]:box[2]] = mask_sub
    core = full.copy()
    full = _ml.inflate(full, 2)

    pad = 12
    x0, y0 = max(0, box[0] - pad), max(0, box[1] - pad)
    x1, y1 = min(arr.shape[1], box[2] + pad), min(arr.shape[0], box[3] + pad)
    reg, m, c = arr[y0:y1, x0:x1], full[y0:y1, x0:x1], core[y0:y1, x0:x1]
    clean = np.dstack([_ml.diffuse(reg[:, :, k], m) for k in range(3)])
    q = s.get("q", 0.5) * 100
    tone = np.clip(
        [np.percentile(reg[:, :, k][c] / np.maximum(clean[:, :, k][c], 1e-6), q) for k in range(3)],
        0.05, 0.98,
    )
    arr[y0:y1, x0:x1] = clean

    w = max(8, int(round(length * s["ratio"])))
    h = max(4, int(round(w * s["h"])))
    lay = _ml.wordmark(w, h).rotate(-ang, expand=True, resample=Image.BICUBIC)
    a = np.asarray(lay, dtype=np.float64) / 255.0
    px, py = int(round(center[0] - lay.width / 2)), int(round(center[1] - lay.height / 2))
    dst = arr[py:py + lay.height, px:px + lay.width]
    for k in range(3):
        dst[:, :, k] = dst[:, :, k] * (1 - a * (1 - tone[k]))
    arr[py:py + lay.height, px:px + lay.width] = dst
    return arr, f"aci={ang:.2f} uzunluk={length:.0f}->{w}px ton={np.round(tone, 2)}"


if __name__ == "__main__":
    write = "--uygula" in sys.argv
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    bilinmeyen = [o for o in only if o not in [j["out"] for j in JOBS]]
    if bilinmeyen:
        sys.exit("JOBS'ta olmayan cikti: " + ", ".join(bilinmeyen))
    for j in JOBS:
        run(j, write and (not only or j["out"] in only))
    print("YAZILDI" if write else "DRY-RUN (yazmak icin: --uygula)")
