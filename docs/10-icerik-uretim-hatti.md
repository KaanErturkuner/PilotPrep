# 10 — İçerik Üretim Hattı

Sahibi: **Orkestratör** (süreç) · Uygulayanlar: Araştırmacı, İçerik Yazarı, Doğruluk Kontrolcüsü · Onay: Kaan (örneklem)

## 1. Hat özeti

```
 [1] Plan        [2] Araştırma      [3] Yazım         [4] Doğrulama      [5] Örneklem      [6] Yayın
 Orkestratör →   Araştırmacı   →    Yazar       →     Doğruluk K.  →     Kaan        →     Orkestratör
 içerik planı    kaynak paketi      draft JSON        reviewed           5/50 onay         approved + merge
                 sources.json       validate yeşil    inceleme notu
```

| Adım | Girdi | Çıktı | Bitti tanımı |
|---|---|---|---|
| 1 Plan | Modül spesifikasyonu, içerik hedefi | `content-work/plans/<modül>.md`: konu/tema/vaka başına adet, tip dağılımı, partiler | Adetler `01`'deki hedeflerle tutarlı |
| 2 Araştırma | Plan | `content-work/research/<konu>.md` + `sources.json` kayıtları | Her bilgi kaynak referanslı; lisans notu var |
| 3 Yazım | Kaynak paketi | `data/**` içinde `draft` öğeler (parti: 15 öğe öneri) | `npm run validate` yeşil |
| 4 Doğrulama | Taslak parti | `reviewed` öğeler + `content-work/reviews/<parti>.md` | Kontrol listesi (`templates/icerik-inceleme.md`) her öğe için tamam |
| 5 Örneklem | Her 50 `reviewed` öğe | Kaan'a 5 örnek (`templates/onay-istegi.md`) | Kaan "uygun" dedi veya düzeltmeler uygulandı |
| 6 Yayın | Onaylı örneklem | Partideki öğeler `approved`, PR birleşti | CI yeşil; içerik raporu güncel |

Örneklem kuralı tasarım dokümanından (Aşama 3: "her 50 soruda sana 5 örnek soru gösterilir"); bu set aynı kuralı Checkride, Daily Brief için de uygular. Black Box'ta her vaka tek tek gösterilir (10 vaka az ve hassas). Öneri — AK-39.

Kaan bir örnekte hata bulursa: o partinin tamamı yeniden kontrolcüden geçer (tek öğe değil), çünkü aynı hata türü diğerlerinde de olabilir.

## 2. Kaynak hiyerarşisi

| Sıra | Kaynak türü | Örnek | Kullanım |
|---|---|---|---|
| 1 | Resmi düzenleme ve otorite yayınları | EASA (Easy Access Rules, AMC/GM), ICAO Ek'leri ve dokümanları, SHGM yayınları | Kural, tanım, sayı |
| 2 | Resmi kaza/olay inceleme raporları | NTSB, BEA, AAIB ve ilgili ulusal kurumlar | Black Box, CRM |
| 3 | Otoritelerin eğitim el kitapları | Ör. FAA el kitapları | Kavram açıklaması (EASA ile farkları not edilir) |
| 4 | Tanınmış ders kitapları | ATPL ders kitapları | Atıf yapılır, metin kopyalanmaz |
| 5 | Diğer web siteleri | — | Yalnızca birincil kaynağa ulaşmak için; tek başına kaynak sayılmaz |

Kurallar:
- EASA ile başka otorite (ör. FAA) farklıysa **EASA esas alınır** (hedef havayolları EASA ortamında); fark açıklamada belirtilebilir.
- Kaynak lisansı/kullanım koşulu belirsizse yalnızca atıf ve kendi cümlelerimizle özet; görsel kullanılmaz.
- Sayısal değerler (limitler, minimumlar) kaynağın baskısı/tarihiyle birlikte kaydedilir; değişebilecek kurallar için Aşama 7'de güncellik kontrolü yapılır.
- Havayolu mülakat süreçleri hakkında kamuya açık bilgi "kamuya açık kaynaklara göre" diye sunulur; resmi soru listesi varmış gibi davranılmaz.

## 3. Telif ve kopyalama kuralları

1. **Ticari soru bankalarından** (ATPL soru bankası uygulamaları/siteleri vb.) soru, seçenek, açıklama kopyalanmaz; yeniden ifade edilerek de "aynı soru" üretilmez. Sorular kaynak kavramdan sıfırdan yazılır.
2. **Kaza raporlarından** cümle kopyalanmaz. Zaman çizelgesi ve bulgular kendi cümlelerimizle özetlenir ve rapora bağlanır.
3. **Ders kitapları ve el kitaplarından** paragraf yapısı veya cümle aktarılmaz.
4. Görseller: yalnızca kendi ürettiğimiz (SVG, METAR metni) veya lisansı açıkça uygun olanlar; lisans `sources.json`da kayıtlı.
5. Kontrolcü her öğede kaynakla yan yana okuma yapar; ardışık 8+ kelimelik birebir eşleşme reddedilir (özel adlar, standart kısaltma ve terimler hariç). Eşik öneridir — AK-41.

## 4. Yazım kuralları

### 4.1 Genel
- Kısa, açık cümleler; edilgen yapıdan kaçın.
- Bir öğe tek bir kavramı ölçer.
- Olumsuz soru kökü ("hangisi **değildir**") en aza indirilir; kullanılırsa olumsuzluk kalın yazılır.
- Sayılar birimleriyle: `120 kt`, `1.500 ft` (TR), `1,500 ft` (EN).
- Belirsiz ifadeler ("genellikle", "çoğu zaman") yalnızca kaynak öyle diyorsa.

### 4.2 Çoktan seçmeli
- 3–4 seçenek, benzer uzunlukta, tek doğru.
- Çeldiriciler gerçek yanlış bilinenlerden; saçma seçenek yok.
- "Hepsi"/"Hiçbiri" kullanılmaz.

### 4.3 Mülakat soruları
- Gerçek bir panel sorusu gibi doğal.
- Beklenen maddeler 3–6, her biri gözlemlenebilir ("somut örnek verdi").
- STAR gerektiren sorularda `useStar: true`.

### 4.4 Black Box
- Olgusal, nötr, saygılı. Mürettebat isimle anılmaz (AK-34).
- "Sonradan bilmek" yanlılığına karşı karar noktasında o anki bilgi anlatılır.

## 5. İki dil (TR/EN) kuralları ve terim listesi

- TR ve EN aynı anda yazılır; biri diğerinin kelime kelime çevirisi değil, aynı anlamın doğal ifadesi.
- Uzunluk farkı: TR metin EN'den ~%30 uzun olabilir; tasarım bunu kaldırır, yazar gereksiz uzatmaz.
- Kısaltma ve terimler aşağıdaki listeye göre. Liste yazar tarafından genişletilir, kontrolcü onaylar; `content-work/terminology.md` dosyasında tutulur.

| Terim | TR metinde | EN metinde | Not |
|---|---|---|---|
| TAS, IAS, CAS, GS | Aynen (TAS) | TAS | İlk geçişte açılımı: "gerçek hava hızı (TAS)" |
| QNH, QFE | Aynen | Aynen | |
| V1, VR, V2 | Aynen | Aynen | |
| Stall | Stall (perdövites) | Stall | Yazar TR'de tek yazımı seçer, listeye ekler |
| METAR, TAF | Aynen | Aynen | |
| CRM | CRM (ekip kaynak yönetimi) | CRM | |
| TEM | TEM (tehdit ve hata yönetimi) | Threat and Error Management | |
| Checklist | Kontrol listesi | Checklist | |
| Go-around | Pas geçme (go-around) | Go-around | |
| Kaptan / İkinci pilot | Kaptan / İkinci pilot | Captain / First Officer | |

Tablodaki TR karşılıkları önerilir; Aşama 2'de Kaan'ın onayına sunulur (öğrencinin okulda alıştığı terimler esas alınır) — AK-40.

## 6. Kalite eşikleri

| Ölçüt | Eşik |
|---|---|
| Teknik öğelerde kaynak | %100 |
| Kontrolcü ret oranı | Parti başına > %30 ise yazar ve araştırmacı süreci gözden geçirir |
| Kaan örneklem düzeltmesi | 5 örnekte ≥ 2 içerik hatası → parti tamamen yeniden yazılır |
| Zorluk dağılımı | Planla ±%10 |

## 7. Durum geçişleri

```
draft ──(kontrolcü geçti)──► reviewed ──(Kaan örneklemi onayladı, orkestratör)──► approved
  ▲                              │
  └────────(hata bulundu)────────┘
```

- `approved` öğe değişirse (yazım hatası dışında) `draft`'a döner, `version` +1, hat yeniden işler.
- Yazım hatası düzeltmesi: kontrolcü doğrudan yapabilir, `version` +1, durum korunur.

## 8. İçerik hacmi ve parti planı (v1)

| Modül | Toplam | Parti | Örneklem noktası |
|---|---|---|---|
| Ready for what? | ~300 | 20 parti × 15 (konu başına 2) | Her 50 |
| Checkride | 160 | Bölüm bazında 15'lik partiler | Her 50 (bölüm karışabilir) |
| Daily Brief | 90 | Tema bazında partiler | Her 50 (yani 2 kez) |
| Black Box | 10 | Vaka başına | Her vaka |

## 9. Hata bildirimi (yayından sonra)

- v1'de sitede "Hata bildir" düğmesi yok (backlog). Kaan hatayı GitHub issue olarak `content-error.md` şablonuyla açar: öğe id, ne yanlış, kaynak.
- Orkestratör issue'yu yazar + kontrolcüye görev kartı olarak dağıtır.
