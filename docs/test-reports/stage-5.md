# Aşama 5 — Daily Brief (Günün Bilgisi) · Test raporu

Tarih: 2026-12-18 · Dal: `claude/gracious-ride-ct6xvp` · Kapsam: `docs/07-modul-daily-brief.md`

## Yapılanlar

| Görev | Durum | Not |
|---|---|---|
| 90 kart (`data/daily-brief/cards.json`) | Tamam | 7 tema: Pzt–Cum–Cmt ve Pzr; her kartta tam 3 bağlı RFW sorusu (AK-18) |
| Temalar (`themes.json`) | Tamam | AK-19 öneri tablosu (Pazar karma) |
| Seçim algoritması (`src/lib/dailyBrief.ts`) | Tamam | 07 §3; gün içi sabit kart; döngü; açılmayan gün için atama yok (AK-29) |
| Öğrendim + seri (`toggleLearned`) | Tamam | İşaret, günü aktif yapar (AK-30, AK-31) |
| Mini test + tekrar listesi (`finishMiniTest`) | Tamam | Bilinmeyen sorular RFW Leitner kutu 1 (AC-DB-5) |
| Ana sayfa kartı, `#/brief`, `#/brief/archive` | Tamam | Ana sayfada ilk içerik (AC-DB-1) |
| Gece yarısı / odak yenileme | Tamam | `useTodayKey` (AC-DB-7) |

## Doğrulama

- `npx vitest run`: 84/84 (dailyBrief 9 test; 90 günlük simülasyon AC-DB-3 dahil)
- `npx playwright test`: 48/48 (Stage 1–5, mobile + desktop)
- `npx tsx scripts/validate-content.ts`: geçti; tüm `linkedQuestionIds` RFW'de mevcut
- `npm run typecheck`, `npx eslint .`: temiz; `npm run build`: başarılı

## Açık kalanlar / sapmalar

- Kartlar yazar tarafından yazıldı ve **DK (AI öz-kontrol)** olarak işaretlendi (`reviewed`); bağımsız fact-checker turu yapılmadı. AC-DB-9'daki `approved` için Kaan onayı gerekir.
- Kaynak düzeyi: `src-easa-ed2018-001r-appendix1` alt-konu lokasyonları (kart başına tek kaynak). Kart metinleri RFW sorularının kavramlarına dayanır.
- Cuma teması: `communications` RFW'de boş (SUBJECT 09 PDF'te yok); Cuma kartları yalnızca air-law + operational-procedures'a bağlı.
- Mini test türleri: `mcq`, `true-false`, sabit cevaplı `calc`. Jeneratörlü calc ve `visual` desteklenmiyor (bağlı sorularda kullanılmıyor).
- Tekrar listesine yalnızca yanlış cevaplar girer; doğru cevaplar listeyi değiştirmez.
- Ayrı "Flight Deck" seri kartı entegrasyonu Aşama 7'de; seri değeri ikisinde de aynı `currentStreak` fonksiyonundan gelir (AC-DB-6).
- Stage 2'den kalan RFW ekranları (`#/rfw*`) hâlâ yer tutucu.
