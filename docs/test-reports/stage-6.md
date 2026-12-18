# Aşama 6 — Black Box (CRM Vaka Odası) · Test raporu

Tarih: 2026-12-18 · Dal: `claude/gracious-ride-ct6xvp` · Kapsam: `docs/08-modul-black-box.md`

## Yapılanlar

| Görev | Durum | Not |
|---|---|---|
| Vaka listesi ve rapor erişimi (A6-01) | Tamam (kısmi) | 10 vaka, her biri resmi rapora bağlı. Bağlantılar arama sonuçlarından alındı; tam metin açılıp doğrulanmadı |
| 10 vaka (`data/black-box/cases/*.json`) | Tamam, `draft` | 5–6 adım, 2–3 karar noktası, bulgular, CRM dersleri, 1 dakikalık örnek |
| Kaynak kayıtları (`data/shared/sources.json`) | Tamam | 10 `accident-report` kaydı, `accessedAt` 2026-12-18 |
| Liste + CRM filtresi (`#/blackbox`) | Tamam | AC-BB-5 |
| Vaka akışı (`#/blackbox/:caseId`) | Tamam | Adım → karar (seçim veya yazı) → sonuç → bulgular → 1 dakika; kaldığı yerden devam (AC-BB-4, AC-BB-6) |
| 1 dakika alıştırması | Kısmi | Sayaç ve yazılı cevap var; sesli kayıt yok (aşağıda) |

## Doğrulama

- `npx vitest run`: 88/88 (`src/lib/blackBox.test.ts` 4 test)
- `npx playwright test`: 56/56 (Stage 1–6, mobile + desktop)
- `npx tsx scripts/validate-content.ts`: geçti (10 vaka şemaya uygun, her vakanın `reportSourceId`'si kaynak listesinde)
- `npm run typecheck`, `npx eslint .`: temiz

## Açık kalanlar / sapmalar

- **Durum `draft`.** Vaka metinleri rapor özetlerine ve bilinen bulgulara dayanıyor; tam raporlar açılıp karşılaştırılmadı. A6-06 (doğruluk) ve A6-07 (Kaan'ın vaka incelemesi) bekliyor. Metinler `reviewed` olarak işaretlenmedi.
- **Rapor bağlantıları:** 9 bağlantı resmi kurum sitesinden (NTSB, BEA, ATSB, GOV.UK) arama sonuçlarında göründü; AAIB (Kegworth) bağlantısı rapor sayfası değil ana sayfa; Helios 522 bağlantısı arşiv kopyası. Üçü de tam raporda doğrulanmalı.
- **Vaka seçimi:** Tenerife (1977) bu turda alınmadı; resmi İspanyol raporunun sürümleri ve tarihleri kaynaklarda tutarsız. Yerine Helios 522 (AAIASB 11/2006). Liste onayı AK-32 için Kaan'da.
- **Sesli 1 dakika:** Checkride'daki kayıt bileşeni yeniden kullanılmadı. Yazılı cevap ve sayaç var; sesli kayıt ve mikrofon reddi durumu sonraki iyileştirmeye bırakıldı (AC-BB-7'nin sesli kısmı eksik).
- **Karar noktaları puanlanmaz** (AK-33 önerisi). Seçimler yalnızca kaydedilir.
- **Vaka tamamlanma** Flight Deck CRM puanına bağlanmadı; Aşama 7'de (`completedAt` alanı hazır).
- Kişiler rol ile anılır (AK-34 önerisi).
