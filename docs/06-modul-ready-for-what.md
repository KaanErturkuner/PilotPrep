# 06 — Modül 2: Ready for what? (Teknik Soru Bankası)

Rota: `#/rfw` · Üretim aşaması: **Aşama 2** (motor + 50 soru), **Aşama 3** (300 soruya genişletme) · Mantık: Platform (`leitner`, `generators`) · Ekran: Frontend · İçerik: Araştırmacı → Yazar → Doğruluk K.

## 1. Amaç

EASA ATPL konu başlıklarında, mülakatta sorulabilecek teknik bilgiyi aralıklı tekrarla kalıcı hale getirmek.

## 2. Konular ve hedefler

10 konu × 30 soru = **~300 soru** (v1). Konu listesi, öncelik ve id'ler: `04` §3.1.

| Öncelik | Konular | Not |
|---|---|---|
| Yüksek | Principles of Flight, Meteorology, General Navigation, Radio Navigation, Air Law | Mülakatta en sık |
| Orta | Aircraft General Knowledge, Flight Performance and Planning, Human Performance | |
| Düşük | Communications, Operational Procedures | |

Ek olarak her konuda "mülakatlarda sık sorulan klasik sorular" `classic: true` ile işaretlenir (öneri: konu başına en az 5).

Önerilen soru tipi dağılımı (konu başına 30): ~20 çoktan seçmeli, ~4 doğru/yanlış, ~3 hesap (uygun konularda), ~3 görsel okuma (uygun konularda: METAR/TAF, harita). Hesap ve görsel soru olmayan konularda kalan pay çoktan seçmeliye gider. Öneri — yazar ve orkestratör uygular.

**Aşama 2'deki ilk 50 soru:** iki konudan, 25+25. Hangi iki konu: öneri **Meteorology** ve **Principles of Flight** (ikisi de yüksek öncelik; METAR görsel tipi ve hesap tipini erkenden test ettirir) — AK-26.

## 3. Soru tipleri

| Tip | Etkileşim | Doğruluk ölçütü |
|---|---|---|
| Çoktan seçmeli (`mcq`) | 3–4 seçenekten biri | `correctOptionId` |
| Doğru/yanlış (`true-false`) | İki düğme | `answer` |
| Kısa hesap (`calc`) | Sayı girişi (sayısal klavye) + birim gösterimi | `|giriş − cevap| ≤ tolerance` |
| Görsel okuma (`visual`) | METAR/TAF metni veya görsel + seçenekler | `correctOptionId` |

Seçenek sırası her gösterimde karıştırılır (tohumlu).

## 4. Öğrenme mantığı: Leitner

| Kutu | Tekrar aralığı |
|---|---|
| 1 | 1 gün |
| 2 | 2 gün |
| 3 | 4 gün |
| 4 | 7 gün |
| 5 | 14 gün |

Kurallar (`lib/leitner.ts`):
1. Hiç cevaplanmamış soru Leitner'a girmez; ilk cevapta girer.
2. İlk cevap doğru → kutu 2; yanlış → kutu 1. (Öneri — AK-27; alternatif: her yeni soru kutu 1'den başlar.)
3. Doğru cevap → kutu + 1 (en fazla 5). Kutu 5'te doğru → kutu 5'te kalır, vade +14 gün.
4. Yanlış cevap → **kutu 1** (tasarım dokümanı kuralı).
5. Vade = cevap verilen yerel gün + kutunun aralığı.
6. "Vadesi gelen" = `dueDate ≤ bugün (yerel gün)`.
7. Aynı gün içinde aynı soru tekrar cevaplanırsa kutu yine güncellenir (öneri — AK-27).
8. Daily Brief mini testinde yanlış yapılan bağlı soru → kutu 1, vade bugün+1 ("tekrar listesine eklenir").

## 5. Modlar

| Mod | Seçim | Soru havuzu |
|---|---|---|
| Konu çalışması (`topic`) | Konu(lar) + soru sayısı 10/20/40 | Önce vadesi gelenler, sonra yeni sorular, sonra diğerleri |
| Süreli karışık sınav (`timed-mixed`) | Soru sayısı 10/20/40 | Tüm konulardan karışık; süre = soru başına 75 sn (öneri, AK-28); süre bitince oturum biter |
| Sadece yanlışlar (`wrong-only`) | Konu (isteğe bağlı) | Son cevabı yanlış olan veya kutu 1'deki sorular |
| Tekrar (`due-review`) | — | Bugün vadesi gelenlerin hepsi (Flight Deck "bugün tekrar" sayısı buradan) |

Not: "Tekrar" modu tasarım dokümanında ayrı mod olarak geçmiyor ama Flight Deck'teki "bugün tekrar edilecek kart sayısı" ve günlük plan "önce vadesi gelen tekrarlar" kuralı bunu gerektiriyor. Öneri — AK-28.

## 6. Kullanıcı akışı

```
[RFW ana]  "Bugün tekrar: N" kartı ▸ konu listesi (doğruluk %, kutu dağılımı) ▸ mod seçimi
   ↓ Konu + soru sayısı (10/20/40) seç → Başla
[Soru]  ilerleme ▸ soru ▸ seçenekler/giriş ▸ [Cevapla]
   ↓
[Geri bildirim]  doğru/yanlış ▸ doğru cevap ▸ açıklama ▸ kaynak referansı ▸ [Sonraki]
   ↓ (son soru)
[Oturum özeti]  konu bazlı doğru/yanlış ▸ yanlışlar listesi ▸ sonraki tekrar tarihleri ▸ [Yanlışları tekrar çalış] [Bitir]
```

## 7. Hesap sorusu üretici

- Üretici şablonları `data/rfw/generators.json`, formüller `src/lib/generators.ts` (bkz. `04` §3.3).
- Her gösterimde değişkenler `min–max–step` aralığından tohumlu rastgele seçilir; soru Leitner'da **üretici id'si** ile izlenir (sayılar değişse de aynı "soru").
- Formüller: kaynakta belirtilen yöntemle; doğruluk kontrolcüsü her formülü kaynakla ve elle hesaplanmış en az 3 örnekle doğrular; birim testlerinde bu örnekler kullanılır.
- Sonuçlar makul aralıkta olmalı (ör. rüzgar düzeltme açısı için mantıklı rüzgar/TAS oranları) — değişken aralıklarını kontrolcü onaylar.

## 8. Ekranlar (`docs/screens/rfw.md`)

| Ekran | Ana öğeler |
|---|---|
| RFW ana | Bugün tekrar kartı, konu listesi (öncelik rozeti, doğruluk %, 5 kutu çubuğu), mod düğmeleri |
| Soru | İlerleme, (süreli modda sayaç), soru, görsel/METAR kutusu (eş aralıklı yazı), seçenekler veya sayı girişi |
| Geri bildirim | Sonuç, doğru cevap, açıklama, kaynak ("Kaynak: ICAO Annex 3, Ch. x" + bağlantı), Sonraki |
| Özet | Konu bazlı tablo, yanlışlar, tekrar tarihleri |

## 9. Kabul kriterleri

Tasarım dokümanından:
- [ ] **AC-RFW-1** Kaynak alanı boş olan soru derlemeden geçmez (`npm run validate` hata verir, CI kırmızı).
- [ ] **AC-RFW-2** Tekrar tarihleri cihaz saatine göre doğru hesaplanır (yerel gün; gece yarısı ve yaz saati geçişi testli).

Bu setin eklediği:
- [ ] **AC-RFW-3** Leitner kuralları §4'e göre çalışır (birim testleri her kural için).
- [ ] **AC-RFW-4** Soru sayısı 10/20/40 seçilebilir; havuz yetmezse olan kadar soru ve bilgi mesajı.
- [ ] **AC-RFW-5** Her cevaptan sonra doğru/yanlış, açıklama ve kaynak görünür.
- [ ] **AC-RFW-6** Oturum sonunda konu bazlı özet ve tekrar tarihleri görünür.
- [ ] **AC-RFW-7** Hesap üreticisi her açılışta farklı sayılar üretir; cevap toleransla doğru değerlendirilir; sayısal klavye açılır.
- [ ] **AC-RFW-8** "Sadece yanlışlar" modu yalnızca §5'teki soruları getirir.
- [ ] **AC-RFW-9** Çevrimdışı tam çalışır.
- [ ] **AC-RFW-10** Oturum ortasında sayfa yenilenirse oturum devam eder; cevaplanmış sorular tekrar sayılmaz.

## 10. Uç durumlar

| Durum | Davranış |
|---|---|
| Cihaz saati geri alınmış | Vade hesapları yine yerel güne göre; negatif aralık yok (en az bugün) |
| Konu içeriği henüz yok (Aşama 2) | Konu listede "yakında" olarak devre dışı |
| Bir soru sonradan `draft`'a alındı | Leitner kaydı korunur, soru havuzda görünmez |
| Hesap girişi virgülle (`12,5`) | Nokta ve virgül ondalık ayırıcı olarak kabul edilir |
| Görsel yüklenemedi (olmamalı, precache) | Alt metin gösterilir |

## 11. İçerik üretim notları

- Sorular **resmi sınav sorusu değildir**; ticari soru bankalarından ilham bile alınırken soru kalıbı kopyalanmaz.
- Açıklama, cevabın neden doğru olduğunu ve en yaygın yanlışın neden yanlış olduğunu anlatır.
- Her 50 soruda Kaan'a 5 örnek gösterilir (Aşama 3 kuralı).
- Konu başına üretim sırası: araştırmacı kaynak paketi → yazar 30 soru (2 parti × 15) → kontrolcü → orkestratör örneklem.
