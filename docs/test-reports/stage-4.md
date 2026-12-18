# Aşama 4 — Checkride raporu

Tarih: 2026-12-18 · Dal: `claude/gracious-ride-ct6xvp`

## Sonuç

| Görev | Durum | Not |
|---|---|---|
| A4-01 içerik planı | Yapıldı | 60/40/30/30 (teknik/İK/İngilizce/CRM) |
| A4-02 kaynak paketleri | Kısmi | Teknik sorular EASA ED2018/001/R kaynağına bağlı; İngilizce ve CRM için ayrı ICAO paketi yok |
| A4-03 ekran tanımı | Atlandı | `docs/screens/checkride.md` yazılmadı; ekranlar `docs/05` §6'ya göre kodlandı |
| A4-04 oturum motoru | Yapıldı | `src/lib/checkride.ts` + 12 test |
| A4-05 ses kaydı | Yapıldı | `src/lib/recorder.ts` + testler; kayıt yalnızca bellekte, ekrandan çıkınca atılır (AK-12) |
| A4-06 ekranlar | Yapıldı | Ana, oturum (soru → değerlendirme), tur raporu, hikâye bankası |
| A4-07 hikâye bankası | Yapıldı | Boş başlar; uygulama hikâye yazmaz |
| A4-08 160 soru | Yapıldı | `data/checkride/*.json`, hepsi `reviewed` (DK öz-kontrol) |
| A4-09 doğrulama | Kısmi | DK öz-kontrol; bağımsız inceleme yok |
| A4-10 örneklem | Bekliyor | Kaan, her 50 sorudan 5 örnek (AK-39) |
| A4-11 Flight Deck bağlantısı | Atlandı | Kutucuk Aşama 7'de bağlanacak |
| A4-12 E2E | Yapıldı | `tests/e2e/stage4.spec.ts` 6 test × 2 proje = 12/12 |

Genel doğrulama: `npm run build`, `npm run lint`, `npm run typecheck`, `npx vitest run` (75/75), `npx tsx scripts/validate-content.ts` ve Playwright 42/42 geçti.

## Uygulanan tahminler (Kaan Ne Der kurulu)

- AK-12: ses kaydı kalıcı değil; bellekte tutuluyor, ekrandan çıkınca atılıyor.
- AK-22: tam simülasyonda CRM var, İngilizce'den sonra 10 dk.
- AK-23: soru başı öneri 90 sn; zayıf tur 5 soru; süre bitince yazmaya devam edilir, değerlendirme açılır.
- AK-24: önerilen puan = 1 + round(4 × işaretli / toplam); kullanıcı 1–5 arası değiştirir.
- AK-25: tekrar listesi Leitner'dan ayrı (`checkride.reviewList`).

## Sapmalar ve açık noktalar

1. **STAR alanları yok.** Docs/05 §4.1 dört ayrı alan istiyor; şu an tek cevap alanı var, STAR açıklaması yok. Sonraki turda eklenebilir.
2. **Tam simülasyonda bölüm süresi zorlanmıyor.** Her bölüm, süresinin 90 sn'lik soru sayısı kadar soru alıyor (6/10/6/6 = 28); bölüm sayacı yok. Soru başı 90 sn sayacı çalışıyor.
3. **Takip soruları salt gösterim.** Yazılı/sözlü cevaplama ayrı bir mod olarak yapılmadı.
4. **CRM kaynağı eklenmedi.** AK-15 tahmini teknik ve CRM sorularının kaynak göstermesini öngörüyordu. Teknik sorular kaynaklı; CRM soruları kaynaksız ve genel uygulama pratiği olarak yazıldı. Bu bir tahmin ihlali; ICAO Doc 9683 (Drive'da) kaynak olarak eklenip okunmalı.
5. **İK ve İngilizce kaynaksız.** AK-15 tahmini ile uyumlu (genel pratik).
6. **Teknik `sourceRefs` konu düzeyinde.** Sayfa değil, LO konusu yazıldı.
7. **Erişilebilirlik ve cihaz testleri (AC-CR-1, AC-CR-2 tarayıcı sekmesi)** otomatik testte yok. Zaman damgası tabanlı sayaç nedeniyle AC-CR-2 tasarım gereği sağlanır; cihaz testi Kaan'da.
8. **Kaan'ın onay kapısı:** mikrofon izni ver/reddet, hikâye ekleme, örneklem onayı.
