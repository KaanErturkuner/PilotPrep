# Aşama 7 — Cila ve v1.0 · Test raporu

Tarih: 2026-12-18 · Dal: `claude/gracious-ride-ct6xvp` · Kapsam: `docs/09-modul-flight-deck.md`, `docs/11` Aşama 7

## Yapılanlar

| Görev | Durum | Not |
|---|---|---|
| A7-01 Skor ve günlük plan (`09` §3, §5) | Tamam | `src/lib/deck.ts` (girdiler), `src/lib/readiness.ts` (mevcut formül), `src/lib/plan.ts` (plan). AK-35 ve AK-36 önerileri uygulandı |
| A7-02 Flight Deck son hali + ana sayfa "Bugünkü plan" | Tamam | Skor + 4 bileşen + eksik veri notu; ısı haritası; ana sayfada plan (AC-FD-8 boş durum dahil) |
| A7-04 Erişilebilirlik (otomatik kısım) | Kısmi | axe (WCAG 2.0/2.1 A ve AA) ana ekranlarda ciddi/kritik ihlal yok. Klavye ve ekran okuyucu elle denemesi yapılmadı |
| A7-05 Performans | Kısmi | Sayfa başına lazy yükleme; ana paket 803 kB (gzip 215 kB). Lighthouse çalıştırılmadı |
| A7-03 Gerçek cihaz testleri | **Bekliyor** | Kaan'ın telefonu ile iOS/Android tarayıcı testi; bu ortamda yapılamaz |
| A7-06 Bulgu düzeltmeleri | Tamam (bu turda bulunanlar) | Lint, lazy route tipleri, plan bütçesi |

## Doğrulama

- `npx vitest run`: 96/96 (16 dosya)
- `npx playwright test`: 62/62 (mobile + desktop; Aşama 1–7)
- `npx tsx scripts/validate-content.ts`: geçti
- `npm run typecheck`, `npx eslint .`: temiz; `npm run build`: başarılı

## Hesaplama kuralları (özet)

- Teknik: son cevabı doğru olan RFW sorularının oranı (Leitner kutusu > 1). En az 20 cevaplı soru gerekir.
- Mülakat: son 30 puanlı Checkride maddesinin ortalaması, (ort − 1) / 4 × 100.
- CRM: tamamlanan vaka / yayındaki vaka (10). 0 tamamlanmış vaka da bir veri olarak sayılır.
- Düzen: son 14 gündeki aktif gün / 14. Hiç aktif gün yoksa bileşen eksik sayılır.
- Hiç veri yoksa skor yerine "Başlamak için bir oturum yap".
- Plan: Günün bilgisi (3 dk) → tekrar kartları (kart × 0,5 dk, hedefin en fazla yarısı) → en zayıf konu (7 dk) → Checkride hızlı tur (8 dk, kalan ≥ 8 dk ise) yoksa ek RFW → 7 gündür vaka yoksa 1 Black Box vakası.
- Hedef: 20 dk; mülakata 14 günden az kalınca 40 dk.

## Açık kalanlar / sapmalar

- **Isı haritası ve plan bağlantıları:** RFW ekranları (`#/rfw*`) Aşama 2'den beri yer tutucu. Isı haritasında konuya dokununca çalışma açılmıyor; plandaki tekrar/konu/ek RFW maddeleri `#/rfw`'ye gidiyor ve o ekran boş. Bu, uygulamanın en büyük eksiği.
- **Skor bileşenleri:** Teknik ve Mülakat, veriler yeterli olana kadar eksik sayılır. CRM sıfır başlar (kurala göre).
- **Ana paket boyutu:** Ana sayfanın kullandığı RFW ve Daily Brief bankaları (≈ 380 kB ham) ilk yüklemededir. Azaltmak için soru→konu eşlemesinin ayrı küçük bir dosyaya taşınması gerekir (backlog).
- **Lighthouse ve elle erişilebilirlik:** Yapılmadı. Kaan'ın cihaz testi (A7-03) ile birlikte yapılmalı.
- **Yedek hatırlatması (AK-38)** ve **çalışma süresi (AK-37)** Aşama 1'deki mevcut kuralla çalışıyor; değiştirilmedi.

## Lighthouse (2026-12-18, ana sayfa, yerel önizleme)

| Form | Performans | Erişilebilirlik | En iyi uygulama | SEO |
| --- | --- | --- | --- | --- |
| Mobil | 77 | 100 | 100 | 100 |
| Masaüstü | 98 | 100 | 100 | 100 |

Mobil performans ana JS paketinden (gzip 215 kB) etkileniyor. Cihaz testi (A7-03) Kaan'ın web/iPad ile yapacağı kontrolde; telefon kullanılmayacak.
