# 07 — Modül 3: Daily Brief (Günün Bilgisi)

Rota: `#/` (ana sayfada ilk içerik) ve `#/brief` · Üretim aşaması: **Aşama 5** · Mantık: Platform (kart seçimi) · Ekran: Frontend · İçerik: Araştırmacı → Yazar → Doğruluk K.

## 1. Amaç

Her gün 2–3 dakikada bir kavram öğrenmek, 3 soruluk mini testle pekiştirmek ve çalışma serisini (streak) sürdürmek.

## 2. İçerik

- Her gün **bir kavram kartı**: başlık, 3–4 cümle açıklama, kokpitte ve mülakatta neden önemli olduğu, mülakatta nasıl sorulduğu.
- **3 soruluk mini test**: kartın `linkedQuestionIds` alanındaki Ready for what? sorularından.
- **v1 hedefi: 90 kart** (3 aylık döngü).
- Kart şeması: `04` §4.

### 2.1 Haftalık tema

Tasarım dokümanındaki örnek: Pazartesi meteoroloji, Salı navigasyon, Çarşamba uçak bilgisi. Kalan günler açık karar (AK-19). Öneri:

| Gün | Tema | Karşılık gelen RFW konuları |
|---|---|---|
| Pazartesi | Meteoroloji | meteorology |
| Salı | Navigasyon | general-navigation, radio-navigation |
| Çarşamba | Uçak bilgisi | agk |
| Perşembe | Uçuş prensipleri ve performans | principles-of-flight, performance-planning |
| Cuma | Hava hukuku ve operasyon | air-law, operational-procedures, communications |
| Cumartesi | İnsan performansı ve CRM | human-performance |
| Pazar | Mülakat günü: klasik sorular ve karma | karma |

90 kartın temalara dağılımı: her tema ~13 kart (7 × 13 = 91; bir tema 12). Kesin dağılım AK-19 kararından sonra.

### 2.2 Bağımlılık

Mini test RFW sorularını kullanır. Bu yüzden Aşama 5, Aşama 3'te ilgili konularda yeterli `approved` soru olduktan sonra yapılır. Her kartın tam 3 bağlı sorusu olmalı (AK-18). Uygun soru yoksa yazar önce RFW'ye soru ekler (aynı süreçle).

## 3. Kart seçim algoritması (`lib/dailyBrief.ts`)

Tasarım dokümanı: "Kart tarihe göre seçilir ve tüm kartlar bitmeden tekrar gelmez."

1. Bugünün yerel günü için `assignments[bugün]` varsa onu göster (gün içinde sabit kalır).
2. Yoksa: bugünün hafta gününe göre tema bulunur.
3. O temada bu döngüde görülmemiş kartlardan `order` en küçük olan seçilir.
4. Temada görülmemiş kart kalmadıysa: tüm temalardan görülmemiş kartlardan `order` en küçük olan.
5. Hiç görülmemiş kart kalmadıysa: `cycle + 1`, `seenCardIds` boşaltılır, 2. adıma dönülür.
6. Seçilen kart `assignments[bugün]`e ve `seenCardIds`e yazılır.

Not: Kart, kullanıcı o gün siteyi açınca atanır. Kaçırılan günler için kart atanmaz (öneri — AK-29). Böylece "tüm kartlar bitmeden tekrar gelmez" kuralı bozulmaz.

## 4. Kullanıcı akışı

```
[Ana sayfa]
  ┌───────────────────────────────┐
  │ DAILY BRIEF · Pazartesi · Met │
  │ <Kart başlığı>                │
  │ <3-4 cümle>                   │
  │ ▸ Neden önemli                │
  │ ▸ Mülakatta nasıl sorulur     │
  │ [Mini test (3)]  [Öğrendim ✓] │
  └───────────────────────────────┘
  Seri: 5 gün      Bugünkü plan ▸ ...
       ↓ Mini test
[Mini test]  3 soru, her biri cevaptan sonra açıklama
       ↓
[Sonuç]  2/3 ▸ "Bilemediğin 1 soru tekrar listene eklendi" ▸ [Öğrendim] [Ana sayfa]
```

- Kart **ana sayfada ilk görünen içeriktir** ve "Öğrendim" işaretiyle kapanır (kapanınca küçük bir "Bugünün kartı ✓" satırına dönüşür, dokununca yeniden açılır).
- Mini test isteğe bağlıdır; "Öğrendim" mini test yapılmadan da işaretlenebilir (öneri — AK-30).
- Arşiv (`#/brief/archive`): görülen kartlar, tarihe göre; dokununca kart açılır.

## 5. Seri (streak) tanımı

- Bir gün "aktif" sayılır eğer o yerel günde Daily Brief kartı "Öğrendim" ile işaretlendiyse **veya** herhangi bir modülde en az bir soru cevaplandıysa. (Öneri — AK-31; tasarım dokümanı "günlük seri sayacı hazırlık panosuna bağlanır" diyor, tanımı vermiyor.)
- Seri = bugünden (bugün aktif değilse dünden) geriye kesintisiz aktif gün sayısı.
- Seri hesabı `lib/scoring.ts`'tedir, Flight Deck ile ortaktır.

## 6. Ekranlar (`docs/screens/daily-brief.md`)

| Ekran | Öğeler | Durumlar |
|---|---|---|
| Ana sayfa kartı | Tema rozeti, başlık, gövde, katlanır "neden önemli" ve "nasıl sorulur", mini test, Öğrendim | Açık, kapanmış (✓), içerik yok (Aşama 5 öncesi: kart alanı gizli) |
| Mini test | 3 soru (RFW soru bileşeni yeniden kullanılır) | — |
| Sonuç | Skor, tekrar listesine eklenenler | — |
| Arşiv | Liste, tema filtresi | Boş |

## 7. Kabul kriterleri

Tasarım dokümanından:
- [ ] **AC-DB-1** Ana sayfada ilk görünen içerik Daily Brief kartıdır; "Öğrendim" ile kapanır.
- [ ] **AC-DB-2** Kart tarihe göre seçilir; aynı gün içinde aynı kart gelir.
- [ ] **AC-DB-3** Tüm kartlar görülmeden aynı kart tekrar gelmez (90 günlük simülasyon testi).
- [ ] **AC-DB-4** Haftalık tema hafta gününe göre uygulanır.
- [ ] **AC-DB-5** Mini test 3 soru; bilinemeyen sorular RFW tekrar listesine (Leitner kutu 1) eklenir.
- [ ] **AC-DB-6** Günlük seri sayacı Flight Deck'te görünür ve Daily Brief ile aynı değeri gösterir.

Bu setin eklediği:
- [ ] **AC-DB-7** Gece yarısı geçince (uygulama açıkken) yeni kart, ekran odağa geldiğinde gelir.
- [ ] **AC-DB-8** Çevrimdışı çalışır.
- [ ] **AC-DB-9** 90 kartın hepsi `approved`, her birinde kaynak ve 3 bağlı soru var.

## 8. Uç durumlar

| Durum | Davranış |
|---|---|
| Cihaz saati değiştirildi (geçmişe) | O günün ataması varsa o gösterilir; yoksa algoritma çalışır |
| Bağlı soru `draft`'a alındı | Mini test olan sorularla devam eder (en az 1); hiç yoksa mini test gizlenir |
| Kullanıcı aynı gün iki cihaz kullanıyor | Cihazlar bağımsızdır (senkron yok); yedekle taşınır |

## 9. İçerik üretim notları

- Kart açıklaması kavramı tanımlar; sayı/kural içeriyorsa kaynaklıdır.
- "Mülakatta nasıl sorulur" örnek soru kalıbıdır ("Bana X'i açıklar mısın?"), havayoluna atfedilmez.
- Kartlar RFW ve Checkride ile tutarlı terim kullanır (`10` §5).
