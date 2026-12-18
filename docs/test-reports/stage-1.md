# Aşama 1 — Test raporu

Tarih: 2026-12-17 · Dal: `claude/gracious-ride-ct6xvp` · Onay: **varsayım** (Kaan onayı beklenmedi; "Kaan Ne Der" kurulu kullanıldı, bkz. `content-work/kaan-ne-der-kurulu.md`)

## Sonuçlar

| Kontrol                            | Sonuç                   |
| ---------------------------------- | ----------------------- |
| `npm run lint`                     | geçti                   |
| `npm run typecheck`                | geçti                   |
| `npm run validate`                 | geçti (içerik hâlâ boş) |
| Birim testleri (Vitest)            | 56 / 56 geçti (9 dosya) |
| `npm run build` (PWA precache)     | geçti, 11 kayıt         |
| E2E (Playwright, mobile + desktop) | 30 / 30 geçti           |
| `content:report`                   | çalıştı                 |

## Kapsam

| Görev                       | Durum       | Not                                                                                                  |
| --------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| A1-01 date / timer / random | tamam       | DST, gece yarısı, ara verilen zamanlayıcı testleri                                                   |
| A1-02 progressStore         | tamam       | tek anahtar, prev kopya, 300 ms debounce, flush, kota hatası                                         |
| A1-03 migrations            | tamam       | v1; yeni sürüm ve bozuk veri reddi                                                                   |
| A1-04 backup                | tamam       | dışa/içe aktarma, Zod doğrulama, önizleme                                                            |
| A1-05 PWA                   | tamam       | 192/512 ve maskable PNG (`scripts/make-icons.mjs`), "yeni sürüm" bandı                               |
| A1-06 activity + scoring    | tamam       | aktif sayaç (AK-37), seri, 14 gün düzeni, günlük hedef                                               |
| A1-07 ekran tanımları       | **atlandı** | `docs/screens/*.md` yazılmadı; ekran kuralları `docs/09`, `03` içinde                                |
| A1-08 i18n kaydı            | tamam       | dil `settings.uiLanguage` içinde saklanır                                                            |
| A1-09 Ana sayfa iskeleti    | tamam       | seri + "Bugünkü plan" yer tutucu                                                                     |
| A1-10 Flight Deck iskeleti  | tamam       | 6 kutucuk, veri yok durumları, mülakat tarihi, yedek hatırlatması                                    |
| A1-11 Ayarlar               | tamam       | dil, tarih, yedek indir/geri yükle (önizleme + onay), sıfırla (çift onay), Hakkında                  |
| A1-12 E2E                   | tamam       | çevrimdışı açılış; yedek → temizle → geri yükle; geçersiz yedek veriyi bozmaz; çift onaylı sıfırlama |

## Şema değişiklikleri

- `settings.lastBackupAt` (AK-38): son yedek tarihi. `docs/04` güncellendi.
- Leitner kartı `baseBox` (AK-27): aynı gün yeniden cevapta bugünden önceki kutudan hesaplanır. `docs/04` güncellendi.

## Uygulanan kurul tahminleri (Aşama 1)

- AK-12: ses kaydı kalıcı değil (uygulama henüz ses kaydetmiyor).
- AK-20: RFW oturum geçmişi son 100, Checkride son 50 (sınır henüz uygulanmadı; oturum yazılınca eklenecek).
- AK-37: süre = sayfa görünür + son etkileşim < 2 dk (`lib/scoring.ts`).
- AK-38: son yedek 14 günden eskiyse pano içinde hatırlatma.
- AK-43: Flight Deck iskeleti Aşama 1'de.

## Bilinen sınırlar

- Yedek indirme ve geri yükleme Chromium'da test edildi; iOS Safari'de dosya indirme davranışı ayrıca kontrol edilmeli.
- Lighthouse (AK-10 eşikleri) bu aşamada çalıştırılmadı.
