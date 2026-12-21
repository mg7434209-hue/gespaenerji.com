#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Paneller, TitanX akü, solar kablo, MC4, Hero LED aydınlatma, WEBESTEN DC jeneratör ve WEBESTEN dizel ısıtıcı ürün sayfaları — TEK KAYNAK.

Kullanım:
  python3 tools/urun-sayfalar.py            DRY-RUN: üretir, denetler, yazmaz
  python3 tools/urun-sayfalar.py --uygula   sayfaları ve assets/i18n.js
                                            URUNPAGE:DICT bloğunu yazar
Ardından: node build.js && npm test

KURALLAR
- Teknik değerler config.packages'teki metinlerdendir; onların kaynağı:
  Lexron 655 W → kaynak/lexron-*.pdf künyesi; 360 W → işletmenin gönderdiği künye
  (3 Kas 2026, marka/tedarikçi YAZILMAZ, PDF repoya KONMAZ); 460 W ve 240 W →
  işletmenin gönderdiği künyeler (marka YAZILMAZ); TitanX → işletmenin
  gönderdiği ürün bilgisi (paneller.docx). Arçelik 540 W'ın künyesi YOK:
  güç/sınıf/marka dışında değer yazılmaz. 50 W panelin Voc'u yok.
- Seri bağlama önerisi Voc × 1,1 (soğuk payı) ile hesaplanır ve sayfada
  "kesin dizilimi bizimle kontrol edin" denir.
- Bu betik ayrıca katalog kartlarının (ad, kullanım, açıklama, çip, özellik)
  eksik EN/DE/RU çevirilerini de sözlüğe yazar (CFG listesi).
- HTML bloklarını tools/havensis-sayfalar.py verir; sayfaları ELLE DÜZENLEME.
"""
import importlib.util
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_spec = importlib.util.spec_from_file_location("hv", os.path.join(ROOT, "tools", "havensis-sayfalar.py"))
H = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(H)
k, u = H.k, H.u
HAVENSIS_KEYS = set(H.REG)
BASE = {}


def t(tr, en, de, ru):
    if tr in HAVENSIS_KEYS:
        return tr
    return H.t(tr, en, de, ru)


# ------------------------------------------------------------ katalog metinleri
# config.packages'teki metinlerin eksik çevirileri (kart + Product şeması).
CFG = [
 # 360 W Mono-PERC panel (3 Kas 2026; Lexron 285 W üretimden kalktı)
 ("60 hücreli Mono-PERC güneş paneli, 360 W. Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A. Ölçü 1660 × 1001 × 30 mm, ağırlık 19,5 kg. IP68 bağlantı kutusu, 3 bypass diyot; 1500 V sistem gerilimi.",
  "60-cell Mono-PERC solar panel, 360 W. Voc 42.56 V · Isc 11.37 A · Vmp 34.98 V · Imp 10.30 A. Dimensions 1660 × 1001 × 30 mm, weight 19.5 kg. IP68 junction box, 3 bypass diodes; 1500 V system voltage.",
  "60-Zellen-Mono-PERC-Solarmodul, 360 W. Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A. Maße 1660 × 1001 × 30 mm, Gewicht 19,5 kg. IP68-Anschlussdose, 3 Bypass-Dioden; 1500 V Systemspannung.",
  "Солнечная панель Mono-PERC на 60 ячеек, 360 Вт. Voc 42,56 В · Isc 11,37 А · Vmp 34,98 В · Imp 10,30 А. Размеры 1660 × 1001 × 30 мм, вес 19,5 кг. Распределительная коробка IP68, 3 байпасных диода; системное напряжение 1500 В."),
 ("360 W Güneş Paneli", "360 W Solar Panel", "360-W-Solarmodul", "Солнечная панель 360 Вт"),
 ("Bağ evi, karavan, çatı ve küçük off-grid sistemler", "Cabins, caravans, rooftops and small off-grid systems", "Gartenhaus, Wohnmobil, Dach und kleine Off-Grid-Anlagen", "Дача, автодом, крыша и небольшие автономные системы"),
 ("🔆 360 W Mono-PERC", "🔆 360 W Mono-PERC", "🔆 360 W Mono-PERC", "🔆 360 Вт Mono-PERC"),
 ("⚡ 42,56 V Voc", "⚡ 42.56 V Voc", "⚡ 42,56 V Voc", "⚡ Voc 42,56 В"),
 ("⚖️ 19,5 kg", "⚖️ 19.5 kg", "⚖️ 19,5 kg", "⚖️ 19,5 кг"),
 ("360 W · 60 hücre · Mono-PERC", "360 W · 60 cells · Mono-PERC", "360 W · 60 Zellen · Mono-PERC", "360 Вт · 60 ячеек · Mono-PERC"),
 ("Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A", "Voc 42.56 V · Isc 11.37 A · Vmp 34.98 V · Imp 10.30 A", "Voc 42,56 V · Isc 11,37 A · Vmp 34,98 V · Imp 10,30 A", "Voc 42,56 В · Isc 11,37 А · Vmp 34,98 В · Imp 10,30 А"),
 ("1660 × 1001 × 30 mm · 19,5 kg", "1660 × 1001 × 30 mm · 19.5 kg", "1660 × 1001 × 30 mm · 19,5 kg", "1660 × 1001 × 30 мм · 19,5 кг"),
 ("IP68 bağlantı kutusu · 3 bypass diyot · 1500 V", "IP68 junction box · 3 bypass diodes · 1500 V", "IP68-Anschlussdose · 3 Bypass-Dioden · 1500 V", "Коробка IP68 · 3 байпасных диода · 1500 В"),
 ("12 yıl ürün · 30 yıl güç garantisi", "12-year product · 30-year power warranty", "12 Jahre Produkt · 30 Jahre Leistungsgarantie", "12 лет на изделие · 30 лет на мощность"),
 # Lexron 655 W
 ("132 yarım kesim hücreli, N-type TOPCon teknolojili monokristal güneş paneli. 655 W güçte Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A, modül verimi %24,25. Ölçü 2382 × 1134 × 35 mm, ağırlık 31 kg; 3,2 mm AR kaplamalı ısıl güçlendirilmiş cam, 35 mm anotlu alüminyum çerçeve, IP68 bağlantı kutusu. 1500 V sistem gerilimi, 2400 Pa rüzgâr ve 5400 Pa kar yükü dayanımı.",
  "Monocrystalline solar panel with 132 half-cut cells and N-type TOPCon technology. At 655 W: Voc 50.34 V · Vmp 42.32 V · Isc 16.53 A · Imp 15.48 A, module efficiency 24.25%. Dimensions 2382 × 1134 × 35 mm, weight 31 kg; 3.2 mm AR-coated heat-strengthened glass, 35 mm anodised aluminium frame, IP68 junction box. 1500 V system voltage, rated for 2400 Pa wind and 5400 Pa snow load.",
  "Monokristallin-Solarmodul mit 132 Halbzellen und N-Type-TOPCon-Technologie. Bei 655 W: Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A, Modulwirkungsgrad 24,25 %. Maße 2382 × 1134 × 35 mm, Gewicht 31 kg; 3,2 mm AR-beschichtetes, wärmeverstärktes Glas, 35 mm eloxierter Aluminiumrahmen, IP68-Anschlussdose. 1500 V Systemspannung, 2400 Pa Wind- und 5400 Pa Schneelast.",
  "Монокристаллическая солнечная панель со 132 половинчатыми ячейками и технологией N-type TOPCon. При 655 Вт: Voc 50,34 В · Vmp 42,32 В · Isc 16,53 А · Imp 15,48 А, КПД модуля 24,25 %. Размеры 2382 × 1134 × 35 мм, вес 31 кг; термоупрочнённое стекло 3,2 мм с AR-покрытием, анодированная алюминиевая рама 35 мм, распределительная коробка IP68. Напряжение системы 1500 В, ветровая нагрузка 2400 Па, снеговая 5400 Па."),
 ("🔆 655 W N-type TOPCon", "🔆 655 W N-type TOPCon", "🔆 655 W N-Type-TOPCon", "🔆 655 Вт N-type TOPCon"),
 ("📈 %24,25 verim", "📈 24.25% efficiency", "📈 24,25 % Wirkungsgrad", "📈 КПД 24,25 %"),
 ("🛡️ 30 yıl güç garantisi", "🛡️ 30-year power warranty", "🛡️ 30 Jahre Leistungsgarantie", "🛡️ 30 лет гарантии на мощность"),
 ("655 W · N-type TOPCon · 132 yarım kesim hücre", "655 W · N-type TOPCon · 132 half-cut cells", "655 W · N-Type-TOPCon · 132 Halbzellen", "655 Вт · N-type TOPCon · 132 половинчатые ячейки"),
 ("Modül verimi %24,25 · 16 busbar · 0~+5 W tolerans", "Module efficiency 24.25% · 16 busbars · 0~+5 W tolerance", "Modulwirkungsgrad 24,25 % · 16 Busbars · 0~+5 W Toleranz", "КПД модуля 24,25 % · 16 шин · допуск 0~+5 Вт"),
 ("Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A", "Voc 50.34 V · Vmp 42.32 V · Isc 16.53 A · Imp 15.48 A", "Voc 50,34 V · Vmp 42,32 V · Isc 16,53 A · Imp 15,48 A", "Voc 50,34 В · Vmp 42,32 В · Isc 16,53 А · Imp 15,48 А"),
 ("2382 × 1134 × 35 mm · 31 kg · IP68 · 1500 V", "2382 × 1134 × 35 mm · 31 kg · IP68 · 1500 V", "2382 × 1134 × 35 mm · 31 kg · IP68 · 1500 V", "2382 × 1134 × 35 мм · 31 кг · IP68 · 1500 В"),
 ("2400 Pa rüzgâr · 5400 Pa kar yükü dayanımı", "Rated for 2400 Pa wind · 5400 Pa snow load", "2400 Pa Wind- · 5400 Pa Schneelast", "Ветер 2400 Па · снег 5400 Па"),
 ("12 yıl ürün · 30 yıl güç garantisi (yıllık %0,45 kayıp)", "12-year product · 30-year power warranty (0.45% annual loss)", "12 Jahre Produkt · 30 Jahre Leistungsgarantie (0,45 % jährlicher Verlust)", "12 лет на изделие · 30 лет на мощность (потеря 0,45 % в год)"),
 # 460 / 240 çipleri
 ("⚖️ 25 kg", "⚖️ 25 kg", "⚖️ 25 kg", "⚖️ 25 кг"),
 ("🔆 240 W", "🔆 240 W", "🔆 240 W", "🔆 240 Вт"),
 ("⚖️ 8 kg", "⚖️ 8 kg", "⚖️ 8 kg", "⚖️ 8 кг"),
 # Arçelik 540 W
 ("Arçelik marka 540 W A sınıf monokristal güneş paneli. Yetkili tedarik, orijinal ürün; çatı ve arazi tipi kurulumlar için uygundur. Ayrıntılı teknik künye ve palet bazında toptan sevkiyat için bize ulaşın.",
  "Arçelik 540 W grade-A monocrystalline solar panel. Authorised supply, original product; suitable for rooftop and ground-mounted installations. Contact us for the detailed datasheet and wholesale shipment by the pallet.",
  "Arçelik 540-W-Monokristallin-Solarmodul der Klasse A. Autorisierte Beschaffung, Originalprodukt; geeignet für Dach- und Freiflächenanlagen. Für das ausführliche Datenblatt und Großhandelslieferungen palettenweise kontaktieren Sie uns.",
  "Монокристаллическая солнечная панель Arçelik 540 Вт класса A. Официальные поставки, оригинальный товар; подходит для крышных и наземных установок. За подробным паспортом и оптовыми поставками паллетами обращайтесь к нам."),
 ("🔆 540 W", "🔆 540 W", "🔆 540 W", "🔆 540 Вт"),
 ("🏷️ A sınıf", "🏷️ Grade A", "🏷️ Klasse A", "🏷️ Класс A"),
 ("🇹🇷 Arçelik", "🇹🇷 Arçelik", "🇹🇷 Arçelik", "🇹🇷 Arçelik"),
 ("540 W · A sınıf monokristal", "540 W · grade-A monocrystalline", "540 W · Monokristallin Klasse A", "540 Вт · монокристалл класса A"),
 ("Arçelik — yetkili tedarik, orijinal ürün", "Arçelik — authorised supply, original product", "Arçelik — autorisierte Beschaffung, Originalprodukt", "Arçelik — официальные поставки, оригинальный товар"),
 ("Çatı ve arazi tipi kurulumlara uygun", "Suitable for rooftop and ground-mounted installations", "Geeignet für Dach- und Freiflächenanlagen", "Подходит для крышных и наземных установок"),
 ("Palet bazında toptan sevkiyat mümkün", "Wholesale shipment by the pallet possible", "Großhandelslieferung palettenweise möglich", "Возможны оптовые поставки паллетами"),
 # TitanX
 ("51,2 V 102 Ah (5,22 kWh) LiFePO₄ enerji depolama aküsü. 16S1P prizmatik hücre yapısı, dahili akıllı BMS ile aşırı şarj/deşarj, aşırı akım, kısa devre ve sıcaklık koruması. 100 A sürekli deşarj, 150 A tepe (5 sn); 6000+ çevrim ömrü (%80 DoD). CAN/RS485 ve Bluetooth veya WiFi haberleşme; 16 adede kadar paralel bağlanabilir. Ağırlık 37 kg, ölçü 560 × 150 × 380 mm, IP20, M8 terminal, 2 yıl garanti.",
  "51.2 V 102 Ah (5.22 kWh) LiFePO₄ energy storage battery. 16S1P prismatic cell layout, built-in smart BMS with overcharge/over-discharge, overcurrent, short-circuit and temperature protection. 100 A continuous discharge, 150 A peak (5 s); 6000+ cycle life (80% DoD). CAN/RS485 and Bluetooth or WiFi communication; up to 16 units in parallel. Weight 37 kg, dimensions 560 × 150 × 380 mm, IP20, M8 terminals, 2-year warranty.",
  "LiFePO₄-Energiespeicherakku 51,2 V 102 Ah (5,22 kWh). Prismatischer 16S1P-Zellaufbau, integriertes intelligentes BMS mit Schutz vor Über-/Tiefentladung, Überstrom, Kurzschluss und Temperatur. 100 A Dauerentladung, 150 A Spitze (5 s); über 6000 Zyklen (80 % DoD). CAN/RS485 und Bluetooth oder WLAN; bis zu 16 Einheiten parallel. Gewicht 37 kg, Maße 560 × 150 × 380 mm, IP20, M8-Anschlüsse, 2 Jahre Garantie.",
  "Аккумулятор для хранения энергии LiFePO₄ 51,2 В 102 А·ч (5,22 кВт·ч). Призматические ячейки по схеме 16S1P, встроенная умная BMS с защитой от перезаряда/переразряда, перегрузки по току, короткого замыкания и перегрева. Длительный разряд 100 А, пиковый 150 А (5 с); ресурс 6000+ циклов (80 % DoD). Связь CAN/RS485 и Bluetooth или WiFi; до 16 модулей параллельно. Вес 37 кг, размеры 560 × 150 × 380 мм, IP20, клеммы M8, гарантия 2 года."),
 ("🔋 5,22 kWh", "🔋 5.22 kWh", "🔋 5,22 kWh", "🔋 5,22 кВт·ч"),
 ("⚡ 51,2 V · 102 Ah", "⚡ 51.2 V · 102 Ah", "⚡ 51,2 V · 102 Ah", "⚡ 51,2 В · 102 А·ч"),
 ("♻️ 6000+ çevrim", "♻️ 6000+ cycles", "♻️ 6000+ Zyklen", "♻️ 6000+ циклов"),
 ("51,2 V · 102 Ah · 5,22 kWh · LiFePO₄ (16S1P prizmatik)", "51.2 V · 102 Ah · 5.22 kWh · LiFePO₄ (16S1P prismatic)", "51,2 V · 102 Ah · 5,22 kWh · LiFePO₄ (16S1P prismatisch)", "51,2 В · 102 А·ч · 5,22 кВт·ч · LiFePO₄ (16S1P, призматические)"),
 ("Dahili akıllı BMS — aşırı şarj/deşarj, kısa devre, sıcaklık koruması", "Built-in smart BMS — overcharge/over-discharge, short-circuit and temperature protection", "Integriertes intelligentes BMS — Schutz vor Über-/Tiefentladung, Kurzschluss und Temperatur", "Встроенная умная BMS — защита от перезаряда/переразряда, КЗ и перегрева"),
 ("100 A sürekli deşarj · 150 A tepe (5 sn) · 100 A şarj", "100 A continuous discharge · 150 A peak (5 s) · 100 A charge", "100 A Dauerentladung · 150 A Spitze (5 s) · 100 A Ladung", "Разряд 100 А длительно · 150 А пик (5 с) · заряд 100 А"),
 ("6000+ çevrim ömrü (%80 DoD, 25 °C) · 2 yıl garanti", "6000+ cycle life (80% DoD, 25 °C) · 2-year warranty", "Über 6000 Zyklen (80 % DoD, 25 °C) · 2 Jahre Garantie", "Ресурс 6000+ циклов (80 % DoD, 25 °C) · гарантия 2 года"),
 ("CAN / RS485 · Bluetooth veya WiFi · 16 adede kadar paralel", "CAN / RS485 · Bluetooth or WiFi · up to 16 in parallel", "CAN / RS485 · Bluetooth oder WLAN · bis zu 16 parallel", "CAN / RS485 · Bluetooth или WiFi · до 16 параллельно"),
 ("37 kg · 560 × 150 × 380 mm · IP20 · M8 terminal", "37 kg · 560 × 150 × 380 mm · IP20 · M8 terminals", "37 kg · 560 × 150 × 380 mm · IP20 · M8-Anschlüsse", "37 кг · 560 × 150 × 380 мм · IP20 · клеммы M8"),
 # Kablo
 ("Güneş paneli ile şarj kontrol cihazı arasındaki bağlantı için 5 metre siyah + 5 metre kırmızı solar kablo takımı. Kesit stok durumuna göre 4 mm2 veya 6 mm2 gelir; bu sistemlerde ikisi de uygundur. Elektrikli motor güneş paketlerinin standart kalemidir.",
  "Solar cable set of 5 metres black + 5 metres red for connecting the solar panel to the charge controller. The cross-section is 4 mm2 or 6 mm2 depending on stock; both suit these systems. A standard item in our EV solar sets.",
  "Solarkabelset aus 5 m schwarzem + 5 m rotem Kabel für die Verbindung zwischen Solarmodul und Laderegler. Der Querschnitt ist je nach Lager 4 mm2 oder 6 mm2; beide eignen sich für diese Anlagen. Standardbestandteil unserer Solar-Sets für Elektrofahrzeuge.",
  "Комплект солнечного кабеля 5 м чёрного + 5 м красного для соединения солнечной панели с контроллером заряда. Сечение 4 мм2 или 6 мм2 в зависимости от наличия; для этих систем подходят оба. Стандартный элемент наших солнечных комплектов для электротранспорта."),
 ("📏 5 m + 5 m", "📏 5 m + 5 m", "📏 5 m + 5 m", "📏 5 м + 5 м"),
 ("⚫🔴 Siyah + kırmızı", "⚫🔴 Black + red", "⚫🔴 Schwarz + Rot", "⚫🔴 Чёрный + красный"),
 ("☀️ Solar kablo", "☀️ Solar cable", "☀️ Solarkabel", "☀️ Солнечный кабель"),
 ("Panel – şarj kontrol cihazı bağlantısı", "Panel – charge controller connection", "Verbindung Modul – Laderegler", "Соединение панель – контроллер заряда"),
 ("Elektrikli motor güneş paketlerine dahildir", "Included in our EV solar sets", "In unseren Solar-Sets für Elektrofahrzeuge enthalten", "Входит в наши солнечные комплекты для электротранспорта"),
 # MC4
 ("Güneş paneli çıkış kablosu ile solar kabloyu birleştiren erkek-dişi MC4 konnektör takımı. Elektrikli motor güneş paketlerine 1 takım dahildir.",
  "Male-female MC4 connector set that joins the solar panel's output cable to the solar cable. One set is included in our EV solar sets.",
  "MC4-Steckerset (Stecker + Buchse), das das Ausgangskabel des Solarmoduls mit dem Solarkabel verbindet. In unseren Solar-Sets für Elektrofahrzeuge ist ein Set enthalten.",
  "Набор разъёмов MC4 (папа-мама) для соединения выходного кабеля солнечной панели с солнечным кабелем. Один набор входит в наши солнечные комплекты для электротранспорта."),
 ("🔗 1 takım", "🔗 1 set", "🔗 1 Set", "🔗 1 комплект"),
 ("⚡ Erkek + dişi", "⚡ Male + female", "⚡ Stecker + Buchse", "⚡ Папа + мама"),
 ("☀️ Panel bağlantısı", "☀️ Panel connection", "☀️ Modulanschluss", "☀️ Подключение панели"),
 ("1 takım erkek + dişi MC4 konnektör", "1 set of male + female MC4 connectors", "1 Set MC4-Stecker + -Buchse", "1 комплект разъёмов MC4 папа + мама"),
 ("Panel kablosu – solar kablo bağlantısı", "Panel cable – solar cable connection", "Verbindung Modulkabel – Solarkabel", "Соединение кабель панели – солнечный кабель"),
 # Hero LED ampul
 ("💡 10 W · 850 lm", "💡 10 W · 850 lm", "💡 10 W · 850 lm", "💡 10 Вт · 850 лм"),
 ("⚡ 12–60 V AC/DC", "⚡ 12–60 V AC/DC", "⚡ 12–60 V AC/DC", "⚡ 12–60 В AC/DC"),
 ("⚪ 6500 K beyaz", "⚪ 6500 K white", "⚪ 6500 K weiß", "⚪ 6500 K белый"),
 ("Karavan, tekne, bağ evi ve akülü güneş sistemleri", "Caravans, boats, country houses and solar battery systems", "Wohnmobile, Boote, Ferienhäuser und solare Batterieanlagen", "Автодома, лодки, дачи и солнечные системы с АКБ"),
 ("Hero LED 10 W 12 V DC LED Ampul (12–60 V AC/DC)", "Hero LED 10 W 12 V DC LED Bulb (12–60 V AC/DC)", "Hero LED 10 W 12 V DC LED-Lampe (12–60 V AC/DC)", "Светодиодная лампа Hero LED 10 Вт 12 В DC (12–60 В AC/DC)"),
 ("12–60 V AC/DC geniş gerilim aralığında çalışan 10 W LED ampul: 850 lümen, 6500 K beyaz ışık. 12 V ve 24 V akülü güneş sistemlerinde, karavanda, teknede ve bağ evinde doğrudan aküden çalışır. Ölçü 60 × 118 mm, çalışma sıcaklığı −20 ~ +55 °C, enerji sınıfı F (10 kWh/1000 saat); ultraviyole ışın içermez.",
  "10 W LED bulb working over a wide 12–60 V AC/DC range: 850 lumens, 6500 K white light. Runs straight from the battery in 12 V and 24 V solar battery systems, caravans, boats and country houses. Size 60 × 118 mm, operating temperature −20 ~ +55 °C, energy class F (10 kWh/1000 h); contains no ultraviolet radiation.",
  "10-W-LED-Lampe für den weiten Bereich 12–60 V AC/DC: 850 Lumen, 6500 K weißes Licht. Läuft direkt an der Batterie in solaren 12-V- und 24-V-Batterieanlagen, Wohnmobilen, Booten und Ferienhäusern. Maße 60 × 118 mm, Betriebstemperatur −20 ~ +55 °C, Energieklasse F (10 kWh/1000 h); ohne UV-Strahlung.",
  "Светодиодная лампа 10 Вт для широкого диапазона 12–60 В AC/DC: 850 люмен, белый свет 6500 K. Работает напрямую от аккумулятора в солнечных системах 12 В и 24 В, автодомах, лодках и на дачах. Размер 60 × 118 мм, рабочая температура −20 ~ +55 °C, класс энергоэффективности F (10 кВт·ч/1000 ч); без ультрафиолета."),
 ("10 W · 850 lümen · 6500 K beyaz ışık", "10 W · 850 lumens · 6500 K white light", "10 W · 850 Lumen · 6500 K weißes Licht", "10 Вт · 850 люмен · белый свет 6500 K"),
 ("12–60 V AC/DC geniş gerilim aralığı", "Wide 12–60 V AC/DC voltage range", "Weiter Spannungsbereich 12–60 V AC/DC", "Широкий диапазон напряжения 12–60 В AC/DC"),
 ("12 V / 24 V akü sistemlerinde doğrudan kullanım", "Direct use on 12 V / 24 V battery systems", "Direkt an 12-V-/24-V-Batteriesystemen nutzbar", "Прямое подключение к системам АКБ 12 В / 24 В"),
 ("60 × 118 mm · −20 ~ +55 °C", "60 × 118 mm · −20 ~ +55 °C", "60 × 118 mm · −20 ~ +55 °C", "60 × 118 мм · −20 ~ +55 °C"),
 ("Enerji sınıfı F · 10 kWh/1000 saat · UV içermez", "Energy class F · 10 kWh/1000 h · no UV", "Energieklasse F · 10 kWh/1000 h · ohne UV", "Класс F · 10 кВт·ч/1000 ч · без УФ"),
 # Hero LED solar sokak
 ("☀️ Güneş panelli", "☀️ Solar panel included", "☀️ Mit Solarmodul", "☀️ С солнечной панелью"),
 ("🚶 Hareket sensörü", "🚶 Motion sensor", "🚶 Bewegungssensor", "🚶 Датчик движения"),
 ("💧 IP65", "💧 IP65", "💧 IP65", "💧 IP65"),
 ("Bahçe, sokak, site, otopark ve fabrika aydınlatması", "Garden, street, estate, car park and factory lighting", "Garten-, Straßen-, Wohnanlagen-, Parkplatz- und Fabrikbeleuchtung", "Освещение садов, улиц, жилых комплексов, парковок и заводов"),
 ("Hero LED 100 W Solar Sokak Armatürü (Sensörlü, Kumandalı)", "Hero LED 100 W Solar Street Light (Sensor, Remote)", "Hero LED 100 W Solar-Straßenleuchte (Sensor, Fernbedienung)", "Солнечный уличный светильник Hero LED 100 Вт (датчик, пульт)"),
 ("Güneş paneliyle şarj olup gece çalışan 100 W solar sokak armatürü (HL-5151): elektrik hattı çekmeden aydınlatma sağlar. SMD LED, 6500 K beyaz ışık, hareket sensörüyle otomatik yanma, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Bahçe, sokak, site, otopark ve fabrika aydınlatması için.",
  "100 W solar street light (HL-5151) that charges from its solar panel and works at night: light without running a power line. SMD LEDs, 6500 K white light, automatic switch-on by motion sensor, remote control, IP65 water resistance and a 30,000-hour lifetime. For gardens, streets, estates, car parks and factories.",
  "100-W-Solar-Straßenleuchte (HL-5151), die sich über ihr Solarmodul lädt und nachts leuchtet: Licht ohne Stromleitung. SMD-LEDs, 6500 K weißes Licht, automatisches Einschalten per Bewegungssensor, Fernbedienung, IP65-Wasserschutz und 30.000 Stunden Lebensdauer. Für Gärten, Straßen, Wohnanlagen, Parkplätze und Fabriken.",
  "Солнечный уличный светильник 100 Вт (HL-5151): заряжается от солнечной панели и светит ночью, без прокладки электролинии. SMD-светодиоды, белый свет 6500 K, автоматическое включение по датчику движения, пульт ДУ, защита от воды IP65 и ресурс 30 000 часов. Для садов, улиц, жилых комплексов, парковок и заводов."),
 ("Güneş panelli — elektrik hattı gerektirmez", "Solar panel — no power line needed", "Mit Solarmodul — keine Stromleitung nötig", "С солнечной панелью — электролиния не нужна"),
 ("SMD LED · 6500 K beyaz ışık", "SMD LEDs · 6500 K white light", "SMD-LEDs · 6500 K weißes Licht", "SMD-светодиоды · белый свет 6500 K"),
 ("Hareket sensörüyle otomatik yanma", "Automatic switch-on by motion sensor", "Automatisches Einschalten per Bewegungssensor", "Автоматическое включение по датчику движения"),
 ("Uzaktan kumanda", "Remote control", "Fernbedienung", "Пульт ДУ"),
 ("IP65 suya dayanıklı · 30.000 saat ömür", "IP65 water-resistant · 30,000-hour lifetime", "IP65 wassergeschützt · 30.000 Stunden Lebensdauer", "Защита IP65 · ресурс 30 000 часов"),
]
for row in CFG:
    t(*row)

# Hero LED 5'li alım fiyatlı ürünler (aplik, bahçe, 200 W, 600 W)
CFG2 = [
 ("☀️ Güneş enerjili", "☀️ Solar powered", "☀️ Solarbetrieben", "☀️ На солнечной энергии"),
 ("🌈 3 renk + RGB", "🌈 3 colours + RGB", "🌈 3 Farben + RGB", "🌈 3 цвета + RGB"),
 ("📡 Radar sensör", "📡 Radar sensor", "📡 Radarsensor", "📡 Радарный датчик"),
 ("Duvar, giriş kapısı, bahçe duvarı ve teras aydınlatması", "Wall, entrance, garden wall and terrace lighting", "Wand-, Eingangs-, Gartenmauer- und Terrassenbeleuchtung", "Освещение стен, входа, садовой ограды и террасы"),
 ("Bahçe duvarı, set, kolon başı ve giriş aydınlatması", "Garden wall, ledge, pillar-top and entrance lighting", "Beleuchtung für Gartenmauer, Sockel, Pfeilerkopf und Eingang", "Освещение садовой ограды, бордюра, верха колонн и входа"),
 ("Geniş bahçe, sokak, site, otopark ve fabrika sahası", "Large gardens, streets, estates, car parks and factory yards", "Große Gärten, Straßen, Wohnanlagen, Parkplätze und Fabrikgelände", "Большие сады, улицы, жилые комплексы, парковки и территории заводов"),
 ("Hero LED 50 W Solar LED Aplik (Kumandalı, 3 Renk + RGB)", "Hero LED 50 W Solar LED Wall Light (Remote, 3 Colours + RGB)", "Hero LED 50 W Solar-LED-Wandleuchte (Fernbedienung, 3 Farben + RGB)", "Солнечный настенный светильник Hero LED 50 Вт (пульт, 3 цвета + RGB)"),
 ("Hero LED 50 W Solar Set Üstü Bahçe Armatürü (Kumandalı, 3 Renk + RGB)", "Hero LED 50 W Solar Pillar-Top Garden Light (Remote, 3 Colours + RGB)", "Hero LED 50 W Solar-Pfeilerleuchte für den Garten (Fernbedienung, 3 Farben + RGB)", "Солнечный садовый светильник на столб Hero LED 50 Вт (пульт, 3 цвета + RGB)"),
 ("Hero LED 200 W Solar Sokak Armatürü (Sensörlü, Kumandalı)", "Hero LED 200 W Solar Street Light (Sensor, Remote)", "Hero LED 200 W Solar-Straßenleuchte (Sensor, Fernbedienung)", "Солнечный уличный светильник Hero LED 200 Вт (датчик, пульт)"),
 ("Hero LED 600 W Solar Sokak Armatürü (Radar Sensörlü, Kumandalı)", "Hero LED 600 W Solar Street Light (Radar Sensor, Remote)", "Hero LED 600 W Solar-Straßenleuchte (Radarsensor, Fernbedienung)", "Солнечный уличный светильник Hero LED 600 Вт (радарный датчик, пульт)"),
 ("Üstündeki güneş paneliyle gündüz şarj olup gece çalışan 50 W solar duvar apliği (HL-5181): elektrik hattı gerektirmez. 4000 lümen, 3200 K / 4000 K / 6500 K ve RGB ışık seçeneği, 60° ışık açısı, uzaktan kumanda, IP65 suya dayanıklılık ve 15.000 saat ömür. Şarj süresi 6 saat, çalışma süresi 8 saat; ölçü 160 × 160 × 213 mm.",
  "50 W solar wall light (HL-5181) that charges by day from the solar panel on top and works at night: no power line needed. 4000 lumens, 3200 K / 4000 K / 6500 K and RGB light options, 60° beam angle, remote control, IP65 water resistance and a 15,000-hour lifetime. Charging time 6 hours, run time 8 hours; size 160 × 160 × 213 mm.",
  "50-W-Solar-Wandleuchte (HL-5181), die sich tagsüber über das Solarmodul auf der Oberseite lädt und nachts leuchtet: keine Stromleitung nötig. 4000 Lumen, Lichtoptionen 3200 K / 4000 K / 6500 K und RGB, 60° Abstrahlwinkel, Fernbedienung, IP65-Wasserschutz und 15.000 Stunden Lebensdauer. Ladezeit 6 Stunden, Leuchtdauer 8 Stunden; Maße 160 × 160 × 213 mm.",
  "Солнечный настенный светильник 50 Вт (HL-5181): днём заряжается от панели сверху, ночью светит, электролиния не нужна. 4000 люмен, свет 3200 K / 4000 K / 6500 K и RGB, угол 60°, пульт ДУ, защита от воды IP65 и ресурс 15 000 часов. Зарядка 6 часов, работа 8 часов; размер 160 × 160 × 213 мм."),
 ("Bahçe duvarı, set ve kolon başına takılan 50 W solar bahçe armatürü (HL-5180); duvara da monte edilebilir. Üstündeki güneş paneliyle şarj olur, elektrik hattı gerektirmez. 4000 lümen, 3200 K / 4000 K / 6500 K ve RGB ışık seçeneği, 60° ışık açısı, uzaktan kumanda, IP65 suya dayanıklılık ve 15.000 saat ömür. Şarj süresi 6 saat, çalışma süresi 8 saat; ölçü 160 × 160 × 213 mm.",
  "50 W solar garden light (HL-5180) for garden walls, ledges and pillar tops; it can also be wall-mounted. It charges from the solar panel on top, so no power line is needed. 4000 lumens, 3200 K / 4000 K / 6500 K and RGB light options, 60° beam angle, remote control, IP65 water resistance and a 15,000-hour lifetime. Charging time 6 hours, run time 8 hours; size 160 × 160 × 213 mm.",
  "50-W-Solar-Gartenleuchte (HL-5180) für Gartenmauern, Sockel und Pfeilerköpfe; auch zur Wandmontage. Sie lädt über das Solarmodul auf der Oberseite, eine Stromleitung ist nicht nötig. 4000 Lumen, Lichtoptionen 3200 K / 4000 K / 6500 K und RGB, 60° Abstrahlwinkel, Fernbedienung, IP65-Wasserschutz und 15.000 Stunden Lebensdauer. Ladezeit 6 Stunden, Leuchtdauer 8 Stunden; Maße 160 × 160 × 213 mm.",
  "Солнечный садовый светильник 50 Вт (HL-5180) для садовых оград, бордюров и верха колонн; можно крепить и на стену. Заряжается от панели сверху, электролиния не нужна. 4000 люмен, свет 3200 K / 4000 K / 6500 K и RGB, угол 60°, пульт ДУ, защита от воды IP65 и ресурс 15 000 часов. Зарядка 6 часов, работа 8 часов; размер 160 × 160 × 213 мм."),
 ("Güneş paneliyle şarj olup gece çalışan 200 W solar sokak armatürü (HL-5153): elektrik hattı çekmeden aydınlatma sağlar. SMD LED, 6500 K beyaz ışık, hareket sensörüyle otomatik yanma, sabit yanma zaman ayarı, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Armatür ölçüsü 188 × 586 mm. Bahçe, sokak, site, otopark ve fabrika aydınlatması için.",
  "200 W solar street light (HL-5153) that charges from its solar panel and works at night: light without running a power line. SMD LEDs, 6500 K white light, automatic switch-on by motion sensor, fixed-on timer, remote control, IP65 water resistance and a 30,000-hour lifetime. Luminaire size 188 × 586 mm. For gardens, streets, estates, car parks and factories.",
  "200-W-Solar-Straßenleuchte (HL-5153), die sich über ihr Solarmodul lädt und nachts leuchtet: Licht ohne Stromleitung. SMD-LEDs, 6500 K weißes Licht, automatisches Einschalten per Bewegungssensor, Zeitschaltung für Dauerlicht, Fernbedienung, IP65-Wasserschutz und 30.000 Stunden Lebensdauer. Leuchtenmaß 188 × 586 mm. Für Gärten, Straßen, Wohnanlagen, Parkplätze und Fabriken.",
  "Солнечный уличный светильник 200 Вт (HL-5153): заряжается от солнечной панели и светит ночью, без прокладки электролинии. SMD-светодиоды, белый свет 6500 K, автоматическое включение по датчику движения, таймер постоянного свечения, пульт ДУ, защита от воды IP65 и ресурс 30 000 часов. Размер светильника 188 × 586 мм. Для садов, улиц, жилых комплексов, парковок и заводов."),
 ("Geniş alanlar için 600 W solar sokak armatürü (HL-5157): ayrı güneş paneliyle şarj olur, elektrik hattı ve elektrik faturası gerektirmez. SMD LED, 6500 K beyaz ışık, radar hareket sensörü, sabit yanma zaman ayarı, uzaktan kumanda, IP65 suya dayanıklılık ve 30.000 saat ömür. Kutu bilgisine göre sensör modunda 24–36 saat, sabit yanmada 6–8 saat çalışır. Armatür ölçüsü 29,8 × 46,5 cm.",
  "600 W solar street light for large areas (HL-5157): it charges from a separate solar panel, so no power line and no electricity bill. SMD LEDs, 6500 K white light, radar motion sensor, fixed-on timer, remote control, IP65 water resistance and a 30,000-hour lifetime. According to the box it runs 24–36 hours in sensor mode and 6–8 hours in fixed-on mode. Luminaire size 29.8 × 46.5 cm.",
  "600-W-Solar-Straßenleuchte für große Flächen (HL-5157): lädt über ein separates Solarmodul, ohne Stromleitung und ohne Stromrechnung. SMD-LEDs, 6500 K weißes Licht, Radar-Bewegungssensor, Zeitschaltung für Dauerlicht, Fernbedienung, IP65-Wasserschutz und 30.000 Stunden Lebensdauer. Laut Verpackung 24–36 Stunden im Sensormodus und 6–8 Stunden im Dauerlicht. Leuchtenmaß 29,8 × 46,5 cm.",
  "Солнечный уличный светильник 600 Вт для больших территорий (HL-5157): заряжается от отдельной солнечной панели, без электролинии и счетов за электричество. SMD-светодиоды, белый свет 6500 K, радарный датчик движения, таймер постоянного свечения, пульт ДУ, защита от воды IP65 и ресурс 30 000 часов. По данным упаковки — 24–36 часов в режиме датчика и 6–8 часов при постоянном свечении. Размер светильника 29,8 × 46,5 см."),
 ("Güneş enerjili — elektrik hattı gerektirmez", "Solar powered — no power line needed", "Solarbetrieben — keine Stromleitung nötig", "На солнечной энергии — электролиния не нужна"),
 ("50 W · 4000 lümen · 60° ışık açısı", "50 W · 4000 lumens · 60° beam angle", "50 W · 4000 Lumen · 60° Abstrahlwinkel", "50 Вт · 4000 люмен · угол 60°"),
 ("3200 K / 4000 K / 6500 K + RGB ışık seçeneği", "3200 K / 4000 K / 6500 K + RGB light options", "Lichtoptionen 3200 K / 4000 K / 6500 K + RGB", "Свет 3200 K / 4000 K / 6500 K + RGB"),
 ("Uzaktan kumanda · duvar tipi montaj", "Remote control · wall mounting", "Fernbedienung · Wandmontage", "Пульт ДУ · настенный монтаж"),
 ("Uzaktan kumanda · set üstü / duvar tipi montaj", "Remote control · pillar-top / wall mounting", "Fernbedienung · Pfeiler- / Wandmontage", "Пульт ДУ · монтаж на столб / стену"),
 ("IP65 suya dayanıklı · 15.000 saat ömür", "IP65 water-resistant · 15,000-hour lifetime", "IP65 wassergeschützt · 15.000 Stunden Lebensdauer", "Защита IP65 · ресурс 15 000 часов"),
 ("Şarj 6 saat · çalışma 8 saat", "Charging 6 h · run time 8 h", "Laden 6 h · Leuchtdauer 8 h", "Зарядка 6 ч · работа 8 ч"),
 ("Hareket sensörü · sabit yanma zaman ayarı", "Motion sensor · fixed-on timer", "Bewegungssensor · Zeitschaltung für Dauerlicht", "Датчик движения · таймер постоянного свечения"),
 ("Armatür 188 × 586 mm", "Luminaire 188 × 586 mm", "Leuchte 188 × 586 mm", "Светильник 188 × 586 мм"),
 ("Ayrı güneş paneli — elektrik hattı gerektirmez", "Separate solar panel — no power line needed", "Separates Solarmodul — keine Stromleitung nötig", "Отдельная солнечная панель — электролиния не нужна"),
 ("Radar hareket sensörü · sabit yanma zaman ayarı", "Radar motion sensor · fixed-on timer", "Radar-Bewegungssensor · Zeitschaltung für Dauerlicht", "Радарный датчик движения · таймер постоянного свечения"),
 ("Sensör modunda 24–36 saat · sabit yanmada 6–8 saat", "24–36 h in sensor mode · 6–8 h fixed-on", "24–36 h im Sensormodus · 6–8 h Dauerlicht", "24–36 ч в режиме датчика · 6–8 ч постоянно"),
 ("Uzaktan kumanda · IP65 · 30.000 saat ömür", "Remote control · IP65 · 30,000-hour lifetime", "Fernbedienung · IP65 · 30.000 Stunden Lebensdauer", "Пульт ДУ · IP65 · ресурс 30 000 часов"),
 ("Armatür 29,8 × 46,5 cm", "Luminaire 29.8 × 46.5 cm", "Leuchte 29,8 × 46,5 cm", "Светильник 29,8 × 46,5 см"),
]
for row in CFG2:
    t(*row)

# 700 W bifacial panel (21 Eki 2026)
CFG3 = [
 ("🔆 700 W bifacial", "🔆 700 W bifacial", "🔆 700 W bifazial", "🔆 700 Вт двусторонняя"),
 ("☀️ Ön yüz 610 Wp", "☀️ Front side 610 Wp", "☀️ Vorderseite 610 Wp", "☀️ Лицевая сторона 610 Вт"),
 ("✂️ 144 yarım hücre", "✂️ 144 half-cut cells", "✂️ 144 Halbzellen", "✂️ 144 половинчатые ячейки"),
 ("Kargo kasalı elektrikli araçlar, çatı ve arazi sistemleri", "Cargo-bed electric vehicles, rooftop and ground systems", "Elektrofahrzeuge mit Ladefläche, Dach- und Freiflächenanlagen", "Электротранспорт с кузовом, крышные и наземные системы"),
 ("700 W Bifacial TOPCon Güneş Paneli", "700 W Bifacial TOPCon Solar Panel", "700 W Bifaziales TOPCon-Solarmodul", "Двусторонняя солнечная панель TOPCon 700 Вт"),
 ("144 yarım hücreli, N-type TOPCon teknolojili çift yüzlü (bifacial) güneş paneli. Ön yüz STC gücü 610 Wp; arka yüzden %15 ek kazançla 701,5 W'a ulaşır (%10'da 671 W, %20'de 732 W). Ön yüzde Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A, modül verimi %23,62. Ölçü 2278 × 1133 × 30 mm; 1500 V sistem gerilimi, 0~+5 W güç toleransı. Kargo kasalı motor güneş paketimizin panelidir; tek başına da satılır.",
  "Bifacial (double-sided) solar panel with 144 half-cut cells and N-type TOPCon technology. Front-side STC power is 610 Wp; with a 15% rear-side gain it reaches 701.5 W (671 W at 10%, 732 W at 20%). Front side: Voc 53.27 V · Vmp 44.51 V · Isc 14.34 A · Imp 13.71 A, module efficiency 23.62%. Size 2278 × 1133 × 30 mm; 1500 V system voltage, 0~+5 W power tolerance. It is the panel of our cargo-bed EV solar set and is also sold on its own.",
  "Bifaziales (beidseitiges) Solarmodul mit 144 Halbzellen und N-Type-TOPCon-Technologie. Vorderseitige STC-Leistung 610 Wp; mit 15 % Rückseitengewinn erreicht es 701,5 W (671 W bei 10 %, 732 W bei 20 %). Vorderseite: Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A, Modulwirkungsgrad 23,62 %. Maße 2278 × 1133 × 30 mm; 1500 V Systemspannung, 0~+5 W Leistungstoleranz. Modul unseres Solar-Sets für Lasten-Dreiräder, auch einzeln erhältlich.",
  "Двусторонняя (bifacial) солнечная панель со 144 половинчатыми ячейками по технологии N-type TOPCon. Мощность лицевой стороны по STC — 610 Вт; с приростом 15 % от тыльной стороны достигает 701,5 Вт (671 Вт при 10 %, 732 Вт при 20 %). Лицевая сторона: Voc 53,27 В · Vmp 44,51 В · Isc 14,34 А · Imp 13,71 А, КПД модуля 23,62 %. Размер 2278 × 1133 × 30 мм; напряжение системы 1500 В, допуск мощности 0~+5 Вт. Панель нашего комплекта для грузовых трициклов, продаётся и отдельно."),
 ("700 W bifacial · ön yüz 610 Wp + %15 arka yüz kazancı", "700 W bifacial · 610 Wp front + 15% rear-side gain", "700 W bifazial · 610 Wp Vorderseite + 15 % Rückseitengewinn", "700 Вт двусторонняя · 610 Вт лицевая + 15 % тыльная"),
 ("N-type TOPCon · 144 yarım hücre · modül verimi %23,62", "N-type TOPCon · 144 half-cut cells · module efficiency 23.62%", "N-Type-TOPCon · 144 Halbzellen · Modulwirkungsgrad 23,62 %", "N-type TOPCon · 144 половинчатые ячейки · КПД 23,62 %"),
 ("Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A", "Voc 53.27 V · Vmp 44.51 V · Isc 14.34 A · Imp 13.71 A", "Voc 53,27 V · Vmp 44,51 V · Isc 14,34 A · Imp 13,71 A", "Voc 53,27 В · Vmp 44,51 В · Isc 14,34 А · Imp 13,71 А"),
 ("2278 × 1133 × 30 mm · 1500 V · 0~+5 W tolerans", "2278 × 1133 × 30 mm · 1500 V · 0~+5 W tolerance", "2278 × 1133 × 30 mm · 1500 V · 0~+5 W Toleranz", "2278 × 1133 × 30 мм · 1500 В · допуск 0~+5 Вт"),
 ("Sıcaklık katsayısı Pmax −0,29 %/°C · çalışma −40…+85 °C", "Temperature coefficient Pmax −0.29 %/°C · operating −40…+85 °C", "Temperaturkoeffizient Pmax −0,29 %/°C · Betrieb −40…+85 °C", "Температурный коэффициент Pmax −0,29 %/°C · работа −40…+85 °C"),
 # kargo paketi
 ("🔆 700 W bifacial TOPCon panel", "🔆 700 W bifacial TOPCon panel", "🔆 700-W-Bifazial-TOPCon-Modul", "🔆 Двусторонняя панель TOPCon 700 Вт"),
 ("Kargo Kasalı Motor Güneş Paketi — 700 W", "Cargo-Bed E-Trike Solar Set — 700 W", "Solar-Set für Dreirad mit Ladefläche — 700 W", "Солнечный комплект для грузового трицикла — 700 Вт"),
]
for row in CFG3:
    t(*row)


# Lexron 1200 W güç istasyonu ve 160 W panel (13 Kas 2026)
CFG4 = [
 ("Lexron 1200 W Taşınabilir Güç İstasyonu", "Lexron 1200 W Portable Power Station", "Lexron 1200 W Tragbare Powerstation", "Портативная электростанция Lexron 1200 Вт"),
 ("Kamp, karavan, saha çalışması ve evde yedek güç", "Camping, caravans, fieldwork and home backup power", "Camping, Wohnmobil, Außeneinsatz und Notstrom zu Hause", "Кемпинг, автодом, работа в поле и резервное питание дома"),
 ("1152 Wh LiFePO₄ bataryalı, 1200 W saf sinüs AC çıkışlı taşınabilir güç istasyonu; tepe değeri 2400 W. AC prizlerin yanında USB, Type-C (PD 100 W) ve 12 V DC çıkışı vardır. 160 W güneş paneli bağlanabilir; panel ürüne dahil değildir, isteğe bağlı ayrıca satın alınır.",
  "Portable power station with a 1152 Wh LiFePO₄ battery and a 1200 W pure sine wave AC output; peak 2400 W. Besides the AC sockets it has USB, Type-C (PD 100 W) and a 12 V DC output. A 160 W solar panel can be connected; the panel is not included and can be bought separately as an option.",
  "Tragbare Powerstation mit 1152-Wh-LiFePO₄-Akku und 1200-W-AC-Ausgang mit reinem Sinus; Spitze 2400 W. Neben den AC-Steckdosen gibt es USB, Type-C (PD 100 W) und einen 12-V-DC-Ausgang. Ein 160-W-Solarmodul kann angeschlossen werden; das Modul ist nicht im Lieferumfang und optional separat erhältlich.",
  "Портативная электростанция с аккумулятором LiFePO₄ 1152 Вт·ч и выходом AC 1200 Вт (чистая синусоида); пик 2400 Вт. Кроме розеток AC есть USB, Type-C (PD 100 Вт) и выход 12 В DC. Можно подключить солнечную панель 160 Вт; панель в комплект не входит и приобретается отдельно по желанию."),
 ("⚡ 1200 W AC çıkış", "⚡ 1200 W AC output", "⚡ 1200 W AC-Ausgang", "⚡ Выход AC 1200 Вт"),
 ("🔋 1152 Wh LiFePO₄", "🔋 1152 Wh LiFePO₄", "🔋 1152 Wh LiFePO₄", "🔋 1152 Вт·ч LiFePO₄"),
 ("🔁 2000 çevrim", "🔁 2000 cycles", "🔁 2000 Zyklen", "🔁 2000 циклов"),
 ("1200 W saf sinüs AC çıkış · tepe 2400 W", "1200 W pure sine wave AC output · peak 2400 W", "1200 W AC-Ausgang mit reinem Sinus · Spitze 2400 W", "Выход AC 1200 Вт, чистая синусоида · пик 2400 Вт"),
 ("1152 Wh (19,2 V 60 Ah) LiFePO₄ batarya · 2000 çevrim", "1152 Wh (19.2 V 60 Ah) LiFePO₄ battery · 2000 cycles", "1152-Wh-LiFePO₄-Akku (19,2 V 60 Ah) · 2000 Zyklen", "Аккумулятор LiFePO₄ 1152 Вт·ч (19,2 В 60 А·ч) · 2000 циклов"),
 ("AC priz, USB, Type-C PD 100 W ve 12 V DC çıkışı", "AC sockets, USB, Type-C PD 100 W and a 12 V DC output", "AC-Steckdosen, USB, Type-C PD 100 W und 12-V-DC-Ausgang", "Розетки AC, USB, Type-C PD 100 Вт и выход 12 В DC"),
 ("160 W güneş paneli bağlanabilir (panel ayrıca satılır)", "A 160 W solar panel can be connected (panel sold separately)", "Ein 160-W-Solarmodul ist anschließbar (Modul separat erhältlich)", "Можно подключить солнечную панель 160 Вт (панель продаётся отдельно)"),
 ("160 W Güneş Paneli", "160 W Solar Panel", "160-W-Solarmodul", "Солнечная панель 160 Вт"),
 ("Lexron 1200 W güç istasyonu, karavan ve 12 V sistemler", "Lexron 1200 W power station, caravans and 12 V systems", "Lexron-1200-W-Powerstation, Wohnmobile und 12-V-Systeme", "Электростанция Lexron 1200 Вт, автодома и системы 12 В"),
 ("160 W güneş paneli: Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A, ölçü 1065 × 705 × 30 mm. Lexron 1200 W taşınabilir güç istasyonuna bağlanabilir; 12 V akülü sistemlerde ve karavanda da kullanılır.",
  "160 W solar panel: Voc 19.00 V · Vmp 16.5 V · Isc 10.63 A · Imp 9.7 A, dimensions 1065 × 705 × 30 mm. It can be connected to the Lexron 1200 W portable power station and is also used in 12 V battery systems and caravans.",
  "160-W-Solarmodul: Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A, Maße 1065 × 705 × 30 mm. Es lässt sich an die tragbare Lexron-1200-W-Powerstation anschließen und wird auch in 12-V-Batteriesystemen und Wohnmobilen verwendet.",
  "Солнечная панель 160 Вт: Voc 19,00 В · Vmp 16,5 В · Isc 10,63 А · Imp 9,7 А, размеры 1065 × 705 × 30 мм. Подключается к портативной электростанции Lexron 1200 Вт; используется также в системах 12 В и автодомах."),
 ("🔆 160 W", "🔆 160 W", "🔆 160 W", "🔆 160 Вт"),
 ("⚡ 19 V Voc", "⚡ 19 V Voc", "⚡ 19 V Voc", "⚡ Voc 19 В"),
 ("📏 1065 × 705 mm", "📏 1065 × 705 mm", "📏 1065 × 705 mm", "📏 1065 × 705 мм"),
 ("160 W · 16BB half-cut TOPCon hücre", "160 W · 16BB half-cut TOPCon cells", "160 W · 16BB-Half-Cut-TOPCon-Zellen", "160 Вт · ячейки TOPCon half-cut 16BB"),
 ("Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A", "Voc 19.00 V · Vmp 16.5 V · Isc 10.63 A · Imp 9.7 A", "Voc 19,00 V · Vmp 16,5 V · Isc 10,63 A · Imp 9,7 A", "Voc 19,00 В · Vmp 16,5 В · Isc 10,63 А · Imp 9,7 А"),
 ("1065 × 705 × 30 mm", "1065 × 705 × 30 mm", "1065 × 705 × 30 mm", "1065 × 705 × 30 мм"),
 ("Lexron 1200 W güç istasyonuna bağlanabilir", "Can be connected to the Lexron 1200 W power station", "An die Lexron-1200-W-Powerstation anschließbar", "Подключается к электростанции Lexron 1200 Вт"),
]
for row in CFG4:
    t(*row)

# ------------------------------------------------------------ ortak metinler
KAYNAK = {
 "kunye": t("Değerler üreticinin teknik künyesinden alınmıştır. Künyede olmayan bir değeri merak ediyorsanız bize yazın; üreticiden teyit edelim.",
            "Values are taken from the manufacturer's datasheet. If you need a value that isn't listed, write to us and we'll confirm it with the manufacturer.",
            "Die Werte stammen aus dem Datenblatt des Herstellers. Wenn Sie einen hier nicht aufgeführten Wert benötigen, schreiben Sie uns; wir klären ihn mit dem Hersteller.",
            "Значения взяты из паспорта производителя. Если нужного значения нет, напишите нам — уточним у производителя."),
 "yok": t("Bu ürünün üretici künyesi elimizde yok; güç, sınıf ve marka dışındaki değerler için bize yazın, üreticiden teyit edelim.",
          "We do not have the manufacturer's datasheet for this product; for values other than power, grade and brand, write to us and we'll confirm with the manufacturer.",
          "Das Herstellerdatenblatt liegt uns für dieses Produkt nicht vor; für Werte außer Leistung, Klasse und Marke schreiben Sie uns, wir klären sie mit dem Hersteller.",
          "Паспорта производителя на этот товар у нас нет; кроме мощности, класса и марки, значения уточните у нас — мы сверим их с производителем."),
 "aku": t("Değerler ürünün teknik bilgi sayfasından alınmıştır. Listede olmayan bir değer için bize yazın.",
          "Values are taken from the product's technical information sheet. For any value not listed, write to us.",
          "Die Werte stammen aus dem technischen Informationsblatt des Produkts. Für nicht aufgeführte Werte schreiben Sie uns.",
          "Значения взяты из технического описания изделия. Если нужного значения нет, напишите нам."),
 "guc": t("Değerler işletmenin ürün künyesinden ve tanıtım görsellerinden alınmıştır. Künyede olmayan değerler (ağırlık, şarj süresi, güneş girişi gerilim/akım aralığı) için bize yazın; üreticiden teyit edelim.",
          "Values are taken from the business's product datasheet and promotional images. For values that are not listed (weight, charging time, solar input voltage/current range), write to us and we'll confirm them with the manufacturer.",
          "Die Werte stammen aus dem Produktdatenblatt und den Werbebildern des Unternehmens. Für nicht aufgeführte Werte (Gewicht, Ladezeit, Spannungs-/Strombereich des Solareingangs) schreiben Sie uns; wir klären sie mit dem Hersteller.",
          "Значения взяты из паспорта изделия и рекламных изображений. Если нужного значения нет (вес, время зарядки, диапазон напряжения/тока солнечного входа), напишите нам — уточним у производителя."),
 "aks": t("Kablo kesiti stok durumuna göre 4 mm² veya 6 mm² gönderilir; bu sistemlerde ikisi de uygundur.",
          "The cable cross-section is 4 mm² or 6 mm² depending on stock; both suit these systems.",
          "Der Kabelquerschnitt ist je nach Lager 4 mm² oder 6 mm²; beide eignen sich für diese Anlagen.",
          "Сечение кабеля 4 мм² или 6 мм² в зависимости от наличия; для этих систем подходят оба."),
}
ROW = {
    "marka": "Marka", "model": "Model",
    "guc": t("Güç", "Power", "Leistung", "Мощность"),
    "hucre": t("Hücre", "Cells", "Zellen", "Ячейки"),
    "voc": k("Voc"), "vmp": k("Vmp"), "isc": k("Isc"), "imp": k("Imp"),
    "verim": t("Modül verimi", "Module efficiency", "Modulwirkungsgrad", "КПД модуля"),
    "olcu": t("Ölçü", "Dimensions", "Maße", "Размеры"),
    "agirlik": t("Ağırlık", "Weight", "Gewicht", "Вес"),
    "sistem": t("Maks. sistem gerilimi", "Max. system voltage", "Max. Systemspannung", "Макс. напряжение системы"),
    "dayanim": t("Mekanik dayanım", "Mechanical load", "Mechanische Belastbarkeit", "Механическая нагрузка"),
    "kutu": t("Bağlantı kutusu", "Junction box", "Anschlussdose", "Распределительная коробка"),
    "cam": t("Cam ve çerçeve", "Glass and frame", "Glas und Rahmen", "Стекло и рама"),
    "belge": t("Belgeler", "Certificates", "Zertifikate", "Сертификаты"),
    "garanti": t("Garanti", "Warranty", "Garantie", "Гарантия"),
    "sicaklik": t("Sıcaklık", "Temperature", "Temperatur", "Температура"),
    "sinif": t("Sınıf", "Grade", "Klasse", "Класс"),
    "sistemv": t("Kullanım", "Use", "Verwendung", "Применение"),
    "onguc": t("Ön yüz gücü (STC)", "Front-side power (STC)", "Vorderseitenleistung (STC)", "Мощность лицевой стороны (STC)"),
    "bifaz": t("Arka yüz kazancıyla güç", "Power with rear-side gain", "Leistung mit Rückseitengewinn", "Мощность с приростом от тыльной стороны"),
    "tolerans": t("Güç toleransı", "Power tolerance", "Leistungstoleranz", "Допуск мощности"),
    "sigorta": t("Maks. seri sigorta", "Max. series fuse", "Max. Reihensicherung", "Макс. последовательный предохранитель"),
    "diger": t("Diğer teknik değerler", "Other technical values", "Weitere technische Werte", "Другие технические параметры"),
}
SOR = t("Üretici künyesinden teyit edilir — bize yazın", "Confirmed from the manufacturer's datasheet — write to us",
        "Werden anhand des Herstellerdatenblatts bestätigt — schreiben Sie uns", "Уточняются по паспорту производителя — напишите нам")
DASH = k("—")
Q_KUR = (t("Kurulumu kim yapar, Antalya dışına gönderiyor musunuz?", "Who installs it, and do you ship outside Antalya?",
           "Wer installiert ihn, und liefern Sie auch außerhalb von Antalya?", "Кто выполняет монтаж и отправляете ли вы за пределы Анталии?"),
         t("Türkiye'nin her yerine kargo ile gönderiyoruz. Antalya bölgesinde isteğe bağlı yerinde kurulum yapıyoruz; diğer illerde bağlantıyı telefonla birlikte planlıyoruz.",
           "We ship anywhere in Türkiye. In the Antalya region we offer optional on-site installation; elsewhere we plan the wiring with you by phone.",
           "Wir versenden in die ganze Türkei. In der Region Antalya bieten wir optional die Montage vor Ort an; anderswo planen wir den Anschluss telefonisch mit Ihnen.",
           "Отправляем по всей Турции. В регионе Анталии возможен монтаж на месте; в других регионах планируем подключение вместе с вами по телефону."))
XS = {
    "kablo": t("Panel ile cihaz arasındaki bağlantı için.", "For the connection between panel and controller.", "Für die Verbindung zwischen Modul und Regler.", "Для соединения панели с контроллером."),
    "mc4": t("Panel kablosunu solar kabloya bağlamak için.", "To join the panel cable to the solar cable.", "Um das Modulkabel mit dem Solarkabel zu verbinden.", "Чтобы соединить кабель панели с солнечным кабелем."),
    "mppt100": t("100 V panel girişli MPPT; küçük ve orta sistemler.", "MPPT with 100 V panel input; small and medium systems.", "MPPT mit 100-V-Moduleingang; kleine und mittlere Anlagen.", "MPPT со входом панелей 100 В; малые и средние системы."),
    "mppt150": t("150 V panel girişli MPPT; 48 V'a kadar akü.", "MPPT with 150 V panel input; batteries up to 48 V.", "MPPT mit 150-V-Moduleingang; Batterien bis 48 V.", "MPPT со входом панелей 150 В; АКБ до 48 В."),
    "boost": t("Elektrikli araçlar için 24–72 V BOOST MPPT.", "24–72 V BOOST MPPT for electric vehicles.", "24–72-V-BOOST-MPPT für Elektrofahrzeuge.", "BOOST MPPT 24–72 В для электротранспорта."),
    "pwm": t("Küçük 12/24 V sistemler için ekonomik PWM.", "Economical PWM for small 12/24 V systems.", "Günstiger PWM für kleine 12/24-V-Anlagen.", "Экономичный ШИМ для небольших систем 12/24 В."),
    "titanx": t("48 V sistem için 5,22 kWh LiFePO₄ akü.", "5.22 kWh LiFePO₄ battery for a 48 V system.", "5,22-kWh-LiFePO₄-Akku für ein 48-V-System.", "Аккумулятор LiFePO₄ 5,22 кВт·ч для системы 48 В."),
    "station": t("1200 W güç istasyonu; bu panel ona bağlanabilir.", "A 1200 W power station; this panel can be connected to it.", "Eine 1200-W-Powerstation; dieses Modul lässt sich anschließen.", "Электростанция 1200 Вт; эту панель можно подключить."),
    "p160": t("Bu güç istasyonuna bağlanabilen 160 W panel; ayrıca satın alınır.", "The 160 W panel that can be connected to this power station; bought separately.", "Das 160-W-Modul, das sich an diese Powerstation anschließen lässt; separat erhältlich.", "Панель 160 Вт, которую можно подключить к этой электростанции; покупается отдельно."),
    "unv": t("Daha çok güç gerekiyorsa 2500 W / 2496 Wh güç istasyonu.", "A 2500 W / 2496 Wh power station if you need more power.", "Eine Powerstation mit 2500 W / 2496 Wh, wenn Sie mehr Leistung brauchen.", "Электростанция 2500 Вт / 2496 Вт·ч, если нужно больше мощности."),
    "p655": t("Büyük sistemler için yüksek güçlü panel.", "A high-power panel for large systems.", "Ein leistungsstarkes Modul für große Anlagen.", "Мощная панель для больших систем."),
    "p360": t("Orta boy panel; akülü sistemlerde ve çatıda kullanılır.", "A mid-size panel for battery systems and rooftops.", "Ein Modul mittlerer Größe für Batteriesysteme und Dächer.", "Панель среднего размера для систем с АКБ и крыш."),
    "mppt80": t("12–48 V akülerle 80 A MPPT.", "80 A MPPT for 12–48 V batteries.", "80-A-MPPT für 12–48-V-Batterien.", "MPPT 80 А для АКБ 12–48 В."),
}

# ------------------------------------------------------------ paneller
PANELS = [
    # id, dosya, güç, Voc (None = künye yok), ölçü, ağırlık
    ("panel-50w", "panel-50w.html", 50, None, None, None),
    ("panel-160w", "panel-160w.html", 160, 19.0, "1065 × 705 × 30 mm", None),
    ("panel-240w", "panel-240w.html", 240, 36.12, "1320 × 776 × 30 mm", "8 kg"),
    ("panel-360w", "panel-360w.html", 360, 42.56, "1660 × 1001 × 30 mm", "19,5 kg"),
    ("panel-460w", "panel-460w.html", 460, 51.90, "2095 × 1039 × 30 mm", "25 kg"),
    ("panel-arcelik-540w", "panel-arcelik-540w.html", 540, None, None, None),
    ("panel-lexron-655w", "panel-lexron-655w.html", 655, 50.34, "2382 × 1134 × 35 mm", "31 kg"),
    ("panel-700w", "panel-700w.html", 700, 53.27, "2278 × 1133 × 30 mm", None),   # Voc: ön yüz (610 Wp)
]
PANEL_SPECS = {
    "panel-50w": [("guc", "50 W"), ("hucre", "monokristal"), ("sistemv", "12 V"), ("diger", None)],
    # 160 W: işletmenin belgesi (13 Kas 2026). Ağırlık, verim, sigorta vb. belgede yok: yazılmaz.
    "panel-160w": [("guc", "160 W"), ("hucre", "16BB half"), ("voc", "19,00 V"), ("vmp", "16,5 V"), ("isc", "10,63 A"), ("imp", "9,7 A"),
                   ("olcu", "1065 × 705 × 30 mm"), ("agirlik", None)],
    "panel-240w": [("guc", "240 W"), ("hucre", "48"), ("voc", "36,12 V"), ("vmp", "30,23 V"), ("isc", "8,15 A"), ("imp", "7,94 A"),
                   ("sistem", "1500 V"), ("olcu", "1320 × 776 × 30 mm"), ("agirlik", "8 kg"), ("belge", "CE · IEC")],
    # 360 W: künye SLR-MP-360 (3 Kas 2026). Modül verimi künyede %22,80 yazıyor ama
    # ölçüden (360 W / 1,662 m²) %21,7 çıkıyor: tutarsız olduğu için YAZILMAZ.
    # Garanti süresi künyede yok: yazılmaz (site geneli commerce.warrantyDefault).
    # Hücre tipi: künye "60 Full Cells" der, ürün fotoğrafı yarım kesim gösterir:
    # çelişki olduğu için "yarım/tam" denmez, yalnız "60 hücre · Mono-PERC".
    "panel-360w": [("guc", "360 W"), ("hucre", "60 perc"), ("voc", "42,56 V"), ("vmp", "34,98 V"), ("isc", "11,37 A"), ("imp", "10,30 A"),
                   ("tolerans", "0~+5 W"), ("sistem", "1500 V"), ("sigorta", "30 A"), ("olcu", "1660 × 1001 × 30 mm"), ("agirlik", "19,5 kg"),
                   ("kutu", "IP68"), ("dayanim", "2400/5400/dolu"), ("sicaklik", "−0,29/700")],
    "panel-460w": [("guc", "460 W"), ("hucre", "144 yarım"), ("voc", "51,90 V"), ("vmp", "43,50 V"), ("isc", "10,84 A"), ("imp", "10,58 A"),
                   ("verim", "%23,42"), ("sistem", "1500 V"), ("olcu", "2095 × 1039 × 30 mm"), ("agirlik", "25 kg"),
                   ("kutu", "IP68"), ("dayanim", "2400/5400/dolu"), ("sicaklik", "−0,29")],
    "panel-arcelik-540w": [("guc", "540 W"), ("sinif", "A"), ("hucre", "monokristal"), ("diger", None)],
    "panel-lexron-655w": [("guc", "655 W"), ("hucre", "132 yarım TOPCon"), ("voc", "50,34 V"), ("vmp", "42,32 V"), ("isc", "16,53 A"), ("imp", "15,48 A"),
                          ("verim", "%24,25"), ("sistem", "1500 V"), ("olcu", "2382 × 1134 × 35 mm"), ("agirlik", "31 kg"),
                          ("kutu", "IP68"), ("cam", "3,2 mm"), ("dayanim", "2400/5400"), ("garanti", "12y/30y")],
    # 700 W: künyenin 610 W satırı (ön yüz STC) + bifacial kazanç satırları.
    "panel-700w": [("guc", "700bif"), ("onguc", "610 Wp"), ("bifaz", "bifaz"), ("hucre", "144 yarım TOPCon bif"),
                   ("voc", "53,27 V"), ("vmp", "44,51 V"), ("isc", "14,34 A"), ("imp", "13,71 A"),
                   ("verim", "%23,62"), ("tolerans", "0~+5 W"), ("sistem", "1500 V"), ("sigorta", "30 A"),
                   ("olcu", "2278 × 1133 × 30 mm"), ("sicaklik", "−0,29/700"), ("belge", "IEC 61215 · IEC 61730"),
                   ("garanti", "30y87"), ("agirlik", None)],
}
VAL = {
    "monokristal": t("Monokristal", "Monocrystalline", "Monokristallin", "Монокристалл"),
    "48": t("48 hücre", "48 cells", "48 Zellen", "48 ячеек"),
    "TOPCon monokristal": t("TOPCon monokristal", "TOPCon monocrystalline", "TOPCon monokristallin", "Монокристалл TOPCon"),
    "144 yarım": t("144 yarım hücre (half-cut), çoklu busbar", "144 half-cut cells, multi-busbar", "144 Halbzellen (Half-Cut), Multi-Busbar", "144 половинчатые ячейки (half-cut), multi-busbar"),
    "132 yarım TOPCon": t("132 yarım hücre, N-type TOPCon, 16 busbar", "132 half-cut cells, N-type TOPCon, 16 busbars", "132 Halbzellen, N-Type-TOPCon, 16 Busbars", "132 половинчатые ячейки, N-type TOPCon, 16 шин"),
    "60 perc": t("60 hücre, Mono-PERC", "60 cells, Mono-PERC", "60 Zellen, Mono-PERC", "60 ячеек, Mono-PERC"),
    "16BB half": t("16BB half-cut TOPCon hücre", "16BB half-cut TOPCon cells", "16BB-Half-Cut-TOPCon-Zellen", "Ячейки TOPCon half-cut 16BB"),
    "12 V": t("12 V akü şarjı", "12 V battery charging", "12-V-Batterieladung", "Зарядка АКБ 12 В"),
    "A": t("A sınıf", "Grade A", "Klasse A", "Класс A"),
    "12y/30y": t("12 yıl ürün · 30 yıl güç", "12-year product · 30-year power", "12 Jahre Produkt · 30 Jahre Leistung", "12 лет на изделие · 30 лет на мощность"),
    "IP68": t("IP68, 3 bypass diyot", "IP68, 3 bypass diodes", "IP68, 3 Bypass-Dioden", "IP68, 3 байпасных диода"),
    "2400/5400/dolu": t("2400 Pa rüzgâr · 5400 Pa kar · 25 mm dolu", "2400 Pa wind · 5400 Pa snow · 25 mm hail", "2400 Pa Wind · 5400 Pa Schnee · 25 mm Hagel", "Ветер 2400 Па · снег 5400 Па · град 25 мм"),
    "2400/5400": t("2400 Pa rüzgâr · 5400 Pa kar", "2400 Pa wind · 5400 Pa snow", "2400 Pa Wind · 5400 Pa Schnee", "Ветер 2400 Па · снег 5400 Па"),
    "3,2 mm": t("3,2 mm AR kaplamalı cam · 35 mm anotlu alüminyum", "3.2 mm AR-coated glass · 35 mm anodised aluminium", "3,2 mm AR-beschichtetes Glas · 35 mm eloxiertes Aluminium", "Стекло 3,2 мм с AR-покрытием · анодированный алюминий 35 мм"),
    "700bif": t("700 W (bifacial, %15 arka yüz kazancıyla)", "700 W (bifacial, with 15% rear-side gain)", "700 W (bifazial, mit 15 % Rückseitengewinn)", "700 Вт (двусторонняя, с приростом 15 % от тыльной стороны)"),
    "bifaz": t("%10: 671 W · %15: 701,5 W · %20: 732 W", "10%: 671 W · 15%: 701.5 W · 20%: 732 W", "10 %: 671 W · 15 %: 701,5 W · 20 %: 732 W", "10 %: 671 Вт · 15 %: 701,5 Вт · 20 %: 732 Вт"),
    "144 yarım TOPCon bif": t("144 yarım hücre, N-type TOPCon, çift yüzlü", "144 half-cut cells, N-type TOPCon, bifacial", "144 Halbzellen, N-Type-TOPCon, bifazial", "144 половинчатые ячейки, N-type TOPCon, двусторонняя"),
    "−0,29/700": t("Pmax −0,29 %/°C · Voc −0,25 %/°C · Isc +0,046 %/°C · NOCT 42 ± 2 °C · çalışma −40…+85 °C", "Pmax −0.29 %/°C · Voc −0.25 %/°C · Isc +0.046 %/°C · NOCT 42 ± 2 °C · operating −40…+85 °C", "Pmax −0,29 %/°C · Voc −0,25 %/°C · Isc +0,046 %/°C · NOCT 42 ± 2 °C · Betrieb −40…+85 °C", "Pmax −0,29 %/°C · Voc −0,25 %/°C · Isc +0,046 %/°C · NOCT 42 ± 2 °C · работа −40…+85 °C"),
    "30y87": t("30 yıl güç garantisi (30. yılda %87,4)", "30-year power warranty (87.4% in year 30)", "30 Jahre Leistungsgarantie (87,4 % im 30. Jahr)", "30 лет гарантии мощности (87,4 % на 30-й год)"),
    "−0,29": t("Pmax −0,29 %/°C · çalışma −40…+85 °C", "Pmax −0.29 %/°C · operating −40…+85 °C", "Pmax −0,29 %/°C · Betrieb −40…+85 °C", "Pmax −0,29 %/°C · работа −40…+85 °C"),
}


def pval(key, v):
    if v is None:
        return SOR
    if v in VAL:
        return VAL[v]
    return u(v)


def series(voc, limit):
    return max(0, math.floor(limit / (voc * 1.1)))


def panel_desc(name, fr, voc, olcu, kg):
    """Arama açıklaması (≤160): künye değeri + kullanım + kargo; sığan en dolu sürüm seçilir."""
    tail = "KDV dahil fiyat, Türkiye'nin her yerine kargo."
    spec = ""
    if voc and olcu:
        spec = "Voc %s V, %s mm%s. " % (("%g" % voc).replace(".", ","), " × ".join(olcu.replace(" mm", "").split(" × ")[:2]), (", " + kg) if kg else "")
    use = (fr if spec else fr[0].lower() + fr[1:]) + " için. "
    tails = (tail, "KDV dahil, tüm Türkiye'ye kargo.", "Tüm Türkiye'ye kargo.")
    for d in ["%s: %s%s%s" % (name, spec, use, x) for x in tails] + ["%s: %s%s" % (name, spec, tail), "%s: %s%s" % (name, use, tail)]:
        if len(d) <= 160:
            return d
    return "%s: %s" % (name, tail)


def panel_product(pk, pid, file, w, voc, olcu, kg):
    p = pk[pid]
    name = p["name"]
    lexron = pid.startswith("panel-lexron")
    big = w >= 400
    specs = [(ROW["marka"], k(p["brand"])) if p.get("brand") else None]
    specs = [s for s in specs if s]
    specs += [(ROW[a], pval(a, v)) for a, v in PANEL_SPECS[pid]]
    fr = p["for"]
    tr_ = lambda lang: BASE[lang].get(fr) or (H.REG[fr][["en", "de", "ru"].index(lang)] if fr in H.REG else fr)
    lead = t("%d W güneş paneli — %s." % (w, fr),
             "%d W solar panel — %s." % (w, tr_("en")),
             "%d-W-Solarmodul — %s." % (w, tr_("de")),
             "Солнечная панель %d Вт — %s." % (w, tr_("ru")))
    about = [p["desc"],
             t("Panel tek başına doğrudan aküye bağlanmaz: arada bir şarj kontrol cihazı (akülü sistem) ya da inverter (şebeke bağlantılı sistem) bulunur. Aşağıda bu panele uygun cihazları ve seri bağlama sınırlarını bulabilirsiniz.",
               "A panel is never connected straight to a battery: a charge controller (battery system) or an inverter (grid-tied system) sits in between. Below you'll find suitable devices for this panel and its series-wiring limits.",
               "Ein Modul wird nie direkt an eine Batterie angeschlossen: Dazwischen sitzt ein Laderegler (Batteriesystem) oder ein Wechselrichter (Netzanlage). Unten finden Sie passende Geräte für dieses Modul und die Grenzen der Reihenschaltung.",
               "Панель никогда не подключают напрямую к аккумулятору: между ними стоит контроллер заряда (система с АКБ) или инвертор (сетевая система). Ниже — подходящие устройства для этой панели и пределы последовательного соединения.")]
    # SSS
    faq = []
    if voc:
        n100, n150 = series(voc, 100), series(voc, 150)
        fit60 = voc * 1.1 < 60
        vs = ("%g" % voc).replace(".", ",")
        tr = "Panelin Voc değeri %s V. Soğukta Voc yükseldiği için %%10 pay bırakarak hesaplarsak: 100 V panel girişli MPPT cihazlara (ör. Havensis Solar-30AMPS) en fazla %d, 150 V girişli cihazlara (ör. Havensis Solar-60AMPS 150|60) en fazla %d panel seri bağlanır.%s Kesin dizilimi sipariş öncesi bizimle kontrol edin." % (
            vs, n100, n150, " Tek panel, elektrikli araç paketlerimizdeki BOOST MPPT'nin 15–60 V girişine de uyar." if fit60 else "")
        en = "The panel's Voc is %s V. Allowing 10%% for the rise of Voc in the cold: up to %d panels in series on MPPT controllers with a 100 V panel input (e.g. Havensis Solar-30AMPS), up to %d on 150 V inputs (e.g. Havensis Solar-60AMPS 150|60).%s Check the exact layout with us before ordering." % (
            ("%g" % voc), n100, n150, " A single panel also fits the 15–60 V input of the BOOST MPPT in our EV solar sets." if fit60 else "")
        de = "Die Voc des Moduls beträgt %s V. Mit 10 %% Reserve für den Anstieg der Voc bei Kälte: an MPPT-Reglern mit 100-V-Moduleingang (z. B. Havensis Solar-30AMPS) höchstens %d, an 150-V-Eingängen (z. B. Havensis Solar-60AMPS 150|60) höchstens %d Module in Reihe.%s Prüfen Sie den genauen Aufbau vor der Bestellung mit uns." % (
            vs, n100, n150, " Ein einzelnes Modul passt auch an den 15–60-V-Eingang des BOOST MPPT aus unseren E-Fahrzeug-Sets." if fit60 else "")
        ru = "Voc панели — %s В. С запасом 10 %% на рост Voc в холод: к MPPT-контроллерам со входом 100 В (например, Havensis Solar-30AMPS) последовательно не более %d, ко входам 150 В (например, Havensis Solar-60AMPS 150|60) — не более %d панелей.%s Точную схему согласуйте с нами до заказа." % (
            vs, n100, n150, " Одна панель подходит и ко входу 15–60 В контроллера BOOST MPPT из наших комплектов для электротранспорта." if fit60 else "")
        faq.append((t("Kaç panel seri bağlayabilirim?", "How many panels can I wire in series?", "Wie viele Module kann ich in Reihe schalten?", "Сколько панелей можно соединить последовательно?"),
                    t(tr, en, de, ru)))
    else:
        faq.append((t("Teknik künyesini alabilir miyim?", "Can I get the datasheet?", "Kann ich das Datenblatt bekommen?", "Можно получить паспорт?"),
                    t("Bu panelin ayrıntılı künyesi sitede yok. WhatsApp'tan yazın; Voc, Isc, ölçü ve ağırlık gibi değerleri üreticiden teyit edip iletelim.",
                      "This panel's detailed datasheet is not on the site. Write to us on WhatsApp and we'll confirm values such as Voc, Isc, dimensions and weight with the manufacturer.",
                      "Das ausführliche Datenblatt dieses Moduls steht nicht auf der Website. Schreiben Sie uns per WhatsApp; wir klären Werte wie Voc, Isc, Maße und Gewicht mit dem Hersteller.",
                      "Подробного паспорта этой панели на сайте нет. Напишите нам в WhatsApp — уточним у производителя Voc, Isc, размеры и вес.")))
    faq.append((t("Paneli doğrudan aküye bağlayabilir miyim?", "Can I connect the panel straight to a battery?", "Kann ich das Modul direkt an eine Batterie anschließen?", "Можно ли подключить панель прямо к аккумулятору?"),
                t("Hayır. Panel ile akü arasında mutlaka bir şarj kontrol cihazı bulunur; aksi hâlde akü aşırı şarj olur. Panel gerilimi akü geriliminin çok üstündeyse MPPT, yakınsa PWM cihaz seçin.",
                  "No. There must always be a charge controller between the panel and the battery; otherwise the battery gets overcharged. If the panel voltage is well above the battery voltage choose MPPT, if it is close choose PWM.",
                  "Nein. Zwischen Modul und Batterie gehört immer ein Laderegler, sonst wird die Batterie überladen. Liegt die Modulspannung deutlich über der Batteriespannung, wählen Sie MPPT, liegt sie nahe daran, PWM.",
                  "Нет. Между панелью и аккумулятором обязательно ставится контроллер заряда, иначе аккумулятор перезарядится. Если напряжение панели намного выше напряжения АКБ — выбирайте MPPT, если близко — ШИМ.")))
    if big:
        faq.append((t("Büyük paneller nasıl gönderiliyor?", "How are large panels shipped?", "Wie werden große Module versandt?", "Как отправляются большие панели?"),
                    t("Büyük paneller kırılmaya karşı korumalı paketle kargo ya da ambarla gönderilir. Teslim alırken paketi görevli önünde kontrol edin; hasarlı üründe tüm masraflar bize aittir. Palet bazında toptan sevkiyat için bize yazın.",
                      "Large panels are shipped by courier or freight in breakage-protected packaging. Check the package in front of the courier on delivery; for damaged goods all costs are ours. For wholesale shipment by the pallet, write to us.",
                      "Große Module werden bruchsicher verpackt per Paketdienst oder Spedition versandt. Prüfen Sie das Paket bei der Übergabe vor dem Zusteller; bei beschädigter Ware tragen wir alle Kosten. Für palettenweise Großhandelslieferungen schreiben Sie uns.",
                      "Большие панели отправляются курьером или грузовой службой в упаковке, защищающей от поломки. При получении проверьте посылку при курьере; при повреждении все расходы несём мы. Об оптовых поставках паллетами — напишите нам.")))
    faq.append(Q_KUR)
    others = [x for x in PANELS]
    rows = []
    for oid, ofile, ow, ovoc, oolcu, okg in others:
        rows.append((oid, ofile, [pk[oid]["name"], u("%d W" % ow),
                                  u(("%g V" % ovoc).replace(".", ",")) if ovoc else DASH, u(oolcu) if oolcu else DASH, u(okg) if okg else DASH]))
    xs = ([("lexron-guc-1200w", XS["station"]), ("lexron-pwm-20a", XS["pwm"]), ("lexron-mppt-20a", XS["mppt100"]), ("kablo-solar-5m", XS["kablo"])] if pid == "panel-160w" else
          [("havensis-s60amps150", XS["mppt150"]), ("lexron-mppt-80a-hv", XS["mppt80"]), ("kablo-solar-5m", XS["kablo"]), ("mc4-set", XS["mc4"])] if big else
          ([("lexron-pwm-20a", XS["pwm"]), ("lexron-mppt-20a", XS["mppt100"]), ("kablo-solar-5m", XS["kablo"]), ("mc4-set", XS["mc4"])] if w <= 50 else
           [("havensis-s30amps", XS["mppt100"]), ("boost-mppt", XS["boost"]), ("kablo-solar-5m", XS["kablo"]), ("mc4-set", XS["mc4"])]))
    return {
        "id": pid, "file": file, "kaynak": KAYNAK["kunye" if voc else "yok"],
        # Başlık: arama niyeti "… fiyatı" (≤60 karakter; uzarsa marka kısalır). Açıklama: künye
        # değeri varsa Voc/ölçü/ağırlık + kullanım; fiyat rakamı YAZILMAZ (kura göre değişir).
        "title": next(x for x in ("%s Fiyatı | GESPA Enerji" % name, "%s Fiyatı | GESPA" % name, "%s | GESPA" % name) if len(x) <= 60 or x.endswith("| GESPA") and "Fiyatı" not in x),
        "desc": panel_desc(name, p["for"], voc, olcu, kg),
        "alt": t("%s — ürün fotoğrafı" % name, "%s — product photo" % name, "%s — Produktfoto" % name, "%s — фото товара" % name),
        "kicker": t("🔆 Güneş Paneli", "🔆 Solar Panel", "🔆 Solarmodul", "🔆 Солнечная панель"),
        "lead": lead,
        "info": [("🔌", t("Şarj kontrol cihazı ve kablo ürüne dahil değildir.", "Charge controller and cables are not included.",
                          "Laderegler und Kabel sind nicht im Lieferumfang enthalten.", "Контроллер заряда и кабели в комплект не входят."))],
        "chips": p["chips"], "about": about, "specs": specs,
        "gloss": (t("Voc, Isc ve monokristal nedir?", "What do Voc, Isc and monocrystalline mean?", "Was bedeuten Voc, Isc und monokristallin?", "Что такое Voc, Isc и монокристалл?"), "sozluk.html#voc-isc"),
        "use": [
            ("🏡", t("Akülü (off-grid) sistemler", "Battery (off-grid) systems", "Batteriesysteme (Insel)", "Системы с АКБ (автономные)"),
             t("Şarj kontrol cihazı ve aküyle bağ evi, karavan ve kulübe.", "Country houses, caravans and cabins with a charge controller and battery.", "Ferienhäuser, Wohnmobile und Hütten mit Laderegler und Batterie.", "Дачи, автодома и домики с контроллером заряда и АКБ.")),
            ("🏭", t("Çatı ve arazi GES", "Rooftop and ground PV", "Dach- und Freiflächen-PV", "Крышные и наземные СЭС"),
             t("İnverterle şebekeye bağlı sistemler.", "Grid-tied systems with an inverter.", "Netzgekoppelte Anlagen mit Wechselrichter.", "Сетевые системы с инвертором.")),
            ("🛺", t("Elektrikli araçlar", "Electric vehicles", "Elektrofahrzeuge", "Электротранспорт"),
             t("BOOST MPPT ile triportör ve golf aracı şarjı.", "Charging e-trikes and golf carts with BOOST MPPT.", "Laden von E-Dreirädern und Golfcarts mit BOOST MPPT.", "Зарядка трициклов и гольф-каров через BOOST MPPT.")),
            ("🌱", t("Tarım ve sulama", "Farming and irrigation", "Landwirtschaft und Bewässerung", "Сельское хозяйство и полив"),
             t("Pompa ve tarla sistemleri.", "Pumps and field systems.", "Pumpen und Feldanlagen.", "Насосы и полевые системы.")),
        ],
        "use_p": t("Panel; akülü, şebeke bağlantılı ve araç üstü sistemlerin enerji kaynağıdır.",
                   "The panel is the energy source of battery, grid-tied and vehicle-mounted systems.",
                   "Das Modul ist die Energiequelle von Batterie-, Netz- und Fahrzeuganlagen.",
                   "Панель — источник энергии для систем с АКБ, сетевых и установленных на транспорте."),
        "how_p": t("Panel şarj kontrol cihazına (akülü sistem) ya da inverterin panel girişine (şebeke bağlantılı sistem) bağlanır.",
                   "The panel connects to a charge controller (battery system) or to an inverter's panel input (grid-tied system).",
                   "Das Modul wird an einen Laderegler (Batteriesystem) oder an den Moduleingang eines Wechselrichters (Netzanlage) angeschlossen.",
                   "Панель подключается к контроллеру заряда (система с АКБ) или ко входу панелей инвертора (сетевая система)."),
        "flow": [("☀️", t("Güneş paneli", "Solar panel", "Solarmodul", "Солнечная панель"), u("%d W" % w)),
                 ("🔗", k("MC4"), t("solar kablo", "solar cable", "Solarkabel", "солнечный кабель")),
                 ("📟", t("Şarj kontrol / inverter", "Charge controller / inverter", "Laderegler / Wechselrichter", "Контроллер / инвертор"), t("MPPT · PWM", "MPPT · PWM", "MPPT · PWM", "MPPT · ШИМ")),
                 ("🔋", t("Akü / şebeke", "Battery / grid", "Batterie / Netz", "АКБ / сеть"), t("sisteme göre", "by system", "je nach Anlage", "по системе"))],
        "flow_here": 0, "flow_notes": [],
        "steps": [
            (t("Konum seçin", "Choose the spot", "Den Standort wählen", "Выберите место"),
             t("Güneye bakan, gün boyu gölge düşmeyen bir yer seçin; kısmi gölge bile üretimi belirgin düşürür.",
               "Choose a south-facing spot without shade all day; even partial shade noticeably cuts output.",
               "Wählen Sie einen nach Süden ausgerichteten, ganztägig schattenfreien Ort; schon Teilschatten senkt den Ertrag deutlich.",
               "Выберите место с южной ориентацией без тени в течение дня; даже частичная тень заметно снижает выработку.")),
            (t("Sabitleyin", "Fix it in place", "Befestigen", "Закрепите"),
             t("Paneli çerçevesindeki montaj deliklerinden uygun bir konstrüksiyona sabitleyin; camdan ya da bağlantı kutusundan yük bindirmeyin.",
               "Fix the panel to a suitable mounting structure through the holes in its frame; never put load on the glass or the junction box.",
               "Befestigen Sie das Modul über die Montagelöcher im Rahmen an einer geeigneten Unterkonstruktion; belasten Sie nie das Glas oder die Anschlussdose.",
               "Крепите панель к подходящей конструкции через монтажные отверстия рамы; не нагружайте стекло и распределительную коробку.")),
            (t("Bağlayın", "Connect it", "Anschließen", "Подключите"),
             t("MC4 konnektörlerle solar kabloya bağlayın; seri bağlarken panellerin Voc toplamı cihazın panel giriş sınırını aşmasın.",
               "Connect to the solar cable with MC4 connectors; in series wiring, the sum of the panels' Voc must not exceed the device's panel input limit.",
               "Schließen Sie es mit MC4-Steckern an das Solarkabel an; bei Reihenschaltung darf die Summe der Voc die Eingangsgrenze des Geräts nicht überschreiten.",
               "Подключите к солнечному кабелю разъёмами MC4; при последовательном соединении сумма Voc панелей не должна превышать предел входа устройства.")),
        ],
        "tips": [
            t("Paneli tozdan ve yapraktan arındırın; kirli cam üretimi düşürür.", "Keep the panel free of dust and leaves; dirty glass lowers output.",
              "Halten Sie das Modul frei von Staub und Laub; verschmutztes Glas senkt den Ertrag.", "Очищайте панель от пыли и листьев: грязное стекло снижает выработку."),
            t("Kışın −10 °C'nin altına düşen bölgelerde seri dizilimi bizimle kontrol edin; Voc soğukta yükselir.", "In areas that drop below −10 °C in winter, check the series layout with us; Voc rises in the cold.",
              "In Gegenden, in denen es im Winter unter −10 °C geht, prüfen Sie den Reihenaufbau mit uns; Voc steigt bei Kälte.", "В районах, где зимой ниже −10 °C, согласуйте последовательную схему с нами: в холод Voc растёт."),
        ],
        "cmp": {"p": t("Mağazamızdaki tüm paneller; tire (—) olan değerin künyesi elimizde yok.",
                       "All panels in our shop; a dash (—) means we do not have that value's datasheet.",
                       "Alle Module in unserem Shop; ein Strich (—) bedeutet, dass uns der Wert nicht vorliegt.",
                       "Все панели нашего магазина; прочерк (—) означает, что паспорта этого значения у нас нет."),
                "heads": [t("Model", "Model", "Modell", "Модель"), t("Güç", "Power", "Leistung", "Мощность"), k("Voc"),
                          t("Ölçü", "Dimensions", "Maße", "Размеры"), t("Ağırlık", "Weight", "Gewicht", "Вес")],
                "rows": rows,
                "tips": [t("Araç çatısı ve dar alan için 240–460 W panellere bakın.", "For vehicle roofs and tight spaces, look at the 240–460 W panels.",
                           "Für Fahrzeugdächer und wenig Platz sehen Sie sich die 240–460-W-Module an.", "Для крыш транспорта и ограниченного места — панели 240–460 Вт."),
                         t("Çatı ve arazi sistemlerinde 540–655 W paneller watt başına daha ekonomiktir.", "For rooftop and ground systems the 540–655 W panels are more economical per watt.",
                           "Für Dach- und Freiflächenanlagen sind die 540–655-W-Module pro Watt günstiger.", "Для крышных и наземных систем панели 540–655 Вт выгоднее в пересчёте на ватт.")]},
        "xsell": xs, "faq": faq,
        "note": (t("Sisteminizi birlikte kuralım", "Let's build your system together", "Lassen Sie uns Ihre Anlage gemeinsam planen", "Соберём систему вместе"),
                 t("Kaç panel, hangi akü ve inverter gerektiğini Sistem Kurucu ile birkaç adımda görün.",
                   "See how many panels, which battery and which inverter you need in a few steps with the System Builder.",
                   "Sehen Sie mit dem System-Konfigurator in wenigen Schritten, wie viele Module und welche Batterie und welcher Wechselrichter nötig sind.",
                   "Узнайте за несколько шагов в конструкторе систем, сколько панелей, какой аккумулятор и инвертор нужны."),
                 "sistem-kur.html",
                 t("Sistem Kurucu'yu açın →", "Open the System Builder →", "System-Konfigurator öffnen →", "Открыть конструктор систем →")),
        "cta": t("Paneli bugün sipariş edin", "Order the panel today", "Bestellen Sie das Modul noch heute", "Закажите панель сегодня"),
    }


# ------------------------------------------------------------ TitanX akü
def titanx(pk):
    pid = "aku-titanx-51v-102ah"
    p = pk[pid]
    sp = [
        (ROW["marka"], k("TitanX")),
        (t("Nominal gerilim", "Nominal voltage", "Nennspannung", "Номинальное напряжение"), u("51,2 V")),
        (t("Kapasite", "Capacity", "Kapazität", "Ёмкость"), u("102 Ah")),
        (t("Enerji", "Energy", "Energie", "Энергия"), t("5,22 kWh", "5.22 kWh", "5,22 kWh", "5,22 кВт·ч")),
        (t("Kimya / hücre", "Chemistry / cells", "Chemie / Zellen", "Химия / ячейки"), t("LiFePO₄ · 16S1P prizmatik", "LiFePO₄ · 16S1P prismatic", "LiFePO₄ · 16S1P prismatisch", "LiFePO₄ · 16S1P призматические")),
        (t("Maks. şarj gerilimi", "Max. charging voltage", "Max. Ladespannung", "Макс. напряжение заряда"), u("58,4 V")),
        (t("Deşarj kesme gerilimi", "Discharge cut-off voltage", "Entladeschlussspannung", "Напряжение отсечки разряда"), u("40 V")),
        (t("Sürekli / tepe deşarj", "Continuous / peak discharge", "Dauer- / Spitzenentladung", "Длительный / пиковый разряд"), t("100 A / 150 A (5 sn)", "100 A / 150 A (5 s)", "100 A / 150 A (5 s)", "100 А / 150 А (5 с)")),
        (t("Maks. şarj akımı", "Max. charging current", "Max. Ladestrom", "Макс. ток заряда"), u("100 A")),
        (t("Çevrim ömrü", "Cycle life", "Zyklenlebensdauer", "Ресурс циклов"), t("6000+ (%80 DoD, 25 °C)", "6000+ (80% DoD, 25 °C)", "6000+ (80 % DoD, 25 °C)", "6000+ (80 % DoD, 25 °C)")),
        (k("BMS"), t("Dahili akıllı BMS", "Built-in smart BMS", "Integriertes intelligentes BMS", "Встроенная умная BMS")),
        (t("Haberleşme", "Communication", "Kommunikation", "Связь"), t("CAN / RS485 · Bluetooth veya WiFi", "CAN / RS485 · Bluetooth or WiFi", "CAN / RS485 · Bluetooth oder WLAN", "CAN / RS485 · Bluetooth или WiFi")),
        (t("Paralel bağlantı", "Parallel connection", "Parallelschaltung", "Параллельное подключение"), t("16 adede kadar", "Up to 16 units", "Bis zu 16 Einheiten", "До 16 модулей")),
        (t("Çalışma sıcaklığı", "Operating temperature", "Betriebstemperatur", "Рабочая температура"), t("Şarj 0~50 °C · deşarj −20~60 °C", "Charge 0~50 °C · discharge −20~60 °C", "Laden 0~50 °C · Entladen −20~60 °C", "Заряд 0~50 °C · разряд −20~60 °C")),
        (ROW["olcu"], u("560 × 150 × 380 mm")), (ROW["agirlik"], u("37 kg")),
        (t("Koruma sınıfı / terminal", "Protection / terminals", "Schutzart / Anschlüsse", "Защита / клеммы"), t("IP20 · M8 terminal", "IP20 · M8 terminals", "IP20 · M8-Anschlüsse", "IP20 · клеммы M8")),
        (ROW["garanti"], t("2 yıl", "2 years", "2 Jahre", "2 года")),
    ]
    faq = [
        (t("Hangi inverterle çalışır?", "Which inverters does it work with?", "Mit welchen Wechselrichtern arbeitet er?", "С какими инверторами работает?"),
         t("48 V akü girişli inverterlerle çalışır. CAN / RS485 haberleşmesi olan inverterlerde akü bilgisi inverterle paylaşılır; inverterinizin modelini bize yazın, uyumu sipariş öncesi kontrol edelim.",
           "It works with inverters that have a 48 V battery input. With inverters that support CAN / RS485, battery data is shared with the inverter; send us your inverter model and we'll check compatibility before you order.",
           "Er arbeitet mit Wechselrichtern mit 48-V-Batterieeingang. Bei Wechselrichtern mit CAN / RS485 werden die Batteriedaten geteilt; schicken Sie uns Ihr Wechselrichtermodell, wir prüfen die Kompatibilität vor der Bestellung.",
           "Работает с инверторами с входом АКБ 48 В. Если инвертор поддерживает CAN / RS485, данные аккумулятора передаются инвертору; пришлите модель инвертора — проверим совместимость до заказа.")),
        (t("Kapasiteyi artırabilir miyim?", "Can I add capacity later?", "Kann ich die Kapazität erweitern?", "Можно ли увеличить ёмкость?"),
         t("Evet, 16 adede kadar paralel bağlanabilir. Her akü 5,22 kWh eklediği için örneğin 2 akü yaklaşık 10,4 kWh, 4 akü yaklaşık 20,9 kWh depolar.",
           "Yes, up to 16 units can be connected in parallel. Each battery adds 5.22 kWh, so for example 2 batteries store about 10.4 kWh and 4 batteries about 20.9 kWh.",
           "Ja, bis zu 16 Einheiten lassen sich parallel schalten. Jede Batterie bringt 5,22 kWh, also speichern z. B. 2 Batterien etwa 10,4 kWh und 4 Batterien etwa 20,9 kWh.",
           "Да, параллельно можно подключить до 16 модулей. Каждый добавляет 5,22 кВт·ч: например, 2 аккумулятора — около 10,4 кВт·ч, 4 — около 20,9 кВт·ч.")),
        (t("Şarj cihazımı nasıl ayarlamalıyım?", "How should I set my charger?", "Wie stelle ich mein Ladegerät ein?", "Как настроить зарядное устройство?"),
         t("Maksimum şarj gerilimi 58,4 V, deşarj kesme gerilimi 40 V, maksimum şarj akımı 100 A'dir. Şarj kontrol cihazınızı ya da inverterinizi bu değerlerin içinde kalacak şekilde ayarlayın.",
           "The maximum charging voltage is 58.4 V, the discharge cut-off voltage 40 V and the maximum charging current 100 A. Set your charge controller or inverter to stay within these values.",
           "Die maximale Ladespannung beträgt 58,4 V, die Entladeschlussspannung 40 V und der maximale Ladestrom 100 A. Stellen Sie Laderegler oder Wechselrichter so ein, dass diese Werte eingehalten werden.",
           "Максимальное напряжение заряда — 58,4 В, напряжение отсечки разряда — 40 В, максимальный ток заряда — 100 А. Настройте контроллер или инвертор в этих пределах.")),
        (t("Nereye yerleştirilmeli?", "Where should it be installed?", "Wo sollte er aufgestellt werden?", "Где его устанавливать?"),
         t("Kuru, havadar ve kapalı bir yere yerleştirin; koruma sınıfı IP20'dir, açık havaya uygun değildir. Şarj 0~50 °C aralığında yapılmalıdır.",
           "Install it in a dry, ventilated indoor place; its protection class is IP20, so it is not suitable for outdoors. Charging must take place between 0 and 50 °C.",
           "Stellen Sie ihn an einem trockenen, belüfteten Ort im Innenbereich auf; die Schutzart ist IP20, für draußen ist er nicht geeignet. Geladen werden darf zwischen 0 und 50 °C.",
           "Устанавливайте в сухом проветриваемом помещении: класс защиты IP20, на улице использовать нельзя. Заряжать — при 0~50 °C.")),
        Q_KUR,
    ]
    return {
        "id": pid, "file": "aku-titanx-51v-102ah.html", "kaynak": KAYNAK["aku"],
        "title": "%s | GESPA Enerji" % p["name"],
        "desc": "TitanX 51,2 V 102 Ah (5,22 kWh) LiFePO₄ enerji depolama aküsü: dahili BMS, 6000+ çevrim, CAN/RS485, 16 adede kadar paralel. Türkiye'nin her yerine kargo.",
        "alt": t("%s — ürün fotoğrafı" % p["name"], "%s — product photo" % p["name"], "%s — Produktfoto" % p["name"], "%s — фото товара" % p["name"]),
        "kicker": t("🔋 Enerji Depolama", "🔋 Energy Storage", "🔋 Energiespeicher", "🔋 Накопитель энергии"),
        "lead": t("51,2 V 102 Ah LiFePO₄ akü: ev ve iş yerinde güneş enerjisini depolar, kesintide yedek güç sağlar. 16 adede kadar paralel bağlanarak büyütülebilir.",
                  "51.2 V 102 Ah LiFePO₄ battery: stores solar energy at home and at work and provides backup power during outages. Expandable with up to 16 units in parallel.",
                  "51,2 V 102 Ah LiFePO₄-Akku: speichert Solarenergie zu Hause und im Betrieb und liefert bei Ausfällen Notstrom. Erweiterbar mit bis zu 16 Einheiten parallel.",
                  "Аккумулятор LiFePO₄ 51,2 В 102 А·ч: накапливает солнечную энергию дома и на работе, даёт резервное питание при отключениях. Расширяется до 16 модулей параллельно."),
        "info": [("🏷️", t("Marka: TitanX", "Brand: TitanX", "Marke: TitanX", "Марка: TitanX")), ("🛡️", t("2 yıl garanti", "2-year warranty", "2 Jahre Garantie", "Гарантия 2 года"))],
        "chips": p["chips"],
        "about": [p["desc"],
                  t("LiFePO₄ (lityum demir fosfat) kimyası uzun çevrim ömrü ve yüksek güvenlik sunar; dahili BMS hücreleri dengeler ve aküyü aşırı şarj, aşırı deşarj, aşırı akım, kısa devre ve sıcaklığa karşı korur.",
                    "LiFePO₄ (lithium iron phosphate) chemistry offers long cycle life and high safety; the built-in BMS balances the cells and protects the battery against overcharge, over-discharge, overcurrent, short circuit and temperature.",
                    "Die LiFePO₄-Chemie (Lithium-Eisenphosphat) bietet lange Zyklenlebensdauer und hohe Sicherheit; das integrierte BMS gleicht die Zellen aus und schützt vor Über- und Tiefentladung, Überstrom, Kurzschluss und Temperatur.",
                    "Химия LiFePO₄ (литий-железо-фосфат) даёт большой ресурс и высокую безопасность; встроенная BMS балансирует ячейки и защищает от перезаряда, переразряда, перегрузки по току, КЗ и перегрева.")],
        "specs": sp,
        "gloss": (t("LiFePO₄, BMS ve DoD nedir?", "What do LiFePO₄, BMS and DoD mean?", "Was bedeuten LiFePO₄, BMS und DoD?", "Что такое LiFePO₄, BMS и DoD?"), "sozluk.html#lifepo4"),
        "use": [
            ("🏠", t("Ev enerji depolama", "Home energy storage", "Heimspeicher", "Домашнее хранение энергии"),
             t("Gündüz üretilen güneş enerjisini akşam kullanmak için.", "To use daytime solar energy in the evening.", "Um tagsüber erzeugte Solarenergie abends zu nutzen.", "Чтобы использовать дневную солнечную энергию вечером.")),
            ("🏢", t("İş yeri ve UPS", "Business and UPS", "Betrieb und USV", "Бизнес и ИБП"),
             t("Kesintide kesintisiz güç ve yedek enerji.", "Uninterrupted and backup power during outages.", "Unterbrechungsfreie und Notstromversorgung bei Ausfällen.", "Бесперебойное и резервное питание при отключениях.")),
            ("🏡", t("Off-grid sistemler", "Off-grid systems", "Inselanlagen", "Автономные системы"),
             t("Şebekenin olmadığı bağ evi, çiftlik ve tesis.", "Country houses, farms and sites without grid.", "Ferienhäuser, Höfe und Anlagen ohne Netz.", "Дачи, фермы и объекты без сети.")),
            ("🚐", t("Karavan ve tekne", "Caravans and boats", "Wohnmobile und Boote", "Автодома и лодки"),
             t("48 V sistemli karavan, tekne ve iş makineleri.", "Caravans, boats and machines with a 48 V system.", "Wohnmobile, Boote und Maschinen mit 48-V-System.", "Автодома, лодки и техника с системой 48 В.")),
        ],
        "use_p": t("Güneş sisteminin enerjisini depolar, ihtiyaç anında geri verir.", "Stores the solar system's energy and returns it when needed.",
                   "Speichert die Energie der Solaranlage und gibt sie bei Bedarf zurück.", "Накапливает энергию солнечной системы и отдаёт её по необходимости."),
        "how_p": t("Akü, şarj kontrol cihazı ya da hibrit inverter üzerinden şarj olur; inverter yükleri doğrudan aküden besler.",
                   "The battery is charged via a charge controller or a hybrid inverter; the inverter feeds the loads directly from the battery.",
                   "Der Akku wird über einen Laderegler oder Hybridwechselrichter geladen; der Wechselrichter versorgt die Verbraucher direkt aus dem Akku.",
                   "Аккумулятор заряжается через контроллер заряда или гибридный инвертор; инвертор питает нагрузки напрямую от аккумулятора."),
        "flow": [("☀️", t("Güneş paneli", "Solar panel", "Solarmodul", "Солнечная панель"), t("DC gerilim", "DC voltage", "DC-Spannung", "напряжение DC")),
                 ("📟", t("Şarj kontrol / hibrit inverter", "Charge controller / hybrid inverter", "Laderegler / Hybridwechselrichter", "Контроллер / гибридный инвертор"), u("48 V")),
                 ("🔋", k("TitanX"), u("51,2 V")),
                 ("🔌", t("Ev ve iş yeri yükleri", "Home and business loads", "Verbraucher in Haus und Betrieb", "Нагрузки дома и на работе"), u("230 V AC"))],
        "flow_here": 2, "flow_notes": [],
        "steps": [
            (t("Yerleştirin", "Place it", "Aufstellen", "Установите"),
             t("Kuru, havadar ve kapalı bir alana, inverterin yakınına yerleştirin.", "Place it in a dry, ventilated indoor area near the inverter.",
               "Stellen Sie ihn an einem trockenen, belüfteten Innenort nahe dem Wechselrichter auf.", "Разместите в сухом проветриваемом помещении рядом с инвертором.")),
            (t("Bağlayın", "Connect it", "Anschließen", "Подключите"),
             t("M8 terminallere uygun kesitte kablo ve sigorta ile inverteri bağlayın; kutupları kontrol edin.",
               "Connect the inverter to the M8 terminals with cable of the right cross-section and a fuse; check the polarity.",
               "Schließen Sie den Wechselrichter mit Kabel passenden Querschnitts und Sicherung an die M8-Anschlüsse an; prüfen Sie die Polarität.",
               "Подключите инвертор к клеммам M8 кабелем нужного сечения через предохранитель; проверьте полярность.")),
            (t("Ayarlayın", "Configure it", "Einstellen", "Настройте"),
             t("İnverterde akü tipini LiFePO₄ seçin, 58,4 V / 40 V sınırlarını girin; destekliyorsa CAN / RS485 haberleşmesini bağlayın.",
               "Set the battery type to LiFePO₄ on the inverter, enter the 58.4 V / 40 V limits and, if supported, connect CAN / RS485 communication.",
               "Wählen Sie im Wechselrichter den Batterietyp LiFePO₄, geben Sie die Grenzen 58,4 V / 40 V ein und verbinden Sie, falls unterstützt, CAN / RS485.",
               "Выберите в инверторе тип АКБ LiFePO₄, задайте пределы 58,4 В / 40 В и, если поддерживается, подключите связь CAN / RS485.")),
        ],
        "tips": [
            t("Paralel bağlantıda aynı model aküleri kullanın.", "Use batteries of the same model in parallel.", "Verwenden Sie bei Parallelschaltung Akkus desselben Modells.", "При параллельном подключении используйте аккумуляторы одной модели."),
            t("Ağırlığı 37 kg'dır; taşırken iki kişi olun.", "It weighs 37 kg; carry it with two people.", "Er wiegt 37 kg; tragen Sie ihn zu zweit.", "Вес 37 кг — переносите вдвоём."),
        ],
        "xsell": [("havensis-s60amps150", XS["mppt150"]), ("lexron-mppt-80a-hv", XS["mppt80"]), ("panel-lexron-655w", XS["p655"]), ("panel-arcelik-540w", XS["p655"])],
        "faq": faq,
        "note": (t("Sisteminizi birlikte kuralım", "Let's build your system together", "Lassen Sie uns Ihre Anlage gemeinsam planen", "Соберём систему вместе"),
                 t("Kaç akü, hangi panel ve inverter gerektiğini Sistem Kurucu ile birkaç adımda görün.",
                   "See how many batteries, which panels and which inverter you need in a few steps with the System Builder.",
                   "Sehen Sie mit dem System-Konfigurator in wenigen Schritten, wie viele Akkus, welche Module und welcher Wechselrichter nötig sind.",
                   "Узнайте за несколько шагов в конструкторе систем, сколько аккумуляторов, какие панели и инвертор нужны."),
                 "sistem-kur.html",
                 t("Sistem Kurucu'yu açın →", "Open the System Builder →", "System-Konfigurator öffnen →", "Открыть конструктор систем →")),
        "cta": t("Aküyü bugün sipariş edin", "Order the battery today", "Bestellen Sie den Akku noch heute", "Закажите аккумулятор сегодня"),
    }


def lexron_station(pk):
    """Lexron 1200 W taşınabilir güç istasyonu (13 Kas 2026). Değerler işletmenin künye
    tablosundan; ölçü tanıtım görselinden. Künyede olmayan değer YAZILMAZ: ağırlık, şarj
    yöntemi/süresi, güneş girişi aralığı, UPS."""
    pid = "lexron-guc-1200w"
    p = pk[pid]
    sp = [
        (ROW["marka"], k("Lexron")),
        (t("Ürün türü", "Product type", "Produkttyp", "Тип изделия"), t("Taşınabilir güç istasyonu", "Portable power station", "Tragbare Powerstation", "Портативная электростанция")),
        (t("AC çıkış gücü (sürekli)", "AC output power (continuous)", "AC-Ausgangsleistung (Dauer)", "Мощность на выходе AC (длительная)"), u("1200 W")),
        (t("AC çıkış tepe değeri", "AC output peak value", "AC-Spitzenleistung", "Пиковая мощность AC"),
         t("2400 W (demeraj süresi 50 ms'den kısa)", "2400 W (surge duration under 50 ms)", "2400 W (Anlaufzeit unter 50 ms)", "2400 Вт (время пуска менее 50 мс)")),
        (t("AC dalga formu", "AC waveform", "AC-Kurvenform", "Форма сигнала AC"), t("Saf sinüs", "Pure sine wave", "Reiner Sinus", "Чистая синусоида")),
        (t("AC priz", "AC sockets", "AC-Steckdosen", "Розетки AC"), t("3 × evrensel tip", "3 × universal type", "3 × Universaltyp", "3 × универсальные")),
        (t("Batarya tipi", "Battery type", "Akkutyp", "Тип аккумулятора"), t("LiFePO₄ · 6S4P", "LiFePO₄ · 6S4P", "LiFePO₄ · 6S4P", "LiFePO₄ · 6S4P")),
        (t("Batarya", "Battery", "Akku", "Аккумулятор"), t("19,2 V · 60 Ah", "19.2 V · 60 Ah", "19,2 V · 60 Ah", "19,2 В · 60 А·ч")),
        (t("Kapasite", "Capacity", "Kapazität", "Ёмкость"), t("1152 Wh", "1152 Wh", "1152 Wh", "1152 Вт·ч")),
        (t("Çevrim ömrü", "Cycle life", "Zyklenlebensdauer", "Ресурс циклов"), t("2000 çevrim", "2000 cycles", "2000 Zyklen", "2000 циклов")),
        (t("Type-C giriş/çıkış", "Type-C input/output", "Type-C Ein-/Ausgang", "Type-C вход/выход"), t("PD 100 W", "PD 100 W", "PD 100 W", "PD 100 Вт")),
        (t("USB", "USB", "USB", "USB"), t("USB-A çıkışları", "USB-A outputs", "USB-A-Ausgänge", "Выходы USB-A")),
        (t("DC 12 V çıkışı", "DC 12 V output", "DC-12-V-Ausgang", "Выход DC 12 В"),
         t("Maks. 12 V / 10 A · araç çakmak soketi", "Max. 12 V / 10 A · car lighter socket", "Max. 12 V / 10 A · Zigarettenanzünder-Buchse", "Макс. 12 В / 10 А · гнездо прикуривателя")),
        (t("Deşarj ortam sıcaklığı", "Discharge ambient temperature", "Umgebungstemperatur beim Entladen", "Температура окружающей среды при разряде"), k("−20 °C ~ 50 °C")),
        (t("Koruma", "Protection", "Schutz", "Защита"),
         t("Aşırı yük, kısa devre ve ısı koruması", "Overload, short-circuit and thermal protection", "Überlast-, Kurzschluss- und Übertemperaturschutz", "Защита от перегрузки, короткого замыкания и перегрева")),
        (t("Güneş paneli bağlantısı", "Solar panel connection", "Solarmodul-Anschluss", "Подключение солнечной панели"),
         t("160 W Lexron panel bağlanabilir (ayrıca satılır); giriş gerilimi/akımı için bize yazın", "A 160 W Lexron panel can be connected (sold separately); write to us for the input voltage/current",
           "Ein 160-W-Lexron-Modul ist anschließbar (separat erhältlich); Eingangsspannung/-strom auf Anfrage", "Можно подключить панель Lexron 160 Вт (продаётся отдельно); напряжение/ток входа уточняйте у нас")),
        (ROW["olcu"], u("280 × 260 × 250 mm")),
        (ROW["agirlik"], SOR),
        (ROW["garanti"], t("2 yıl", "2 years", "2 Jahre", "2 года")),
    ]
    faq = [
        (t("Hangi cihazları çalıştırır?", "Which devices does it run?", "Welche Geräte versorgt sie?", "Какие устройства она питает?"),
         t("1200 W'a kadar çeken cihazları besler: televizyon, dizüstü bilgisayar, modem, aydınlatma ve çoğu küçük elektrikli alet. Çalışma süresi yaklaşık olarak 1152 Wh ÷ cihaz gücü kadardır (örneğin 100 W çeken bir cihaz için teorik olarak yaklaşık 11 saat); dönüşüm kayıpları nedeniyle gerçek süre bir miktar kısalır. Motorlu cihazların kalkış gücü 2400 W tepe değerini aşmamalıdır.",
           "It powers devices that draw up to 1200 W: TV, laptop, modem, lighting and most small power tools. Runtime is roughly 1152 Wh ÷ device power (for a 100 W device, about 11 hours in theory); conversion losses make the real figure somewhat shorter. The starting power of motor-driven devices must not exceed the 2400 W peak.",
           "Sie versorgt Geräte bis 1200 W: Fernseher, Laptop, Modem, Beleuchtung und die meisten kleinen Elektrogeräte. Die Laufzeit beträgt grob 1152 Wh ÷ Geräteleistung (bei einem 100-W-Gerät theoretisch etwa 11 Stunden); Wandlungsverluste verkürzen sie etwas. Die Anlaufleistung von Motorgeräten darf die Spitze von 2400 W nicht überschreiten.",
           "Питает устройства мощностью до 1200 Вт: телевизор, ноутбук, модем, освещение и большинство небольших электроприборов. Время работы примерно равно 1152 Вт·ч ÷ мощность устройства (для 100 Вт — теоретически около 11 часов); из-за потерь преобразования реальное время немного меньше. Пусковая мощность двигателей не должна превышать пик 2400 Вт.")),
        (t("Güneş paneliyle şarj edilebilir mi?", "Can it be charged with a solar panel?", "Kann sie mit einem Solarmodul geladen werden?", "Можно ли заряжать от солнечной панели?"),
         t("Evet, 160 W güneş paneli bağlanabilir. Panel ürüne dahil değildir; isterseniz ayrıca satın alabilirsiniz. Güneş girişinin gerilim/akım aralığı ve şarj süresi künyede yer almadığı için bağlantıyı sipariş öncesi WhatsApp'tan teyit ediyoruz.",
           "Yes, a 160 W solar panel can be connected. The panel is not included; you can buy it separately if you like. Because the solar input's voltage/current range and the charging time are not in the datasheet, we confirm the connection on WhatsApp before you order.",
           "Ja, ein 160-W-Solarmodul kann angeschlossen werden. Das Modul ist nicht im Lieferumfang; Sie können es bei Bedarf separat kaufen. Da Spannungs-/Strombereich des Solareingangs und Ladezeit nicht im Datenblatt stehen, bestätigen wir den Anschluss vor der Bestellung per WhatsApp.",
           "Да, можно подключить солнечную панель 160 Вт. Панель в комплект не входит; при желании её можно купить отдельно. Диапазон напряжения/тока солнечного входа и время зарядки в паспорте не указаны, поэтому подключение подтверждаем в WhatsApp до заказа.")),
        (t("Nasıl şarj olur?", "How is it charged?", "Wie wird sie geladen?", "Как она заряжается?"),
         t("Type-C girişi PD 100 W'ı destekler. Şebeke adaptörü ve araç şarjı gibi diğer yöntemlerle şarj seçenekleri ve süreleri künyede yer almıyor; sipariş öncesi WhatsApp'tan sorun, teyit edip bildirelim.",
           "The Type-C input supports PD 100 W. Other charging options such as a mains adapter or a car charger, and the charging times, are not in the datasheet; ask us on WhatsApp before ordering and we'll confirm.",
           "Der Type-C-Eingang unterstützt PD 100 W. Weitere Lademöglichkeiten wie Netzteil oder Kfz-Ladung sowie die Ladezeiten stehen nicht im Datenblatt; fragen Sie uns vor der Bestellung per WhatsApp, wir bestätigen sie.",
           "Вход Type-C поддерживает PD 100 Вт. Другие способы зарядки (сетевой адаптер, автомобиль) и время зарядки в паспорте не указаны; спросите нас в WhatsApp до заказа — подтвердим.")),
        (t("Prizler Türkiye fişine uygun mu?", "Do the sockets fit Turkish plugs?", "Passen die Steckdosen für türkische Stecker?", "Подходят ли розетки под турецкие вилки?"),
         t("Cihazın AC prizleri evrensel (çok standartlı) tiptedir. Fişinizin takılacağını sipariş öncesi WhatsApp'tan teyit ediyoruz.",
           "The device's AC sockets are of the universal (multi-standard) type. We confirm on WhatsApp before you order that your plug will fit.",
           "Die AC-Steckdosen des Geräts sind vom Universaltyp (Mehrfachnorm). Wir bestätigen vor der Bestellung per WhatsApp, dass Ihr Stecker passt.",
           "Розетки AC устройства — универсального (многостандартного) типа. До заказа подтверждаем в WhatsApp, что ваша вилка подойдёт.")),
        (t("Batarya ne kadar dayanır?", "How long does the battery last?", "Wie lange hält der Akku?", "Сколько служит аккумулятор?"),
         t("LiFePO₄ batarya için 2000 çevrim değeri verilmiştir; günde bir tam şarj-deşarj ile yaklaşık 5,5 yıllık kullanıma karşılık gelir. Çevrim sonundaki kapasite kullanım koşullarına göre değişir.",
           "A cycle life of 2000 cycles is given for the LiFePO₄ battery; with one full charge-discharge a day that corresponds to about 5.5 years of use. Capacity at the end of that life depends on operating conditions.",
           "Für den LiFePO₄-Akku sind 2000 Zyklen angegeben; bei einem vollen Lade-Entlade-Zyklus pro Tag entspricht das etwa 5,5 Jahren Nutzung. Die Restkapazität am Ende hängt von den Einsatzbedingungen ab.",
           "Для аккумулятора LiFePO₄ указан ресурс 2000 циклов; при одном полном цикле заряд-разряд в день это около 5,5 лет. Остаточная ёмкость зависит от условий эксплуатации.")),
        Q_KUR,
    ]
    return {
        "id": pid, "file": "lexron-guc-istasyonu-1200w.html", "kaynak": KAYNAK["guc"],
        "title": "Lexron 1200 W Taşınabilir Güç İstasyonu Fiyatı | GESPA",
        "desc": "Lexron 1200 W taşınabilir güç istasyonu: 1152 Wh LiFePO₄, saf sinüs AC, USB, Type-C PD 100 W, 12 V DC. 160 W panel bağlanabilir. Türkiye'ye kargo.",
        "alt": t("%s — ürün fotoğrafı" % p["name"], "%s — product photo" % p["name"], "%s — Produktfoto" % p["name"], "%s — фото товара" % p["name"]),
        "kicker": t("🔋 Taşınabilir Güç İstasyonu", "🔋 Portable Power Station", "🔋 Tragbare Powerstation", "🔋 Портативная электростанция"),
        "lead": t("1152 Wh LiFePO₄ batarya ve 1200 W saf sinüs AC çıkış: televizyonu, dizüstü bilgisayarı, modemi ve aydınlatmayı prizin olmadığı yerde çalıştırır. 160 W güneş paneli bağlanabilir; panel ürüne dahil değildir, isterseniz ayrıca satın alırsınız.",
                  "A 1152 Wh LiFePO₄ battery and a 1200 W pure sine wave AC output: it runs a TV, laptop, modem and lighting where there is no socket. A 160 W solar panel can be connected; the panel is not included, you can buy it separately if you wish.",
                  "Ein 1152-Wh-LiFePO₄-Akku und ein 1200-W-AC-Ausgang mit reinem Sinus: Sie betreibt Fernseher, Laptop, Modem und Beleuchtung dort, wo es keine Steckdose gibt. Ein 160-W-Solarmodul ist anschließbar; das Modul ist nicht im Lieferumfang, Sie können es bei Bedarf separat kaufen.",
                  "Аккумулятор LiFePO₄ 1152 Вт·ч и выход AC 1200 Вт с чистой синусоидой: питает телевизор, ноутбук, модем и освещение там, где нет розетки. Можно подключить солнечную панель 160 Вт; панель в комплект не входит, при желании её можно купить отдельно."),
        "info": [("🏷️", t("Marka: Lexron", "Brand: Lexron", "Marke: Lexron", "Марка: Lexron")),
                 ("🔆", t("Güneş paneli dahil değildir — 160 W panel isteğe bağlı ayrıca satılır", "Solar panel not included — the 160 W panel is sold separately as an option",
                          "Solarmodul nicht enthalten — das 160-W-Modul ist optional separat erhältlich", "Солнечная панель не входит — панель 160 Вт продаётся отдельно по желанию"))],
        "chips": p["chips"],
        "about": [p["desc"],
                  t("LiFePO₄ (lityum demir fosfat) kimyası uzun çevrim ömrü ve yüksek güvenlik sunar. Cihaz aşırı yük, kısa devre ve ısıya karşı korumalıdır; −20 ile 50 °C arasında deşarj edilebilir. Güneş paneliyle kullanmak isterseniz 160 W Lexron paneli ayrıca sipariş edebilirsiniz.",
                    "LiFePO₄ (lithium iron phosphate) chemistry offers a long cycle life and high safety. The unit is protected against overload, short circuit and heat and can be discharged between −20 and 50 °C. If you want to use it with a solar panel, you can order the 160 W Lexron panel separately.",
                    "Die LiFePO₄-Chemie (Lithium-Eisenphosphat) bietet lange Zyklenlebensdauer und hohe Sicherheit. Das Gerät ist gegen Überlast, Kurzschluss und Hitze geschützt und lässt sich zwischen −20 und 50 °C entladen. Für den Solarbetrieb können Sie das 160-W-Lexron-Modul separat bestellen.",
                    "Химия LiFePO₄ (литий-железо-фосфат) даёт большой ресурс и высокую безопасность. Устройство защищено от перегрузки, короткого замыкания и перегрева, разряд возможен при −20…50 °C. Для работы с солнечной панелью можно отдельно заказать панель Lexron 160 Вт.")],
        "specs": sp,
        "gloss": (t("LiFePO₄ ve çevrim ömrü nedir?", "What are LiFePO₄ and cycle life?", "Was sind LiFePO₄ und Zyklenlebensdauer?", "Что такое LiFePO₄ и ресурс циклов?"), "sozluk.html#lifepo4"),
        "use": [
            ("🏕️", t("Kamp ve karavan", "Camping and caravans", "Camping und Wohnmobil", "Кемпинг и автодом"),
             t("Aydınlatma, cihaz şarjı ve küçük cihazlar için jeneratörsüz elektrik.", "Electricity without a generator for lighting, charging and small devices.", "Strom ohne Generator für Beleuchtung, Laden und kleine Geräte.", "Электричество без генератора для освещения, зарядки и небольших устройств.")),
            ("🔧", t("Saha ve şantiye", "Fieldwork and building sites", "Außeneinsatz und Baustelle", "Работа в поле и стройка"),
             t("Elektrik çekilmemiş alanda el aletleri ve ölçüm cihazları için 230 V saf sinüs.", "230 V pure sine wave for hand tools and instruments where no power is installed.", "230 V reiner Sinus für Handwerkzeuge und Messgeräte, wo kein Strom liegt.", "230 В с чистой синусоидой для инструмента и приборов там, где нет электросети.")),
            ("🏠", t("Evde yedek güç", "Home backup power", "Notstrom zu Hause", "Резервное питание дома"),
             t("Elektrik kesildiğinde modem, aydınlatma, telefon ve dizüstü şarjı için.", "For the modem, lighting, phone and laptop charging when the power is out.", "Für Modem, Beleuchtung sowie Handy- und Laptop-Ladung bei Stromausfall.", "Для модема, освещения, зарядки телефона и ноутбука при отключении электричества.")),
            ("☀️", t("Güneşle şarj (isteğe bağlı)", "Solar charging (optional)", "Solarladung (optional)", "Зарядка от солнца (по желанию)"),
             t("160 W Lexron panel ayrıca alınarak bağlanabilir.", "The 160 W Lexron panel can be bought separately and connected.", "Das 160-W-Lexron-Modul kann separat gekauft und angeschlossen werden.", "Панель Lexron 160 Вт можно купить отдельно и подключить.")),
        ],
        "use_p": t("Prizin olmadığı yerde elektrik sağlar; isteğe bağlı güneş paneliyle şarj edilebilir.", "Provides electricity where there is no socket; can be charged with an optional solar panel.",
                   "Liefert Strom, wo es keine Steckdose gibt; mit optionalem Solarmodul ladbar.", "Даёт электричество там, где нет розетки; заряжается от дополнительной солнечной панели."),
        "how_p": t("Cihazlarınızı AC priz, USB, Type-C ve 12 V DC çıkışlarına takarsınız; güneşle şarj için 160 W panel ayrıca bağlanır.",
                   "You plug your devices into the AC sockets, USB, Type-C and 12 V DC outputs; for solar charging, the 160 W panel is connected separately.",
                   "Sie stecken Ihre Geräte in AC-Steckdosen, USB, Type-C und 12-V-DC-Ausgänge; für Solarladung wird das 160-W-Modul separat angeschlossen.",
                   "Устройства подключаются к розеткам AC, USB, Type-C и выходам 12 В DC; для зарядки от солнца отдельно подключается панель 160 Вт."),
        "flow": [("☀️", t("Güneş paneli (isteğe bağlı)", "Solar panel (optional)", "Solarmodul (optional)", "Солнечная панель (по желанию)"), u("160 W")),
                 ("🔋", k("Lexron"), t("1152 Wh", "1152 Wh", "1152 Wh", "1152 Вт·ч")),
                 ("🔌", t("Cihazlarınız", "Your devices", "Ihre Geräte", "Ваши устройства"), t("AC · USB · 12 V", "AC · USB · 12 V", "AC · USB · 12 V", "AC · USB · 12 В"))],
        "flow_here": 1, "flow_notes": [],
        "steps": [
            (t("Şarj edin", "Charge it", "Laden", "Зарядите"),
             t("Kullanmadan önce bataryayı şarj edin; şarj yöntemi ve süresi için sipariş sırasında bilgi veriyoruz.", "Charge the battery before use; we give information on the charging method and time when you order.",
               "Laden Sie den Akku vor dem Gebrauch; zu Ladeweg und Ladezeit informieren wir bei der Bestellung.", "Перед использованием зарядите аккумулятор; способ и время зарядки сообщаем при заказе.")),
            (t("Cihazlarınızı takın", "Plug in your devices", "Geräte anschließen", "Подключите устройства"),
             t("AC prizlere, USB, Type-C veya 12 V DC çıkışlarına bağlayın.", "Connect them to the AC sockets, USB, Type-C or 12 V DC outputs.",
               "Schließen Sie sie an AC-Steckdosen, USB, Type-C oder 12-V-DC-Ausgänge an.", "Подключите к розеткам AC, USB, Type-C или выходам 12 В DC.")),
            (t("Toplam gücü kontrol edin", "Check the total power", "Gesamtleistung prüfen", "Проверьте суммарную мощность"),
             t("Bağlı cihazların toplam gücü 1200 W'ı aşmamalıdır.", "The total power of connected devices must not exceed 1200 W.",
               "Die Gesamtleistung der angeschlossenen Geräte darf 1200 W nicht überschreiten.", "Суммарная мощность подключённых устройств не должна превышать 1200 Вт.")),
        ],
        "tips": [
            t("Motorlu cihazların kalkış gücü 2400 W tepe değerini aşmamalıdır.", "The starting power of motor-driven devices must not exceed the 2400 W peak.", "Die Anlaufleistung von Motorgeräten darf die Spitze von 2400 W nicht überschreiten.", "Пусковая мощность двигателей не должна превышать пик 2400 Вт."),
            t("Deşarj ortam sıcaklığı −20 ile 50 °C arasındadır.", "The discharge ambient temperature is between −20 and 50 °C.", "Die Umgebungstemperatur beim Entladen liegt zwischen −20 und 50 °C.", "Температура окружающей среды при разряде — от −20 до 50 °C."),
        ],
        "xsell": [("panel-160w", XS["p160"]), ("unv-trek-pro-2500", XS["unv"])],
        "faq": faq,
        "note": (t("Hangi güç istasyonu size uygun?", "Which power station suits you?", "Welche Powerstation passt zu Ihnen?", "Какая электростанция вам подходит?"),
                 t("Cihazlarınızın etiket gücünü yazın; 1200 W yeter mi, daha büyük model mi gerekir birlikte bakalım.",
                   "Tell us the rated power of your devices; we'll check together whether 1200 W is enough or you need a larger model.",
                   "Nennen Sie uns die Nennleistung Ihrer Geräte; wir prüfen gemeinsam, ob 1200 W reichen oder ein größeres Modell nötig ist.",
                   "Сообщите номинальную мощность ваших устройств — вместе решим, хватит ли 1200 Вт или нужна модель мощнее."),
                 "iletisim.html",
                 t("Bize yazın →", "Write to us →", "Schreiben Sie uns →", "Напишите нам →")),
        "cta": t("Güç istasyonunu bugün sipariş edin", "Order the power station today", "Bestellen Sie die Powerstation noch heute", "Закажите электростанцию сегодня"),
    }


# ------------------------------------------------------------ kablo ve MC4
def accessory(pk, pid):
    p = pk[pid]
    kablo = pid == "kablo-solar-5m"
    if kablo:
        sp = [(t("İçerik", "Contents", "Inhalt", "Комплектация"), t("5 m siyah + 5 m kırmızı solar kablo", "5 m black + 5 m red solar cable", "5 m schwarzes + 5 m rotes Solarkabel", "5 м чёрного + 5 м красного солнечного кабеля")),
              (t("Kesit", "Cross-section", "Querschnitt", "Сечение"), t("4 mm² veya 6 mm² (stoğa göre)", "4 mm² or 6 mm² (depending on stock)", "4 mm² oder 6 mm² (je nach Lager)", "4 мм² или 6 мм² (по наличию)")),
              (ROW["sistemv"], t("Panel – şarj kontrol cihazı bağlantısı", "Panel – charge controller connection", "Verbindung Modul – Laderegler", "Соединение панель – контроллер заряда"))]
        faq = [
            (t("Kablo kesiti kaç mm²?", "What is the cable cross-section?", "Welchen Querschnitt hat das Kabel?", "Какое сечение кабеля?"),
             t("Stok durumuna göre 4 mm² veya 6 mm² gönderilir; elektrikli araç ve küçük akülü sistemlerde ikisi de uygundur. Belirli bir kesit gerekiyorsa sipariş öncesi yazın.",
               "Depending on stock we ship 4 mm² or 6 mm²; both suit EV and small battery systems. If you need a particular cross-section, write to us before ordering.",
               "Je nach Lager liefern wir 4 mm² oder 6 mm²; beide eignen sich für E-Fahrzeuge und kleine Batterieanlagen. Brauchen Sie einen bestimmten Querschnitt, schreiben Sie uns vor der Bestellung.",
               "В зависимости от наличия отправляем 4 мм² или 6 мм²; для электротранспорта и небольших систем с АКБ подходят оба. Если нужно конкретное сечение — напишите до заказа.")),
            (t("MC4 konnektör dahil mi?", "Are MC4 connectors included?", "Sind MC4-Stecker enthalten?", "Входят ли разъёмы MC4?"),
             t("Hayır, MC4 konnektör takımı ayrı üründür; elektrikli araç güneş paketlerimizde ikisi birlikte gelir.",
               "No, the MC4 connector set is a separate product; in our EV solar sets both come together.",
               "Nein, das MC4-Steckerset ist ein eigenes Produkt; in unseren E-Fahrzeug-Solar-Sets kommen beide zusammen.",
               "Нет, набор разъёмов MC4 — отдельный товар; в наших солнечных комплектах для электротранспорта они идут вместе.")),
            Q_KUR]
        name_key = "kablo"
        kicker = t("🔌 Solar Kablo", "🔌 Solar Cable", "🔌 Solarkabel", "🔌 Солнечный кабель")
        lead = t("Panel ile şarj kontrol cihazı arasındaki hat için 5 m siyah + 5 m kırmızı solar kablo takımı.",
                 "A 5 m black + 5 m red solar cable set for the line between panel and charge controller.",
                 "Ein Solarkabelset aus 5 m Schwarz + 5 m Rot für die Leitung zwischen Modul und Laderegler.",
                 "Комплект солнечного кабеля 5 м чёрного + 5 м красного для линии между панелью и контроллером заряда.")
        xs = [("mc4-set", XS["mc4"]), ("boost-mppt", XS["boost"]), ("panel-360w", XS["p360"]), ("lexron-mppt-30a", XS["mppt100"])]
    else:
        sp = [(t("İçerik", "Contents", "Inhalt", "Комплектация"), t("1 erkek + 1 dişi MC4 konnektör", "1 male + 1 female MC4 connector", "1 MC4-Stecker + 1 MC4-Buchse", "1 разъём MC4 папа + 1 мама")),
              (ROW["sistemv"], t("Panel kablosu – solar kablo bağlantısı", "Panel cable – solar cable connection", "Verbindung Modulkabel – Solarkabel", "Соединение кабель панели – солнечный кабель"))]
        faq = [
            (t("Kaç takım gerekir?", "How many sets do I need?", "Wie viele Sets brauche ich?", "Сколько комплектов нужно?"),
             t("Solar kablonun panele bağlanan her ucu için bir takım (artı ve eksi hat için bir erkek ve bir dişi) yeterlidir. Elektrikli araç güneş paketlerimizde 1 takım gelir.",
               "One set (one male and one female for the plus and minus lines) is enough for each end of solar cable that joins a panel. Our EV solar sets come with 1 set.",
               "Für jedes Solarkabelende, das an ein Modul geht, genügt ein Set (ein Stecker und eine Buchse für Plus- und Minusleitung). Unsere E-Fahrzeug-Sets enthalten 1 Set.",
               "На каждый конец солнечного кабеля, подключаемый к панели, достаточно одного комплекта (папа и мама для плюса и минуса). В наших комплектах для электротранспорта — 1 комплект.")),
            (t("Takmak için alet gerekir mi?", "Do I need a tool to fit them?", "Brauche ich Werkzeug zur Montage?", "Нужен ли инструмент для монтажа?"),
             t("Sağlam ve su geçirmez bir bağlantı için MC4 sıkma pensesi önerilir. Antalya bölgesinde kurulumu biz yapabiliriz.",
               "An MC4 crimping tool is recommended for a solid, watertight connection. In the Antalya region we can do the installation.",
               "Für eine feste, wasserdichte Verbindung empfehlen wir eine MC4-Crimpzange. In der Region Antalya können wir die Montage übernehmen.",
               "Для надёжного влагозащищённого соединения рекомендуется обжимной инструмент для MC4. В регионе Анталии можем выполнить монтаж сами.")),
            Q_KUR]
        name_key = "mc4"
        kicker = t("🔗 Konnektör", "🔗 Connector", "🔗 Stecker", "🔗 Разъём")
        lead = t("Panel çıkış kablosunu solar kabloya bağlayan erkek + dişi MC4 konnektör takımı.",
                 "A male + female MC4 connector set that joins the panel's output cable to the solar cable.",
                 "Ein MC4-Steckerset (Stecker + Buchse), das das Modulausgangskabel mit dem Solarkabel verbindet.",
                 "Набор разъёмов MC4 папа + мама для соединения выходного кабеля панели с солнечным кабелем.")
        xs = [("kablo-solar-5m", XS["kablo"]), ("boost-mppt", XS["boost"]), ("panel-360w", XS["p360"]), ("lexron-mppt-30a", XS["mppt100"])]
    return {
        "id": pid, "file": pid + ".html", "kaynak": KAYNAK["aks"] if kablo else KAYNAK["aku"],
        "title": "%s | GESPA Enerji" % p["name"], "desc": p["desc"],
        "alt": t("%s — ürün fotoğrafı" % p["name"], "%s — product photo" % p["name"], "%s — Produktfoto" % p["name"], "%s — фото товара" % p["name"]),
        "kicker": kicker, "lead": lead, "info": [], "chips": p["chips"], "about": [p["desc"]], "specs": sp,
        "gloss": (t("MC4 ve dizi nedir?", "What are MC4 and a string?", "Was sind MC4 und ein Strang?", "Что такое MC4 и цепочка?"), "sozluk.html#mc4"),
        "use": [
            ("🛺", t("Elektrikli araç paketleri", "EV solar sets", "E-Fahrzeug-Solar-Sets", "Комплекты для электротранспорта"),
             t("Çatıdaki panelden BOOST MPPT'ye giden hat.", "The line from the roof panel to the BOOST MPPT.", "Die Leitung vom Dachmodul zum BOOST MPPT.", "Линия от панели на крыше к BOOST MPPT.")),
            ("🏡", t("Akülü sistemler", "Battery systems", "Batteriesysteme", "Системы с АКБ"),
             t("Bağ evi, karavan ve kulübe kurulumları.", "Country house, caravan and cabin installations.", "Anlagen in Ferienhaus, Wohnmobil und Hütte.", "Установки на даче, в автодоме и домике.")),
        ],
        "use_p": t("Panel ile cihaz arasındaki bağlantının standart kalemidir.", "A standard item for the connection between panel and device.",
                   "Ein Standardteil für die Verbindung zwischen Modul und Gerät.", "Стандартный элемент для соединения панели с устройством."),
        "how_p": t("Panel kablosu MC4 ile solar kabloya, solar kablo şarj kontrol cihazına bağlanır.",
                   "The panel cable joins the solar cable via MC4, and the solar cable connects to the charge controller.",
                   "Das Modulkabel wird per MC4 mit dem Solarkabel verbunden, das Solarkabel mit dem Laderegler.",
                   "Кабель панели соединяется с солнечным кабелем через MC4, солнечный кабель — с контроллером заряда."),
        "flow": [("☀️", t("Güneş paneli", "Solar panel", "Solarmodul", "Солнечная панель"), t("panel kablosu", "panel cable", "Modulkabel", "кабель панели")),
                 ("🔗", k("MC4"), t("erkek + dişi", "male + female", "Stecker + Buchse", "папа + мама")),
                 ("〰️", t("Solar kablo", "Solar cable", "Solarkabel", "Солнечный кабель"), t("siyah − · kırmızı +", "black − · red +", "schwarz − · rot +", "чёрный − · красный +")),
                 ("📟", t("Şarj kontrol cihazı", "Charge controller", "Laderegler", "Контроллер заряда"), t("panel girişi", "panel input", "Moduleingang", "вход панели"))],
        "flow_here": 1 if not kablo else 2, "flow_notes": [],
        "steps": [
            (t("Ölçün", "Measure", "Messen", "Измерьте"),
             t("Panel ile cihaz arasındaki mesafeyi ölçün; kabloyu gereksiz uzun bırakmayın.", "Measure the distance between panel and device; do not leave the cable needlessly long.",
               "Messen Sie den Abstand zwischen Modul und Gerät; lassen Sie das Kabel nicht unnötig lang.", "Измерьте расстояние между панелью и устройством; не оставляйте кабель лишне длинным.")),
            (t("Konnektörü takın", "Fit the connector", "Stecker montieren", "Установите разъём"),
             t("MC4 konnektörü kablo ucuna sıkma pensesiyle takın; artı hatta kırmızı, eksi hatta siyah kablo kullanın.",
               "Crimp the MC4 connector onto the cable end; use red for the plus line and black for the minus line.",
               "Crimpen Sie den MC4-Stecker auf das Kabelende; nehmen Sie Rot für Plus und Schwarz für Minus.",
               "Обожмите разъём MC4 на конце кабеля; для плюса — красный, для минуса — чёрный кабель.")),
            (t("Bağlayın", "Connect it", "Anschließen", "Подключите"),
             t("Önce cihazı aküye, sonra paneli cihaza bağlayın; kutupları kontrol edin.", "Connect the device to the battery first, then the panel to the device; check the polarity.",
               "Schließen Sie zuerst das Gerät an die Batterie und dann das Modul an das Gerät an; prüfen Sie die Polarität.", "Сначала подключите устройство к АКБ, затем панель к устройству; проверьте полярность.")),
        ],
        "tips": [t("Kabloyu keskin kenarlardan ve sıcak yüzeylerden uzak geçirin.", "Route the cable away from sharp edges and hot surfaces.",
                   "Führen Sie das Kabel fern von scharfen Kanten und heißen Flächen.", "Прокладывайте кабель вдали от острых кромок и горячих поверхностей.")],
        "xsell": xs, "faq": faq,
        "note": (t("Hepsi bir arada ister misiniz?", "Want everything in one box?", "Lieber alles in einem Paket?", "Хотите всё в одном комплекте?"),
                 t("Elektrikli araç güneş paketlerimizde panel, BOOST MPPT, kablo ve MC4 birlikte gelir.",
                   "Our EV solar sets bring the panel, BOOST MPPT, cable and MC4 together.",
                   "Unsere E-Fahrzeug-Solar-Sets enthalten Modul, BOOST MPPT, Kabel und MC4 zusammen.",
                   "В наших солнечных комплектах для электротранспорта — панель, BOOST MPPT, кабель и MC4 вместе."),
                 "elektrikli-arac-donusum.html#paketler",
                 t("Motor güneş paketlerine bakın →", "See the EV solar sets →", "Zu den E-Fahrzeug-Solar-Sets →", "Смотреть комплекты для электротранспорта →")),
        "cta": t("Bugün sipariş edin", "Order today", "Heute bestellen", "Закажите сегодня"),
    }


# ------------------------------------------------------------ aydınlatma
GALLERY = {
    "lexron-guc-1200w": [("assets/img/products/lexron-guc-1200w-afis.webp", t("Lexron 1200 W güç istasyonu — özellikler ve ölçüler", "Lexron 1200 W power station — features and dimensions", "Lexron-1200-W-Powerstation — Merkmale und Maße", "Электростанция Lexron 1200 Вт — особенности и размеры")),
                         ("assets/img/products/lexron-guc-1200w-panel.webp", t("Lexron 1200 W güç istasyonu ve 160 W güneş paneli", "Lexron 1200 W power station and 160 W solar panel", "Lexron-1200-W-Powerstation und 160-W-Solarmodul", "Электростанция Lexron 1200 Вт и солнечная панель 160 Вт"))],
    "hero-led-ampul-10w": [("assets/img/products/hero-led-ampul-10w-afis.webp", t("Hero LED 12 V DC LED ampul — tanıtım", "Hero LED 12 V DC LED bulb — overview", "Hero LED 12 V DC LED-Lampe — Übersicht", "Лампа Hero LED 12 В DC — обзор")),
                           ("assets/img/products/hero-led-ampul-10w-kullanim.webp", t("12–60 V AC/DC kullanım alanları", "12–60 V AC/DC applications", "12–60 V AC/DC Einsatzbereiche", "Применение 12–60 В AC/DC")),
                           ("assets/img/products/hero-led-ampul-10w-teknik.webp", t("Teknik özellikler ve enerji etiketi", "Technical data and energy label", "Technische Daten und Energielabel", "Технические характеристики и энергоэтикетка"))],
    "hero-led-solar-sokak-100w": [("assets/img/products/hero-led-solar-sokak-100w-afis.webp", t("Hero LED 100 W solar sokak armatürü — tanıtım", "Hero LED 100 W solar street light — overview", "Hero LED 100 W Solar-Straßenleuchte — Übersicht", "Солнечный светильник Hero LED 100 Вт — обзор")),
                                  ("assets/img/products/hero-led-solar-sokak-100w-detay.webp", t("Güneş paneli, SMD LED ve kullanım alanları", "Solar panel, SMD LEDs and applications", "Solarmodul, SMD-LEDs und Einsatzbereiche", "Солнечная панель, SMD-светодиоды и применение"))],
    "hero-led-aplik-50w": [("assets/img/products/hero-led-aplik-50w-afis.webp", t("Hero LED 50 W solar LED aplik — tanıtım ve ışık renkleri", "Hero LED 50 W solar LED wall light — overview and light colours", "Hero LED 50 W Solar-LED-Wandleuchte — Übersicht und Lichtfarben", "Солнечный настенный светильник Hero LED 50 Вт — обзор и цвета света")),
                           ("assets/img/products/hero-led-aplik-50w-teknik.webp", t("Teknik özellikler, ölçüler ve kutu içeriği", "Technical data, dimensions and box contents", "Technische Daten, Maße und Lieferumfang", "Технические характеристики, размеры и комплектация"))],
    "hero-led-bahce-50w": [("assets/img/products/hero-led-bahce-50w-afis.webp", t("Hero LED 50 W solar set üstü bahçe armatürü — tanıtım", "Hero LED 50 W solar pillar-top garden light — overview", "Hero LED 50 W Solar-Pfeilerleuchte — Übersicht", "Садовый солнечный светильник Hero LED 50 Вт — обзор")),
                           ("assets/img/products/hero-led-bahce-50w-renk.webp", t("3 renk + RGB ışık seçenekleri", "3 colours + RGB light options", "3 Farben + RGB Lichtoptionen", "3 цвета + RGB: варианты света")),
                           ("assets/img/products/hero-led-bahce-50w-teknik.webp", t("Teknik özellikler, ölçüler ve kutu içeriği", "Technical data, dimensions and box contents", "Technische Daten, Maße und Lieferumfang", "Технические характеристики, размеры и комплектация"))],
    "hero-led-solar-sokak-200w": [("assets/img/products/hero-led-solar-sokak-200w-afis.webp", t("Hero LED 200 W solar sokak armatürü — tanıtım", "Hero LED 200 W solar street light — overview", "Hero LED 200 W Solar-Straßenleuchte — Übersicht", "Солнечный светильник Hero LED 200 Вт — обзор")),
                                  ("assets/img/products/hero-led-solar-sokak-200w-detay.webp", t("Ölçüler, SMD LED, kullanım alanları ve kutu", "Dimensions, SMD LEDs, applications and box", "Maße, SMD-LEDs, Einsatzbereiche und Verpackung", "Размеры, SMD-светодиоды, применение и упаковка"))],
    "hero-led-solar-sokak-600w": [("assets/img/products/hero-led-solar-sokak-600w-afis.webp", t("Hero LED 600 W solar sokak armatürü — tanıtım", "Hero LED 600 W solar street light — overview", "Hero LED 600 W Solar-Straßenleuchte — Übersicht", "Солнечный светильник Hero LED 600 Вт — обзор")),
                                  ("assets/img/products/hero-led-solar-sokak-600w-detay.webp", t("Geniş alan aydınlatması, ölçüler, güneş paneli ve kutu", "Large-area lighting, dimensions, solar panel and box", "Großflächenbeleuchtung, Maße, Solarmodul und Verpackung", "Освещение больших площадей, размеры, панель и упаковка"))],
}

# 5'li (bulk) fiyatlı ürün: fiyat kutusuna adet fiyatı satırı (main.js doldurur).
def add_bulk(html, P, pk):
    if not pk[P["id"]].get("bulk"):
        return html
    a = html.index('<p class="pd-vat" data-pkg-vat>')
    b = html.index("</p>", a) + len("</p>")
    return html[:b] + '\n              <p class="pd-bulk" data-pkg-bulk hidden></p>' + html[b:]


def add_gallery(html, P, pk):
    imgs = GALLERY.get(P["id"])
    if not imgs:
        return html
    main_img = pk[P["id"]]["img"]
    w, h = H.img_size(main_img)
    th = ['<a class="prod-thumb is-on" href="%s"><img src="%s" alt="%s" loading="lazy" decoding="async" width="%d" height="%d" /></a>'
          % (main_img, main_img, H.attr(P["alt"]), w, h)]
    for src, alt in imgs:
        iw, ih = H.img_size(src)
        th.append('<a class="prod-thumb" href="%s"><img src="%s" alt="%s" loading="lazy" decoding="async" width="%d" height="%d" /></a>'
                  % (src, src, H.attr(alt), iw, ih))
    a = html.index('<figure class="prod-main">')
    b = html.index("</figure>", a) + len("</figure>")
    return html[:b] + '\n            <div class="prod-thumbs">' + "".join(th) + "</div>" + html[b:]


def lighting(pk, pid):
    p = pk[pid]
    bulb = pid == "hero-led-ampul-10w"
    BR = (ROW["marka"], k("Hero LED"))
    if bulb:
        sp = [BR, (ROW["model"], k("HL-7020 · HL-7021")), (ROW["guc"], u("10 W")),
              (t("Işık akısı", "Luminous flux", "Lichtstrom", "Световой поток"), t("850 lm", "850 lm", "850 lm", "850 лм")),
              (t("Renk sıcaklığı", "Colour temperature", "Farbtemperatur", "Цветовая температура"), t("6500 K (beyaz ışık)", "6500 K (white light)", "6500 K (weißes Licht)", "6500 K (белый свет)")),
              (t("Çalışma gerilimi", "Operating voltage", "Betriebsspannung", "Рабочее напряжение"), t("12–60 V AC/DC", "12–60 V AC/DC", "12–60 V AC/DC", "12–60 В AC/DC")),
              (t("Frekans", "Frequency", "Frequenz", "Частота"), t("50–60 Hz", "50–60 Hz", "50–60 Hz", "50–60 Гц")),
              (ROW["olcu"], u("60 × 118 mm")),
              (t("Çalışma sıcaklığı", "Operating temperature", "Betriebstemperatur", "Рабочая температура"), k("−20 ~ +55 °C")),
              (t("Enerji sınıfı", "Energy class", "Energieklasse", "Класс энергоэффективности"), t("F · 10 kWh/1000 saat", "F · 10 kWh/1000 h", "F · 10 kWh/1000 h", "F · 10 кВт·ч/1000 ч")),
              (ROW["belge"], t("CE · AEEE yönetmeliğine uygun · UV içermez", "CE · WEEE compliant · no UV", "CE · WEEE-konform · ohne UV", "CE · соответствует WEEE · без УФ"))]
        faq = [
            (t("12 V aküye doğrudan bağlanır mı?", "Can it be connected straight to a 12 V battery?", "Kann sie direkt an eine 12-V-Batterie?", "Можно ли подключить прямо к АКБ 12 В?"),
             t("Evet. Ampul 12–60 V AC/DC aralığında çalışır; 12 V ve 24 V akülü sistemlerde inverter gerekmeden doğrudan aküden beslenir.",
               "Yes. The bulb works on 12–60 V AC/DC; in 12 V and 24 V battery systems it runs straight from the battery without an inverter.",
               "Ja. Die Lampe arbeitet mit 12–60 V AC/DC; in 12-V- und 24-V-Batterieanlagen läuft sie ohne Wechselrichter direkt an der Batterie.",
               "Да. Лампа работает от 12–60 В AC/DC; в системах с АКБ 12 В и 24 В питается прямо от аккумулятора без инвертора.")),
            (t("Ev elektriğinde (220 V) kullanılır mı?", "Can it be used on mains power (230 V)?", "Kann sie am Hausstrom (230 V) betrieben werden?", "Можно ли использовать от сети 220 В?"),
             t("Hayır. Çalışma aralığı 12–60 V'tur; 220 V şebekeye takılmamalıdır.",
               "No. Its operating range is 12–60 V; it must not be plugged into 230 V mains.",
               "Nein. Der Betriebsbereich ist 12–60 V; sie darf nicht an 230-V-Netzstrom.",
               "Нет. Рабочий диапазон 12–60 В; к сети 220 В подключать нельзя.")),
            (t("Bir aküyle kaç saat yanar?", "How long does it run on a battery?", "Wie lange leuchtet sie an einer Batterie?", "Сколько она проработает от аккумулятора?"),
             t("Ampul 10 W çeker. Yaklaşık hesap: 12 V 100 Ah akünün kullanılabilir enerjisi (≈ 600 Wh, %50 deşarj) tek ampulü yaklaşık 60 saat yakar. Gerçek süre akü tipine ve durumuna göre değişir.",
               "The bulb draws 10 W. Rough estimate: the usable energy of a 12 V 100 Ah battery (≈ 600 Wh at 50% discharge) runs one bulb for about 60 hours. The actual time depends on battery type and condition.",
               "Die Lampe nimmt 10 W auf. Grobe Rechnung: Die nutzbare Energie einer 12-V-100-Ah-Batterie (≈ 600 Wh bei 50 % Entladung) reicht für eine Lampe etwa 60 Stunden. Die tatsächliche Dauer hängt von Batterietyp und Zustand ab.",
               "Лампа потребляет 10 Вт. Ориентировочно: полезной энергии АКБ 12 В 100 А·ч (≈ 600 Вт·ч при разряде 50 %) хватит одной лампе примерно на 60 часов. Реальное время зависит от типа и состояния аккумулятора.")),
            Q_KUR]
        use = [("🚐", t("Karavan", "Caravans", "Wohnmobile", "Автодома"), t("12 V yaşam aküsünden aydınlatma.", "Lighting from the 12 V leisure battery.", "Licht aus der 12-V-Bordbatterie.", "Освещение от бытового аккумулятора 12 В.")),
               ("⛵", t("Tekne", "Boats", "Boote", "Лодки"), t("Kabin ve güverte aydınlatması.", "Cabin and deck lighting.", "Kabinen- und Deckbeleuchtung.", "Освещение каюты и палубы.")),
               ("🏡", t("Bağ evi ve kulübe", "Country houses and cabins", "Ferienhäuser und Hütten", "Дачи и домики"), t("Şebekesiz evlerde akülü aydınlatma.", "Battery lighting in off-grid homes.", "Batteriebeleuchtung in netzfernen Häusern.", "Освещение от АКБ в домах без сети.")),
               ("☀️", t("Güneş enerjisi sistemleri", "Solar systems", "Solaranlagen", "Солнечные системы"), t("12/24 V akülü sistemlere doğrudan.", "Directly on 12/24 V battery systems.", "Direkt an 12/24-V-Batterieanlagen.", "Напрямую к системам АКБ 12/24 В."))]
        flow = [("☀️", t("Güneş paneli", "Solar panel", "Solarmodul", "Солнечная панель"), t("DC gerilim", "DC voltage", "DC-Spannung", "напряжение DC")),
                ("📟", t("Şarj kontrol cihazı", "Charge controller", "Laderegler", "Контроллер заряда"), t("PWM · MPPT", "PWM · MPPT", "PWM · MPPT", "ШИМ · MPPT")),
                ("🔋", t("Akü", "Battery", "Batterie", "Аккумулятор"), u("12 V / 24 V")),
                ("💡", k("Hero LED"), u("10 W"))]
        steps = [(t("Duy ve kablo", "Socket and cable", "Fassung und Kabel", "Патрон и кабель"),
                  t("Ampulü uygun bir duya takın; duy kablosunu sigorta üzerinden aküye ya da şarj kontrol cihazının yük çıkışına bağlayın.",
                    "Fit the bulb into a suitable socket; connect the socket cable to the battery through a fuse or to the charge controller's load output.",
                    "Setzen Sie die Lampe in eine passende Fassung; schließen Sie das Fassungskabel über eine Sicherung an die Batterie oder an den Lastausgang des Ladereglers an.",
                    "Вкрутите лампу в подходящий патрон; подключите кабель патрона к аккумулятору через предохранитель или к выходу нагрузки контроллера.")),
                 (t("Kutupları kontrol edin", "Check polarity", "Polarität prüfen", "Проверьте полярность"),
                  t("DC bağlantıda artı ve eksi uçları doğru bağlayın.", "On DC, connect plus and minus the right way round.", "Bei DC Plus und Minus richtig anschließen.", "При DC соблюдайте полярность плюса и минуса.")),
                 (t("Anahtarla kumanda edin", "Use a switch", "Mit Schalter bedienen", "Управляйте выключателем"),
                  t("Hatta bir anahtar koyun; ampulü gereksiz yakmak aküyü boşaltır.", "Put a switch on the line; leaving the bulb on drains the battery.", "Bauen Sie einen Schalter ein; unnötiges Leuchten entleert die Batterie.", "Поставьте выключатель: лишнее горение разряжает аккумулятор."))]
        xs = [("lexron-pwm-20a", XS["pwm"]), ("panel-50w", t("Küçük 12 V sistemler için kompakt panel.", "A compact panel for small 12 V systems.", "Ein kompaktes Modul für kleine 12-V-Anlagen.", "Компактная панель для небольших систем 12 В.")),
              ("kablo-solar-5m", XS["kablo"]), ("mc4-set", XS["mc4"])]
        kicker = t("💡 LED Ampul", "💡 LED Bulb", "💡 LED-Lampe", "💡 Светодиодная лампа")
        lead = t("Hero LED 10 W 12 V DC LED ampul: 12–60 V AC/DC aralığında çalışır, 850 lümen beyaz ışık verir; karavan, tekne ve akülü güneş sistemlerinde doğrudan aküden yanar.",
                 "Hero LED 10 W 12 V DC LED bulb: works on 12–60 V AC/DC and gives 850 lumens of white light; runs straight from the battery in caravans, boats and solar battery systems.",
                 "Hero LED 10 W 12 V DC LED-Lampe: arbeitet mit 12–60 V AC/DC und liefert 850 Lumen weißes Licht; läuft direkt an der Batterie in Wohnmobilen, Booten und solaren Batterieanlagen.",
                 "Светодиодная лампа Hero LED 10 Вт 12 В DC: работает от 12–60 В AC/DC, даёт 850 люмен белого света; питается прямо от аккумулятора в автодомах, лодках и солнечных системах.")
        cta = t("Ampulü bugün sipariş edin", "Order the bulb today", "Bestellen Sie die Lampe noch heute", "Закажите лампу сегодня")
        how_p = t("Ampul akülü sistemde aküden ya da şarj kontrol cihazının yük çıkışından beslenir.",
                  "In a battery system the bulb is fed from the battery or from the charge controller's load output.",
                  "In einer Batterieanlage wird die Lampe aus der Batterie oder vom Lastausgang des Ladereglers versorgt.",
                  "В системе с АКБ лампа питается от аккумулятора или от выхода нагрузки контроллера.")
    else:
        sp = [BR, (ROW["model"], k("HL-5151")), (ROW["guc"], u("100 W")),
              (t("Işık kaynağı", "Light source", "Lichtquelle", "Источник света"), k("SMD LED")),
              (t("Renk sıcaklığı", "Colour temperature", "Farbtemperatur", "Цветовая температура"), t("6500 K (beyaz ışık)", "6500 K (white light)", "6500 K (weißes Licht)", "6500 K (белый свет)")),
              (t("Enerji kaynağı", "Power source", "Energiequelle", "Источник питания"), t("Güneş paneli (ürünle birlikte)", "Solar panel (supplied)", "Solarmodul (im Lieferumfang)", "Солнечная панель (в комплекте)")),
              (t("Sensör", "Sensor", "Sensor", "Датчик"), t("Hareket sensörü — otomatik yanma", "Motion sensor — automatic switch-on", "Bewegungssensor — automatisches Einschalten", "Датчик движения — автовключение")),
              (t("Kumanda", "Control", "Bedienung", "Управление"), t("Uzaktan kumanda", "Remote control", "Fernbedienung", "Пульт ДУ")),
              (t("Koruma sınıfı", "Protection class", "Schutzart", "Класс защиты"), k("IP65")),
              (t("Ömür", "Lifetime", "Lebensdauer", "Ресурс"), t("30.000 saat", "30,000 hours", "30.000 Stunden", "30 000 часов")),
              (ROW["diger"], SOR)]
        faq = [
            (t("Elektrik bağlantısı gerekir mi?", "Does it need a mains connection?", "Braucht sie einen Stromanschluss?", "Нужно ли подключение к сети?"),
             t("Hayır. Armatür gündüz güneş paneliyle şarj olur, gece kendi kendine çalışır; elektrik hattı çekmeye gerek yoktur.",
               "No. The light charges from its solar panel during the day and works on its own at night; no power line is needed.",
               "Nein. Die Leuchte lädt tagsüber über ihr Solarmodul und arbeitet nachts selbstständig; eine Stromleitung ist nicht nötig.",
               "Нет. Днём светильник заряжается от солнечной панели, ночью работает сам; прокладывать электролинию не нужно.")),
            (t("Hareket sensörü nasıl çalışır?", "How does the motion sensor work?", "Wie funktioniert der Bewegungssensor?", "Как работает датчик движения?"),
             t("Sensör hareket algıladığında armatür otomatik yanar; çalışma modlarını uzaktan kumandayla seçebilirsiniz.",
               "When the sensor detects motion the light switches on automatically; you can choose the operating modes with the remote control.",
               "Erkennt der Sensor Bewegung, schaltet sich die Leuchte automatisch ein; die Betriebsarten wählen Sie mit der Fernbedienung.",
               "При обнаружении движения светильник включается автоматически; режимы работы выбираются с пульта.")),
            (t("Kaç saat yanar, akü kapasitesi nedir?", "How long does it run, and what is the battery capacity?", "Wie lange leuchtet sie, welche Akkukapazität hat sie?", "Сколько светит и какая ёмкость аккумулятора?"),
             t("Yanma süresi güneşlenmeye ve seçilen moda göre değişir. Akü kapasitesi ve şarj süresi tanıtım bilgisinde yer almıyor; sipariş öncesi bize yazın, üreticiden teyit edelim.",
               "Run time depends on sunlight and the selected mode. Battery capacity and charging time are not in the product information; write to us before ordering and we'll confirm with the manufacturer.",
               "Die Leuchtdauer hängt von Sonneneinstrahlung und gewähltem Modus ab. Akkukapazität und Ladezeit stehen nicht in den Produktinformationen; schreiben Sie uns vor der Bestellung, wir klären es mit dem Hersteller.",
               "Время работы зависит от солнца и выбранного режима. Ёмкость аккумулятора и время зарядки в описании не указаны; напишите нам до заказа — уточним у производителя.")),
            (t("Nereye monte edilir?", "Where is it mounted?", "Wo wird sie montiert?", "Куда монтируется?"),
             t("Direğe, duvara ya da bahçe ayağına monte edilir; güneş panelinin gün boyu gölgesiz bir yönde, tercihen güneye bakması gerekir.",
               "On a pole, a wall or a garden post; the solar panel should face a shade-free direction all day, preferably south.",
               "An Mast, Wand oder Gartenpfosten; das Solarmodul sollte ganztägig schattenfrei, möglichst nach Süden ausgerichtet sein.",
               "На столб, стену или садовую стойку; солнечная панель должна весь день быть без тени, желательно на юг.")),
            Q_KUR]
        use = [("🏡", t("Bahçe", "Gardens", "Gärten", "Сады"), t("Elektrik hattı çekmeden bahçe aydınlatması.", "Garden lighting without running a power line.", "Gartenbeleuchtung ohne Stromleitung.", "Освещение сада без прокладки линии.")),
               ("🛣️", t("Sokak ve site yolu", "Streets and estate roads", "Straßen und Wohnanlagen", "Улицы и дороги в комплексах"), t("Yol ve geçiş aydınlatması.", "Road and path lighting.", "Weg- und Durchgangsbeleuchtung.", "Освещение дорог и проходов.")),
               ("🅿️", t("Otopark", "Car parks", "Parkplätze", "Парковки"), t("Hareketle yanan otopark aydınlatması.", "Car park lighting that switches on with motion.", "Parkplatzbeleuchtung mit Bewegungsschaltung.", "Освещение парковки с включением по движению.")),
               ("🏭", t("Fabrika ve depo", "Factories and depots", "Fabriken und Lager", "Заводы и склады"), t("Saha ve çevre aydınlatması.", "Yard and perimeter lighting.", "Hof- und Umfeldbeleuchtung.", "Освещение территории и периметра."))]
        flow = [("☀️", t("Güneş paneli", "Solar panel", "Solarmodul", "Солнечная панель"), t("gündüz şarj", "charges by day", "lädt tagsüber", "заряд днём")),
                ("🔋", t("Dahili depolama", "Built-in storage", "Integrierter Speicher", "Встроенный накопитель"), t("armatürde", "in the luminaire", "in der Leuchte", "в светильнике")),
                ("🚶", t("Hareket sensörü", "Motion sensor", "Bewegungssensor", "Датчик движения"), t("otomatik yanma", "auto switch-on", "autom. Einschalten", "автовключение")),
                ("💡", t("Gece aydınlatma", "Night lighting", "Nachtbeleuchtung", "Ночное освещение"), u("100 W"))]
        steps = [(t("Yer seçin", "Choose the spot", "Den Standort wählen", "Выберите место"),
                  t("Panelin gün boyu güneş alacağı, gölgesiz bir yer seçin.", "Choose a spot where the panel gets sun all day without shade.", "Wählen Sie einen Ort, an dem das Modul ganztägig schattenfrei Sonne bekommt.", "Выберите место, где панель весь день на солнце без тени.")),
                 (t("Monte edin", "Mount it", "Montieren", "Смонтируйте"),
                  t("Armatürü direğe ya da duvara sabitleyin, paneli güneye yönlendirin.", "Fix the luminaire to a pole or wall and point the panel south.", "Befestigen Sie die Leuchte an Mast oder Wand und richten Sie das Modul nach Süden aus.", "Закрепите светильник на столбе или стене, направьте панель на юг.")),
                 (t("Modu seçin", "Choose the mode", "Modus wählen", "Выберите режим"),
                  t("Uzaktan kumandayla çalışma modunu seçin; ilk kullanımdan önce paneli güneşte şarj olmaya bırakın.", "Choose the operating mode with the remote; let the panel charge in the sun before first use.", "Wählen Sie den Betriebsmodus per Fernbedienung; lassen Sie das Modul vor dem ersten Einsatz in der Sonne laden.", "Выберите режим пультом; перед первым использованием дайте панели зарядиться на солнце."))]
        xs = [(x, XL[x]) for x in ("hero-led-solar-sokak-200w", "hero-led-solar-sokak-600w", "hero-led-bahce-50w", "hero-led-aplik-50w")]
        kicker = t("🌙 Solar Aydınlatma", "🌙 Solar Lighting", "🌙 Solarbeleuchtung", "🌙 Солнечное освещение")
        lead = t("Hero LED 100 W solar sokak armatürü: güneş paneliyle gündüz şarj olur, gece hareket sensörüyle yanar; elektrik hattı gerektirmez.",
                 "Hero LED 100 W solar street light: charges from its solar panel by day and lights up at night with a motion sensor; no power line needed.",
                 "Hero LED 100 W Solar-Straßenleuchte: lädt tagsüber über ihr Solarmodul und leuchtet nachts per Bewegungssensor; keine Stromleitung nötig.",
                 "Солнечный уличный светильник Hero LED 100 Вт: днём заряжается от панели, ночью светит по датчику движения; электролиния не нужна.")
        cta = t("Solar armatürü bugün sipariş edin", "Order the solar street light today", "Bestellen Sie die Solarleuchte noch heute", "Закажите солнечный светильник сегодня")
        how_p = t("Gündüz panel enerji toplar, gece armatür bu enerjiyle yanar; sensör ve kumanda çalışma şeklini belirler.",
                  "By day the panel collects energy, at night the light runs on it; the sensor and remote set how it operates.",
                  "Tagsüber sammelt das Modul Energie, nachts leuchtet die Leuchte damit; Sensor und Fernbedienung bestimmen den Betrieb.",
                  "Днём панель накапливает энергию, ночью светильник работает на ней; режим задают датчик и пульт.")
    return {
        "id": pid, "file": pid + ".html",
        "kaynak": t("Değerler üreticinin ürün tanıtım bilgisinden alınmıştır. Listede olmayan bir değer için bize yazın; üreticiden teyit edelim.",
                    "Values are taken from the manufacturer's product information. For any value not listed, write to us and we'll confirm it with the manufacturer.",
                    "Die Werte stammen aus den Produktinformationen des Herstellers. Für nicht aufgeführte Werte schreiben Sie uns; wir klären sie mit dem Hersteller.",
                    "Значения взяты из информации производителя. Если нужного значения нет, напишите нам — уточним у производителя."),
        "title": "%s | GESPA Enerji" % p["name"], "desc": p["desc"],
        "alt": t("%s — ürün fotoğrafı" % p["name"], "%s — product photo" % H.REG[p["name"]][0], "%s — Produktfoto" % H.REG[p["name"]][1], "%s — фото товара" % H.REG[p["name"]][2]),
        "kicker": kicker, "lead": lead,
        "info": [("🏷️", t("Marka: Hero LED", "Brand: Hero LED", "Marke: Hero LED", "Марка: Hero LED"))],
        "chips": p["chips"], "about": [p["desc"]], "specs": sp,
        "gloss": (t("Akülü güneş sistemi nedir?", "What is an off-grid solar system?", "Was ist eine Solar-Inselanlage?", "Что такое автономная солнечная система?"), "sozluk.html#off-grid"),
        "use": use,
        "use_p": t("Elektriğin olmadığı ya da akülü sistemle çalışılan yerlerde aydınlatma.",
                   "Lighting where there is no mains or where a battery system is used.",
                   "Beleuchtung dort, wo es keinen Netzstrom gibt oder ein Batteriesystem läuft.",
                   "Освещение там, где нет сети или используется система с АКБ."),
        "how_p": how_p, "flow": flow, "flow_here": 3, "flow_notes": [], "steps": steps,
        "tips": [t("Bağlantı ve montajda gerilim değerlerini kontrol edin; şüphede bize yazın.",
                   "Check the voltage values when wiring and mounting; if in doubt, write to us.",
                   "Prüfen Sie bei Anschluss und Montage die Spannungswerte; im Zweifel schreiben Sie uns.",
                   "При подключении и монтаже проверяйте напряжения; если сомневаетесь — напишите нам.")],
        "xsell": xs, "faq": faq,
        "note": (t("Sisteminizi birlikte kuralım", "Let's build your system together", "Lassen Sie uns Ihre Anlage gemeinsam planen", "Соберём систему вместе"),
                 t("Aydınlatmanızı besleyecek panel, akü ve şarj kontrol cihazını Sistem Kurucu ile birkaç adımda görün.",
                   "See the panel, battery and charge controller to power your lighting in a few steps with the System Builder.",
                   "Sehen Sie mit dem System-Konfigurator in wenigen Schritten Modul, Batterie und Laderegler für Ihre Beleuchtung.",
                   "Подберите панель, аккумулятор и контроллер для освещения за несколько шагов в конструкторе систем."),
                 "sistem-kur.html",
                 t("Sistem Kurucu'yu açın →", "Open the System Builder →", "System-Konfigurator öffnen →", "Открыть конструктор систем →")),
        "cta": cta,
    }


# ------------------------------------------------------------ 5'li alımlı Hero LED
XL = {
    "hero-led-aplik-50w": t("Duvara monte 50 W solar aplik, 3 renk + RGB.", "50 W solar wall light, 3 colours + RGB.", "50-W-Solar-Wandleuchte, 3 Farben + RGB.", "Солнечный настенный светильник 50 Вт, 3 цвета + RGB."),
    "hero-led-bahce-50w": t("Set ve kolon üstü 50 W solar bahçe armatürü.", "50 W solar light for ledges and pillar tops.", "50-W-Solarleuchte für Sockel und Pfeilerköpfe.", "Солнечный светильник 50 Вт на бордюр и столб."),
    "hero-led-solar-sokak-100w": t("Sensörlü 100 W solar sokak armatürü.", "100 W solar street light with sensor.", "100-W-Solar-Straßenleuchte mit Sensor.", "Солнечный уличный светильник 100 Вт с датчиком."),
    "hero-led-solar-sokak-200w": t("Sensörlü 200 W solar sokak armatürü.", "200 W solar street light with sensor.", "200-W-Solar-Straßenleuchte mit Sensor.", "Солнечный уличный светильник 200 Вт с датчиком."),
    "hero-led-solar-sokak-600w": t("Geniş alanlar için radar sensörlü 600 W solar armatür.", "600 W solar light with radar sensor for large areas.", "600-W-Solarleuchte mit Radarsensor für große Flächen.", "Солнечный светильник 600 Вт с радаром для больших площадей."),
}
Q_BULK = (t("5 adet ve üzeri alımda fiyat değişiyor mu?", "Is there a price for 5 or more?", "Gibt es einen Preis ab 5 Stück?", "Есть ли цена от 5 штук?"),
          t("Evet. 5 adet ve üzeri alımda daha düşük adet fiyatı uygulanır; bu fiyat ürün fiyatının altında yazar. Sepette adet 5'e ulaşınca adet fiyatı kendiliğinden düşer, ayrıca bir kod girmeniz gerekmez.",
            "Yes. Buying 5 or more gets a lower unit price, shown under the product price. When the quantity in the cart reaches 5 the unit price drops automatically; no code is needed.",
            "Ja. Ab 5 Stück gilt ein niedrigerer Stückpreis, er steht unter dem Produktpreis. Erreicht die Menge im Warenkorb 5, sinkt der Stückpreis automatisch; ein Code ist nicht nötig.",
            "Да. При покупке от 5 штук действует более низкая цена за штуку, она указана под ценой товара. Когда в корзине 5 штук, цена за штуку снижается автоматически; код не нужен."))


def r(tr):
    """Daha önce kayıtlı (çevirisi olan) metni aynen kullan."""
    if tr not in H.REG:
        sys.exit("KAYITSIZ METİN: %r" % tr)
    return tr


def lighting2(pk, pid):
    p = pk[pid]
    BR = (ROW["marka"], k("Hero LED"))
    SICAK = t("Renk sıcaklığı", "Colour temperature", "Farbtemperatur", "Цветовая температура")
    KUM = (t("Kumanda", "Control", "Bedienung", "Управление"), t("Uzaktan kumanda", "Remote control", "Fernbedienung", "Пульт ДУ"))
    IP = t("Koruma sınıfı", "Protection class", "Schutzart", "Класс защиты")
    OMUR = t("Ömür", "Lifetime", "Lebensdauer", "Ресурс")
    KAYNAKR = t("Enerji kaynağı", "Power source", "Energiequelle", "Источник питания")
    Q_ELK = (r("Elektrik bağlantısı gerekir mi?"), r("Hayır. Armatür gündüz güneş paneliyle şarj olur, gece kendi kendine çalışır; elektrik hattı çekmeye gerek yoktur."))
    STEP_YER = (r("Yer seçin"), r("Panelin gün boyu güneş alacağı, gölgesiz bir yer seçin."))
    STEP_MOD = (r("Modu seçin"), r("Uzaktan kumandayla çalışma modunu seçin; ilk kullanımdan önce paneli güneşte şarj olmaya bırakın."))
    FLOW_PV = ("☀️", r("Güneş paneli"), r("gündüz şarj"))
    FLOW_DEP = ("🔋", r("Dahili depolama"), r("armatürde"))
    small = pid in ("hero-led-aplik-50w", "hero-led-bahce-50w")
    if small:
        aplik = pid == "hero-led-aplik-50w"
        sp = [BR, (ROW["model"], k("HL-5181" if aplik else "HL-5180")), (ROW["guc"], u("50 W")),
              (r("Işık akısı"), t("4000 lm", "4000 lm", "4000 lm", "4000 лм")),
              (SICAK, t("3200 K / 4000 K / 6500 K + RGB", "3200 K / 4000 K / 6500 K + RGB", "3200 K / 4000 K / 6500 K + RGB", "3200 K / 4000 K / 6500 K + RGB")),
              (t("Işık açısı", "Beam angle", "Abstrahlwinkel", "Угол освещения"), k("60°")),
              (KAYNAKR, t("Güneş paneli (armatürün üstünde)", "Solar panel (on top of the light)", "Solarmodul (oben auf der Leuchte)", "Солнечная панель (сверху светильника)")),
              (t("Şarj süresi", "Charging time", "Ladezeit", "Время зарядки"), t("6 saat", "6 hours", "6 Stunden", "6 часов")),
              (t("Çalışma süresi", "Run time", "Leuchtdauer", "Время работы"), t("8 saat", "8 hours", "8 Stunden", "8 часов")),
              KUM,
              (IP, t("IP65 · Class I", "IP65 · Class I", "IP65 · Schutzklasse I", "IP65 · класс I")),
              (r("Çalışma sıcaklığı"), k("−10 ~ +45 °C")),
              (OMUR, t("15.000 saat", "15,000 hours", "15.000 Stunden", "15 000 часов")),
              (r("Frekans"), r("50–60 Hz")),
              (ROW["olcu"], u("160 × 160 × 213 mm")),
              (t("Montaj", "Mounting", "Montage", "Монтаж"),
               t("Duvar tipi", "Wall mounting", "Wandmontage", "Настенный") if aplik else
               t("Set üstü / duvar tipi", "Pillar top / wall", "Pfeilerkopf / Wand", "На столб / на стену")),
              (t("Kutu içeriği", "Box contents", "Lieferumfang", "Комплектация"),
               t("Armatür, uzaktan kumanda, montaj aparatları, kullanım kılavuzu", "Light, remote control, mounting kit, user manual", "Leuchte, Fernbedienung, Montageset, Bedienungsanleitung", "Светильник, пульт ДУ, крепёж, инструкция")),
              (ROW["belge"], k("CE · RoHS"))]
        faq = [Q_ELK,
               (t("Işık rengini nasıl değiştiririm?", "How do I change the light colour?", "Wie ändere ich die Lichtfarbe?", "Как сменить цвет света?"),
                t("Uzaktan kumandayla 6500 K beyaz, 4000 K ılık beyaz ve 3200 K sıcak beyaz ışık ile RGB renkler arasında geçiş yapabilirsiniz.",
                  "With the remote you can switch between 6500 K white, 4000 K neutral white, 3200 K warm white and RGB colours.",
                  "Mit der Fernbedienung wechseln Sie zwischen 6500 K Weiß, 4000 K Neutralweiß, 3200 K Warmweiß und RGB-Farben.",
                  "С пульта можно переключать белый 6500 K, нейтральный 4000 K, тёплый 3200 K и цвета RGB.")),
               (t("Kaç saat yanar?", "How long does it run?", "Wie lange leuchtet sie?", "Сколько она светит?"),
                t("Üretici bilgisine göre güneşte yaklaşık 6 saatte şarj olur ve 8 saat çalışır. Gerçek süre güneşlenmeye, mevsime ve seçilen ışık moduna göre değişir.",
                  "According to the manufacturer it charges in about 6 hours of sun and runs for 8 hours. The actual time depends on sunlight, season and the selected light mode.",
                  "Laut Hersteller lädt sie in etwa 6 Sonnenstunden und leuchtet 8 Stunden. Die tatsächliche Dauer hängt von Sonne, Jahreszeit und gewähltem Lichtmodus ab.",
                  "По данным производителя заряжается примерно за 6 часов солнца и работает 8 часов. Реальное время зависит от солнца, сезона и режима света.")),
               Q_BULK, Q_KUR]
        if aplik:
            use = [("🚪", t("Giriş ve kapı", "Entrances and doors", "Eingänge und Türen", "Входы и двери"), t("Kapı yanı ve giriş aydınlatması.", "Lighting beside doors and at entrances.", "Licht neben Türen und am Eingang.", "Освещение у дверей и входа.")),
                   ("🧱", t("Bahçe duvarı", "Garden walls", "Gartenmauern", "Садовые ограды"), t("Kablo çekmeden duvar aydınlatması.", "Wall lighting without running cable.", "Wandbeleuchtung ohne Kabel.", "Освещение стен без прокладки кабеля.")),
                   ("🌿", t("Teras ve balkon", "Terraces and balconies", "Terrassen und Balkone", "Террасы и балконы"), t("Renkli ve beyaz ışık seçeneği.", "Coloured or white light.", "Farbiges oder weißes Licht.", "Цветной или белый свет.")),
                   ("🏡", t("Bağ evi", "Country houses", "Ferienhäuser", "Дачи"), t("Şebekesiz evlerde dış aydınlatma.", "Outdoor lighting for off-grid homes.", "Außenlicht für netzferne Häuser.", "Наружный свет для домов без сети."))]
            mount = t("Armatürü montaj aparatlarıyla duvara sabitleyin; üstteki panelin gün boyu güneş görmesine dikkat edin.",
                      "Fix the light to the wall with the mounting kit; make sure the panel on top sees the sun all day.",
                      "Befestigen Sie die Leuchte mit dem Montageset an der Wand; das Modul oben sollte ganztägig Sonne bekommen.",
                      "Закрепите светильник на стене крепежом; панель сверху должна весь день видеть солнце.")
            lead = t("Hero LED 50 W solar LED aplik: üstündeki güneş paneliyle şarj olur, gece 4000 lümen beyaz ya da RGB ışık verir; elektrik hattı gerektirmez.",
                     "Hero LED 50 W solar LED wall light: charges from the panel on top and gives 4000 lumens of white or RGB light at night; no power line needed.",
                     "Hero LED 50 W Solar-LED-Wandleuchte: lädt über das Modul auf der Oberseite und gibt nachts 4000 Lumen weißes oder RGB-Licht; keine Stromleitung nötig.",
                     "Солнечный настенный светильник Hero LED 50 Вт: заряжается от панели сверху, ночью даёт 4000 люмен белого или RGB-света; электролиния не нужна.")
            xs_ids = ("hero-led-bahce-50w", "hero-led-solar-sokak-100w", "hero-led-solar-sokak-200w", "hero-led-solar-sokak-600w")
        else:
            use = [("🏛️", t("Kolon ve set başı", "Pillar and ledge tops", "Pfeiler- und Sockelköpfe", "Верх колонн и бордюров"), t("Bahçe duvarı ve kolon üstü aydınlatma.", "Lighting on garden walls and pillar tops.", "Licht auf Gartenmauern und Pfeilern.", "Освещение на оградах и колоннах.")),
                   ("🚶", t("Bahçe yolu", "Garden paths", "Gartenwege", "Садовые дорожки"), t("Yol kenarı ve geçiş aydınlatması.", "Path-side and walkway lighting.", "Weg- und Durchgangsbeleuchtung.", "Освещение дорожек и проходов.")),
                   ("🚪", t("Giriş ve kapı", "Entrances and doors", "Eingänge und Türen", "Входы и двери"), t("Bahçe kapısı ve giriş aydınlatması.", "Garden gate and entrance lighting.", "Licht an Gartentor und Eingang.", "Освещение калитки и входа.")),
                   ("🌿", t("Teras ve balkon", "Terraces and balconies", "Terrassen und Balkone", "Террасы и балконы"), t("Renkli ve beyaz ışık seçeneği.", "Coloured or white light.", "Farbiges oder weißes Licht.", "Цветной или белый свет."))]
            mount = t("Armatürü montaj aparatlarıyla set, kolon başı ya da duvara sabitleyin; üstteki panelin gün boyu güneş görmesine dikkat edin.",
                      "Fix the light to a ledge, pillar top or wall with the mounting kit; make sure the panel on top sees the sun all day.",
                      "Befestigen Sie die Leuchte mit dem Montageset auf Sockel, Pfeilerkopf oder Wand; das Modul oben sollte ganztägig Sonne bekommen.",
                      "Закрепите светильник на бордюре, столбе или стене крепежом; панель сверху должна весь день видеть солнце.")
            lead = t("Hero LED 50 W solar set üstü bahçe armatürü: kolon, set ya da duvara takılır, üstündeki güneş paneliyle şarj olur ve gece 4000 lümen beyaz ya da RGB ışık verir.",
                     "Hero LED 50 W solar pillar-top garden light: fits on pillars, ledges or walls, charges from the panel on top and gives 4000 lumens of white or RGB light at night.",
                     "Hero LED 50 W Solar-Pfeilerleuchte: für Pfeiler, Sockel oder Wand, lädt über das Modul auf der Oberseite und gibt nachts 4000 Lumen weißes oder RGB-Licht.",
                     "Садовый солнечный светильник Hero LED 50 Вт: ставится на колонну, бордюр или стену, заряжается от панели сверху и ночью даёт 4000 люмен белого или RGB-света.")
            xs_ids = ("hero-led-aplik-50w", "hero-led-solar-sokak-100w", "hero-led-solar-sokak-200w", "hero-led-solar-sokak-600w")
        flow = [FLOW_PV, FLOW_DEP,
                ("🎛️", r("Uzaktan kumanda"), t("3 renk + RGB", "3 colours + RGB", "3 Farben + RGB", "3 цвета + RGB")),
                ("💡", r("Gece aydınlatma"), u("50 W"))]
        steps = [STEP_YER, (r("Monte edin"), mount), STEP_MOD]
        cta = t("Solar aydınlatmayı bugün sipariş edin", "Order the solar light today", "Bestellen Sie die Solarleuchte noch heute", "Закажите солнечный светильник сегодня")
    else:
        big = pid == "hero-led-solar-sokak-600w"
        W = "600 W" if big else "200 W"
        sp = [BR, (ROW["model"], k("HL-5157" if big else "HL-5153")), (ROW["guc"], u(W)),
              (r("Işık kaynağı"), k("SMD LED")),
              (SICAK, r("6500 K (beyaz ışık)")),
              (KAYNAKR, r("Güneş paneli (ürünle birlikte)")),
              (r("Sensör"), t("Radar hareket sensörü", "Radar motion sensor", "Radar-Bewegungssensor", "Радарный датчик движения") if big else r("Hareket sensörü — otomatik yanma")),
              (t("Çalışma modu", "Operating mode", "Betriebsart", "Режим работы"),
               t("Sensör modu · sabit yanma zaman ayarı", "Sensor mode · fixed-on timer", "Sensormodus · Zeitschaltung für Dauerlicht", "Режим датчика · таймер постоянного свечения"))]
        if big:
            sp.append((r("Çalışma süresi"), t("Sensör modunda 24–36 saat · sabit yanmada 6–8 saat (kutu bilgisi)", "24–36 h in sensor mode · 6–8 h fixed-on (box information)", "24–36 h im Sensormodus · 6–8 h Dauerlicht (Angabe auf der Verpackung)", "24–36 ч в режиме датчика · 6–8 ч постоянно (данные упаковки)")))
        sp += [KUM, (IP, k("IP65")), (OMUR, r("30.000 saat")),
               (ROW["olcu"], t("29,8 × 46,5 cm (armatür)", "29.8 × 46.5 cm (luminaire)", "29,8 × 46,5 cm (Leuchte)", "29,8 × 46,5 см (светильник)") if big else
                t("188 × 586 mm (armatür)", "188 × 586 mm (luminaire)", "188 × 586 mm (Leuchte)", "188 × 586 мм (светильник)")),
               (ROW["diger"], SOR)]
        if big:
            q_sure = (r("Kaç saat yanar?"),
                      t("Kutu bilgisine göre sensör modunda 24–36 saat, sabit yanma modunda 6–8 saat çalışır; süre güneşlenmeye ve mevsime göre değişir. Akü kapasitesi tanıtım bilgisinde yer almıyor; sipariş öncesi bize yazın, üreticiden teyit edelim.",
                        "According to the box it runs 24–36 hours in sensor mode and 6–8 hours in fixed-on mode; the time depends on sunlight and season. Battery capacity is not in the product information; write to us before ordering and we'll confirm with the manufacturer.",
                        "Laut Verpackung leuchtet sie 24–36 Stunden im Sensormodus und 6–8 Stunden im Dauerlicht; die Dauer hängt von Sonne und Jahreszeit ab. Die Akkukapazität steht nicht in den Produktinformationen; schreiben Sie uns vor der Bestellung, wir klären es mit dem Hersteller.",
                        "По данным упаковки — 24–36 часов в режиме датчика и 6–8 часов при постоянном свечении; время зависит от солнца и сезона. Ёмкость аккумулятора в описании не указана; напишите нам до заказа — уточним у производителя."))
        else:
            q_sure = (r("Kaç saat yanar, akü kapasitesi nedir?"), r("Yanma süresi güneşlenmeye ve seçilen moda göre değişir. Akü kapasitesi ve şarj süresi tanıtım bilgisinde yer almıyor; sipariş öncesi bize yazın, üreticiden teyit edelim."))
        faq = [Q_ELK,
               (r("Hareket sensörü nasıl çalışır?"), r("Sensör hareket algıladığında armatür otomatik yanar; çalışma modlarını uzaktan kumandayla seçebilirsiniz.")),
               q_sure,
               (r("Nereye monte edilir?"), r("Direğe, duvara ya da bahçe ayağına monte edilir; güneş panelinin gün boyu gölgesiz bir yönde, tercihen güneye bakması gerekir.")),
               Q_BULK, Q_KUR]
        use = [("🏡", r("Bahçe"), r("Elektrik hattı çekmeden bahçe aydınlatması.")),
               ("🛣️", r("Sokak ve site yolu"), r("Yol ve geçiş aydınlatması.")),
               ("🅿️", r("Otopark"), r("Hareketle yanan otopark aydınlatması.")),
               ("🏭", r("Fabrika ve depo"), r("Saha ve çevre aydınlatması."))]
        flow = [FLOW_PV, FLOW_DEP,
                ("📡", t("Radar sensör", "Radar sensor", "Radarsensor", "Радарный датчик"), r("otomatik yanma")) if big else ("🚶", r("Hareket sensörü"), r("otomatik yanma")),
                ("💡", r("Gece aydınlatma"), u(W))]
        steps = [STEP_YER, (r("Monte edin"), r("Armatürü direğe ya da duvara sabitleyin, paneli güneye yönlendirin.")), STEP_MOD]
        if big:
            lead = t("Hero LED 600 W solar sokak armatürü: geniş alanlar için; ayrı güneş paneliyle şarj olur, radar sensörüyle yanar, elektrik hattı ve faturası gerektirmez.",
                     "Hero LED 600 W solar street light for large areas: charges from a separate solar panel and switches on with a radar sensor; no power line, no electricity bill.",
                     "Hero LED 600 W Solar-Straßenleuchte für große Flächen: lädt über ein separates Solarmodul und schaltet per Radarsensor; ohne Stromleitung und Stromrechnung.",
                     "Солнечный уличный светильник Hero LED 600 Вт для больших площадей: заряжается от отдельной панели, включается по радару; без электролинии и счетов.")
            xs_ids = ("hero-led-solar-sokak-200w", "hero-led-solar-sokak-100w", "hero-led-bahce-50w", "hero-led-aplik-50w")
        else:
            lead = t("Hero LED 200 W solar sokak armatürü: güneş paneliyle gündüz şarj olur, gece hareket sensörüyle ya da sabit yanma modunda çalışır; elektrik hattı gerektirmez.",
                     "Hero LED 200 W solar street light: charges from its solar panel by day and works at night by motion sensor or in fixed-on mode; no power line needed.",
                     "Hero LED 200 W Solar-Straßenleuchte: lädt tagsüber über ihr Solarmodul und leuchtet nachts per Bewegungssensor oder als Dauerlicht; keine Stromleitung nötig.",
                     "Солнечный уличный светильник Hero LED 200 Вт: днём заряжается от панели, ночью работает по датчику движения или постоянно; электролиния не нужна.")
            xs_ids = ("hero-led-solar-sokak-600w", "hero-led-solar-sokak-100w", "hero-led-bahce-50w", "hero-led-aplik-50w")
        cta = r("Solar armatürü bugün sipariş edin")
    P = lighting(pk, "hero-led-solar-sokak-100w")
    P.update({
        "id": pid, "file": pid + ".html",
        "title": "%s | GESPA Enerji" % p["name"], "desc": p["desc"],
        "alt": t("%s — ürün fotoğrafı" % p["name"], "%s — product photo" % H.REG[p["name"]][0], "%s — Produktfoto" % H.REG[p["name"]][1], "%s — фото товара" % H.REG[p["name"]][2]),
        "lead": lead, "chips": p["chips"], "about": [p["desc"]], "specs": sp,
        "use": use, "use_p": t("Elektrik hattının olmadığı ya da kablo çekmenin zor olduğu dış alanlarda aydınlatma.",
                               "Outdoor lighting where there is no power line or running cable is difficult.",
                               "Außenbeleuchtung dort, wo es keine Stromleitung gibt oder Kabel schwer zu verlegen sind.",
                               "Наружное освещение там, где нет линии или сложно проложить кабель."),
        "how_p": r("Gündüz panel enerji toplar, gece armatür bu enerjiyle yanar; sensör ve kumanda çalışma şeklini belirler."),
        "flow": flow, "steps": steps, "faq": faq, "cta": cta,
        "xsell": [(x, XL[x]) for x in xs_ids],
    })
    return P


# ------------------------------------------------------------ WEBESTEN DC jeneratörler (21 Ara 2026)
# Kaynak: üreticinin ürün sayfaları (webesten.com/urun/…, 21 Ara 2026). YALNIZ şu değerler:
# maks. güç, çıkış gerilimi, maks. akım, 52–58 dB (mesafe/yük belirtilmemiş), 50 × 30 × 46 cm,
# manuel/kumanda/Bluetooth, LCD (gerilim, akım, çalışma durumu, uyarılar, enerji verisi),
# kutu içeriği. YAZILMAZ: yakıt türü, depo, tüketim, çalışma süresi, ağırlık, motor hacmi,
# garanti süresi, lityum/BMS uyumu, aküye göre otomatik çalışma, 230 V AC çıkış; "ultra sessiz",
# "uzun ömürlü", "güvenli kullanım" gibi mutlak iddialar (dB yazılır).
WB_MODELS = [  # id, dosya, gerilim, güç, akım
    ("webesten-dc-jenerator-12v", "webesten-12v-dc-jenerator.html", 12, 1200, 85),
    ("webesten-dc-jenerator-24v", "webesten-24v-dc-jenerator.html", 24, 1800, 65),
    ("webesten-dc-jenerator-48v", "webesten-48v-dc-jenerator.html", 48, 1800, 35),
]
KAYNAK["webesten"] = t(
    "Değerler üreticinin (WEBESTEN) ürün sayfasından alınmıştır. Yakıt türü, depo hacmi, tüketim, çalışma süresi, ağırlık ve garanti süresi üretici bilgisinde yer almıyor; bize yazın, üreticiden teyit edelim.",
    "Values are taken from the manufacturer's (WEBESTEN) product page. Fuel type, tank capacity, consumption, running time, weight and warranty period are not in the manufacturer's information; write to us and we'll confirm them with the manufacturer.",
    "Die Werte stammen von der Produktseite des Herstellers (WEBESTEN). Kraftstoffart, Tankinhalt, Verbrauch, Laufzeit, Gewicht und Garantiedauer stehen nicht in den Herstellerangaben; schreiben Sie uns, wir klären sie mit dem Hersteller.",
    "Значения взяты со страницы товара производителя (WEBESTEN). Вида топлива, объёма бака, расхода, времени работы, веса и срока гарантии в данных производителя нет; напишите нам — уточним у производителя.")
WB_DC = t("Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V cihazlar akünüzden inverter ile çalışır.",
          "The output is DC and charges the battery; it has no 220 V socket. 220 V devices run from your battery through an inverter.",
          "Der Ausgang ist DC und lädt die Batterie; eine 220-V-Steckdose gibt es nicht. 220-V-Geräte laufen über einen Wechselrichter an Ihrer Batterie.",
          "Выход DC, генератор заряжает АКБ; розетки 220 В нет. Приборы на 220 В работают от вашей АКБ через инвертор.")
WB_SAFE = t("Jeneratörde içten yanmalı motor vardır: egzoz gazı nedeniyle yalnız açık havada çalıştırın, kapalı alanda asla çalıştırmayın.",
            "The generator has a combustion engine: because of the exhaust gas, run it outdoors only and never in an enclosed space.",
            "Der Generator hat einen Verbrennungsmotor: wegen der Abgase nur im Freien betreiben, niemals in geschlossenen Räumen.",
            "У генератора двигатель внутреннего сгорания: из-за выхлопных газов запускайте его только на открытом воздухе и никогда в закрытом помещении.")
WB_BOX = [t("Jeneratör", "Generator", "Generator", "Генератор"),
          t("Uzaktan kumanda", "Remote control", "Fernbedienung", "Пульт ДУ"),
          t("Kullanım kılavuzu", "User manual", "Bedienungsanleitung", "Руководство пользователя"),
          t("Bağlantı kabloları", "Connection cables", "Anschlusskabel", "Соединительные кабели"),
          t("Garanti belgesi", "Warranty certificate", "Garantieschein", "Гарантийный талон")]
WB_BOX_H = t("Kutu içeriği", "Box contents", "Lieferumfang", "Комплектация")
WB_BOX_SRC = t("Üreticinin kutu içeriği listesi.", "The manufacturer's list of box contents.", "Lieferumfang laut Hersteller.", "Комплектация по данным производителя.")
WB_BOX_NOTE = t("Fotoğrafta görünen huni, yağ şişesi ve parça poşeti bu listede yer almaz; sipariş öncesi bize sorun, üreticiden teyit edelim.",
                "The funnel, oil bottle and parts bag visible in the photo are not on this list; ask us before ordering and we'll confirm with the manufacturer.",
                "Trichter, Ölflasche und Teilebeutel auf dem Foto stehen nicht auf dieser Liste; fragen Sie uns vor der Bestellung, wir klären es mit dem Hersteller.",
                "Воронки, бутылки масла и пакета с деталями, видимых на фото, в этом списке нет; спросите нас до заказа — уточним у производителя.")
WB_LCD = t("Gerilim, akım, çalışma durumu, uyarılar ve enerji verisi", "Voltage, current, running state, warnings and energy data",
           "Spannung, Strom, Betriebszustand, Warnungen und Energiedaten", "Напряжение, ток, режим работы, предупреждения и данные об энергии")
WB_CTRL = t("Manuel çalıştırma · uzaktan kumanda · Bluetooth", "Manual start · remote control · Bluetooth",
            "Manueller Start · Fernbedienung · Bluetooth", "Ручной запуск · пульт ДУ · Bluetooth")
WB_ALT_MAIN = t("WEBESTEN DC portatif jeneratör, uzaktan kumanda ve akü bağlantı kablosuyla",
                "WEBESTEN DC portable generator with remote control and battery connection cable",
                "WEBESTEN DC-Stromerzeuger mit Fernbedienung und Batterieanschlusskabel",
                "Портативный DC-генератор WEBESTEN с пультом ДУ и кабелем подключения АКБ")
GALLERY["webesten-dc-jenerator-12v"] = [
    ("assets/img/products/webesten-dc-jenerator-12v-olcu.webp",
     t("WEBESTEN 12 V DC jeneratör ölçüleri: 50 × 30 × 46 cm", "WEBESTEN 12 V DC generator dimensions: 50 × 30 × 46 cm",
       "Maße des WEBESTEN 12 V DC-Generators: 50 × 30 × 46 cm", "Размеры DC-генератора WEBESTEN 12 В: 50 × 30 × 46 см")),
    ("assets/img/products/webesten-dc-jenerator-12v-kontrol.webp",
     t("Beş kontrol modu: manuel çalıştırma, Bluetooth, uzaktan kumanda, güç göstergesi ve LCD ekran",
       "Five control modes: manual start, Bluetooth, remote control, power indicator and LCD display",
       "Fünf Bedienarten: manueller Start, Bluetooth, Fernbedienung, Betriebsanzeige und LCD-Display",
       "Пять способов управления: ручной запуск, Bluetooth, пульт ДУ, индикатор питания и ЖК-дисплей")),
]


def _v(n):
    return u("%d V" % n)


def webesten_gen(pk, pid):
    """WEBESTEN DC portatif jeneratör (12/24/48 V) — aküyü şarj eden DC jeneratör."""
    _, file, V, W, A = next(m for m in WB_MODELS if m[0] == pid)
    p = pk[pid]
    vs, ws, as_ = "%d V" % V, "%d W" % W, "%d A" % A
    ru_v = "%d В" % V
    sp = [
        (ROW["marka"], k("WEBESTEN")),
        (t("Ürün türü", "Product type", "Produkttyp", "Тип изделия"),
         t("DC portatif jeneratör (akü şarjı)", "DC portable generator (battery charging)", "Tragbarer DC-Stromerzeuger (Akkuladung)", "Портативный DC-генератор (заряд АКБ)")),
        (t("Maksimum güç", "Maximum power", "Maximale Leistung", "Максимальная мощность"), u(ws)),
        (t("Çıkış gerilimi", "Output voltage", "Ausgangsspannung", "Выходное напряжение"), u(vs + " DC")),
        (t("Maksimum akım", "Maximum current", "Maximaler Strom", "Максимальный ток"), u(as_)),
        (t("220 V priz", "220 V socket", "220-V-Steckdose", "Розетка 220 В"),
         t("Yok — 220 V cihazlar aküden inverter ile çalışır", "None — 220 V devices run from the battery through an inverter",
           "Keine — 220-V-Geräte laufen über einen Wechselrichter an der Batterie", "Нет — приборы на 220 В работают от АКБ через инвертор")),
        (t("Çalışma gürültüsü", "Operating noise", "Betriebsgeräusch", "Уровень шума"),
         t("52–58 dB (üretici değeri; ölçüm mesafesi ve yük belirtilmemiş)", "52–58 dB (manufacturer's value; measuring distance and load not stated)",
           "52–58 dB (Herstellerangabe; Messabstand und Last nicht angegeben)", "52–58 дБ (данные производителя; расстояние и нагрузка при измерении не указаны)")),
        (t("Kontrol", "Control", "Bedienung", "Управление"), WB_CTRL),
        (t("Ekran", "Display", "Display", "Дисплей"),
         t("LCD — gerilim, akım, çalışma durumu, uyarılar, enerji verisi", "LCD — voltage, current, running state, warnings, energy data",
           "LCD — Spannung, Strom, Betriebszustand, Warnungen, Energiedaten", "ЖК — напряжение, ток, режим работы, предупреждения, данные об энергии")),
        (t("Ölçü (U × G × Y)", "Dimensions (L × W × H)", "Maße (L × B × H)", "Размеры (Д × Ш × В)"),
         t("50 × 30 × 46 cm", "50 × 30 × 46 cm", "50 × 30 × 46 cm", "50 × 30 × 46 см")),
        (WB_BOX_H, t("Jeneratör, uzaktan kumanda, kullanım kılavuzu, bağlantı kabloları, garanti belgesi",
                     "Generator, remote control, user manual, connection cables, warranty certificate",
                     "Generator, Fernbedienung, Bedienungsanleitung, Anschlusskabel, Garantieschein",
                     "Генератор, пульт ДУ, руководство пользователя, соединительные кабели, гарантийный талон")),
        (t("Yakıt, tüketim, çalışma süresi, ağırlık", "Fuel, consumption, running time, weight", "Kraftstoff, Verbrauch, Laufzeit, Gewicht", "Топливо, расход, время работы, вес"),
         t("Üretici bilgisinde yok — bize yazın, üreticiden teyit edelim", "Not in the manufacturer's information — write to us and we'll confirm with the manufacturer",
           "Nicht in den Herstellerangaben — schreiben Sie uns, wir klären es mit dem Hersteller", "Нет в данных производителя — напишите нам, уточним у производителя")),
    ]
    choose_a = t("Akü bankanızın gerilimine göre seçin: 12 V akü için 12 V model (1200 W, 85 A), 24 V akü için 24 V model (1800 W, 65 A), 48 V akü için 48 V model (1800 W, 35 A). Emin değilseniz akü etiketinin fotoğrafını WhatsApp'tan gönderin.",
                 "Choose by the voltage of your battery bank: the 12 V model (1200 W, 85 A) for a 12 V battery, the 24 V model (1800 W, 65 A) for 24 V, the 48 V model (1800 W, 35 A) for 48 V. If unsure, send a photo of the battery label on WhatsApp.",
                 "Wählen Sie nach der Spannung Ihrer Batteriebank: 12-V-Modell (1200 W, 85 A) für 12-V-Batterien, 24-V-Modell (1800 W, 65 A) für 24 V, 48-V-Modell (1800 W, 35 A) für 48 V. Wenn Sie unsicher sind, schicken Sie uns ein Foto des Batterieetiketts per WhatsApp.",
                 "Выбирайте по напряжению вашей АКБ: модель 12 В (1200 Вт, 85 А) для АКБ 12 В, модель 24 В (1800 Вт, 65 А) для 24 В, модель 48 В (1800 Вт, 35 А) для 48 В. Если не уверены, пришлите фото этикетки АКБ в WhatsApp.")
    faq = [
        (SEC_CMP_H, choose_a),
        (t("220 V cihaz bağlanır mı?", "Can I plug in 220 V devices?", "Kann ich 220-V-Geräte anschließen?", "Можно ли подключить приборы на 220 В?"),
         t("Doğrudan bağlanmaz. Çıkışı DC'dir, aküyü şarj eder; 220 V prizi yoktur. 220 V cihazlar akünüzden inverter ile çalışır.",
           "Not directly. The output is DC and charges the battery; it has no 220 V socket. 220 V devices run from your battery through an inverter.",
           "Nicht direkt. Der Ausgang ist DC und lädt die Batterie; eine 220-V-Steckdose gibt es nicht. 220-V-Geräte laufen über einen Wechselrichter an Ihrer Batterie.",
           "Напрямую — нет. Выход DC, генератор заряжает АКБ; розетки 220 В нет. Приборы на 220 В работают от вашей АКБ через инвертор.")),
        (t("Lityum aküyle kullanılır mı?", "Can it be used with a lithium battery?", "Funktioniert er mit Lithium-Batterien?", "Можно ли использовать с литиевой АКБ?"),
         t("Lityum akü uyumu üretici bilgisinde yer almıyor. Akünüzün BMS'ine göre sipariş öncesi bizimle teyit edin; üreticiden teyit edelim.",
           "Lithium battery compatibility is not in the manufacturer's information. Check with us before ordering based on your battery's BMS; we'll confirm with the manufacturer.",
           "Die Lithium-Kompatibilität steht nicht in den Herstellerangaben. Klären Sie es vor der Bestellung anhand des BMS Ihrer Batterie mit uns; wir fragen beim Hersteller nach.",
           "Совместимость с литиевыми АКБ в данных производителя не указана. До заказа уточните у нас с учётом BMS вашей АКБ — мы сверим с производителем.")),
        (t("Ne kadar ses yapar?", "How loud is it?", "Wie laut ist er?", "Насколько он шумный?"),
         t("Üreticinin verdiği çalışma gürültüsü 52–58 dB'dir. Bu değerin hangi mesafede ve hangi yükte ölçüldüğü belirtilmemiştir.",
           "The manufacturer states an operating noise of 52–58 dB. The distance and load at which this was measured are not stated.",
           "Der Hersteller gibt ein Betriebsgeräusch von 52–58 dB an. In welchem Abstand und unter welcher Last gemessen wurde, ist nicht angegeben.",
           "Производитель указывает уровень шума 52–58 дБ. На каком расстоянии и при какой нагрузке он измерен, не указано.")),
        (t("Kapalı alanda çalışır mı?", "Can it run indoors?", "Darf er in Innenräumen laufen?", "Можно ли запускать в помещении?"),
         t("Hayır. Jeneratörde içten yanmalı motor vardır; egzoz gazı nedeniyle yalnız açık havada çalıştırın, kapalı alanda asla çalıştırmayın.",
           "No. The generator has a combustion engine; because of the exhaust gas, run it outdoors only and never in an enclosed space.",
           "Nein. Der Generator hat einen Verbrennungsmotor; wegen der Abgase nur im Freien betreiben, niemals in geschlossenen Räumen.",
           "Нет. У генератора двигатель внутреннего сгорания; из-за выхлопных газов запускайте его только на открытом воздухе и никогда в закрытом помещении.")),
        (t("Yakıt türü, tüketim ve ağırlığı nedir?", "What are the fuel type, consumption and weight?", "Welche Kraftstoffart, welchen Verbrauch und welches Gewicht hat er?", "Какой вид топлива, расход и вес?"),
         t("Yakıt türü, depo hacmi, tüketim, çalışma süresi ve ağırlık üretici bilgisinde yer almıyor. Bize yazın, üreticiden teyit edelim.",
           "Fuel type, tank capacity, consumption, running time and weight are not in the manufacturer's information. Write to us and we'll confirm with the manufacturer.",
           "Kraftstoffart, Tankinhalt, Verbrauch, Laufzeit und Gewicht stehen nicht in den Herstellerangaben. Schreiben Sie uns, wir klären es mit dem Hersteller.",
           "Вида топлива, объёма бака, расхода, времени работы и веса в данных производителя нет. Напишите нам — уточним у производителя.")),
    ]
    bank = t("%s akü bankasını şarj eder." % vs, "Charges a %s battery bank." % vs, "Lädt eine %s-Batteriebank." % vs.replace(" ", "-"), "Заряжает АКБ %s." % ru_v)
    rows = []
    for mid, mfile, mv, mw, ma in WB_MODELS:
        rows.append((mid, mfile, [t("WEBESTEN %d V" % mv, "WEBESTEN %d V" % mv, "WEBESTEN %d V" % mv, "WEBESTEN %d В" % mv),
                                  u("%d W" % mw), u("%d V DC" % mv), u("%d A" % ma)]))
    P = {
        "id": pid, "file": file, "kaynak": KAYNAK["webesten"],
        "title": "%dV DC Jeneratör (Akü Şarj) WEBESTEN %dW | GESPA Enerji" % (V, W),
        "desc": "WEBESTEN %d V DC portatif jeneratör: %d V akü bankasını şarj eder, maks. %d W / %d A, 52–58 dB. Çıkışı DC, 220 V prizi yok; inverterle kullanılır." % (V, V, W, A),
        "alt": WB_ALT_MAIN,
        "kicker": t("⚡ DC Jeneratör · Akü Şarjı", "⚡ DC Generator · Battery Charging", "⚡ DC-Generator · Akkuladung", "⚡ DC-генератор · заряд АКБ"),
        "lead": t("%s akü bankasını şarj eden DC portatif jeneratör: maks. %s, maks. %s. " % (vs, ws, as_) + WB_DC,
                  "A DC portable generator that charges a %s battery bank: max. %s, max. %s. " % (vs, ws, as_) + H.REG[WB_DC][0],
                  "Tragbarer DC-Stromerzeuger, der eine %s-Batteriebank lädt: max. %s, max. %s. " % (vs.replace(" ", "-"), ws, as_) + H.REG[WB_DC][1],
                  "Портативный DC-генератор для заряда АКБ %s: макс. %d Вт, макс. %d А. " % (ru_v, W, A) + H.REG[WB_DC][2]),
        "info": [("🏷️", t("Marka: WEBESTEN", "Brand: WEBESTEN", "Marke: WEBESTEN", "Марка: WEBESTEN")),
                 ("🔋", t("%s akü bankası için — 12 / 24 / 48 V modeller aşağıda karşılaştırılır" % vs,
                          "For a %s battery bank — the 12 / 24 / 48 V models are compared below" % vs,
                          "Für eine %s-Batteriebank — die Modelle 12 / 24 / 48 V werden unten verglichen" % vs.replace(" ", "-"),
                          "Для АКБ %s — модели 12 / 24 / 48 В сравниваются ниже" % ru_v)),
                 ("⚠️", t("Motorludur: yalnız açık havada çalıştırın (egzoz gazı)", "It has an engine: run it outdoors only (exhaust gas)",
                          "Mit Motor: nur im Freien betreiben (Abgase)", "С двигателем: запускайте только на открытом воздухе (выхлоп)"))],
        "chips": p["chips"],
        "about": [p["desc"],
                  t("Karavan, tekne, bağ evi ve off-grid güneş sistemlerinde, güneşin yetmediği zamanlarda akü bankasını şarj etmek için kullanılır. Çalıştırma manuel, uzaktan kumanda ya da Bluetooth ile yapılır; LCD ekran gerilim, akım, çalışma durumu, uyarılar ve enerji verisini gösterir.",
                    "It is used to charge the battery bank in caravans, boats, country houses and off-grid solar systems when the sun is not enough. It is started manually, by remote control or via Bluetooth; the LCD shows voltage, current, running state, warnings and energy data.",
                    "Er lädt die Batteriebank in Wohnmobilen, Booten, Gartenhäusern und Insel-Solaranlagen, wenn die Sonne nicht reicht. Gestartet wird manuell, per Fernbedienung oder über Bluetooth; das LCD zeigt Spannung, Strom, Betriebszustand, Warnungen und Energiedaten.",
                    "Используется для заряда АКБ в автодомах, на лодках, дачах и в автономных солнечных системах, когда солнца недостаточно. Запуск вручную, с пульта ДУ или по Bluetooth; ЖК-дисплей показывает напряжение, ток, режим работы, предупреждения и данные об энергии."),
                  WB_SAFE],
        "specs": sp,
        "gloss": (t("İnverter nedir?", "What is an inverter?", "Was ist ein Wechselrichter?", "Что такое инвертор?"), "sozluk.html#inverter"),
        "use": [
            ("🚐", t("Karavan", "Caravans", "Wohnmobile", "Автодома"), bank),
            ("⛵", t("Tekne", "Boats", "Boote", "Лодки"), bank),
            ("🏡", t("Bağ evi", "Country houses", "Ferienhäuser", "Дачи"), bank),
            ("☀️", t("Off-grid güneş sistemi", "Off-grid solar system", "Insel-Solaranlage", "Автономная солнечная система"),
             t("Güneş olmadığında akü bankası için yedek şarj.", "Backup charging for the battery bank when there is no sun.",
               "Ersatzladung für die Batteriebank, wenn keine Sonne scheint.", "Резервный заряд АКБ, когда нет солнца.")),
        ],
        "use_p": t("Akü bankasıyla çalışan sistemlerde aküyü şarj etmek için.", "For charging the battery in systems that run on a battery bank.",
                   "Zum Laden der Batterie in Systemen mit Batteriebank.", "Для заряда АКБ в системах с аккумуляторным банком."),
        "how_p": WB_DC,
        "flow": [("⚡", k("WEBESTEN"), u(vs + " DC")),
                 ("🔋", t("Akü bankanız", "Your battery bank", "Ihre Batteriebank", "Ваша АКБ"), u(vs)),
                 ("🔁", t("İnverter", "Inverter", "Wechselrichter", "Инвертор"), t("DC → 220 V", "DC → 220 V", "DC → 220 V", "DC → 220 В")),
                 ("🔌", t("220 V cihazlar", "220 V devices", "220-V-Geräte", "Приборы 220 В"), t("aküden", "from the battery", "aus der Batterie", "от АКБ"))],
        "flow_here": 0, "flow_notes": [],
        "steps": [
            (t("Gerilimi eşleştirin", "Match the voltage", "Spannung abstimmen", "Совместите напряжение"),
             t("Jeneratörün çıkış gerilimi akü bankanızın gerilimiyle aynı olmalıdır.", "The generator's output voltage must be the same as your battery bank's voltage.",
               "Die Ausgangsspannung des Generators muss der Spannung Ihrer Batteriebank entsprechen.", "Выходное напряжение генератора должно совпадать с напряжением вашей АКБ.")),
            (t("Açık havada çalıştırın", "Run it outdoors", "Im Freien betreiben", "Запускайте на улице"), WB_SAFE),
            (t("Bağlayın ve izleyin", "Connect and monitor", "Anschließen und überwachen", "Подключите и контролируйте"),
             t("Akü bağlantısını kutudan çıkan kablolarla, kullanım kılavuzuna göre yapın; LCD ekrandan gerilim ve akımı izleyin.",
               "Connect the battery with the cables in the box, following the user manual; monitor voltage and current on the LCD.",
               "Schließen Sie die Batterie mit den beiliegenden Kabeln gemäß Bedienungsanleitung an; Spannung und Strom zeigt das LCD.",
               "Подключите АКБ кабелями из комплекта по руководству пользователя; напряжение и ток видны на ЖК-дисплее.")),
        ],
        "tips": [
            t("220 V cihazlar için akü bankanıza uygun bir inverter gerekir.", "220 V devices need an inverter that suits your battery bank.",
              "Für 220-V-Geräte brauchen Sie einen zu Ihrer Batteriebank passenden Wechselrichter.", "Для приборов на 220 В нужен инвертор, подходящий к вашей АКБ."),
            t("Lityum akülerde uyumu akünüzün BMS'ine göre sipariş öncesi bizimle teyit edin.", "For lithium batteries, check compatibility with us before ordering based on your battery's BMS.",
              "Bei Lithium-Batterien klären Sie die Kompatibilität vor der Bestellung anhand des BMS mit uns.", "Для литиевых АКБ уточните совместимость у нас до заказа с учётом BMS."),
        ],
        "cmp": {
            "heads": [t("Model", "Model", "Modell", "Модель"), t("Maks. güç", "Max. power", "Max. Leistung", "Макс. мощность"),
                      t("Çıkış", "Output", "Ausgang", "Выход"), t("Maks. akım", "Max. current", "Max. Strom", "Макс. ток")],
            "rows": rows,
            "p": t("Jeneratörü akü bankanızın gerilimine göre seçin: 12 V akü → 12 V model, 24 V akü → 24 V model, 48 V akü → 48 V model.",
                   "Choose the generator by your battery bank voltage: 12 V battery → 12 V model, 24 V → 24 V model, 48 V → 48 V model.",
                   "Wählen Sie den Generator nach der Spannung Ihrer Batteriebank: 12 V → 12-V-Modell, 24 V → 24-V-Modell, 48 V → 48-V-Modell.",
                   "Выбирайте генератор по напряжению АКБ: 12 В → модель 12 В, 24 В → модель 24 В, 48 В → модель 48 В."),
            "tips": [t("Üç modelin ölçüsü (50 × 30 × 46 cm), ses değeri (52–58 dB), kontrol seçenekleri ve kutu içeriği aynıdır.",
                       "All three models share the same dimensions (50 × 30 × 46 cm), noise figure (52–58 dB), control options and box contents.",
                       "Alle drei Modelle haben dieselben Maße (50 × 30 × 46 cm), denselben Geräuschwert (52–58 dB), dieselben Bedienarten und denselben Lieferumfang.",
                       "У всех трёх моделей одинаковые размеры (50 × 30 × 46 см), уровень шума (52–58 дБ), способы управления и комплектация.")],
        },
        "xsell": ([("aku-titanx-51v-102ah", WB_XS["titanx"]), ("havensis-s60amps150", XS["mppt150"]), ("lexron-mppt-80a-hv", XS["mppt80"])] if V == 48 else
                  [("havensis-s60amps100", XS["mppt100"]), ("havensis-s60amps150", XS["mppt150"]), ("kablo-solar-5m", XS["kablo"])]),
        "faq": faq,
        "note": (t("Hangi model size uygun?", "Which model suits you?", "Welches Modell passt zu Ihnen?", "Какая модель вам подходит?"),
                 t("Akü etiketinizin fotoğrafını gönderin; gerilime göre doğru modeli birlikte seçelim.",
                   "Send us a photo of your battery label; we'll pick the right model by voltage together.",
                   "Schicken Sie uns ein Foto Ihres Batterieetiketts; wir wählen gemeinsam das passende Modell nach Spannung.",
                   "Пришлите фото этикетки АКБ — вместе подберём модель по напряжению."),
                 "iletisim.html",
                 t("Bize yazın →", "Write to us →", "Schreiben Sie uns →", "Напишите нам →")),
        "cta": t("Akü bankanıza uygun modeli seçin", "Choose the model for your battery bank", "Wählen Sie das Modell für Ihre Batteriebank", "Выберите модель для вашей АКБ"),
        "box": True,
    }
    return P


SEC_CMP_H = H.SEC["cmp_h"]
WB_XS = {
    "titanx": t("48 V sistem için 5,22 kWh LiFePO₄ akü; jeneratörle uyumu sipariş öncesi teyit edilir.",
                "5.22 kWh LiFePO₄ battery for a 48 V system; compatibility with the generator is confirmed before ordering.",
                "5,22-kWh-LiFePO₄-Akku für ein 48-V-System; die Kompatibilität mit dem Generator wird vor der Bestellung geklärt.",
                "АКБ LiFePO₄ 5,22 кВт·ч для системы 48 В; совместимость с генератором уточняется до заказа."),
}


def add_box(html, P):
    """Açıklama sekmesine "Kutu içeriği" listesi (üreticinin listesi)."""
    if not P.get("box"):
        return html
    a = html.index('data-ptabpanel="acik">')
    b = html.index("</div>", a)
    items = P["box"] if isinstance(P["box"], list) else WB_BOX          # liste = ürüne özel kutu içeriği (dizel ısıtıcılar)
    note = P.get("box_note") if isinstance(P["box"], list) else WB_BOX_NOTE
    lis = "".join("<li>%s</li>" % H.esc(x) for x in items)
    block = ('<h3>%s</h3><ul class="ticks">%s</ul><p class="ptab-note">%s</p>%s'
             % (H.esc(WB_BOX_H), lis, H.esc(WB_BOX_SRC), ('<p class="ptab-note">%s</p>' % H.esc(note)) if note else ""))
    return html[:b] + block + html[b:]


# ------------------------------------------------------------ WEBESTEN çanta tipi dizel ısıtıcılar (21 Ara 2026)
# Kaynak: üreticinin üç ürün sayfası (webesten.com/urun/…, 21 Ara 2026). YALNIZ o sayfalardaki
# değerler yazılır; "üretici değeri / üretici tablosu / üretici açıklaması" diye işaretlenir.
# ÇELİŞKİLER (config.js'teki notla aynı): çanta tipinde ısıtma gücü (5.5kW / 2–8kW / 2–5kW) ve
# akülü modelde ölçü (tablo 29/37/25 cm, görsel 26×25×40 cm) ile renk YAZILMAZ; akülü modelin
# çalışma voltajı iki hâliyle yazılır. Gold sayfası akülü modelin açıklamasını kullanır, teknik
# tablosu yoktur: Gold'a özgü yalnız görsel + ölçü (46 × 21 × 32 cm).
# YAZILMAZ: "Türkiye'nin 1 numaralı…", "üstün", "benzersiz", "sessiz", "minimum ses", "maksimum
# verim"; üreticinin "kapalı iç mekanlar" kullanım maddesi. GÜVENLİK cümlesi (HT_SAFE) her
# sayfada KALIR (test): yakıtla çalışır, egzoz dış ortama verilir, yanıcılardan uzak tutulur.
HT_MODELS = [  # id, dosya, tür
    ("webesten-dizel-isitici-canta", "webesten-canta-tipi-dizel-isitici.html", "canta"),
    ("webesten-dizel-isitici-akulu", "webesten-akulu-dizel-isitici.html", "akulu"),
    ("webesten-dizel-isitici-gold", "webesten-gold-akulu-dizel-isitici.html", "gold"),
]
HT_YOK = t("Üretici bilgisinde yok — bize yazın, üreticiden teyit edelim", "Not in the manufacturer's information — write to us and we'll confirm with the manufacturer",
           "Nicht in den Herstellerangaben — schreiben Sie uns, wir klären es mit dem Hersteller", "Нет в данных производителя — напишите нам, уточним у производителя")
HT_CELISKI = t("Üretici sayfasındaki değerler birbirini tutmuyor — bize yazın, üreticiden teyit edelim",
               "The values on the manufacturer's page contradict each other — write to us and we'll confirm with the manufacturer",
               "Die Angaben auf der Herstellerseite widersprechen sich — schreiben Sie uns, wir klären es mit dem Hersteller",
               "Значения на странице производителя противоречат друг другу — напишите нам, уточним у производителя")
KAYNAK["ht-canta"] = t(
    "Değerler üreticinin (WEBESTEN) ürün sayfasından alınmıştır. Isıtma gücü üretici sayfasında birbirini tutmayan değerlerle verildiği için yazılmamıştır; ağırlık üretici bilgisinde yer almıyor. Bize yazın, üreticiden teyit edelim.",
    "Values are taken from the manufacturer's (WEBESTEN) product page. Heating power is not given here because the manufacturer's page states contradictory values; weight is not in the manufacturer's information. Write to us and we'll confirm with the manufacturer.",
    "Die Werte stammen von der Produktseite des Herstellers (WEBESTEN). Die Heizleistung fehlt hier, weil die Herstellerseite widersprüchliche Werte nennt; das Gewicht steht nicht in den Herstellerangaben. Schreiben Sie uns, wir klären es mit dem Hersteller.",
    "Значения взяты со страницы товара производителя (WEBESTEN). Тепловая мощность не указана, так как на странице производителя приведены противоречивые значения; веса в данных производителя нет. Напишите нам — уточним у производителя.")
KAYNAK["ht-akulu"] = t(
    "Değerler üreticinin (WEBESTEN) ürün sayfasından alınmıştır. Ölçü üretici sayfasında birbirini tutmayan değerlerle verildiği için yazılmamıştır; ağırlık üretici bilgisinde yer almıyor. 24 V araçta kullanacaksanız sipariş öncesi bize yazın, üreticiden teyit edelim.",
    "Values are taken from the manufacturer's (WEBESTEN) product page. Dimensions are not given here because the manufacturer's page states contradictory values; weight is not in the manufacturer's information. If you will use it in a 24 V vehicle, write to us before ordering and we'll confirm with the manufacturer.",
    "Die Werte stammen von der Produktseite des Herstellers (WEBESTEN). Die Maße fehlen hier, weil die Herstellerseite widersprüchliche Werte nennt; das Gewicht steht nicht in den Herstellerangaben. Für den Einsatz im 24-V-Fahrzeug schreiben Sie uns vor der Bestellung, wir klären es mit dem Hersteller.",
    "Значения взяты со страницы товара производителя (WEBESTEN). Размеры не указаны, так как на странице производителя приведены противоречивые значения; веса в данных производителя нет. Если будете использовать в автомобиле с сетью 24 В, напишите нам до заказа — уточним у производителя.")
KAYNAK["ht-gold"] = t(
    "Değerler üreticinin (WEBESTEN) Gold model sayfasından alınmıştır. O sayfadaki açıklama metni akülü modelle aynıdır ve ayrı teknik tablo yoktur: yakıt deposu, yakıt tüketimi, ısıtma gücü, elektrik tüketimi ve ağırlık belirtilmemiştir. Bize yazın, üreticiden teyit edelim.",
    "Values are taken from the manufacturer's (WEBESTEN) page for the Gold model. The description on that page is the same as for the battery model and there is no separate technical table: fuel tank, fuel consumption, heating power, power draw and weight are not stated. Write to us and we'll confirm with the manufacturer.",
    "Die Werte stammen von der Herstellerseite (WEBESTEN) des Gold-Modells. Der Beschreibungstext dort ist derselbe wie beim Akku-Modell, eine eigene technische Tabelle gibt es nicht: Tankinhalt, Verbrauch, Heizleistung, Stromaufnahme und Gewicht sind nicht angegeben. Schreiben Sie uns, wir klären es mit dem Hersteller.",
    "Значения взяты со страницы производителя (WEBESTEN) для модели Gold. Описание на ней совпадает с описанием модели с АКБ, отдельной технической таблицы нет: объём бака, расход топлива, тепловая мощность, потребление тока и вес не указаны. Напишите нам — уточним у производителя.")
HT_S1 = t("Bu cihaz yakıt yakarak ısıtır: egzoz mutlaka dış ortama verilmelidir.",
          "This unit heats by burning fuel: the exhaust must be led outdoors.",
          "Dieses Gerät heizt durch Verbrennung von Kraftstoff: Das Abgas muss ins Freie geführt werden.",
          "Устройство греет, сжигая топливо: выхлоп обязательно выводится наружу.")
HT_S2 = t("Egzozu dışarı verilmeden kapalı alanda asla çalıştırmayın.",
          "Never run it in an enclosed space unless the exhaust is routed outside.",
          "Betreiben Sie es niemals in geschlossenen Räumen, ohne das Abgas nach draußen zu führen.",
          "Никогда не запускайте его в закрытом помещении, если выхлоп не выведен наружу.")
HT_S3 = t("Cihazı ve egzoz borusunu yanıcı maddelerden uzak tutun.",
          "Keep the unit and the exhaust pipe away from flammable materials.",
          "Halten Sie Gerät und Abgasrohr von brennbaren Stoffen fern.",
          "Держите устройство и выхлопную трубу вдали от горючих материалов.")
HT_S4 = t("İlk kullanımdan önce cihaz mutlaka 8 saat şarjda kalmalıdır (üretici talimatı).",
          "Before first use the unit must be left on charge for 8 hours (manufacturer's instruction).",
          "Vor dem ersten Gebrauch muss das Gerät 8 Stunden geladen werden (Herstelleranweisung).",
          "Перед первым использованием устройство нужно заряжать 8 часов (указание производителя).")
HT_S5 = t("Aküde şişme, fiziksel hasar ya da olağan dışı ısınma fark ederseniz cihazı kullanmayın (üretici talimatı).",
          "If you notice swelling, physical damage or unusual heating of the battery, do not use the unit (manufacturer's instruction).",
          "Bei Aufblähung, Beschädigung oder ungewöhnlicher Erwärmung des Akkus das Gerät nicht benutzen (Herstelleranweisung).",
          "Если заметили вздутие, повреждение или необычный нагрев АКБ, не пользуйтесь устройством (указание производителя).")
HT_SAFE = t("Bu cihaz yakıt yakarak ısıtır: egzoz mutlaka dış ortama verilmelidir. Egzozu dışarı verilmeden kapalı alanda asla çalıştırmayın; cihazı ve egzoz borusunu yanıcı maddelerden uzak tutun.",
            "This unit heats by burning fuel: the exhaust must be led outdoors. Never run it in an enclosed space unless the exhaust is routed outside; keep the unit and the exhaust pipe away from flammable materials.",
            "Dieses Gerät heizt durch Verbrennung von Kraftstoff: Das Abgas muss ins Freie geführt werden. Betreiben Sie es niemals in geschlossenen Räumen, ohne das Abgas nach draußen zu führen; halten Sie Gerät und Abgasrohr von brennbaren Stoffen fern.",
            "Устройство греет, сжигая топливо: выхлоп обязательно выводится наружу. Никогда не запускайте его в закрытом помещении, если выхлоп не выведен наружу; держите устройство и выхлопную трубу вдали от горючих материалов.")
HT_SAFE_K = t("Güvenlik", "Safety", "Sicherheit", "Безопасность")
HT_SAFE_H = t("Güvenli kullanım", "Safe use", "Sicherer Betrieb", "Безопасное использование")
HT_CARE_K = t("Akü bakımı", "Battery care", "Akkupflege", "Уход за АКБ")
HT_CARE_H = t("Sezon dışında akü bakımı", "Battery care out of season", "Akkupflege außerhalb der Saison", "Уход за АКБ вне сезона")
HT_CARE_P = t("Üreticinin LiFePO₄ akü muhafaza talimatının kısa özeti:", "A short summary of the manufacturer's storage instructions for the LiFePO₄ battery:",
              "Kurzfassung der Lageranweisung des Herstellers für den LiFePO₄-Akku:", "Краткое изложение указаний производителя по хранению АКБ LiFePO₄:")
HT_CARE = [
    t("Sezon sonunda aküyü yaklaşık %80 dolulukta saklayın; tamamen boşalmış hâlde bekletmeyin.",
      "At the end of the season store the battery at about 80% charge; do not leave it fully discharged.",
      "Lagern Sie den Akku am Saisonende mit etwa 80 % Ladung; lassen Sie ihn nicht vollständig entladen stehen.",
      "В конце сезона храните АКБ заряженным примерно на 80 %; не оставляйте его полностью разряженным."),
    t("İki–üç ayda bir kontrol edin: ısıtıcıyı fan modunda bir süre çalıştırın, ardından aküyü yeniden yaklaşık %80'e şarj edin.",
      "Check it every two to three months: run the heater in fan mode for a while, then recharge the battery to about 80%.",
      "Prüfen Sie ihn alle zwei bis drei Monate: Lassen Sie die Heizung eine Weile im Lüftermodus laufen und laden Sie den Akku danach wieder auf etwa 80 %.",
      "Проверяйте раз в два–три месяца: дайте обогревателю поработать в режиме вентилятора, затем снова зарядите АКБ примерно до 80 %."),
    t("Yalnız cihaza uygun LiFePO₄ şarj cihazı kullanın.", "Use only a LiFePO₄ charger that suits the unit.",
      "Verwenden Sie nur ein zum Gerät passendes LiFePO₄-Ladegerät.", "Используйте только подходящее к устройству зарядное устройство для LiFePO₄."),
    t("Aküyü aşırı sıcak, doğrudan güneş alan ya da nemli ortamda saklamayın.", "Do not store the battery in very hot, directly sunlit or damp places.",
      "Lagern Sie den Akku nicht an sehr heißen, direkt besonnten oder feuchten Orten.", "Не храните АКБ в очень жарком, освещённом прямым солнцем или сыром месте."),
]
HT_BOX_REST = [t("Dijital kontrol paneli ve uzaktan kumanda", "Digital control panel and remote control", "Digitales Bedienfeld und Fernbedienung", "Цифровая панель управления и пульт ДУ"),
               t("Sıcak hava yönlendirme borusu", "Hot-air duct", "Warmluftschlauch", "Воздуховод тёплого воздуха"),
               t("Hava emme filtresi ve egzoz hattı", "Air intake filter and exhaust line", "Ansaugluftfilter und Abgasleitung", "Фильтр забора воздуха и выхлопная линия"),
               t("220 V güç kablosu ve araç bağlantı kabloları", "220 V power cable and vehicle connection cables", "220-V-Netzkabel und Fahrzeuganschlusskabel", "Кабель питания 220 В и кабели подключения к автомобилю")]
HT_BOX = {
    "canta": [t("Çanta tipi ısıtıcı ünitesi", "Case-type heater unit", "Heizgerät im Koffergehäuse", "Обогреватель чемоданного типа")] + HT_BOX_REST,
    "akulu": [t("Akü entegreli çanta tipi ısıtıcı ünitesi", "Case-type heater unit with built-in battery", "Heizgerät im Koffergehäuse mit eingebautem Akku", "Обогреватель чемоданного типа со встроенным АКБ")] + HT_BOX_REST,
}
HT_BOX["gold"] = HT_BOX["akulu"]
HT_BOX_NOTE = {
    "akulu": t("Fotoğraflarda görünen diğer parçalar (şarj adaptörü, kelepçeler, kullanım kılavuzu) bu listede ayrıca sayılmaz; sipariş öncesi bize sorun, üreticiden teyit edelim.",
               "Other parts visible in the photos (charging adapter, clamps, user manual) are not listed separately here; ask us before ordering and we'll confirm with the manufacturer.",
               "Weitere auf den Fotos sichtbare Teile (Ladeadapter, Schellen, Bedienungsanleitung) sind hier nicht eigens aufgeführt; fragen Sie uns vor der Bestellung, wir klären es mit dem Hersteller.",
               "Другие детали, видимые на фото (зарядный адаптер, хомуты, руководство), в этом списке отдельно не указаны; спросите нас до заказа — уточним у производителя."),
    "gold": t("Görsel üreticinin tanıtım görselidir; kutu içeriği için bu liste geçerlidir. Görselde olup listede olmayan parçaları sipariş öncesi bize sorun.",
              "The image is the manufacturer's promotional image; this list applies to the box contents. Ask us before ordering about parts shown in the image but not on the list.",
              "Das Bild ist ein Werbebild des Herstellers; für den Lieferumfang gilt diese Liste. Fragen Sie uns vor der Bestellung nach Teilen, die im Bild, aber nicht in der Liste stehen.",
              "Изображение — рекламное изображение производителя; для комплектации действует этот список. О деталях, которые есть на изображении, но не в списке, спросите нас до заказа."),
}
HT_ALT = {
    "canta": t("WEBESTEN çanta tipi dizel ısıtıcı: antrasit gövde, taşıma sapı, dijital panel ve uzaktan kumanda",
               "WEBESTEN portable diesel heater: anthracite body, carrying handle, digital panel and remote control",
               "Tragbare WEBESTEN-Dieselheizung: anthrazitfarbenes Gehäuse, Tragegriff, Digitalanzeige und Fernbedienung",
               "Переносной дизельный обогреватель WEBESTEN: антрацитовый корпус, ручка, цифровая панель и пульт ДУ"),
    "akulu": t("WEBESTEN akü entegreli çanta tipi dizel ısıtıcı; yanında sıcak hava borusu, egzoz borusu ve hava emme filtresi",
               "WEBESTEN portable diesel heater with built-in battery, shown with hot-air duct, exhaust pipe and air intake filter",
               "Tragbare WEBESTEN-Dieselheizung mit eingebautem Akku, daneben Warmluftschlauch, Abgasrohr und Ansaugluftfilter",
               "Переносной дизельный обогреватель WEBESTEN со встроенным АКБ; рядом воздуховод, выхлопная труба и фильтр забора воздуха"),
    "gold": t("WEBESTEN Gold akü entegreli dizel ısıtıcı ve aksesuarları — üreticinin tanıtım görseli",
              "WEBESTEN Gold diesel heater with built-in battery and its accessories — the manufacturer's promotional image",
              "WEBESTEN-Gold-Dieselheizung mit eingebautem Akku und Zubehör — Werbebild des Herstellers",
              "Дизельный обогреватель WEBESTEN Gold со встроенным АКБ и принадлежности — рекламное изображение производителя"),
}
GALLERY["webesten-dizel-isitici-akulu"] = [
    ("assets/img/products/webesten-dizel-isitici-akulu-depo.webp",
     t("Akülü dizel ısıtıcının yakıt seviye göstergeli yan yüzü; yanında şarj adaptörü, borular ve kelepçeler",
       "Side of the battery diesel heater with the fuel level gauge; next to it the charging adapter, ducts and clamps",
       "Seite der Akku-Dieselheizung mit Tankanzeige; daneben Ladeadapter, Schläuche und Schellen",
       "Боковая сторона дизельного обогревателя с АКБ с указателем уровня топлива; рядом зарядный адаптер, шланги и хомуты")),
    ("assets/img/products/webesten-dizel-isitici-akulu-on.webp",
     t("Akülü dizel ısıtıcının ön yüzü: sıcak hava çıkışı, dijital panel, uzaktan kumanda ve açma-kapama düğmesi",
       "Front of the battery diesel heater: hot-air outlet, digital panel, remote control and on/off switch",
       "Vorderseite der Akku-Dieselheizung: Warmluftaustritt, Digitalanzeige, Fernbedienung und Ein/Aus-Schalter",
       "Передняя сторона дизельного обогревателя с АКБ: выход тёплого воздуха, цифровая панель, пульт ДУ и выключатель")),
    ("assets/img/products/webesten-dizel-isitici-akulu-yan.webp",
     t("Akülü dizel ısıtıcı: taşıma sapı ve yakıt deposu kapağı", "Battery diesel heater: carrying handle and fuel tank cap",
       "Akku-Dieselheizung: Tragegriff und Tankdeckel", "Дизельный обогреватель с АКБ: ручка для переноски и крышка топливного бака")),
]
HT_FUEL = t("Dizel (motorin)", "Diesel", "Diesel", "Дизельное топливо")
HT_V3 = t("12 V / 24 V / 220 V", "12 V / 24 V / 220 V", "12 V / 24 V / 220 V", "12 В / 24 В / 220 В")
HT_CTRL_B = t("Bluetooth · dijital kontrol paneli · uzaktan kumanda", "Bluetooth · digital control panel · remote control",
              "Bluetooth · digitales Bedienfeld · Fernbedienung", "Bluetooth · цифровая панель управления · пульт ДУ")
HT_FEAT_B = t("Türkçe sesli uyarı veren menü · haftalık zaman ayarı · yakıt göstergesi · arıza bildirimi · yüksek irtifa yazılımı",
              "Menu with Turkish voice prompts · weekly timer · fuel gauge · fault reporting · high-altitude software",
              "Menü mit türkischen Sprachhinweisen · Wochenzeitschaltung · Tankanzeige · Fehlermeldung · Höhenlagen-Software",
              "Меню с голосовыми подсказками на турецком · недельный таймер · указатель топлива · сообщение о неисправностях · высотная прошивка")
HT_CHARGE = t("Araç çakmaklığından ya da 220 V prizden; takılıyken hem çalışır hem şarj olur",
              "From the vehicle's cigarette-lighter socket or a 220 V socket; while plugged in it both runs and charges",
              "Über den Zigarettenanzünder des Fahrzeugs oder eine 220-V-Steckdose; angeschlossen läuft und lädt es zugleich",
              "От прикуривателя автомобиля или розетки 220 В; при подключении работает и заряжается одновременно")
HT_FIRST = t("İlk kullanımdan önce 8 saat şarj edilmelidir (üretici talimatı)", "Must be charged for 8 hours before first use (manufacturer's instruction)",
             "Vor dem ersten Gebrauch 8 Stunden laden (Herstelleranweisung)", "Перед первым использованием заряжать 8 часов (указание производителя)")
HT_L = {
    "tur": t("Ürün türü", "Product type", "Produkttyp", "Тип изделия"),
    "volt": t("Çalışma voltajı", "Operating voltage", "Betriebsspannung", "Рабочее напряжение"),
    "aku": t("Dahili akü", "Built-in battery", "Eingebauter Akku", "Встроенный АКБ"),
    "amp": t("Elektrik tüketimi (üretici tablosu)", "Power draw (manufacturer's table)", "Stromaufnahme (Herstellertabelle)", "Потребление тока (таблица производителя)"),
    "yakit": t("Yakıt", "Fuel", "Kraftstoff", "Топливо"),
    "depo": t("Yakıt deposu", "Fuel tank", "Kraftstofftank", "Топливный бак"),
    "tuk": t("Yakıt tüketimi (üretici değeri)", "Fuel consumption (manufacturer's value)", "Kraftstoffverbrauch (Herstellerangabe)", "Расход топлива (данные производителя)"),
    "kontrol": t("Kontrol", "Control", "Bedienung", "Управление"),
    "diger": t("Diğer özellikler (üretici açıklaması)", "Other features (manufacturer's description)", "Weitere Merkmale (Herstellerbeschreibung)", "Другие функции (описание производителя)"),
    "sure": t("Aküyle çalışma süresi (üretici değeri)", "Running time on battery (manufacturer's value)", "Laufzeit im Akkubetrieb (Herstellerangabe)", "Время работы от АКБ (данные производителя)"),
    "sarj": t("Akü şarjı", "Battery charging", "Akkuladung", "Заряд АКБ"),
    "ilk": t("İlk kullanım", "First use", "Erster Gebrauch", "Первое использование"),
    "isi": t("Isıtma gücü", "Heating power", "Heizleistung", "Тепловая мощность"),
}
HT_NAME = {
    "canta": t("Çanta Tipi", "Portable (no battery)", "Tragbar (ohne Akku)", "Переносной (без АКБ)"),
    "akulu": t("Akü Entegreli", "With built-in battery", "Mit eingebautem Akku", "Со встроенным АКБ"),
    "gold": t("Gold Akü Entegreli", "Gold with built-in battery", "Gold mit eingebautem Akku", "Gold со встроенным АКБ"),
}
HT_XS = {
    "station": t("Prizin olmadığı yerde 220 V sağlayan 1200 W güç istasyonu; ısıtıcıyla uyumu sipariş öncesi teyit edilir.",
                 "A 1200 W power station that provides 220 V where there is no socket; compatibility with the heater is confirmed before ordering.",
                 "1200-W-Powerstation, die 220 V liefert, wo keine Steckdose ist; die Kompatibilität mit der Heizung wird vor der Bestellung geklärt.",
                 "Электростанция 1200 Вт, дающая 220 В там, где нет розетки; совместимость с обогревателем уточняется до заказа."),
    "gen12": t("Karavan ve teknede 12 V akü bankasını şarj eden DC jeneratör.", "A DC generator that charges the 12 V battery bank in caravans and boats.",
               "DC-Stromerzeuger, der die 12-V-Batteriebank in Wohnmobil und Boot lädt.", "DC-генератор для заряда АКБ 12 В в автодоме и на лодке."),
    "gen24": t("24 V akü bankası olan karavan ve tekneler için DC jeneratör.", "A DC generator for caravans and boats with a 24 V battery bank.",
               "DC-Stromerzeuger für Wohnmobile und Boote mit 24-V-Batteriebank.", "DC-генератор для автодомов и лодок с АКБ 24 В."),
}


def webesten_heater(pk, pid):
    """WEBESTEN çanta tipi dizel ısıtıcı: harici beslemeli (canta), dahili akülü (akulu), Gold akülü (gold)."""
    _, file, kind = next(m for m in HT_MODELS if m[0] == pid)
    p = pk[pid]
    bat = kind != "canta"
    garanti = t("2 yıl (üretici beyanı)", "2 years (manufacturer's statement)", "2 Jahre (Herstellerangabe)", "2 года (заявление производителя)")
    box_join = {
        "canta": t("Çanta tipi ısıtıcı ünitesi, dijital kontrol paneli ve uzaktan kumanda, sıcak hava yönlendirme borusu, hava emme filtresi ve egzoz hattı, 220 V güç kablosu ve araç bağlantı kabloları",
                   "Case-type heater unit, digital control panel and remote control, hot-air duct, air intake filter and exhaust line, 220 V power cable and vehicle connection cables",
                   "Heizgerät im Koffergehäuse, digitales Bedienfeld und Fernbedienung, Warmluftschlauch, Ansaugluftfilter und Abgasleitung, 220-V-Netzkabel und Fahrzeuganschlusskabel",
                   "Обогреватель чемоданного типа, цифровая панель управления и пульт ДУ, воздуховод тёплого воздуха, фильтр забора воздуха и выхлопная линия, кабель питания 220 В и кабели подключения к автомобилю"),
        "akulu": t("Akü entegreli çanta tipi ısıtıcı ünitesi, dijital kontrol paneli ve uzaktan kumanda, sıcak hava yönlendirme borusu, hava emme filtresi ve egzoz hattı, 220 V güç kablosu ve araç bağlantı kabloları",
                   "Case-type heater unit with built-in battery, digital control panel and remote control, hot-air duct, air intake filter and exhaust line, 220 V power cable and vehicle connection cables",
                   "Heizgerät im Koffergehäuse mit eingebautem Akku, digitales Bedienfeld und Fernbedienung, Warmluftschlauch, Ansaugluftfilter und Abgasleitung, 220-V-Netzkabel und Fahrzeuganschlusskabel",
                   "Обогреватель чемоданного типа со встроенным АКБ, цифровая панель управления и пульт ДУ, воздуховод тёплого воздуха, фильтр забора воздуха и выхлопная линия, кабель питания 220 В и кабели подключения к автомобилю"),
    }
    box_join["gold"] = box_join["akulu"]
    if kind == "canta":
        sp = [
            (ROW["marka"], k("WEBESTEN")),
            (HT_L["tur"], t("Çanta tipi taşınabilir dizel hava ısıtıcısı", "Portable case-type diesel air heater", "Tragbare Diesel-Luftheizung im Koffergehäuse", "Переносной дизельный воздушный обогреватель чемоданного типа")),
            (HT_L["volt"], HT_V3),
            (HT_L["aku"], t("Yok — 12 V / 24 V araç aküsü ya da 220 V priz gerekir", "None — a 12 V / 24 V vehicle battery or a 220 V socket is required",
                            "Keiner — 12-V-/24-V-Fahrzeugbatterie oder 220-V-Steckdose erforderlich", "Нет — нужен АКБ автомобиля 12 В / 24 В или розетка 220 В")),
            (HT_L["amp"], t("2,5 A / 30 W (12 V kullanımda)", "2.5 A / 30 W (at 12 V)", "2,5 A / 30 W (bei 12 V)", "2,5 А / 30 Вт (при 12 В)")),
            (HT_L["yakit"], HT_FUEL),
            (HT_L["depo"], t("5 litre", "5 litres", "5 Liter", "5 литров")),
            (HT_L["tuk"], t("Düşük kademe: 1 litre ile 5–6 saat · yüksek kademe: saatte 0,3–0,5 litre", "Low setting: 5–6 hours per litre · high setting: 0.3–0.5 litres per hour",
                            "Niedrige Stufe: 5–6 Stunden pro Liter · hohe Stufe: 0,3–0,5 Liter pro Stunde", "Низкая ступень: 5–6 часов на 1 литре · высокая ступень: 0,3–0,5 литра в час")),
            (HT_L["kontrol"], t("Bluetooth + dijital panel + uzaktan kumanda", "Bluetooth + digital panel + remote control", "Bluetooth + Digitalanzeige + Fernbedienung", "Bluetooth + цифровая панель + пульт ДУ")),
            (HT_L["diger"], t("Otomatik start-stop · yüksek irtifa yazılımı · ekranda arıza bildirimi", "Automatic start-stop · high-altitude software · fault reporting on the display",
                              "Automatisches Start-Stopp · Höhenlagen-Software · Fehlermeldung im Display", "Автоматический старт-стоп · высотная прошивка · сообщение о неисправностях на экране")),
            (t("Ölçü (üretici tablosu)", "Dimensions (manufacturer's table)", "Maße (Herstellertabelle)", "Размеры (таблица производителя)"),
             t("Uzunluk 29 cm · genişlik 37 cm · en 25 cm", "Length 29 cm · width 37 cm · breadth 25 cm", "Länge 29 cm · Breite 37 cm · Tiefe 25 cm", "Длина 29 см · ширина 37 см · глубина 25 см")),
            (t("Renk", "Colour", "Farbe", "Цвет"), t("Antrasit gri", "Anthracite grey", "Anthrazitgrau", "Антрацитово-серый")),
            (HT_L["isi"], HT_CELISKI),
            (ROW["agirlik"], HT_YOK),
            (ROW["garanti"], garanti),
            (WB_BOX_H, box_join[kind]),
        ]
    elif kind == "akulu":
        sp = [
            (ROW["marka"], k("WEBESTEN")),
            (HT_L["tur"], t("Akü entegreli çanta tipi taşınabilir dizel hava ısıtıcısı", "Portable case-type diesel air heater with built-in battery",
                            "Tragbare Diesel-Luftheizung im Koffergehäuse mit eingebautem Akku", "Переносной дизельный воздушный обогреватель чемоданного типа со встроенным АКБ")),
            (HT_L["volt"], t("Ürün adı ve açıklaması: 12 V / 24 V / 220 V · üretici tablosu: “12V / 220V (Tek Cihazda 3 Özellik)”",
                             "Product name and description: 12 V / 24 V / 220 V · manufacturer's table: “12V / 220V (Tek Cihazda 3 Özellik)”",
                             "Produktname und Beschreibung: 12 V / 24 V / 220 V · Herstellertabelle: „12V / 220V (Tek Cihazda 3 Özellik)“",
                             "Название и описание: 12 В / 24 В / 220 В · таблица производителя: «12V / 220V (Tek Cihazda 3 Özellik)»")),
            (HT_L["aku"], t("Var — 12 V 30 Ah LiFePO₄ (üreticinin akü bakım talimatı)", "Yes — 12 V 30 Ah LiFePO₄ (manufacturer's battery care instructions)",
                            "Ja — 12 V 30 Ah LiFePO₄ (Akkupflegeanweisung des Herstellers)", "Есть — LiFePO₄ 12 В 30 А·ч (инструкция производителя по уходу за АКБ)")),
            (HT_L["sure"], t("En düşük kademede 40 saat · en yüksek kademede 6 saat; kullanım şartlarına ve dış etkenlere bağlıdır",
                             "40 hours on the lowest setting · 6 hours on the highest; depends on conditions of use and external factors",
                             "40 Stunden auf niedrigster · 6 Stunden auf höchster Stufe; abhängig von Einsatzbedingungen und äußeren Einflüssen",
                             "40 часов на минимальной ступени · 6 часов на максимальной; зависит от условий эксплуатации и внешних факторов")),
            (HT_L["sarj"], HT_CHARGE),
            (HT_L["ilk"], HT_FIRST),
            (t("Güç seçenekleri (üretici tablosu)", "Power options (manufacturer's table)", "Leistungsstufen (Herstellertabelle)", "Варианты мощности (таблица производителя)"),
             t("2 kW / 5 kW", "2 kW / 5 kW", "2 kW / 5 kW", "2 кВт / 5 кВт")),
            (HT_L["amp"], t("2,5 A / 30 W (12 V çalışmada)", "2.5 A / 30 W (running at 12 V)", "2,5 A / 30 W (im 12-V-Betrieb)", "2,5 А / 30 Вт (при работе от 12 В)")),
            (HT_L["yakit"], HT_FUEL),
            (HT_L["depo"], t("3 litre", "3 litres", "3 Liter", "3 литра")),
            (HT_L["tuk"], t("Düşük kademe: 1 litre ile 5–6 saat · yüksek kademe: 1 litre ile 2–3 saat", "Low setting: 5–6 hours per litre · high setting: 2–3 hours per litre",
                            "Niedrige Stufe: 5–6 Stunden pro Liter · hohe Stufe: 2–3 Stunden pro Liter", "Низкая ступень: 5–6 часов на 1 литре · высокая ступень: 2–3 часа на 1 литре")),
            (HT_L["kontrol"], HT_CTRL_B),
            (HT_L["diger"], HT_FEAT_B),
            (ROW["olcu"], HT_CELISKI),
            (ROW["agirlik"], HT_YOK),
            (ROW["garanti"], garanti),
            (WB_BOX_H, box_join[kind]),
        ]
    else:
        sp = [
            (ROW["marka"], k("WEBESTEN")),
            (HT_L["tur"], t("Akü entegreli çanta tipi taşınabilir dizel hava ısıtıcısı — Gold model", "Portable case-type diesel air heater with built-in battery — Gold model",
                            "Tragbare Diesel-Luftheizung im Koffergehäuse mit eingebautem Akku — Gold-Modell", "Переносной дизельный воздушный обогреватель чемоданного типа со встроенным АКБ — модель Gold")),
            (t("Çalışma voltajı (ürün adı ve açıklaması)", "Operating voltage (product name and description)", "Betriebsspannung (Produktname und Beschreibung)", "Рабочее напряжение (название и описание)"), HT_V3),
            (HT_L["aku"], t("Var — üreticinin akü bakım talimatı akülü ısıtıcılarında 12 V 30 Ah LiFePO₄ akü kullanıldığını belirtir",
                            "Yes — the manufacturer's battery care instructions state that its battery heaters use a 12 V 30 Ah LiFePO₄ battery",
                            "Ja — laut Akkupflegeanweisung des Herstellers nutzen seine Akku-Heizungen einen 12-V-30-Ah-LiFePO₄-Akku",
                            "Есть — в инструкции производителя по уходу за АКБ указано, что в его обогревателях с АКБ используется LiFePO₄ 12 В 30 А·ч")),
            (t("Aküyle çalışma süresi (üretici açıklaması)", "Running time on battery (manufacturer's description)", "Laufzeit im Akkubetrieb (Herstellerbeschreibung)", "Время работы от АКБ (описание производителя)"),
             t("En yüksek kademede 6, en düşük kademede 40 saate kadar; kullanım şartlarına bağlıdır. Bu açıklama akülü modelle ortaktır",
               "Up to 6 hours on the highest and 40 hours on the lowest setting; depends on conditions of use. This description is shared with the battery model",
               "Bis zu 6 Stunden auf höchster und 40 Stunden auf niedrigster Stufe; abhängig von den Einsatzbedingungen. Diese Beschreibung gilt gemeinsam mit dem Akku-Modell",
               "До 6 часов на максимальной и до 40 часов на минимальной ступени; зависит от условий эксплуатации. Это описание общее с моделью с АКБ")),
            (HT_L["sarj"], HT_CHARGE),
            (HT_L["ilk"], HT_FIRST),
            (HT_L["kontrol"], HT_CTRL_B),
            (HT_L["diger"], HT_FEAT_B),
            (t("Ölçü (üretici)", "Dimensions (manufacturer)", "Maße (Hersteller)", "Размеры (производитель)"),
             t("Uzunluk 46 cm · genişlik 21 cm · yükseklik 32 cm", "Length 46 cm · width 21 cm · height 32 cm", "Länge 46 cm · Breite 21 cm · Höhe 32 cm", "Длина 46 см · ширина 21 см · высота 32 см")),
            (HT_L["yakit"], HT_FUEL),
            (t("Yakıt deposu, tüketim, ısıtma gücü, elektrik tüketimi, ağırlık", "Fuel tank, consumption, heating power, power draw, weight",
               "Tankinhalt, Verbrauch, Heizleistung, Stromaufnahme, Gewicht", "Бак, расход, тепловая мощность, потребление тока, вес"),
             t("Üreticinin Gold sayfasında belirtilmemiş — bize yazın, üreticiden teyit edelim", "Not stated on the manufacturer's Gold page — write to us and we'll confirm with the manufacturer",
               "Auf der Gold-Seite des Herstellers nicht angegeben — schreiben Sie uns, wir klären es mit dem Hersteller", "На странице Gold производителя не указано — напишите нам, уточним у производителя")),
            (ROW["garanti"], garanti),
            (WB_BOX_H, box_join[kind]),
        ]

    # --- sorular (yalnız üretici sayfasından) ---
    q_el = t("Elektrik olmadan çalışır mı?", "Does it work without electricity?", "Funktioniert sie ohne Stromanschluss?", "Работает ли без электричества?")
    q_yakit = t("Hangi yakıtla çalışır?", "Which fuel does it use?", "Mit welchem Kraftstoff läuft sie?", "На каком топливе работает?")
    q_tuk = t("Yakıt tüketimi ne kadar?", "How much fuel does it use?", "Wie hoch ist der Kraftstoffverbrauch?", "Какой расход топлива?")
    q_kapali = (t("Kapalı alanda kullanılır mı?", "Can it be used indoors?", "Darf sie in Innenräumen benutzt werden?", "Можно ли использовать в помещении?"),
                t("Yalnız egzozu dış ortama verilerek. Bu cihaz yakıt yakarak ısıtır: egzoz mutlaka dış ortama verilmelidir. Egzozu dışarı verilmeden kapalı alanda asla çalıştırmayın; cihazı ve egzoz borusunu yanıcı maddelerden uzak tutun.",
                  "Only with the exhaust led outdoors. This unit heats by burning fuel: the exhaust must be led outdoors. Never run it in an enclosed space unless the exhaust is routed outside; keep the unit and the exhaust pipe away from flammable materials.",
                  "Nur, wenn das Abgas ins Freie geführt wird. Dieses Gerät heizt durch Verbrennung von Kraftstoff: Das Abgas muss ins Freie geführt werden. Betreiben Sie es niemals in geschlossenen Räumen, ohne das Abgas nach draußen zu führen; halten Sie Gerät und Abgasrohr von brennbaren Stoffen fern.",
                  "Только если выхлоп выведен наружу. Устройство греет, сжигая топливо: выхлоп обязательно выводится наружу. Никогда не запускайте его в закрытом помещении, если выхлоп не выведен наружу; держите устройство и выхлопную трубу вдали от горючих материалов."))
    q_garanti = (t("Garanti var mı?", "Is there a warranty?", "Gibt es eine Garantie?", "Есть ли гарантия?"),
                 t("Evet. Üretici ürün sayfasında 2 yıl garanti beyan eder.", "Yes. The manufacturer states a 2-year warranty on the product page.",
                   "Ja. Der Hersteller gibt auf der Produktseite 2 Jahre Garantie an.", "Да. Производитель на странице товара заявляет гарантию 2 года."))
    q_ilk = (t("İlk kullanımda ne yapmalıyım?", "What should I do before first use?", "Was ist vor dem ersten Gebrauch zu tun?", "Что нужно сделать перед первым использованием?"), HT_S4)
    if kind == "canta":
        faq = [
            (q_el, t("Hayır. Bu modelin dahili aküsü yoktur; çalışması için 12 V / 24 V araç aküsü ya da 220 V priz gerekir. Prizin olmadığı yerde kullanacaksanız akü entegreli modellere bakın.",
                     "No. This model has no built-in battery; it needs a 12 V / 24 V vehicle battery or a 220 V socket. If you will use it where there is no socket, look at the models with a built-in battery.",
                     "Nein. Dieses Modell hat keinen eingebauten Akku; es braucht eine 12-V-/24-V-Fahrzeugbatterie oder eine 220-V-Steckdose. Für Orte ohne Steckdose sehen Sie sich die Modelle mit eingebautem Akku an.",
                     "Нет. У этой модели нет встроенного АКБ; нужен АКБ автомобиля 12 В / 24 В или розетка 220 В. Если розетки не будет, посмотрите модели со встроенным АКБ.")),
            (q_yakit, t("Dizel yakıtla (motorin). Yakıt deposu 5 litredir.", "Diesel fuel. The fuel tank holds 5 litres.", "Mit Diesel. Der Tank fasst 5 Liter.", "На дизельном топливе. Объём бака 5 литров.")),
            (q_tuk, t("Üretici değeri: düşük kademede 1 litre ile 5–6 saat, yüksek kademede saatte 0,3–0,5 litre. Gerçek tüketim kullanım şartlarına göre değişir.",
                      "Manufacturer's value: 5–6 hours per litre on the low setting, 0.3–0.5 litres per hour on the high setting. Actual consumption varies with conditions of use.",
                      "Herstellerangabe: 5–6 Stunden pro Liter auf niedriger Stufe, 0,3–0,5 Liter pro Stunde auf hoher Stufe. Der tatsächliche Verbrauch hängt von den Einsatzbedingungen ab.",
                      "По данным производителя: 5–6 часов на 1 литре на низкой ступени, 0,3–0,5 литра в час на высокой. Фактический расход зависит от условий эксплуатации.")),
            q_kapali, q_garanti,
            (t("Nasıl kontrol edilir?", "How is it controlled?", "Wie wird sie bedient?", "Как им управлять?"),
             t("Üzerindeki dijital panelden, uzaktan kumandadan ya da Bluetooth ile telefondaki uygulamadan: açma-kapama, sıcaklık ayarı ve durum takibi.",
               "From the digital panel on the unit, the remote control, or the phone app via Bluetooth: on/off, temperature setting and status monitoring.",
               "Über die Digitalanzeige am Gerät, die Fernbedienung oder per Bluetooth über die Smartphone-App: Ein/Aus, Temperatureinstellung und Statusanzeige.",
               "С цифровой панели на корпусе, с пульта ДУ или из приложения на телефоне по Bluetooth: включение и выключение, настройка температуры и контроль состояния.")),
        ]
    elif kind == "akulu":
        faq = [
            (q_el, t("Evet. Dahili aküsüyle priz ya da araç aküsü olmadan çalışır; üretici değeri en yüksek kademede 6, en düşük kademede 40 saate kadardır ve kullanım şartlarına, dış etkenlere bağlıdır. Araç çakmaklığına ya da prize takılıyken hem çalışır hem aküsünü şarj eder.",
                     "Yes. With its built-in battery it runs without a socket or vehicle battery; the manufacturer's value is up to 6 hours on the highest and 40 hours on the lowest setting, depending on conditions of use and external factors. Plugged into the vehicle's cigarette-lighter socket or a mains socket it both runs and charges its battery.",
                     "Ja. Mit dem eingebauten Akku läuft sie ohne Steckdose oder Fahrzeugbatterie; laut Hersteller bis zu 6 Stunden auf höchster und 40 Stunden auf niedrigster Stufe, abhängig von Einsatzbedingungen und äußeren Einflüssen. Am Zigarettenanzünder oder an der Steckdose läuft sie und lädt zugleich ihren Akku.",
                     "Да. От встроенного АКБ работает без розетки и АКБ автомобиля; по данным производителя — до 6 часов на максимальной и до 40 часов на минимальной ступени, в зависимости от условий эксплуатации и внешних факторов. При подключении к прикуривателю или розетке одновременно работает и заряжает свой АКБ.")),
            (q_yakit, t("Dizel yakıtla (motorin). Yakıt deposu 3 litredir.", "Diesel fuel. The fuel tank holds 3 litres.", "Mit Diesel. Der Tank fasst 3 Liter.", "На дизельном топливе. Объём бака 3 литра.")),
            (q_tuk, t("Üretici değeri: düşük kademede 1 litre ile 5–6 saat, yüksek kademede 1 litre ile 2–3 saat. Gerçek tüketim kullanım şartlarına göre değişir.",
                      "Manufacturer's value: 5–6 hours per litre on the low setting, 2–3 hours per litre on the high setting. Actual consumption varies with conditions of use.",
                      "Herstellerangabe: 5–6 Stunden pro Liter auf niedriger Stufe, 2–3 Stunden pro Liter auf hoher Stufe. Der tatsächliche Verbrauch hängt von den Einsatzbedingungen ab.",
                      "По данным производителя: 5–6 часов на 1 литре на низкой ступени, 2–3 часа на 1 литре на высокой. Фактический расход зависит от условий эксплуатации.")),
            q_kapali, q_garanti, q_ilk,
        ]
    else:
        faq = [
            (q_el, t("Evet, dahili aküsüyle priz ya da araç aküsü olmadan çalışır. Üreticinin Gold sayfasındaki açıklama en yüksek kademede 6, en düşük kademede 40 saate kadar süre verir; bu açıklama akülü modelle ortaktır, Gold için süreyi sipariş öncesi bize sorun.",
                     "Yes, with its built-in battery it runs without a socket or vehicle battery. The description on the manufacturer's Gold page gives up to 6 hours on the highest and 40 hours on the lowest setting; that description is shared with the battery model, so ask us about the Gold's running time before ordering.",
                     "Ja, mit dem eingebauten Akku läuft sie ohne Steckdose oder Fahrzeugbatterie. Die Beschreibung auf der Gold-Seite des Herstellers nennt bis zu 6 Stunden auf höchster und 40 Stunden auf niedrigster Stufe; diese Beschreibung gilt gemeinsam mit dem Akku-Modell — fragen Sie uns vor der Bestellung nach der Laufzeit des Gold-Modells.",
                     "Да, от встроенного АКБ работает без розетки и АКБ автомобиля. В описании на странице Gold производителя указано до 6 часов на максимальной и до 40 часов на минимальной ступени; это описание общее с моделью с АКБ — время работы Gold уточните у нас до заказа.")),
            (q_yakit, t("Dizel yakıtla (motorin). Depo hacmi üreticinin Gold sayfasında belirtilmemiştir; bize yazın, üreticiden teyit edelim.",
                        "Diesel fuel. The tank capacity is not stated on the manufacturer's Gold page; write to us and we'll confirm with the manufacturer.",
                        "Mit Diesel. Der Tankinhalt ist auf der Gold-Seite des Herstellers nicht angegeben; schreiben Sie uns, wir klären es mit dem Hersteller.",
                        "На дизельном топливе. Объём бака на странице Gold производителя не указан; напишите нам — уточним у производителя.")),
            (q_tuk, t("Üretici Gold model için yakıt tüketimi değeri yayınlamamıştır. Bize yazın, üreticiden teyit edelim.",
                      "The manufacturer has not published a fuel consumption figure for the Gold model. Write to us and we'll confirm with the manufacturer.",
                      "Der Hersteller hat für das Gold-Modell keinen Verbrauchswert veröffentlicht. Schreiben Sie uns, wir klären es mit dem Hersteller.",
                      "Производитель не опубликовал расход топлива для модели Gold. Напишите нам — уточним у производителя.")),
            q_kapali, q_garanti,
            (t("Akülü modelden farkı ne?", "How does it differ from the battery model?", "Worin unterscheidet sie sich vom Akku-Modell?", "Чем отличается от модели с АКБ?"),
             t("Üretici sayfasında Gold modele özgü olarak görseller (altın rengi gövde) ve ölçü (46 × 21 × 32 cm) yer alır; açıklama metni akülü modelle aynıdır ve ayrı teknik tablo yoktur. Diğer farklar için bize yazın, üreticiden teyit edelim.",
               "Specific to the Gold model, the manufacturer's page gives the images (gold-coloured body) and the dimensions (46 × 21 × 32 cm); the description is the same as for the battery model and there is no separate technical table. For other differences, write to us and we'll confirm with the manufacturer.",
               "Spezifisch für das Gold-Modell nennt die Herstellerseite die Bilder (goldfarbenes Gehäuse) und die Maße (46 × 21 × 32 cm); der Beschreibungstext ist derselbe wie beim Akku-Modell, eine eigene technische Tabelle gibt es nicht. Zu weiteren Unterschieden schreiben Sie uns, wir klären es mit dem Hersteller.",
               "Для модели Gold на странице производителя приведены только изображения (корпус золотистого цвета) и размеры (46 × 21 × 32 см); описание совпадает с моделью с АКБ, отдельной технической таблицы нет. О других отличиях напишите нам — уточним у производителя.")),
        ]

    # --- karşılaştırma tablosu (her sayfada aynı; bulunulan satır is-cur) ---
    c_feed_b = t("Dahili akü; araç ya da 220 V prizden de çalışır ve şarj olur", "Built-in battery; also runs and charges from a vehicle or a 220 V socket",
                 "Eingebauter Akku; läuft und lädt auch am Fahrzeug oder an 220 V", "Встроенный АКБ; также работает и заряжается от автомобиля или розетки 220 В")
    cells = {
        "canta": [HT_NAME["canta"],
                  t("12/24 V araç aküsü ya da 220 V priz gerekir", "Needs a 12/24 V vehicle battery or a 220 V socket", "Braucht 12/24-V-Fahrzeugbatterie oder 220-V-Steckdose", "Нужен АКБ авто 12/24 В или розетка 220 В"),
                  t("Yok", "None", "Keiner", "Нет"),
                  t("5 litre", "5 litres", "5 Liter", "5 литров"),
                  t("29 × 37 × 25 cm", "29 × 37 × 25 cm", "29 × 37 × 25 cm", "29 × 37 × 25 см")],
        "akulu": [HT_NAME["akulu"], c_feed_b,
                  t("Var — aküyle 6–40 saat (üretici değeri)", "Yes — 6–40 hours on battery (manufacturer's value)", "Ja — 6–40 Stunden im Akkubetrieb (Herstellerangabe)", "Есть — 6–40 часов от АКБ (данные производителя)"),
                  t("3 litre", "3 litres", "3 Liter", "3 литра"),
                  t("Üretici verisi çelişkili", "Manufacturer's data contradictory", "Herstellerangaben widersprüchlich", "Данные производителя противоречивы")],
        "gold": [HT_NAME["gold"], c_feed_b,
                 t("Var", "Yes", "Ja", "Есть"),
                 t("Üretici belirtmemiş", "Not stated by the manufacturer", "Vom Hersteller nicht angegeben", "Производитель не указал"),
                 t("46 × 21 × 32 cm", "46 × 21 × 32 cm", "46 × 21 × 32 cm", "46 × 21 × 32 см")],
    }
    rows = [(mid, mfile, cells[mk]) for mid, mfile, mk in HT_MODELS]

    lead = {
        "canta": t("Dizel yakıtla çalışan taşınabilir çanta tipi hava ısıtıcısı. Çalışması için dışarıdan elektrik ister: 12 V / 24 V araç aküsü ya da 220 V priz; dahili aküsü yoktur. Egzoz mutlaka dış ortama verilmelidir.",
                   "A portable case-type air heater that runs on diesel. It needs external electricity to work: a 12 V / 24 V vehicle battery or a 220 V socket; it has no built-in battery. The exhaust must be led outdoors.",
                   "Tragbare Luftheizung im Koffergehäuse, die mit Diesel läuft. Sie braucht Strom von außen: 12-V-/24-V-Fahrzeugbatterie oder 220-V-Steckdose; einen eingebauten Akku hat sie nicht. Das Abgas muss ins Freie geführt werden.",
                   "Переносной воздушный обогреватель чемоданного типа на дизельном топливе. Для работы нужно внешнее питание: АКБ автомобиля 12 В / 24 В или розетка 220 В; встроенного АКБ нет. Выхлоп обязательно выводится наружу."),
        "akulu": t("Dizel yakıtla çalışan, dahili aküsü olan taşınabilir çanta tipi hava ısıtıcısı: priz ya da araç aküsü olmadan çalışır (üretici değeri: en yüksek kademede 6, en düşük kademede 40 saate kadar). Araçtan ya da 220 V prizden de çalışır ve aküsünü şarj eder. Egzoz mutlaka dış ortama verilmelidir.",
                   "A portable case-type air heater that runs on diesel and has a built-in battery: it works without a socket or vehicle battery (manufacturer's value: up to 6 hours on the highest and 40 hours on the lowest setting). It also runs from a vehicle or a 220 V socket and charges its battery. The exhaust must be led outdoors.",
                   "Tragbare Luftheizung im Koffergehäuse, die mit Diesel läuft und einen eingebauten Akku hat: Sie arbeitet ohne Steckdose oder Fahrzeugbatterie (Herstellerangabe: bis zu 6 Stunden auf höchster, 40 Stunden auf niedrigster Stufe). Sie läuft auch am Fahrzeug oder an 220 V und lädt dabei ihren Akku. Das Abgas muss ins Freie geführt werden.",
                   "Переносной воздушный обогреватель чемоданного типа на дизельном топливе со встроенным АКБ: работает без розетки и АКБ автомобиля (по данным производителя — до 6 часов на максимальной и до 40 часов на минимальной ступени). Также работает от автомобиля или розетки 220 В и заряжает свой АКБ. Выхлоп обязательно выводится наружу."),
        "gold": t("Akü entegreli çanta tipi dizel hava ısıtıcısının Gold gövdeli modeli: dahili aküsüyle priz ya da araç aküsü olmadan çalışır. Üretici ölçüsü 46 × 21 × 32 cm. Üretici bu model için ayrı teknik tablo yayınlamamıştır; depo hacmi ve tüketim için bize yazın. Egzoz mutlaka dış ortama verilmelidir.",
                  "The Gold-bodied model of the case-type diesel air heater with built-in battery: it works without a socket or vehicle battery. Manufacturer's dimensions 46 × 21 × 32 cm. The manufacturer has not published a separate technical table for this model; write to us for tank capacity and consumption. The exhaust must be led outdoors.",
                  "Das Gold-Modell der Diesel-Luftheizung im Koffergehäuse mit eingebautem Akku: Es arbeitet ohne Steckdose oder Fahrzeugbatterie. Herstellermaße 46 × 21 × 32 cm. Eine eigene technische Tabelle hat der Hersteller für dieses Modell nicht veröffentlicht; zu Tankinhalt und Verbrauch schreiben Sie uns. Das Abgas muss ins Freie geführt werden.",
                  "Модель Gold переносного дизельного воздушного обогревателя со встроенным АКБ: работает без розетки и АКБ автомобиля. Размеры по данным производителя 46 × 21 × 32 см. Отдельной технической таблицы для этой модели производитель не опубликовал; об объёме бака и расходе напишите нам. Выхлоп обязательно выводится наружу."),
    }[kind]
    about2 = {
        "canta": t("Araç aküsüne (12 V / 24 V) ya da 220 V ev prizine bağlanır; sabit montaj gerektirmeyen taşınabilir çanta gövdelidir. Dijital panelden, uzaktan kumandadan ya da Bluetooth ile telefondaki uygulamadan açılıp kapatılır, sıcaklığı ayarlanır. Hedeflenen sıcaklığa ulaşınca otomatik start-stop devreye girer; yüksek irtifa yazılımı ve ekranda arıza bildirimi vardır (üretici açıklaması).",
                   "It connects to a vehicle battery (12 V / 24 V) or a 220 V household socket; the portable case needs no fixed installation. It is switched on and off and its temperature set from the digital panel, the remote control, or the phone app via Bluetooth. Automatic start-stop engages when the target temperature is reached; it has high-altitude software and fault reporting on the display (manufacturer's description).",
                   "Sie wird an die Fahrzeugbatterie (12 V / 24 V) oder eine 220-V-Haushaltssteckdose angeschlossen; das tragbare Koffergehäuse braucht keinen festen Einbau. Ein/Aus und Temperatur werden über die Digitalanzeige, die Fernbedienung oder per Bluetooth über die Smartphone-App gesteuert. Bei Erreichen der Zieltemperatur greift das automatische Start-Stopp; es gibt eine Höhenlagen-Software und Fehlermeldungen im Display (Herstellerbeschreibung).",
                   "Подключается к АКБ автомобиля (12 В / 24 В) или к бытовой розетке 220 В; переносной корпус не требует стационарного монтажа. Включение, выключение и температура задаются с цифровой панели, пульта ДУ или из приложения на телефоне по Bluetooth. При достижении заданной температуры срабатывает автоматический старт-стоп; есть высотная прошивка и сообщения о неисправностях на экране (описание производителя)."),
        "akulu": t("Dahili aküsü sayesinde elektrik bağlantısı olmayan yerde çalışır; araç çakmaklığına ya da prize takıldığında hem çalışmaya devam eder hem aküsünü şarj eder. Türkçe sesli uyarı veren menü, haftalık zaman ayarı, yakıt göstergesi, arıza bildirimi ve yüksek irtifa yazılımı vardır (üretici açıklaması). İlk kullanımdan önce cihaz mutlaka 8 saat şarjda kalmalıdır.",
                   "Thanks to its built-in battery it works where there is no electrical connection; plugged into the vehicle's cigarette-lighter socket or a mains socket it keeps running and charges its battery. It has a menu with Turkish voice prompts, a weekly timer, a fuel gauge, fault reporting and high-altitude software (manufacturer's description). Before first use the unit must be left on charge for 8 hours.",
                   "Dank des eingebauten Akkus arbeitet sie auch ohne Stromanschluss; am Zigarettenanzünder oder an der Steckdose läuft sie weiter und lädt zugleich ihren Akku. Sie hat ein Menü mit türkischen Sprachhinweisen, eine Wochenzeitschaltung, eine Tankanzeige, Fehlermeldungen und eine Höhenlagen-Software (Herstellerbeschreibung). Vor dem ersten Gebrauch muss das Gerät 8 Stunden geladen werden.",
                   "Благодаря встроенному АКБ работает там, где нет электричества; при подключении к прикуривателю или розетке продолжает работать и заряжает свой АКБ. Есть меню с голосовыми подсказками на турецком, недельный таймер, указатель топлива, сообщения о неисправностях и высотная прошивка (описание производителя). Перед первым использованием устройство нужно заряжать 8 часов."),
        "gold": t("Üreticinin Gold model sayfasındaki açıklama akülü modelle aynıdır: dahili aküyle elektrik bağlantısı olmadan çalışır, araç çakmaklığına ya da prize takıldığında hem çalışır hem aküsünü şarj eder. O sayfada Gold modele özgü olarak görseller (altın rengi gövde) ve ölçü (46 × 21 × 32 cm) yer alır; ayrı teknik tablo yoktur. İlk kullanımdan önce cihaz mutlaka 8 saat şarjda kalmalıdır.",
                  "The description on the manufacturer's page for the Gold model is the same as for the battery model: it works on its built-in battery without an electrical connection, and plugged into the vehicle's cigarette-lighter socket or a mains socket it both runs and charges its battery. Specific to the Gold model, that page gives the images (gold-coloured body) and the dimensions (46 × 21 × 32 cm); there is no separate technical table. Before first use the unit must be left on charge for 8 hours.",
                  "Die Beschreibung auf der Herstellerseite des Gold-Modells ist dieselbe wie beim Akku-Modell: Es arbeitet mit dem eingebauten Akku ohne Stromanschluss; am Zigarettenanzünder oder an der Steckdose läuft es und lädt zugleich seinen Akku. Spezifisch für das Gold-Modell nennt die Seite die Bilder (goldfarbenes Gehäuse) und die Maße (46 × 21 × 32 cm); eine eigene technische Tabelle gibt es nicht. Vor dem ersten Gebrauch muss das Gerät 8 Stunden geladen werden.",
                  "Описание на странице производителя для модели Gold совпадает с моделью с АКБ: работает от встроенного АКБ без подключения к электричеству, а при подключении к прикуривателю или розетке одновременно работает и заряжает свой АКБ. Для модели Gold на этой странице приведены изображения (корпус золотистого цвета) и размеры (46 × 21 × 32 см); отдельной технической таблицы нет. Перед первым использованием устройство нужно заряжать 8 часов."),
    }[kind]
    feed12 = t("12 V / 24 V araç aküsünden beslenir.", "Powered from the 12 V / 24 V vehicle battery.", "Versorgung über die 12-V-/24-V-Fahrzeugbatterie.", "Питание от АКБ автомобиля 12 В / 24 В.")
    feed220 = t("220 V prizden beslenir; egzoz dış ortama verilir.", "Powered from a 220 V socket; the exhaust is led outdoors.", "Versorgung über 220-V-Steckdose; das Abgas wird ins Freie geführt.", "Питание от розетки 220 В; выхлоп выводится наружу.")
    if kind == "canta":
        use = [
            ("🚐", t("Karavan ve motokaravan", "Caravans and motorhomes", "Wohnwagen und Wohnmobile", "Автодома и кемперы"), feed12),
            ("⛺", t("Kamp çadırı ve glamping", "Camping tents and glamping", "Campingzelte und Glamping", "Кемпинговые палатки и глэмпинг"),
             t("Yakında araç aküsü ya da 220 V priz gerekir; egzoz çadırın dışına verilir.", "A vehicle battery or 220 V socket is needed nearby; the exhaust is led outside the tent.",
               "In der Nähe wird eine Fahrzeugbatterie oder 220-V-Steckdose benötigt; das Abgas wird aus dem Zelt geführt.", "Рядом нужен АКБ автомобиля или розетка 220 В; выхлоп выводится за пределы палатки.")),
            ("⛵", t("Tekne ve yat", "Boats and yachts", "Boote und Yachten", "Лодки и яхты"),
             t("12 V / 24 V akü sisteminden beslenir; egzoz dış ortama verilir.", "Powered from the 12 V / 24 V battery system; the exhaust is led outdoors.",
               "Versorgung über das 12-V-/24-V-Bordnetz; das Abgas wird ins Freie geführt.", "Питание от бортовой сети 12 В / 24 В; выхлоп выводится наружу.")),
            ("🚚", t("Servis aracı ve kamyon kabini", "Service vehicles and truck cabs", "Servicefahrzeuge und Lkw-Kabinen", "Служебные автомобили и кабины грузовиков"), feed12),
            ("🏡", t("Bağ evi", "Country houses", "Ferienhäuser", "Дачи"), feed220),
            ("🛠️", t("Atölye", "Workshops", "Werkstätten", "Мастерские"), feed220),
        ]
        use_p = t("Üreticinin saydığı kullanım alanları. Her birinde egzoz dış ortama verilir.", "The uses listed by the manufacturer. In each of them the exhaust is led outdoors.",
                  "Die vom Hersteller genannten Einsatzbereiche. In jedem Fall wird das Abgas ins Freie geführt.", "Области применения, названные производителем. В каждом случае выхлоп выводится наружу.")
    else:
        onbat = t("Dahili aküyle çalışır; egzoz dış ortama verilir.", "Runs on the built-in battery; the exhaust is led outdoors.", "Läuft mit dem eingebauten Akku; das Abgas wird ins Freie geführt.", "Работает от встроенного АКБ; выхлоп выводится наружу.")
        use = [
            ("⛺", t("Elektriksiz kamp alanı ve çadır", "Campsites without power and tents", "Campingplätze ohne Strom und Zelte", "Кемпинги без электричества и палатки"), onbat),
            ("🚐", t("Karavan ve tekne", "Caravans and boats", "Wohnmobile und Boote", "Автодома и лодки"),
             t("Dahili aküyle çalışır; araca takılıyken aküsünü şarj eder.", "Runs on the built-in battery; charges it while plugged into the vehicle.",
               "Läuft mit dem eingebauten Akku; lädt ihn, solange sie am Fahrzeug angeschlossen ist.", "Работает от встроенного АКБ; заряжает его при подключении к автомобилю.")),
            ("🏡", t("Ev ve bağ evi", "Houses and country houses", "Häuser und Ferienhäuser", "Дома и дачи"),
             t("Prize takılıyken hem çalışır hem şarj olur; egzoz dış ortama verilir.", "Plugged into a socket it both runs and charges; the exhaust is led outdoors.",
               "An der Steckdose läuft und lädt sie zugleich; das Abgas wird ins Freie geführt.", "При подключении к розетке работает и заряжается; выхлоп выводится наружу.")),
            ("🚚", t("Servis aracı ve kamyon kabini", "Service vehicles and truck cabs", "Servicefahrzeuge und Lkw-Kabinen", "Служебные автомобили и кабины грузовиков"),
             t("Araç çakmaklığından şarj olur.", "Charges from the vehicle's cigarette-lighter socket.", "Lädt über den Zigarettenanzünder des Fahrzeugs.", "Заряжается от прикуривателя автомобиля.")),
        ]
        use_p = t("Üreticinin saydığı kullanım alanları; dahili akü sayesinde elektrik hattı olmayan yerde de çalışır. Her birinde egzoz dış ortama verilir.",
                  "The uses listed by the manufacturer; thanks to the built-in battery it also works where there is no power line. In each of them the exhaust is led outdoors.",
                  "Die vom Hersteller genannten Einsatzbereiche; dank des eingebauten Akkus auch dort, wo es keinen Stromanschluss gibt. In jedem Fall wird das Abgas ins Freie geführt.",
                  "Области применения, названные производителем; благодаря встроенному АКБ работает и там, где нет электросети. В каждом случае выхлоп выводится наружу.")
    step_exh = (t("Egzozu dışarı verin", "Lead the exhaust outdoors", "Abgas ins Freie führen", "Выведите выхлоп наружу"),
                t("Kutudan çıkan egzoz hattını mutlaka dış ortama çıkarın. Egzozu dışarı verilmeden kapalı alanda asla çalıştırmayın.",
                  "Always route the exhaust line from the box to the outside. Never run it in an enclosed space unless the exhaust is routed outside.",
                  "Führen Sie die mitgelieferte Abgasleitung immer ins Freie. Betreiben Sie das Gerät niemals in geschlossenen Räumen, ohne das Abgas nach draußen zu führen.",
                  "Обязательно выведите выхлопную линию из комплекта наружу. Никогда не запускайте устройство в закрытом помещении, если выхлоп не выведен наружу."))
    step_ctrl = (t("Açın ve sıcaklığı ayarlayın", "Switch on and set the temperature", "Einschalten und Temperatur einstellen", "Включите и задайте температуру"),
                 t("Dijital panelden, uzaktan kumandadan ya da Bluetooth ile telefondan açıp kapatın, sıcaklığı ayarlayın.",
                   "Switch it on and off and set the temperature from the digital panel, the remote control or your phone via Bluetooth.",
                   "Schalten Sie das Gerät über die Digitalanzeige, die Fernbedienung oder per Bluetooth am Smartphone ein und aus und stellen Sie die Temperatur ein.",
                   "Включайте, выключайте и задавайте температуру с цифровой панели, пульта ДУ или с телефона по Bluetooth."))
    if kind == "canta":
        flow = [("🔌", t("Elektrik", "Electricity", "Strom", "Электропитание"), t("12 V / 24 V araç · 220 V priz", "12 V / 24 V vehicle · 220 V socket", "12 V / 24 V Fahrzeug · 220-V-Steckdose", "авто 12 В / 24 В · розетка 220 В")),
                ("🔥", k("WEBESTEN"), t("dizel yakıt · 5 L depo", "diesel · 5 L tank", "Diesel · 5-L-Tank", "дизель · бак 5 л"))]
        steps = [step_exh,
                 (t("Elektriği bağlayın", "Connect the electricity", "Strom anschließen", "Подключите питание"),
                  t("Kutudan çıkan 220 V güç kablosuyla prize ya da araç bağlantı kablolarıyla 12 V / 24 V araç aküsüne bağlayın.",
                    "Connect it to a socket with the 220 V power cable from the box, or to the 12 V / 24 V vehicle battery with the vehicle connection cables.",
                    "Schließen Sie das Gerät mit dem beiliegenden 220-V-Netzkabel an eine Steckdose oder mit den Fahrzeuganschlusskabeln an die 12-V-/24-V-Fahrzeugbatterie an.",
                    "Подключите кабелем питания 220 В из комплекта к розетке или кабелями подключения к автомобилю — к АКБ 12 В / 24 В.")),
                 step_ctrl]
    else:
        flow = [("🔋", t("Dahili akü", "Built-in battery", "Eingebauter Akku", "Встроенный АКБ"), t("ya da araç · 220 V priz", "or vehicle · 220 V socket", "oder Fahrzeug · 220-V-Steckdose", "или авто · розетка 220 В")),
                ("🔥", k("WEBESTEN"), (t("dizel yakıt · 3 L depo", "diesel · 3 L tank", "Diesel · 3-L-Tank", "дизель · бак 3 л") if kind == "akulu" else t("dizel yakıt", "diesel", "Diesel", "дизель")))]
        steps = [(t("Önce 8 saat şarj edin", "Charge for 8 hours first", "Zuerst 8 Stunden laden", "Сначала заряжайте 8 часов"),
                  t("İlk kullanımdan önce cihaz mutlaka 8 saat şarjda kalmalıdır (üretici talimatı). Sonrasında dahili aküyle çalışır; araç çakmaklığına ya da prize takılıyken hem çalışır hem aküsünü şarj eder.",
                    "Before first use the unit must be left on charge for 8 hours (manufacturer's instruction). After that it runs on its built-in battery; plugged into the vehicle's cigarette-lighter socket or a mains socket it both runs and charges its battery.",
                    "Vor dem ersten Gebrauch muss das Gerät 8 Stunden geladen werden (Herstelleranweisung). Danach läuft es mit dem eingebauten Akku; am Zigarettenanzünder oder an der Steckdose läuft es und lädt zugleich seinen Akku.",
                    "Перед первым использованием устройство нужно заряжать 8 часов (указание производителя). Затем оно работает от встроенного АКБ; при подключении к прикуривателю или розетке одновременно работает и заряжает свой АКБ.")),
                 step_exh, step_ctrl]
    flow += [("🌬️", t("Sıcak hava borusu", "Hot-air duct", "Warmluftschlauch", "Воздуховод"), t("ısıtılacak alana", "to the space to be heated", "zum zu beheizenden Raum", "в обогреваемое пространство")),
             ("💨", t("Egzoz hattı", "Exhaust line", "Abgasleitung", "Выхлопная линия"), t("dış ortama", "outdoors", "ins Freie", "наружу"))]
    cmp_tips = [
        t("Çanta tipi model yalnız harici beslemeyle çalışır; akülü modeller prizsiz çalışır ve araç çakmaklığından ya da prizden şarj olur.",
          "The model without a battery runs on external power only; the battery models run without a socket and charge from the vehicle's cigarette-lighter socket or a mains socket.",
          "Das Modell ohne Akku läuft nur mit externer Stromversorgung; die Akku-Modelle laufen ohne Steckdose und laden über Zigarettenanzünder oder Steckdose.",
          "Модель без АКБ работает только от внешнего питания; модели с АКБ работают без розетки и заряжаются от прикуривателя или розетки."),
        t("Gold da dahili akülüdür; üretici sayfasında bu modele özgü olarak yalnız görseller (altın rengi gövde) ve ölçü (46 × 21 × 32 cm) yer alır.",
          "The Gold also has a built-in battery; specific to this model, the manufacturer's page gives only the images (gold-coloured body) and the dimensions (46 × 21 × 32 cm).",
          "Auch das Gold-Modell hat einen eingebauten Akku; spezifisch für dieses Modell nennt die Herstellerseite nur die Bilder (goldfarbenes Gehäuse) und die Maße (46 × 21 × 32 cm).",
          "Gold тоже со встроенным АКБ; для этой модели на странице производителя приведены только изображения (корпус золотистого цвета) и размеры (46 × 21 × 32 см)."),
        t("Akülü modelin üretici tablosunda çalışma voltajı “12V / 220V” yazıyor, ürün adında 12 V – 24 V – 220 V; 24 V araçta kullanacaksanız sipariş öncesi bize yazın.",
          "The manufacturer's table for the battery model gives the operating voltage as “12V / 220V”, the product name says 12 V – 24 V – 220 V; if you will use it in a 24 V vehicle, write to us before ordering.",
          "In der Herstellertabelle des Akku-Modells steht als Betriebsspannung „12V / 220V“, im Produktnamen 12 V – 24 V – 220 V; für den Einsatz im 24-V-Fahrzeug schreiben Sie uns vor der Bestellung.",
          "В таблице производителя для модели с АКБ рабочее напряжение указано как «12V / 220V», в названии — 12 В – 24 В – 220 В; если будете использовать в автомобиле с сетью 24 В, напишите нам до заказа."),
        t("Üç modelde de egzoz mutlaka dış ortama verilmelidir.", "On all three models the exhaust must be led outdoors.",
          "Bei allen drei Modellen muss das Abgas ins Freie geführt werden.", "У всех трёх моделей выхлоп обязательно выводится наружу."),
    ]
    # Çapraz satış: yalnız TAMAMLAYICI ürünler (kardeş modeller karşılaştırma tablosunda bağlıdır).
    xs = [("lexron-guc-1200w", HT_XS["station"]), ("webesten-dc-jenerator-12v", HT_XS["gen12"]), ("webesten-dc-jenerator-24v", HT_XS["gen24"])]
    title = {"canta": "Çanta Tipi Dizel Isıtıcı 12/24/220V WEBESTEN | GESPA Enerji",
             "akulu": "Akülü Dizel Isıtıcı (Çanta Tipi) WEBESTEN | GESPA Enerji",
             "gold": "Gold Akülü Dizel Isıtıcı (Çanta) WEBESTEN | GESPA Enerji"}[kind]
    desc = {"canta": "WEBESTEN çanta tipi dizel ısıtıcı: 12/24 V araç aküsü ya da 220 V prizle çalışır, 5 L depo, Bluetooth ve kumanda. Karavan, çadır, tekne; egzoz dışarı verilir.",
            "akulu": "WEBESTEN akü entegreli çanta tipi dizel ısıtıcı: dahili aküyle prizsiz çalışır (üretici: 6–40 saat), 3 L depo, Bluetooth. Çadır, karavan; egzoz dışarı verilir.",
            "gold": "WEBESTEN Gold akü entegreli çanta tipi dizel ısıtıcı: dahili aküyle prizsiz çalışır, 46 × 21 × 32 cm, Bluetooth. Karavan, çadır, tekne; egzoz dışarı verilir."}[kind]
    if len(title) > 60 or len(desc) > 160:
        sys.exit("başlık/açıklama uzun (%s): %d / %d" % (pid, len(title), len(desc)))
    P = {
        "id": pid, "file": file, "kaynak": KAYNAK["ht-" + kind],
        "title": title, "desc": desc, "alt": HT_ALT[kind],
        "kicker": {"canta": t("🔥 Dizel Isıtıcı · Çanta Tipi", "🔥 Diesel Heater · Portable", "🔥 Dieselheizung · Tragbar", "🔥 Дизельный обогреватель · переносной"),
                   "akulu": t("🔥 Dizel Isıtıcı · Dahili Akülü", "🔥 Diesel Heater · Built-in Battery", "🔥 Dieselheizung · Eingebauter Akku", "🔥 Дизельный обогреватель · со встроенным АКБ"),
                   "gold": t("🔥 Dizel Isıtıcı · Gold · Dahili Akülü", "🔥 Diesel Heater · Gold · Built-in Battery", "🔥 Dieselheizung · Gold · Eingebauter Akku", "🔥 Дизельный обогреватель · Gold · со встроенным АКБ")}[kind],
        "lead": lead,
        "info": [("🏷️", t("Marka: WEBESTEN", "Brand: WEBESTEN", "Marke: WEBESTEN", "Марка: WEBESTEN")),
                 (("🔋", t("Dahili akülü: priz olmadan çalışır — üç model aşağıda karşılaştırılır", "Built-in battery: works without a socket — the three models are compared below",
                           "Eingebauter Akku: läuft ohne Steckdose — die drei Modelle werden unten verglichen", "Встроенный АКБ: работает без розетки — три модели сравниваются ниже")) if bat else
                  ("🔌", t("Harici besleme ister: 12/24 V araç aküsü ya da 220 V priz — üç model aşağıda karşılaştırılır", "Needs external power: a 12/24 V vehicle battery or a 220 V socket — the three models are compared below",
                           "Braucht externe Stromversorgung: 12/24-V-Fahrzeugbatterie oder 220-V-Steckdose — die drei Modelle werden unten verglichen", "Нужно внешнее питание: АКБ авто 12/24 В или розетка 220 В — три модели сравниваются ниже"))),
                 ("⚠️", t("Yakıtla çalışır: egzoz mutlaka dış ortama verilmelidir", "Burns fuel: the exhaust must be led outdoors",
                          "Verbrennt Kraftstoff: Das Abgas muss ins Freie geführt werden", "Работает на топливе: выхлоп обязательно выводится наружу"))],
        "chips": p["chips"],
        "about": [p["desc"], about2, HT_SAFE],
        "specs": sp,
        "gloss": ((t("LiFePO₄ akü nedir?", "What is a LiFePO₄ battery?", "Was ist ein LiFePO₄-Akku?", "Что такое АКБ LiFePO₄?"), "sozluk.html#lifepo4") if bat else
                  (t("Off-grid (şebekesiz) sistem nedir?", "What is an off-grid system?", "Was ist ein Off-Grid-System?", "Что такое автономная (off-grid) система?"), "sozluk.html#off-grid")),
        "use": use, "use_p": use_p,
        "how_p": HT_SAFE,
        "flow": flow, "flow_here": 1, "flow_notes": [],
        "steps": steps,
        "tips": [HT_S3,
                 t("Emin olmadığınız bir bağlantı için bize WhatsApp'tan yazın.", "If you are unsure about a connection, write to us on WhatsApp.",
                   "Wenn Sie bei einem Anschluss unsicher sind, schreiben Sie uns per WhatsApp.", "Если не уверены в подключении, напишите нам в WhatsApp.")],
        "cmp": {
            "heads": [t("Model", "Model", "Modell", "Модель"), t("Elektrik beslemesi", "Power supply", "Stromversorgung", "Электропитание"),
                      HT_L["aku"], HT_L["depo"], t("Ölçü (üretici)", "Dimensions (manufacturer)", "Maße (Hersteller)", "Размеры (производитель)")],
            "rows": rows,
            "p": t("Kullanacağınız yerde 12/24 V araç aküsü ya da 220 V priz varsa çanta tipi model yeterlidir. Priz ve araç aküsü olmayan yerde (çadır, elektriksiz kamp alanı) dahili akülü modellerden birini seçin.",
                   "If the place of use has a 12/24 V vehicle battery or a 220 V socket, the model without a battery is enough. Where there is neither a socket nor a vehicle battery (tent, campsite without power), choose one of the models with a built-in battery.",
                   "Gibt es am Einsatzort eine 12/24-V-Fahrzeugbatterie oder eine 220-V-Steckdose, reicht das Modell ohne Akku. Wo es weder Steckdose noch Fahrzeugbatterie gibt (Zelt, Campingplatz ohne Strom), wählen Sie eines der Modelle mit eingebautem Akku.",
                   "Если на месте есть АКБ автомобиля 12/24 В или розетка 220 В, достаточно модели без АКБ. Там, где нет ни розетки, ни АКБ автомобиля (палатка, кемпинг без электричества), выбирайте одну из моделей со встроенным АКБ."),
            "tips": cmp_tips,
        },
        "xsell": xs,
        "faq": faq,
        "note": (t("Hangi model size uygun?", "Which model suits you?", "Welches Modell passt zu Ihnen?", "Какая модель вам подходит?"),
                 t("Kullanacağınız yeri ve elektrik durumunu yazın; doğru modeli birlikte seçelim.", "Tell us where you will use it and what power is available; we'll pick the right model together.",
                   "Schreiben Sie uns Einsatzort und Stromversorgung; wir wählen gemeinsam das passende Modell.", "Напишите, где будете использовать и какое есть питание — вместе подберём модель."),
                 "iletisim.html",
                 t("Bize yazın →", "Write to us →", "Schreiben Sie uns →", "Напишите нам →")),
        "cta": t("Kullanım yerinize uygun ısıtıcıyı seçin", "Choose the heater that suits your place of use", "Wählen Sie die Heizung für Ihren Einsatzort", "Выберите обогреватель для вашего места"),
        "box": HT_BOX[kind], "box_note": HT_BOX_NOTE.get(kind),
        "heat": kind,
    }
    return P


def add_heat(html, P):
    """Dizel ısıtıcı: sekmelerin hemen ardına GÜVENLİK kutusu (+ akülü modellerde akü bakımı)."""
    kind = P.get("heat")
    if not kind:
        return html
    bat = kind != "canta"
    safe = [HT_S1, HT_S2, HT_S3] + ([HT_S4, HT_S5] if bat else [])
    inner = (H.head_block(HT_SAFE_K, HT_SAFE_H) +
             '<div class="art-note crit reveal" id="guvenlik"><ul>%s</ul></div>' % "".join("<li>%s</li>" % H.esc(x) for x in safe))
    if bat:
        inner += ('<div class="how-note reveal" id="aku-bakimi"><strong>%s</strong><p>%s</p><ul class="ticks">%s</ul></div>'
                  % (H.esc(HT_CARE_H), H.esc(HT_CARE_P), "".join("<li>%s</li>" % H.esc(x) for x in HT_CARE)))
    block = H.sec(inner, True).replace("{alt}", "")
    a = html.index('<section class="section prod-tabs-sec">')
    b = html.index("    </section>\n", a) + len("    </section>\n")
    return html[:b] + block + html[b:]


# Katalog kartı / Product şeması metinleri (config.packages) — dizel ısıtıcılar
t("Dizel Isıtıcı", "Diesel Heater", "Dieselheizung", "Дизельный обогреватель")
t("WEBESTEN Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V)", "WEBESTEN Portable Diesel Heater (12 V / 24 V / 220 V)",
  "WEBESTEN Tragbare Dieselheizung (12 V / 24 V / 220 V)", "Переносной дизельный обогреватель WEBESTEN (12 В / 24 В / 220 В)")
t("WEBESTEN Akü Entegreli Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V · Bluetooth)", "WEBESTEN Portable Diesel Heater with Built-in Battery (12 V / 24 V / 220 V · Bluetooth)",
  "WEBESTEN Tragbare Dieselheizung mit eingebautem Akku (12 V / 24 V / 220 V · Bluetooth)", "Переносной дизельный обогреватель WEBESTEN со встроенным АКБ (12 В / 24 В / 220 В · Bluetooth)")
t("WEBESTEN Gold Akü Entegreli Çanta Tipi Dizel Isıtıcı (12 V / 24 V / 220 V · Bluetooth)", "WEBESTEN Gold Portable Diesel Heater with Built-in Battery (12 V / 24 V / 220 V · Bluetooth)",
  "WEBESTEN Gold Tragbare Dieselheizung mit eingebautem Akku (12 V / 24 V / 220 V · Bluetooth)", "Переносной дизельный обогреватель WEBESTEN Gold со встроенным АКБ (12 В / 24 В / 220 В · Bluetooth)")
t("Dizel yakıtla çalışan taşınabilir çanta tipi hava ısıtıcısı. 12 V / 24 V araç aküsünden ya da 220 V prizden beslenir; dahili aküsü yoktur. 5 litre yakıt deposu; Bluetooth, dijital panel ve uzaktan kumanda. Egzoz mutlaka dış ortama verilmelidir.",
  "A portable case-type air heater that runs on diesel. Powered from a 12 V / 24 V vehicle battery or a 220 V socket; it has no built-in battery. 5-litre fuel tank; Bluetooth, digital panel and remote control. The exhaust must be led outdoors.",
  "Tragbare Luftheizung im Koffergehäuse, die mit Diesel läuft. Versorgung über 12-V-/24-V-Fahrzeugbatterie oder 220-V-Steckdose; kein eingebauter Akku. 5-Liter-Tank; Bluetooth, Digitalanzeige und Fernbedienung. Das Abgas muss ins Freie geführt werden.",
  "Переносной воздушный обогреватель чемоданного типа на дизельном топливе. Питание от АКБ автомобиля 12 В / 24 В или розетки 220 В; встроенного АКБ нет. Бак 5 литров; Bluetooth, цифровая панель и пульт ДУ. Выхлоп обязательно выводится наружу.")
t("Dizel yakıtla çalışan, dahili aküsü olan taşınabilir çanta tipi hava ısıtıcısı: priz ya da araç aküsü olmadan çalışır (üretici değeri: en yüksek kademede 6, en düşük kademede 40 saate kadar). 3 litre yakıt deposu, Bluetooth. Egzoz mutlaka dış ortama verilmelidir.",
  "A portable case-type air heater that runs on diesel and has a built-in battery: it works without a socket or vehicle battery (manufacturer's value: up to 6 hours on the highest and 40 hours on the lowest setting). 3-litre fuel tank, Bluetooth. The exhaust must be led outdoors.",
  "Tragbare Luftheizung im Koffergehäuse, die mit Diesel läuft und einen eingebauten Akku hat: Sie arbeitet ohne Steckdose oder Fahrzeugbatterie (Herstellerangabe: bis zu 6 Stunden auf höchster, 40 Stunden auf niedrigster Stufe). 3-Liter-Tank, Bluetooth. Das Abgas muss ins Freie geführt werden.",
  "Переносной воздушный обогреватель чемоданного типа на дизельном топливе со встроенным АКБ: работает без розетки и АКБ автомобиля (по данным производителя — до 6 часов на максимальной и до 40 часов на минимальной ступени). Бак 3 литра, Bluetooth. Выхлоп обязательно выводится наружу.")
t("Dizel yakıtla çalışan, dahili aküsü olan çanta tipi hava ısıtıcısının Gold gövdeli modeli: priz ya da araç aküsü olmadan çalışır. Üretici ölçüsü 46 × 21 × 32 cm; Bluetooth. Egzoz mutlaka dış ortama verilmelidir.",
  "The Gold-bodied model of the case-type diesel air heater with built-in battery: it works without a socket or vehicle battery. Manufacturer's dimensions 46 × 21 × 32 cm; Bluetooth. The exhaust must be led outdoors.",
  "Das Gold-Modell der Diesel-Luftheizung im Koffergehäuse mit eingebautem Akku: Es arbeitet ohne Steckdose oder Fahrzeugbatterie. Herstellermaße 46 × 21 × 32 cm; Bluetooth. Das Abgas muss ins Freie geführt werden.",
  "Модель Gold дизельного воздушного обогревателя чемоданного типа со встроенным АКБ: работает без розетки и АКБ автомобиля. Размеры по данным производителя 46 × 21 × 32 см; Bluetooth. Выхлоп обязательно выводится наружу.")
t("Karavan, çadır, tekne, araç kabini ve bağ evi — 12/24 V araç aküsü ya da 220 V prizle", "Caravans, tents, boats, vehicle cabs and country houses — with a 12/24 V vehicle battery or a 220 V socket",
  "Wohnmobil, Zelt, Boot, Fahrerkabine und Ferienhaus — mit 12/24-V-Fahrzeugbatterie oder 220-V-Steckdose", "Автодом, палатка, лодка, кабина автомобиля и дача — от АКБ авто 12/24 В или розетки 220 В")
t("Elektrik olmayan kamp alanı, çadır, karavan, tekne ve bağ evi — dahili aküyle prizsiz", "Campsites without power, tents, caravans, boats and country houses — socket-free on the built-in battery",
  "Campingplatz ohne Strom, Zelt, Wohnmobil, Boot und Ferienhaus — ohne Steckdose mit eingebautem Akku", "Кемпинг без электричества, палатка, автодом, лодка и дача — без розетки, от встроенного АКБ")
t("Elektrik olmayan kamp alanı, çadır, karavan, tekne ve bağ evi — Gold gövdeli akülü model", "Campsites without power, tents, caravans, boats and country houses — the Gold-bodied battery model",
  "Campingplatz ohne Strom, Zelt, Wohnmobil, Boot und Ferienhaus — das Gold-Modell mit Akku", "Кемпинг без электричества, палатка, автодом, лодка и дача — модель Gold с АКБ")
t("🔌 12 V · 24 V · 220 V", "🔌 12 V · 24 V · 220 V", "🔌 12 V · 24 V · 220 V", "🔌 12 В · 24 В · 220 В")
t("⛽ 5 L yakıt deposu", "⛽ 5 L fuel tank", "⛽ 5-L-Tank", "⛽ Бак 5 л")
t("⛽ 3 L yakıt deposu", "⛽ 3 L fuel tank", "⛽ 3-L-Tank", "⛽ Бак 3 л")
t("📱 Bluetooth + kumanda", "📱 Bluetooth + remote", "📱 Bluetooth + Fernbedienung", "📱 Bluetooth + пульт")
t("🔋 Dahili LiFePO₄ akü", "🔋 Built-in LiFePO₄ battery", "🔋 Eingebauter LiFePO₄-Akku", "🔋 Встроенный АКБ LiFePO₄")
t("⏱️ Aküyle 6–40 saat (üretici)", "⏱️ 6–40 h on battery (maker)", "⏱️ 6–40 h im Akkubetrieb (Hersteller)", "⏱️ 6–40 ч от АКБ (производитель)")
t("🔋 Dahili akü", "🔋 Built-in battery", "🔋 Eingebauter Akku", "🔋 Встроенный АКБ")
t("📐 46 × 21 × 32 cm", "📐 46 × 21 × 32 cm", "📐 46 × 21 × 32 cm", "📐 46 × 21 × 32 см")
t("📱 Bluetooth", "📱 Bluetooth", "📱 Bluetooth", "📱 Bluetooth")
t("Çalışma voltajı 12 V / 24 V / 220 V · dahili aküsü yoktur", "Operating voltage 12 V / 24 V / 220 V · no built-in battery", "Betriebsspannung 12 V / 24 V / 220 V · kein eingebauter Akku", "Рабочее напряжение 12 В / 24 В / 220 В · встроенного АКБ нет")
t("5 litre yakıt deposu", "5-litre fuel tank", "5-Liter-Tank", "Топливный бак 5 литров")
t("Yakıt tüketimi (üretici değeri): düşük kademede 1 litre ile 5–6 saat · yüksek kademede saatte 0,3–0,5 litre", "Fuel consumption (manufacturer's value): 5–6 hours per litre on low · 0.3–0.5 litres per hour on high",
  "Verbrauch (Herstellerangabe): 5–6 Stunden pro Liter auf niedriger Stufe · 0,3–0,5 Liter pro Stunde auf hoher Stufe", "Расход топлива (данные производителя): 5–6 часов на 1 литре на низкой ступени · 0,3–0,5 литра в час на высокой")
t("Bluetooth + dijital panel + uzaktan kumanda", "Bluetooth + digital panel + remote control", "Bluetooth + Digitalanzeige + Fernbedienung", "Bluetooth + цифровая панель + пульт ДУ")
t("Yakıtla çalışır: egzoz dış ortama verilmelidir", "Burns fuel: the exhaust must be led outdoors", "Verbrennt Kraftstoff: Das Abgas muss ins Freie geführt werden", "Работает на топливе: выхлоп выводится наружу")
t("Dahili akü: priz ya da araç aküsü olmadan çalışır", "Built-in battery: works without a socket or vehicle battery", "Eingebauter Akku: läuft ohne Steckdose oder Fahrzeugbatterie", "Встроенный АКБ: работает без розетки и АКБ автомобиля")
t("Aküyle çalışma (üretici değeri): en yüksek kademede 6, en düşük kademede 40 saate kadar", "On battery (manufacturer's value): up to 6 hours on the highest and 40 hours on the lowest setting",
  "Akkubetrieb (Herstellerangabe): bis zu 6 Stunden auf höchster, 40 Stunden auf niedrigster Stufe", "От АКБ (данные производителя): до 6 часов на максимальной и до 40 часов на минимальной ступени")
t("3 litre yakıt deposu · düşük kademede 1 litre ile 5–6 saat (üretici değeri)", "3-litre fuel tank · 5–6 hours per litre on low (manufacturer's value)",
  "3-Liter-Tank · 5–6 Stunden pro Liter auf niedriger Stufe (Herstellerangabe)", "Бак 3 литра · 5–6 часов на 1 литре на низкой ступени (данные производителя)")
t("İlk kullanımdan önce 8 saat şarj edilmelidir", "Must be charged for 8 hours before first use", "Vor dem ersten Gebrauch 8 Stunden laden", "Перед первым использованием заряжать 8 часов")
t("Ölçü (üretici): 46 × 21 × 32 cm", "Dimensions (manufacturer): 46 × 21 × 32 cm", "Maße (Hersteller): 46 × 21 × 32 cm", "Размеры (производитель): 46 × 21 × 32 см")
# build.js FIT.heat kutusu (statik çeviri DICT'ten)
for _row in [
    ("Karavan, çadır, tekne, araç kabini ve bağ evi", "Caravans, tents, boats, vehicle cabs and country houses", "Wohnmobil, Zelt, Boot, Fahrerkabine und Ferienhaus", "Автодом, палатка, лодка, кабина автомобиля и дача"),
    ("Egzozun dış ortama verilebildiği yerler", "Places where the exhaust can be led outdoors", "Orte, an denen das Abgas ins Freie geführt werden kann", "Места, где выхлоп можно вывести наружу"),
    ("12/24 V araç aküsü ya da 220 V priz olan yerler; akülü modeller prizsiz de çalışır", "Places with a 12/24 V vehicle battery or a 220 V socket; the battery models also work without a socket",
     "Orte mit 12/24-V-Fahrzeugbatterie oder 220-V-Steckdose; die Akku-Modelle laufen auch ohne Steckdose", "Места с АКБ авто 12/24 В или розеткой 220 В; модели с АКБ работают и без розетки"),
    ("Egzozu dışarı verilmeden kapalı alanda kullanım", "Use in an enclosed space without routing the exhaust outside", "Betrieb in geschlossenen Räumen, ohne das Abgas nach draußen zu führen", "Использование в закрытом помещении без вывода выхлопа наружу"),
    ("Yanıcı maddelerin yakınında kullanım", "Use near flammable materials", "Betrieb in der Nähe brennbarer Stoffe", "Использование рядом с горючими материалами"),
    ("Elektrik bağlantısı olmayan yerde aküsüz model (harici besleme ister)", "The model without a battery where there is no electrical connection (it needs external power)",
     "Das Modell ohne Akku an Orten ohne Stromanschluss (braucht externe Versorgung)", "Модель без АКБ там, где нет электричества (нужно внешнее питание)"),
]:
    t(*_row)


# Katalog kartı / Product şeması metinleri (config.packages) — 3 dil
for _id, _f, _V, _W, _A in WB_MODELS:
    _vs, _ru = "%d V" % _V, "%d В" % _V
    t("WEBESTEN %s DC Portatif Jeneratör %d W (%s Akü Doldurur)" % (_vs, _W, _vs),
      "WEBESTEN %s DC Portable Generator %d W (Charges %s Batteries)" % (_vs, _W, _vs),
      "WEBESTEN %s DC-Stromerzeuger %d W (lädt %s-Batterien)" % (_vs, _W, _vs.replace(" ", "-")),
      "Портативный DC-генератор WEBESTEN %s %d Вт (заряд АКБ %s)" % (_ru, _W, _ru))
    t("%s akü gruplarını şarj eden DC portatif jeneratör: maks. %d W, %s DC çıkış, maks. %d A. " % (_vs, _W, _vs, _A) + WB_DC,
      "A DC portable generator that charges %s battery banks: max. %d W, %s DC output, max. %d A. " % (_vs, _W, _vs, _A) + H.REG[WB_DC][0],
      "Tragbarer DC-Stromerzeuger, der %s-Batteriebänke lädt: max. %d W, %s DC-Ausgang, max. %d A. " % (_vs.replace(" ", "-"), _W, _vs, _A) + H.REG[WB_DC][1],
      "Портативный DC-генератор для заряда АКБ %s: макс. %d Вт, выход %s DC, макс. %d А. " % (_ru, _W, _ru, _A) + H.REG[WB_DC][2])
    t("⚡ Maks. %d W" % _W, "⚡ Max. %d W" % _W, "⚡ Max. %d W" % _W, "⚡ Макс. %d Вт" % _W)
    t("🔋 %s DC · maks. %d A" % (_vs, _A), "🔋 %s DC · max. %d A" % (_vs, _A), "🔋 %s DC · max. %d A" % (_vs, _A), "🔋 %s DC · макс. %d А" % (_ru, _A))
    t("Maks. %d W · %s DC çıkış · maks. %d A" % (_W, _vs, _A), "Max. %d W · %s DC output · max. %d A" % (_W, _vs, _A),
      "Max. %d W · %s DC-Ausgang · max. %d A" % (_W, _vs, _A), "Макс. %d Вт · выход %s DC · макс. %d А" % (_W, _ru, _A))
t("Karavan, tekne, bağ evi ve off-grid güneş sistemlerinde 12 V akü şarjı", "12 V battery charging in caravans, boats, country houses and off-grid solar systems",
  "12-V-Akkuladung in Wohnmobilen, Booten, Gartenhäusern und Insel-Solaranlagen", "Заряд АКБ 12 В в автодомах, на лодках, дачах и в автономных солнечных системах")
t("Karavan, tekne, bağ evi ve off-grid güneş sistemlerinde 24 V akü şarjı", "24 V battery charging in caravans, boats, country houses and off-grid solar systems",
  "24-V-Akkuladung in Wohnmobilen, Booten, Gartenhäusern und Insel-Solaranlagen", "Заряд АКБ 24 В в автодомах, на лодках, дачах и в автономных солнечных системах")
t("Off-grid güneş sistemleri, karavan, tekne ve bağ evinde 48 V akü şarjı", "48 V battery charging in off-grid solar systems, caravans, boats and country houses",
  "48-V-Akkuladung in Insel-Solaranlagen, Wohnmobilen, Booten und Gartenhäusern", "Заряд АКБ 48 В в автономных солнечных системах, автодомах, на лодках и дачах")
t("🔊 52–58 dB", "🔊 52–58 dB", "🔊 52–58 dB", "🔊 52–58 дБ")
t("Çalışma gürültüsü 52–58 dB (üretici değeri)", "Operating noise 52–58 dB (manufacturer's value)", "Betriebsgeräusch 52–58 dB (Herstellerangabe)", "Уровень шума 52–58 дБ (данные производителя)")
t("LCD ekran: gerilim, akım, çalışma durumu, uyarılar, enerji verisi", "LCD display: voltage, current, running state, warnings, energy data",
  "LCD-Display: Spannung, Strom, Betriebszustand, Warnungen, Energiedaten", "ЖК-дисплей: напряжение, ток, режим работы, предупреждения, данные об энергии")
t("220 V prizi yoktur; 220 V cihazlar aküden inverter ile çalışır", "No 220 V socket; 220 V devices run from the battery through an inverter",
  "Keine 220-V-Steckdose; 220-V-Geräte laufen über einen Wechselrichter an der Batterie", "Розетки 220 В нет; приборы на 220 В работают от АКБ через инвертор")
t("Jeneratör", "Generator", "Generator", "Генератор")
# build.js shipDaysOf: ürüne özel kargoya veriliş süresi ("1–3") ve tükenen üründe süresiz cümle
t("Ödemenin hesabımıza geçmesinden itibaren ürün 1–3 iş günü içinde kargoya verilir; kargo takip numarası WhatsApp'tan iletilir.",
  "The product is handed to the courier within 1–3 business days after the payment reaches our account; the tracking number is sent via WhatsApp.",
  "Die Ware wird innerhalb von 1–3 Werktagen nach Zahlungseingang dem Versand übergeben; die Sendungsnummer kommt per WhatsApp.",
  "Товар передаётся в доставку в течение 1–3 рабочих дней после поступления оплаты; трек-номер отправляем в WhatsApp.")
t("1–3 iş günü içinde kargoya verilir", "dispatched within 1–3 business days", "Versand innerhalb von 1–3 Werktagen", "отправка в течение 1–3 рабочих дней")
t("Ürün şu an stokta yok; kargoya veriliş süresi ürün stoğa girdiğinde bu sayfada yazılır.",
  "The product is currently out of stock; the dispatch time will be given on this page once it is back in stock.",
  "Das Produkt ist derzeit nicht auf Lager; die Versandzeit steht auf dieser Seite, sobald es wieder verfügbar ist.",
  "Товара сейчас нет в наличии; срок отправки появится на этой странице, когда товар поступит.")
# build.js FIT "jenerator" kutusu (statik çeviri DICT'ten)
for _row in [
    ("Akü bankası modelin gerilimiyle aynı olan karavan, tekne ve bağ evi", "Caravans, boats and country houses whose battery bank matches the model's voltage",
     "Wohnmobile, Boote und Gartenhäuser, deren Batteriebank zur Modellspannung passt", "Автодома, лодки и дачи с АКБ того же напряжения, что и модель"),
    ("Güneşin yetmediği zamanlarda off-grid sistemin yedek akü şarjı", "Backup battery charging for an off-grid system when the sun is not enough",
     "Ersatz-Akkuladung für Inselanlagen, wenn die Sonne nicht reicht", "Резервный заряд АКБ автономной системы, когда солнца недостаточно"),
    ("Açık havada çalıştırılabilecek yerler", "Places where it can be run outdoors", "Orte, an denen er im Freien laufen kann", "Места, где его можно запускать на открытом воздухе"),
    ("Doğrudan 220 V cihaz çalıştırmak (çıkış DC'dir, inverter gerekir)", "Running 220 V devices directly (the output is DC, an inverter is needed)",
     "220-V-Geräte direkt betreiben (der Ausgang ist DC, ein Wechselrichter ist nötig)", "Прямое питание приборов 220 В (выход DC, нужен инвертор)"),
    ("Kapalı alanda çalıştırmak (egzoz gazı)", "Running it in an enclosed space (exhaust gas)", "Betrieb in geschlossenen Räumen (Abgase)", "Запуск в закрытом помещении (выхлопные газы)"),
    ("Modelden farklı gerilimli akü bankası", "A battery bank with a different voltage from the model", "Batteriebank mit anderer Spannung als das Modell", "АКБ с напряжением, отличным от модели"),
]:
    t(*_row)


# ------------------------------------------------------------ yazım
def load_base():
    js = r"""
const fs=require('fs'),vm=require('vm');
let src=fs.readFileSync('assets/i18n.js','utf8');
src=src.replace(/\n  \/\/ URUNPAGE:DICT[\s\S]*?\/\/ \/URUNPAGE:DICT\n/,'\n');
const a=src.indexOf('var LS = "gespa-lang";'), b=src.indexOf('var SKIP = ');
const o=vm.runInNewContext(src.slice(a,b)+';({DICT:DICT})',{});
process.stdout.write(JSON.stringify(o.DICT));
"""
    return H.node_json(js)


def dict_block(base):
    lines = ["  // URUNPAGE:DICT — panel/akü/kablo/MC4 sayfaları + katalog metinleri; tools/urun-sayfalar.py ÜRETİR.",
             "  // Elle düzenleme: metni betikte değiştir, betiği --uygula ile çalıştır."]
    for li, lang in enumerate(["en", "de", "ru"]):
        rows = []
        for tr, trs in H.REG.items():
            if tr in HAVENSIS_KEYS:
                continue
            v = trs[li]
            if v == tr or tr in base[lang]:
                continue
            rows.append("    %s: %s," % (json.dumps(tr, ensure_ascii=False), json.dumps(v, ensure_ascii=False)))
        lines.append("  Object.assign(DICT.%s, {" % lang)
        lines += rows
        lines.append("  });")
    lines.append("  // /URUNPAGE:DICT")
    return "\n".join(lines) + "\n"


def main():
    apply = "--uygula" in sys.argv
    global BASE
    pk = H.load_packages()
    base = BASE = load_base()
    tpl = open(os.path.join(ROOT, H.TEMPLATE), encoding="utf-8").read()
    prods = [panel_product(pk, *row) for row in PANELS] + [titanx(pk), lexron_station(pk), accessory(pk, "kablo-solar-5m"), accessory(pk, "mc4-set"),
                                                     lighting(pk, "hero-led-ampul-10w"), lighting(pk, "hero-led-solar-sokak-100w")] + \
            [lighting2(pk, x) for x in ("hero-led-aplik-50w", "hero-led-bahce-50w", "hero-led-solar-sokak-200w", "hero-led-solar-sokak-600w")] + \
            [webesten_gen(pk, m[0]) for m in WB_MODELS] + \
            [webesten_heater(pk, m[0]) for m in HT_MODELS]
    pages, problems = {}, 0
    for P in prods:
        if pk[P["id"]].get("url") != P["file"]:
            sys.exit("config url uyuşmuyor (%s): %r ≠ %r" % (P["id"], pk[P["id"]].get("url"), P["file"]))
        H.KAYNAK = P["kaynak"]
        html = add_heat(add_box(add_bulk(add_gallery(H.build_page(tpl, P, pk, H.main_html(P, pk)), P, pk), P, pk), P), P)
        for lang, x in H.check_translations(html, base):
            print("ÇEVİRİ EKSİK [%s] %s: %s" % (lang, P["file"], x[:90]))
            problems += 1
        pages[P["file"]] = html
    block = dict_block(base)
    n_keys = sum(1 for ln in block.split("\n") if ln.startswith("    \""))
    print("%d sayfa, sözlüğe %d yeni satır" % (len(pages), n_keys))
    if problems:
        sys.exit("DUR: %d eksik çeviri" % problems)
    if not apply:
        print("DRY-RUN: yazılmadı (--uygula ile yaz)")
        return
    for f, html in pages.items():
        with open(os.path.join(ROOT, f), "w", encoding="utf-8", newline="") as fh:
            fh.write(html)
    src = open(H.I18N, encoding="utf-8").read()
    # Blok varsa YERİNDE değiştirilir (sonraki DICT bloklarıyla sıra korunur, fark küçük kalır);
    # yoksa `var SKIP`'ten önce eklenir.
    m = re.search(r"  // URUNPAGE:DICT[\s\S]*?// /URUNPAGE:DICT\n", src)
    if m:
        src = src[:m.start()] + block + src[m.end():]
    else:
        i = src.index("  var SKIP = ")
        src = src[:i] + block + src[i:]
    with open(H.I18N, "w", encoding="utf-8", newline="") as fh:
        fh.write(src)
    print("yazıldı: " + ", ".join(pages) + " + assets/i18n.js")


if __name__ == "__main__":
    main()
