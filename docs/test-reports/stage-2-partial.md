# Aşama 2 — Kısmi rapor (motor)

Tarih: 2026-12-17 · Dal: `claude/gracious-ride-ct6xvp`

## Tamamlanan

- A2-03 `src/lib/leitner.ts` + testler (kutu 1–5, aralıklar 1/2/4/7/14, AK-27 ilk doğru → kutu 2, aynı gün güncelleme, vadesi gelenler).
- A2-04 `src/lib/generators.ts` + testler: rüzgar düzeltme açısı, yer hızı (rüzgar üçgeni; baş/arka/yan rüzgâr ve çözümsüz durum), TAS yaklaşımı, yakıt, zaman. Formül kaynak kimlikleri henüz `data/shared/sources.json` içinde yok (A2-02 bekliyor), bu yüzden hiçbir onaylı soru bu üreticiyi kullanmıyor.

## Tamamlanmadı (engel)

| Görev                                             | Engel                                                             |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| A2-01 içerik planı                                | AK-26 (içerik planı kararı) Kaan'dan gelmedi; varsayım yapılmadı  |
| A2-02 kaynak paketleri                            | EASA sayfası bot engeli veriyor; sadece PDF'ten 13 kod doğrulandı |
| A2-05 üretici doğrulaması                         | Kaynak yok, kontrolcü yok                                         |
| A2-07 RFW ekranları (4 mod, soru tipleri)         | Soru verisi yok; ekran iskeleti sonraki adımda                    |
| A2-08 Flight Deck ısı haritası                    | RFW verisi yok; kutucuk "veri yok" durumunda                      |
| A2-09 – A2-12 terim, 50 soru, doğrulama, örneklem | Kaynak ve kontrolcü gerektiriyor; uydurma içerik yazılmadı        |
| A2-13 E2E (oturum akışları)                       | RFW ekranı yok                                                    |
