# 15 — Açık Kararlar

Bu dosya, tasarım dokümanında veya sohbetlerde **henüz kararlaştırılmamış** konuları listeler. Ajanlar bu konularda kendi başına karar vermez; orkestratör ilgili aşama başlamadan Kaan'a sorar ve cevabı "Karar" sütununa tarihle yazar.

## Zaten verilmiş kararlar (referans)

| Konu              | Karar                                                                                                     | Kaynak            |
| ----------------- | --------------------------------------------------------------------------------------------------------- | ----------------- |
| Site adı          | PilotPrep                                                                                                 | Kaan, 17 Ara 2026 |
| Repo              | Yeni GitHub reposu                                                                                        | Kaan              |
| Yayın             | GitHub Pages                                                                                              | Kaan              |
| Odak              | İş mülakatları + genel pilot bilgisi                                                                      | Kaan              |
| İçerik dili       | Türkçe ve İngilizce                                                                                       | Tasarım dokümanı  |
| Hedef havayolları | THY, Pegasus, SunExpress                                                                                  | Tasarım dokümanı  |
| Mülakat tarihi    | Yok                                                                                                       | Tasarım dokümanı  |
| Modüller          | Checkride, Ready for what?, Daily Brief, Black Box, Flight Deck                                           | Tasarım dokümanı  |
| Teknik iskelet    | Vite + React + TS, hash routing, `/data` JSON, derlemede şema doğrulama, Actions → Pages, mobil öncelikli | Tasarım dokümanı  |
| Depolama          | localStorage + JSON dışa/içe aktarma; PWA çevrimdışı                                                      | Tasarım dokümanı  |
| Aşama düzeni      | Aşama 0–7, her aşama sonunda Kaan onayı                                                                   | Tasarım dokümanı  |
| Ekip              | Ajan ekibini üretim tarafı belirler (bu set 8 rol önerir, `02`)                                           | Kaan              |

## Açık kararlar

Durum: **Açık** / **Karar** (tarih). "Gereken aşama": karar en geç bu aşamanın başında verilmeli.

### Repo ve proje

| Id    | Soru                                                                             | Öneri                                                      | Gereken aşama | Durum                                                                           |
| ----- | -------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| AK-01 | Repo adı (yayın adresini belirler)                                               | `PilotPrep` → `kaanerturkuner.github.io/PilotPrep/`        | 0             | Karar (2026-12-17): `PilotPrep` — Kaan                                          |
| AK-02 | Repo görünürlüğü                                                                 | Public (ücretsiz Pages; içerik kişisel veri içermez)       | 0             | Karar (2026-12-17): Public — Kaan                                               |
| AK-03 | Lisans (kod ve içerik)                                                           | Kod: MIT; içerik: CC BY-NC 4.0 — ya da "tüm hakları saklı" | 0             | Karar (2026-12-17): Kod: MIT; içerik: CC BY-NC 4.0 — Kaan                       |
| AK-21 | Üretim çalışma dosyaları (`content-work/`) repoda mı tutulsun                    | Evet, repoda; siteye girmez                                | 0             | Karar (2026-12-17): Evet, repoda; siteye girmez — Kaan                          |
| AK-42 | Bir aşama onay beklerken sonraki aşamanın yalnızca araştırma işi başlayabilir mi | Evet (yalnızca kaynak paketi; kod/içerik yayını yok)       | 0             | Karar (2026-12-17): Evet (yalnızca kaynak paketi; kod/içerik yayını yok) — Kaan |
| AK-43 | Flight Deck skor ve günlük planın Aşama 7'de tamamlanması                        | Evet; iskelet Aşama 1'de, kutucuklar modüllerle bağlanır   | 1             | Açık                                                                            |

### Teknik seçimler

| Id    | Soru                                                    | Öneri                                                          | Gereken aşama | Durum                                                                                     |
| ----- | ------------------------------------------------------- | -------------------------------------------------------------- | ------------- | ----------------------------------------------------------------------------------------- |
| AK-04 | Şema kütüphanesi                                        | Zod                                                            | 0             | Karar (2026-12-17): Zod — Kaan                                                            |
| AK-05 | Router                                                  | React Router, `createHashRouter`                               | 0             | Karar (2026-12-17): React Router, `createHashRouter` — Kaan                               |
| AK-06 | Stil yöntemi ve yazı tipi                               | CSS Modules + CSS değişkenleri; sistem yazı tipi yığını        | 0             | Karar (2026-12-17): CSS Modules + CSS değişkenleri; sistem yazı tipi yığını — Kaan        |
| AK-07 | Durum yönetimi                                          | React Context + `useReducer`                                   | 0             | Karar (2026-12-17): React Context + `useReducer` — Kaan                                   |
| AK-08 | PWA aracı                                               | `vite-plugin-pwa`                                              | 0             | Karar (2026-12-17): `vite-plugin-pwa` — Kaan                                              |
| AK-09 | Test araçları                                           | Vitest + Testing Library + Playwright (+ axe)                  | 0             | Karar (2026-12-17): Vitest + Testing Library + Playwright (+ axe) — Kaan                  |
| AK-10 | Lighthouse mobil eşikleri                               | Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95      | 7             | Açık                                                                                      |
| AK-11 | Üretim derlemesine yalnızca `approved` içerik mi girsin | Evet; geliştirmede tüm durumlar rozetle görünür                | 2             | Açık                                                                                      |
| AK-12 | Ses kayıtları kalıcı saklansın mı                       | Hayır; oturum içinde bellekte, sonra silinir                   | 1             | Açık                                                                                      |
| AK-13 | İkon seti                                               | Lisansı uygun açık kaynak SVG seti (tasarımcı 2 seçenek sunar) | 0             | Karar (2026-12-17): Lisansı uygun açık kaynak SVG seti (tasarımcı 2 seçenek sunar) — Kaan |
| AK-14 | İçerik metinlerinde biçimlendirme                       | Sınırlı Markdown (kalın, italik, liste) güvenli renderer ile   | 0             | Karar (2026-12-17): Sınırlı Markdown (kalın, italik, liste) güvenli renderer ile — Kaan   |
| AK-20 | Oturum geçmişi saklama sınırı                           | RFW son 100, Checkride son 50 oturum                           | 1             | Açık                                                                                      |

### İçerik

| Id    | Soru                                                                                  | Öneri                                                                                           | Gereken aşama | Durum                                                                                          |
| ----- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------- |
| AK-15 | İK ve İngilizce mülakat sorularında kaynak zorunlu mu                                 | Hayır (genel pratik); teknik ve CRM'de zorunlu                                                  | 4             | Açık                                                                                           |
| AK-16 | RFW konu yapısı: tasarım dokümanının 10 başlığı mı, EASA alt konu kodları mı          | 10 başlık; her birine EASA kodu eşlemesi (araştırmacı doğrular)                                 | 2             | Açık                                                                                           |
| AK-17 | v1 hesap üreticileri listesi                                                          | Rüzgar düzeltme açısı/yer hızı, TAS yaklaşık, yakıt (süre × tüketim + rezerv), zaman-mesafe-hız | 2             | Açık                                                                                           |
| AK-26 | Aşama 2'deki ilk iki konu                                                             | Meteorology + Principles of Flight                                                              | 2             | Kapatıldı (2026-12-18): karar gerekmiyor, 9 konunun hepsi hazır — Kaan                         |
| AK-39 | Örneklem kuralı (her 50'de 5) tüm modüllere uygulansın mı; Black Box her vaka ayrı mı | Evet; Black Box her vaka ayrı                                                                   | 3             | Açık                                                                                           |
| AK-40 | Türkçe terim tercihleri (ör. stall/perdövites, go-around/pas geçme)                   | Okulda alışılan terimler; ilk geçişte parantezle İngilizcesi                                    | 2             | Açık                                                                                           |
| AK-41 | Kopyalama eşiği                                                                       | Ardışık 8+ kelime birebir eşleşme ret (terimler hariç)                                          | 3             | Açık                                                                                           |
| AK-32 | Black Box vaka listesi (10 aday) kesinleşsin mi                                       | Tasarım dokümanındaki 10 aday; raporu erişilemeyen değiştirilir                                 | 6             | Karar (2026-12-18): Mevcut liste kabul (Tenerife 1977 ile 11 vaka); sonra artırılabilir — Kaan |
| AK-34 | Vakalarda mürettebat isimle anılsın mı                                                | Hayır, rolleriyle                                                                               | 6             | Karar (2026-12-18): Rolleriyle — Kaan                                                          |

### Modül davranışı

| Id    | Soru                                                                               | Öneri                                                                                                          | Gereken aşama | Durum                                                                            |
| ----- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------- |
| AK-22 | Checkride tam simülasyonda CRM bölümü olsun mu, süresi                             | Evet, 10 dk, İngilizce'den sonra                                                                               | 4             | Açık                                                                             |
| AK-23 | Tam simülasyonda soru başına süre; zayıf turda soru sayısı; süre bitince davranış  | Bölüm süresi toplam, soru başı öneri 90 sn; zayıf tur 5 soru; süre bitince yazma serbest, değerlendirme açılır | 4             | Açık                                                                             |
| AK-24 | Checkride puan formülü                                                             | Önerilen puan = 1 + round(4 × işaretli/toplam); kullanıcı değiştirebilir                                       | 4             | Açık                                                                             |
| AK-25 | Checkride tekrar listesi Leitner'dan ayrı mı                                       | Ayrı liste                                                                                                     | 4             | Açık                                                                             |
| AK-27 | Leitner: ilk doğru cevap hangi kutuya; aynı gün tekrar cevap kutuyu değiştirsin mi | İlk doğru → kutu 2; aynı gün güncellenir                                                                       | 2             | Açık                                                                             |
| AK-28 | Süreli karışık sınav süresi; ayrı "Tekrar" modu                                    | Soru başına 75 sn; "Tekrar" modu eklensin                                                                      | 2             | Açık                                                                             |
| AK-18 | Her Daily Brief kartının bağlı soru sayısı                                         | Tam 3                                                                                                          | 5             | Açık                                                                             |
| AK-19 | Haftalık tema takvimi (Perşembe–Pazar)                                             | `07` §2.1 tablosu                                                                                              | 5             | Açık                                                                             |
| AK-29 | Kaçırılan günlere kart atansın mı                                                  | Hayır                                                                                                          | 5             | Açık                                                                             |
| AK-30 | "Öğrendim" mini test yapılmadan işaretlenebilir mi                                 | Evet                                                                                                           | 5             | Açık                                                                             |
| AK-31 | Seri için "aktif gün" tanımı                                                       | Öğrendim işareti veya en az 1 cevap                                                                            | 5             | Açık                                                                             |
| AK-33 | Black Box karar noktaları puanlansın mı                                            | Hayır                                                                                                          | 6             | Açık                                                                             |
| AK-35 | Hazırlık skoru bileşen hesapları ve eksik veri kuralı                              | `09` §3                                                                                                        | 7             | Açık                                                                             |
| AK-36 | Günlük plan üretim kuralları ve zaman sınırı                                       | `09` §5; günlük hedef 20 dk                                                                                    | 7             | Karar (2026-12-18): Günlük hedef 20 dk (mülakata 14 günden az kala 40 dk) — Kaan |
| AK-37 | Çalışma süresi ölçümü                                                              | Görünür sayfa + son etkileşim < 2 dk                                                                           | 1             | Açık                                                                             |
| AK-38 | Yedek hatırlatma                                                                   | 14 günden eski yedekte pano içi hatırlatma                                                                     | 1             | Açık                                                                             |

## Karar kayıt biçimi

Karar verildiğinde ilgili satırın "Durum" hücresi şöyle güncellenir:

```
Karar (2026-12-20): Zod — Kaan
```

Karar spesifikasyonu değiştiriyorsa, orkestratör ilgili dokümanı (`03`–`13`) aynı PR'da günceller.

## Aşama başına sorulacak kararlar (özet)

| Aşama | Kararlar                                              |
| ----- | ----------------------------------------------------- |
| 0     | AK-01, 02, 03, 04, 05, 06, 07, 08, 09, 13, 14, 21, 42 |
| 1     | AK-12, 20, 37, 38, 43                                 |
| 2     | AK-11, 16, 17, 26, 27, 28, 40                         |
| 3     | AK-39, 41                                             |
| 4     | AK-15, 22, 23, 24, 25                                 |
| 5     | AK-18, 19, 29, 30, 31                                 |
| 6     | AK-32, 33, 34                                         |
| 7     | AK-10, 35, 36                                         |
