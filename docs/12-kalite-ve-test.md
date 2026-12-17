# 12 — Kalite ve Test

Sahibi: **Test Mühendisi**. Geliştiriciler kendi birim/bileşen testlerinden sorumludur.

## 1. Test piramidi

| Katman | Araç (öneri, AK-09) | Kapsam | Sahip | Ne zaman |
|---|---|---|---|---|
| İçerik doğrulama | `scripts/validate-content.ts` | Şema, id, referans, kaynak, TR/EN, UI anahtarları | PLT | Her PR, her build |
| Birim | Vitest | `src/lib/*`, `src/storage/*`, şemalar | PLT | Her PR |
| Bileşen | Vitest + Testing Library | Her özelliğin ana akışı, durumlar | FE | Her PR |
| E2E | Playwright (Chromium + WebKit, mobil 360×740 ve masaüstü) | Kabul kriterleri, çevrimdışı, yedekleme | TEST | Her PR (hızlı set), aşama sonu (tam set) |
| Erişilebilirlik | Playwright + axe; Lighthouse | Ekranlar | TEST | Aşama sonu |
| Performans | Lighthouse (mobil), paket boyutu raporu | Ana sayfa + modül sayfaları | PLT/TEST | Aşama sonu |
| Elle | Gerçek telefon | Tek elle kullanım, mikrofon, PWA kurulumu | TEST + Kaan | Aşama sonu |

## 2. Kapsam hedefleri

- `src/lib` ve `src/storage`: satır kapsamı ≥ %90 (öneri).
- Her kabul kriteri en az bir otomatik teste bağlı; otomatikleştirilemeyen (ör. "tek elle rahat") elle test kontrol listesinde.
- İzlenebilirlik tablosu: `docs/test-reports/traceability.md` (AC → test id → son durum).

## 3. Kritik test senaryoları

### 3.1 Zaman ve tarih
- Gece yarısı geçişi: 23:59'da cevaplanan soru ile 00:01'deki arasında gün farkı.
- Yaz saati geçişi (Avrupa kuralları) — saat dilimi `Europe/Istanbul` sabit olsa da başka saat dilimlerinde test (ör. `Europe/Berlin`) ile `lib/date` doğrulanır.
- Cihaz saati geri alındığında vade hesapları.
- Sayaç: Playwright saat kontrolüyle sekme gizlenip 30 sn ilerletildiğinde kalan süre doğru.

### 3.2 Leitner
- Her kural (`06` §4) için tablo tabanlı test: başlangıç kutusu × sonuç → yeni kutu, vade.
- Kutu 5'te doğru → kutu 5, +14 gün.
- Daily Brief yanlışı → kutu 1.

### 3.3 Depolama ve yedekleme
- Yedek indir → `localStorage.clear()` → geri yükle → tüm durum (derin eşitlik) aynı.
- Bozuk JSON, başka uygulama dosyası, gelecekteki şema sürümü → hata, mevcut veri değişmemiş.
- Eski şema sürümü fixture'ı → göç sonrası geçerli.
- `localStorage` kotası dolu (stub) → kullanıcı uyarısı, çökme yok.
- Depo bozuk → `prev`'den geri dönüş.

### 3.4 Çevrimdışı (PWA)
- İlk ziyaret → service worker kuruldu → ağ kapat → yeniden yükle → tüm rotalar ve içerik açılıyor.
- Yeni sürüm yayımlandığında "yeni sürüm" bandı görünüyor; dokununca güncelleniyor; oturum verisi kaybolmuyor.

### 3.5 Mikrofon
- İzin verildi: kayıt, durdurma, oynatma, süre.
- İzin reddedildi / API yok: yazılı mod, hata yok (AC-CR-3, AC-BB-7).

### 3.6 i18n
- Her ekranda TR ve EN: eksik anahtar yok (doğrulama betiği), taşma yok (360 px ekran görüntüsü karşılaştırması).

### 3.7 İçerik
- Üretim derlemesinde `draft`/`reviewed` öğe yok (AK-11 kararı uygulanırsa).
- Rastgele 20 öğe için kaynak bağlantısı açılıyor (Aşama 7'de tümü).

## 4. Elle test kontrol listesi (aşama sonları)

- [ ] Telefonda tek elle: tüm birincil düğmeler başparmakla erişilebilir.
- [ ] 360 px genişlikte yatay kaydırma yok.
- [ ] Ana ekrana ekle → simge, ad, açılış ekranı doğru.
- [ ] Uçak modunda açılış.
- [ ] Mikrofon izni ver/reddet.
- [ ] Yazı boyutu büyütülmüş (sistem ayarı) iken düzen bozulmuyor.
- [ ] Klavye ile (masaüstü) tüm akışlar.
- [ ] Ekran okuyucu ile bir RFW oturumu (VoiceOver veya TalkBack).

## 5. Hata önem seviyeleri

| Seviye | Tanım | Aşama onayına etkisi |
|---|---|---|
| Blocker | Veri kaybı, uygulama açılmıyor, yanlış doğru cevap, yanlış teknik bilgi | Onay verilemez |
| Major | Bir akış tamamlanamıyor, kabul kriteri kalıyor | Onay verilemez (Kaan istisna tanırsa kayda geçer) |
| Minor | Görsel kusur, metin hatası | Onay verilebilir, listede kalır |

Yanlış teknik bilgi her zaman **Blocker**'dır: kullanıcı yanlış bilgiyi mülakata taşıyabilir.

## 6. Definition of Done (her PR)

- [ ] CI yeşil: `lint`, `typecheck`, `test`, `validate`, `build`, hızlı E2E.
- [ ] Yeni mantık için birim testi, yeni ekran için bileşen testi.
- [ ] İlgili AC izlenebilirlik tablosunda güncellendi.
- [ ] TR/EN metinler eklendi.
- [ ] İçerik PR'ı ise doğruluk kontrolcüsü incelemesi tamam.
- [ ] UI PR'ı ise tasarımcı incelemesi tamam.
- [ ] Doküman etkileniyorsa aynı PR'da güncellendi.

## 7. Aşama sonu test raporu (`docs/test-reports/stage-N.md`)

Başlıklar: kapsam, ortam (tarayıcılar, cihazlar), AC tablosu (geçti/kaldı/kanıt), Lighthouse sonuçları (Aşama 7'de zorunlu), açık hatalar (seviye), öneri (hazır / hazır değil).
