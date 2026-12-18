# Kaan Ne Der Kurulu

Bu dosya, Kaan'ın onay vermediği açık kararlar için **tahmin** kayıtlarını tutar. Buradaki hiçbir madde Kaan'ın kararı değildir. Her madde Kaan tarafından değiştirilebilir; değişiklik docs/15'e yazılınca kurul kaydı güncellenir.

Kural: tahmin, `docs/15`'teki öneri ile aynıdır. Öneri yoksa en küçük ve geri alınabilir seçenek seçilir.

| AK    | Konu                              | Tahmin (varsayılan)                                          | Gerekçe                                          | Geri alınabilir mi |
| ----- | --------------------------------- | ------------------------------------------------------------ | ------------------------------------------------ | ------------------ |
| AK-11 | Üretimde sadece `approved` içerik | Evet                                                         | Öneri; geliştirmede tüm durumlar rozetle görünür | Evet               |
| AK-12 | Ses kayıtları                     | Kalıcı saklanmaz; bellekte, oturum sonunda silinir           | Öneri                                            | Evet               |
| AK-16 | RFW konu yapısı                   | 10 başlık; EASA kodları araştırmacı doğrulayınca eklenir     | Öneri                                            | Evet               |
| AK-17 | v1 hesap üreticileri              | Rüzgar düzeltme, TAS yaklaşık, yakıt, zaman-mesafe-hız       | Öneri                                            | Evet               |
| AK-20 | Oturum saklama sınırı             | RFW son 100, Checkride son 50                                | Öneri                                            | Evet               |
| AK-22 | CRM bölümü tam simülasyonda       | Evet, 10 dk, İngilizce'den sonra                             | Öneri                                            | Evet               |
| AK-23 | Süre ve soru sayısı               | Bölüm süresi toplam; soru başı öneri 90 sn; zayıf tur 5 soru | Öneri                                            | Evet               |
| AK-24 | Checkride puan formülü            | 1 + round(4 × işaretli/toplam), kullanıcı değiştirir         | Öneri                                            | Evet               |
| AK-25 | Tekrar listesi                    | Leitner'dan ayrı                                             | Öneri                                            | Evet               |
| AK-27 | Leitner ilk doğru                 | Kutu 2; aynı gün güncellenir                                 | Öneri                                            | Evet               |
| AK-28 | Süreli karışık sınav              | Soru başına 75 sn; "Tekrar" modu eklenir                     | Öneri                                            | Evet               |
| AK-29 | Kaçırılan günlere kart            | Hayır                                                        | Öneri                                            | Evet               |
| AK-30 | "Öğrendim" mini test olmadan      | Evet                                                         | Öneri                                            | Evet               |
| AK-31 | Seri "aktif gün"                  | Öğrendim işareti veya en az 1 cevap                          | Öneri                                            | Evet               |
| AK-33 | Black Box karar puanı             | Hayır                                                        | Öneri                                            | Evet               |
| AK-37 | Çalışma süresi ölçümü             | Sayfa görünür ve son etkileşim < 2 dk                        | Öneri                                            | Evet               |
| AK-38 | Yedek hatırlatma                  | 14 günden eski yedekte pano içi hatırlatma                   | Öneri                                            | Evet               |
| AK-39 | Örneklem kuralı                   | Her 50'de 5; Black Box her vaka ayrı                         | Öneri                                            | Evet               |
| AK-40 | Türkçe terimler                   | Okulda alışılan; ilk geçişte parantezle İngilizce            | Öneri                                            | Evet               |
| AK-41 | Kopya eşiği                       | Ardışık 8+ kelime birebir eşleşme reddedilir                 | Öneri                                            | Evet               |
| AK-43 | Flight Deck tamamlama             | Iskelet Aşama 1'de; kutucuklar modüllerle bağlanır           | Öneri                                            | Evet               |

## Açık, tahmin edilmeyenler

- **AK-01 … AK-09, AK-13, AK-14, AK-21, AK-42:** Aşama 0'da Kaan onayladı (docs/15 güncel).
- **AK-15, AK-18, AK-19, AK-26, AK-32, AK-34, AK-35, AK-36:** Tahmin yapıldı, ama içerik ya da kaynak gerektiriyor; ilgili aşama engel olarak raporlanır.

## Tahmin kayıtları neden önemli

Bu tahminler Kaan'a sorulmadan uygulanır. Bu yüzden her biri burada ve sonda raporda görünür. Kaan bir tahmini değiştirirse ilgili modül geri alınabilir yapıda kodlanır (ayarla değiştirilebilen sabitler).

## Uygulama notu (Aşama 1–2, 2026-12-17)

Aşağıdaki tahminler kodda uygulandı; Kaan değiştirmek isterse ilgili yer tek satır değişir:

- AK-12 ses kaydı kalıcı değil — henüz ses kaydı yok.
- AK-20 RFW 100 / Checkride 50 oturum — sınır henüz oturum yazılınca eklenecek.
- AK-27 Leitner: ilk doğru → kutu 2; aynı gün yeniden cevap bugünkü sonucu günceller (`src/lib/leitner.ts`).
- AK-37 süre: görünür sayfa + son etkileşim < 2 dk (`src/lib/scoring.ts`).
- AK-38 yedek 14 günden eskiyse pano hatırlatması (`src/features/deck/FlightDeckPage.tsx`).
- AK-43 Flight Deck iskeleti Aşama 1'de.
- AK-24 (Checkride puanı) ve AK-35 (hazırlık skoru formülü) önerileri `src/lib/checkrideScoring.ts` ve `src/lib/readiness.ts` içinde uygulandı; Kaan değiştirirse tek dosya değişir.

## Uygulama notu (Aşama 4, 2026-12-18)

- AK-12 uygulandı: ses kaydı bellekte, ekrandan çıkınca atılır (`src/lib/recorder.ts`).
- AK-22 uygulandı: tam simülasyonda CRM 10 dk, İngilizce'den sonra (`src/lib/checkride.ts`).
- AK-23 uygulandı: soru başı 90 sn, zayıf tur 5 soru; süre bitince değerlendirme açılır.
- AK-24 uygulandı: önerilen puan `checkrideScoring.ts` üzerinden.
- AK-25 uygulandı: tekrar listesi ayrı (`checkride.reviewList`).
- **Sorun (Kaan’a sorulacak):** AK-15 tahmini teknik ve CRM sorularının kaynak göstermesini öngörüyordu; CRM soruları henüz kaynaksız. Bkz. `docs/test-reports/stage-4.md` §4.
- **Sorun:** STAR alanları yerine tek cevap alanı var (docs/05 §4.1 sapması).

## Uygulama notu (Aşama 5, 2026-12-18)

Uygulanan tahminler:
- AK-18: her kartta tam 3 bağlı RFW sorusu.
- AK-19: Pzt meteoroloji, Sal navigasyon, Çar uçak bilgisi, Per uçuş prensipleri+performans, Cum hava hukuku+operasyon, Cmt insan performansı+CRM, Pzr karma (12 kart; diğer temalar 13).
- AK-29: açılmayan gün için kart atanmaz.
- AK-30: "Öğrendim" mini test olmadan işaretlenebilir.
- AK-31: aktif gün = "Öğrendim" işareti veya en az bir cevaplanan soru.

Sorunlar (sizin kararınız gerekir):
- Kartlar AI öz-kontrolüyle `reviewed` işaretlendi; bağımsız fact-check yapılmadı. Onaylamak ister misiniz?
- Cuma kartları `communications` konusuna bağlı değil (o konu içerik boş).
- Mini test yalnızca mcq / doğru-yanlış / sabit cevaplı hesap soruları gösteriyor.

## Uygulama notu (Aşama 6, 2026-12-18)

Uygulanan tahminler:
- AK-33: karar noktaları puanlanmaz; yalnızca seçim ve yazı kaydedilir.
- AK-34: kişiler isimle değil rolle anılır (kaptan, ikinci pilot, mühendis).
- AK-32: 10 vaka listesi uygulandı, Tenerife yerine Helios 522 kullanıldı.

Sorunlar (sizin kararınız gerekir):
- Vakalar `draft` durumunda; tam raporlarla doğrulama ve vaka incelemesi (A6-07) sizden bekleniyor.
- Tenerife 1977 resmi rapor sürümleri tutarsız olduğu için alınmadı. Geri eklemek ister misiniz?
- 1 dakikalık alıştırmada sesli kayıt yok; yazılı cevap var.

## Uygulama notu (Aşama 7, 2026-12-18)

Uygulanan tahminler:
- AK-35: skor = 0,40 teknik + 0,35 mülakat + 0,15 CRM + 0,10 düzen; eksik bileşen ağırlıkları normalize edilir.
- AK-36: plan sırası brief → tekrar (hedefin en fazla yarısı) → en zayıf konu → Checkride hızlı tur (kalan ≥ 8 dk) → haftada bir vaka.

Sorunlar (sizin kararınız gerekir):
- Konu çalışması ve tekrar ekranları (`#/rfw`) hâlâ yer tutucu; ısı haritası ve plan oraya gidiyor.
- Gerçek cihaz testi (A7-03) sizde: telefon ve bir Android/iOS tarayıcı.
- Teknik skor, son cevabı doğru olan sorulardan hesaplanıyor; 20 cevap olmadan görünmüyor.

## Kaan yanıtları (2026-12-18)

- Black Box kaynak bağlantıları kontrol edildi. Yayın takip sitesi (`havacilik-yayinlari`) yalnızca son yıllardaki bildirimleri içeriyor; 1978–2014 raporları orada yok. Bu yüzden kaynaklar resmi sitelerden doğrulandı. Qantas (ATSB) bağlantısı bu ortamdan açılamadı; manuel kontrol gerekli.
- Tenerife 1977 vakası eklendi: kaynak İspanya Sivil Havacılık Sekreterliği raporunun sonuç bölümü (FAA kopyası). Hollanda 1979 raporu kullanılmadı.
- AK-15: CRM sorularına `src-faa-ac-120-51e` (FAA AC 120-51E) atandı. Her soru daireye birebir karşılık gelmeyebilir; bağımsız inceleme gerekir.
- Lighthouse yapıldı (bkz. `docs/test-reports/stage-7.md`).

- AK-26 kapatıldı (9 konu hazır). AK-32: 11 vaka kabul. AK-34: rolleriyle. AK-36 (günlük plan zaman sınırı): Kaan kararı bekleniyor; varsayılan günlük hedef 20 dk, 14 günden az kala 40 dk.
- AK-36: Kaan günlük hedefi 20 dk seçti.
