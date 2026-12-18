# Aşama 3 — İçerik raporu (RFW soruları)

Tarih: 2026-12-17 · Dal: `claude/gracious-ride-ct6xvp` · Kaynak: `data/shared/sources.json` → `src-easa-ed2018-001r-appendix1` (EASA ED Decision 2018/001/R, Appendix 1 — kullanıcının sağladığı PDF)

## Sonuç

| Konu (`data/rfw/`) | EASA | Soru | Durum |
|---|---|---|---|
| meteorology | 050 | 30 (25 + 5) | reviewed (DK öz-kontrol) |
| principles-of-flight | 081 | 30 (25 + 5) | reviewed (DK öz-kontrol) |
| human-performance | 040 | 30 | reviewed (DK öz-kontrol) |
| air-law | 010 | 30 | reviewed (DK öz-kontrol) |
| agk | 021–022 | 30 | reviewed (DK öz-kontrol) |
| performance-planning | 031–034 | 30 | reviewed (DK öz-kontrol) |
| general-navigation | 061 | 30 | reviewed (DK öz-kontrol) |
| radio-navigation | 062 | 30 | reviewed (DK öz-kontrol) |
| operational-procedures | 070 | 30 | reviewed (DK öz-kontrol) |
| communications | 091/092 | 0 | Kaynakta konu yok (PDF'de SUBJECT 09 bulunamadı) |

Toplam: 270 RFW sorusu (9 konu × 30). `subjects.json` 9 konu içerir, `targetCount` 30.

Doğrulama: `npx tsx scripts/validate-content.ts` geçti; `npm run lint`, `npm run typecheck`, `npx vitest run` (63/63), `npm run build` ve Playwright (30/30) geçti.

## Sınırlar ve açık noktalar

- **DK incelemesi yapay zekâ öz-kontrolüdür.** `reviewedBy` = "DK (AI öz-kontrol)". Bağımsız insan incelemesi değildir. Kaan örneklem incelemesi (A2-12) hâlâ bekliyor.
- **Locator'lar yaklaşıktır.** `sourceRefs.locator` değerleri LO kodu ve konu bölümü düzeyindedir; sayfa numarası değil. Alt bölüm kodları ayrıca doğrulanmalıdır.
- **Kapsam tam değil.** 050 LO 00–02 (atmosfer, radyasyon vb.) okunmadı; 021/022, 010, 031–034, 070 ve 062 radar kısımları özetle okundu. Bazı sorular standart havacılık bilgisine dayanır (ör. formül tabanlı hesaplar, genel tanımlar); bu sorular için LO'da birebir ifade bulunmayabilir. Kaynak ifadesi bulunmayan sorular Kaan örneklem incelemesinde öncelikli kontrol edilmelidir.
- **Dil ve kaynak uyarıları.** Kaynak metindeki bazı yazım hataları (ör. "1 852 km") açıklamada düzeltilerek belirtildi.
- **Ticari soru bankası / Airbus-FCOM materyali kullanılmadı.** Drive'daki A320/FCOM parçaları içerik kaynağı değildir.
- **Yasal otorite ve kişisel hikâye yoktur.** Havayolu adı kullanılmadı.

## Sonraki adım

Aşama 3 içerik üretimi tamamlandı. Bağımsız fact-check (A2-11 benzeri) ve Kaan örneklemi (A2-12) bekliyor.
