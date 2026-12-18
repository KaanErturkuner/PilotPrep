# Aşama 0 — Test Raporu

Tarih: 2026-12-17 · Dal: `claude/gracious-ride-ct6xvp`

## Kapsam

Proje iskeleti, Zod şemaları, içerik doğrulama, kabuk, CI/yayın dosyaları, tasarım token'ları.

## Sonuçlar

| Kontrol                                                     | Sonuç                                                               |
| ----------------------------------------------------------- | ------------------------------------------------------------------- |
| `npm run lint`                                              | Geçti                                                               |
| `npm run typecheck`                                         | Geçti                                                               |
| `npm run validate`                                          | Geçti (boş veri seti)                                               |
| `npm test` (Vitest, 13 test)                                | Geçti — şemalar, bozuk JSON, eksik UI anahtarı, bilinmeyen referans |
| `npm run build`                                             | Geçti (PWA precache dahil)                                          |
| `npm run test:e2e` (Playwright, Pixel 5 360×740 + masaüstü) | 22/22 geçti                                                         |

Ortam: Chromium (önceden kurulu), Node 22.

## Açık / sınırlı

- A0-06 CI ve Pages yayını: iş akışları yazıldı, ancak yalnızca `main` push'unda Pages'e yayın yapılır; bu dal henüz `main`'de değil. Yayın doğrulaması birleştirme sonrası yapılacak.
- PWA ikonları: SVG ile (`icon.svg`). Maskable PNG 192/512 Aşama 1'de eklenecek.
- A0-10 (EASA konu kodları, ARŞ) yapılmadı; AK-16 kararı için araştırma gerekli.
- Ekran görüntüsü karşılaştırması ve Lighthouse: Aşama 7.

## Öneri

Aşama 0 kod iskeleti hazır. Birleştirme ve Pages doğrulaması sonrası Kaan'ın onayına sunulmalı.
