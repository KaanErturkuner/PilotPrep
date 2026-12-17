# 09 — Modül 5: Flight Deck (Hazırlık Panosu)

Rota: `#/deck` · Üretim: **Aşama 1** (iskelet + yedekleme), her modül aşamasında ilgili kutucuk bağlanır, **Aşama 7**'de tamamlanır · Mantık: Platform (`lib/scoring.ts`) · Ekran: Frontend

## 1. Amaç

Kaan'ın "ne kadar hazırım, bugün ne yapmalıyım" sorusuna tek ekranda cevap vermek.

## 2. Bileşenler

| # | Kutucuk | Veri kaynağı | Hangi aşamada bağlanır |
|---|---|---|---|
| 1 | Genel hazırlık skoru (0–100) | §3 formülü | Aşama 1 iskelet ("veri yok"), Aşama 7 tam |
| 2 | Konu ısı haritası | RFW konu bazlı doğruluk | Aşama 2 |
| 3 | Bugün tekrar edilecek kart sayısı | Leitner vadesi gelenler | Aşama 2 |
| 4 | Günlük seri ve haftalık çalışma süresi | `activity.days` | Aşama 1 (sayım), Aşama 5 (Daily Brief bağlantısı) |
| 5 | Mülakat tarihi geri sayımı + önerilen günlük plan | `settings.interviewDate` | Aşama 1 (tarih alanı), Aşama 7 (plan) |
| 6 | İlerlemeyi yedekleme ve geri yükleme | `storage/backup.ts` | Aşama 1 |

Mülakat tarihi şu an yok: geri sayım kutusu tarih girilene kadar "Tarih ekle" bağlantısı olarak görünür; plan varsayılan kurala göre çalışır.

## 3. Skor formülü (tasarım dokümanındaki öneri)

```
Hazırlık = 0.40 × Teknik + 0.35 × Mülakat + 0.15 × CRM + 0.10 × Düzen
```

Bileşenler (her biri 0–100):

| Bileşen | Tasarım dokümanı | Bu setin önerdiği hesap (AK-35) |
|---|---|---|
| Teknik | Teknik doğruluk oranı | Her RFW sorusunun **son cevabı** doğru mu → doğru / cevaplanmış soru × 100. Yalnızca en az 20 soru cevaplanmışsa hesaplanır |
| Mülakat | Mülakat ortalama puanı | Son 30 puanlanmış Checkride sorusunun ortalaması: (ort − 1) / 4 × 100 |
| CRM | Tamamlanan vaka oranı | Tamamlanan vaka / yayındaki vaka × 100 |
| Düzen | Son 14 gündeki çalışma düzeni | Son 14 günde aktif gün sayısı / 14 × 100 (aktif gün tanımı `07` §5) |

**Eksik veri:** Bir bileşenin verisi yoksa, skor kalan bileşenlerin ağırlıkları normalize edilerek hesaplanır ve skorun altında "Teknik verisi henüz yok" gibi not gösterilir. Hiç veri yoksa skor yerine "Başlamak için bir oturum yap". (Öneri — AK-35.)

Skorun yanında 4 bileşen ayrı ayrı gösterilir (kullanıcı skorun nereden geldiğini görsün).

## 4. Konu ısı haritası

- 10 RFW konusu, her biri doğruluk oranına göre renk (5 basamak; renkler tasarımcıdan, renk körlüğüne uygun + sayı etiketli).
- Dokununca o konuda "Konu çalışması" başlar.
- Hiç cevap olmayan konu: gri, "başlanmadı".

## 5. Günlük plan mantığı

Tasarım dokümanından:
- Önce vadesi gelen tekrar kartları, sonra zayıf konular.
- Varsayılan günlük hedef **20 dakika**; mülakata **14 günden az** kalınca **40 dakikaya** çıkar.

Bu setin önerdiği somut plan üretimi (AK-36):
1. Daily Brief kartı (≈3 dk) — bugün işaretlenmediyse.
2. Vadesi gelen Leitner tekrarları — sayı × 0,5 dk tahmin; hedefin en fazla %50'si.
3. En zayıf RFW konusu — 10 soruluk konu çalışması (≈7 dk).
4. Kalan süre ≥ 8 dk ise Checkride hızlı tur (5 × 90 sn ≈ 8 dk), değilse ek RFW.
5. Haftada en az bir kez (son 7 günde yoksa) bir Black Box vakası önerilir.

Plan ana sayfada "Bugünkü plan" listesi olarak görünür; her madde dokununca ilgili modülü doğru modla açar ve tamamlanınca işaretlenir.

## 6. Çalışma süresi ölçümü

- Bir modül oturumundayken sayfa görünürse ve son etkileşimden bu yana 2 dakikadan az geçtiyse süre sayılır (boşta bekleme sayılmaz). Öneri — AK-37.
- `activity.days[yerelGün].minutes` güncellenir.
- Haftalık süre: içinde bulunulan ISO haftası (Pazartesi başlangıç).

## 7. Yedekleme ve geri yükleme

`03` §5'teki dışa/içe aktarma akışının arayüzü burada ve Ayarlar'da bulunur:
- "Yedek indir" → JSON dosyası.
- "Yedekten geri yükle" → dosya seç → önizleme → onay → yükle.
- Son yedek tarihi gösterilir; 14 günden eskiyse nazik hatırlatma (pano içinde, bildirim değil). Öneri — AK-38.

## 8. Ekranlar (`docs/screens/flight-deck.md`)

```
┌───────────────────────────┐
│ Hazırlık  62 /100         │
│ Teknik 70 · Mülakat 55    │
│ CRM 40 · Düzen 79         │
├───────────────────────────┤
│ Bugün: 12 tekrar · 20 dk  │
│ Seri 5 gün · Bu hafta 74dk│
├───────────────────────────┤
│ Konu ısı haritası (10)    │
├───────────────────────────┤
│ Mülakat: tarih ekle       │
├───────────────────────────┤
│ Yedek: 3 gün önce [İndir] │
└───────────────────────────┘
```

## 9. Kabul kriterleri

- [ ] **AC-FD-1** Skor §3 formülüyle hesaplanır; birim testleri her bileşen ve eksik veri durumunu kapsar.
- [ ] **AC-FD-2** Isı haritası her konudaki doğruluk oranını gösterir; dokununca konu çalışması açılır.
- [ ] **AC-FD-3** Bugün tekrar sayısı RFW "Tekrar" modundaki soru sayısıyla aynıdır.
- [ ] **AC-FD-4** Seri ve haftalık süre doğru hesaplanır (yerel gün, gece yarısı testli).
- [ ] **AC-FD-5** Mülakat tarihi girilince geri sayım görünür; 14 günden az kalınca günlük hedef 40 dk olur.
- [ ] **AC-FD-6** Yedek indirilip temizlenmiş tarayıcıda geri yüklenince pano aynı değerleri gösterir.
- [ ] **AC-FD-7** Geçersiz yedek dosyası mevcut veriyi değiştirmez ve açıklayıcı hata verir.
- [ ] **AC-FD-8** Hiç veri yokken pano anlamlı boş durum gösterir.
