# PilotPrep

Havayolu iş mülakatlarına (THY, Pegasus, SunExpress) ve genel pilot bilgisine hazırlanmak için
telefonda rahat kullanılan, internetsiz de çalışan statik bir web sitesi.

**Yayın adresi:** https://kaanerturkuner.github.io/PilotPrep/

## Geliştirme

Gereksinimler: Node.js 22 (`.nvmrc`), npm.

```bash
npm ci
npm run dev          # geliştirme sunucusu
npm test             # birim ve bileşen testleri
npm run validate     # içerik doğrulama
npm run build        # doğrulama + üretim derlemesi
npm run test:e2e     # Playwright (tam set)
```

## Belgeler

Ürün ve mimari dokümanları `docs/` altındadır; başlangıç için `docs/00-README.md`.
Orkestratör talimatı `CLAUDE.md` dosyasındadır.

## Lisans

- Kod: MIT (`LICENSE`)
- İçerik: CC BY-NC 4.0 (`LICENSE-CONTENT.md`)

## Önemli not

Bu site resmi eğitim materyali değildir; onaylı eğitim kaynaklarının yerine geçmez. Sorular resmi
sınav sorusu değildir. Kaza vakaları resmi raporlara dayanır, özetler kendi cümlelerimizledir.
