# Aşama 2 — İçerik raporu (RFW ilk 50 soru)

Tarih: 2026-12-17 · Dal: `claude/gracious-ride-ct6xvp`

## Kaynak

- Kaynak: EASA AMC & GM to Part-FCL, ED Decision 2018/001/R Appendix to Annex I (kullanıcının sağladığı 979 sayfalık PDF). Kaynak kimliği: `src-easa-ed2018-001r-appendix1` (`data/shared/sources.json`).
- Konular: 050 Meteorology (s.540–565) ve 081 Principles of Flight (s.860–935). Her soruda `sourceRefs.locator` olarak LO kodu verilir.
- Metinler kopyalanmadı; LO'lar kendi cümlelerimizle yeniden ifade edildi.

## Dağılım

| Konu                                          | Soru | Zorluk 1/2/3 (yaklaşık) | Tür                       |
| --------------------------------------------- | ---- | ----------------------- | ------------------------- |
| Meteorology (`meteorology`)                   | 25   | 7 / 14 / 4              | mcq, true-false, calc (1) |
| Principles of Flight (`principles-of-flight`) | 25   | 7 / 14 / 0              | mcq, true-false, calc (3) |

Zorluk dağılımı sayımdan değil, tahminden: ayrıntılı kontrol Kaan örneklemiyle (A2-12) yapılmalı.

## Doğrulama

- `npm run validate`: geçti (50 soru, kaynak ve LO referansı dolu).
- Birim testleri 63/63, lint, tip kontrolü, build ve E2E 30/30 yeşil.
- **DK rolü:** Kullanıcının isteğiyle DK rolü bu oturumda AI tarafından üstlenildi; `reviewedBy` alanı "DK (AI öz-kontrol)" olarak yazıldı. Bu, bağımsız bir insan doğrulaması değildir. Kaan örneklemi (A2-12) ve ileride gerçek bir kontrolcü ile çift kontrol önerilir.

## Açık noktalar

- Kalan 25 RFW sorusu ve A2-05/A2-06–A2-08 (üretici doğrulama, RFW ekranları, Flight Deck ısı haritası) bu rapora dahil değil.
- Drive'daki "Mülakat" klasöründeki FAA/ICAO dokümanları (Doc 9683, Doc 9859, FAA RMH) bu aşamada kullanılmadı; CRM ve Black Box aşamalarında değerlendirilecek.
- Drive'daki "A320 Guide" ve "FCOM" klasörleri üretici (Airbus) materyali olduğu için içerik kaynağı olarak kullanılmayacak.
