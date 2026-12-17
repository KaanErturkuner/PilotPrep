# 03 — Mimari ve Klasör Yapısı

Sahibi: **Platform Geliştirici** (altyapı), **Frontend Geliştirici** (uygulama katmanı). Değişiklikler orkestratör onayıyla.

## 1. Teknoloji yığını

| Katman | Seçim | Durum |
|---|---|---|
| Derleme | Vite | Karar (tasarım dokümanı) |
| UI | React + TypeScript (`strict: true`) | Karar |
| Yönlendirme | Hash tabanlı (`/#/...`) — GitHub Pages'te 404 sorunu olmaz | Karar |
| İçerik | `/data` altında JSON | Karar |
| Şema doğrulama | Derleme sırasında; hata varsa derleme başarısız | Karar |
| Şema kütüphanesi | Zod (TS tipleri şemadan türetilir) | **Öneri** — AK-04 |
| Router kütüphanesi | React Router (`createHashRouter`) | **Öneri** — AK-05 |
| Stil | CSS Modules + CSS değişkenleri (design token) | **Öneri** — AK-06 |
| Durum yönetimi | React Context + `useReducer`; kalıcılık katmanı ayrı | **Öneri** — AK-07 |
| PWA | `vite-plugin-pwa` (Workbox, precache) | **Öneri** — AK-08 |
| Test | Vitest + Testing Library (birim/bileşen), Playwright (E2E) | **Öneri** — AK-09 |
| Lint/format | ESLint + Prettier | **Öneri** |
| Paket yöneticisi | npm (lock dosyası repoda) | **Öneri** |
| Yayın | GitHub Actions → GitHub Pages | Karar |

Sürümler: Aşama 0'da güncel kararlı sürümler seçilir ve `package.json`da sabitlenir; Node sürümü `.nvmrc` ile sabitlenir.

**Neden bu öneriler:** Zod hem çalışma zamanı doğrulaması hem TS tipi verir, aynı şema hem derlemede hem içe aktarılan yedek dosyasını kontrol ederken kullanılır. CSS Modules ek bağımlılık getirmez ve karanlık mod (backlog) için token yapısı yeterlidir. Context + reducer, bu boyuttaki uygulama için ek kütüphane gerektirmez.

## 2. Repo klasör yapısı

```
PilotPrep/
├── CLAUDE.md                     # orkestratör talimatı
├── README.md                     # kullanıcıya yönelik kısa tanıtım
├── LICENSE                       # AK-03
├── .claude/agents/               # alt ajan tanımları
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                # PR: lint, typecheck, test, validate, build
│   │   └── deploy.yml            # main push: build + Pages
│   ├── ISSUE_TEMPLATE/
│   │   ├── task.md
│   │   └── content-error.md
│   └── pull_request_template.md
├── docs/                         # bu doküman seti
├── data/                         # TÜM içerik (yalnızca JSON)
│   ├── checkride/
│   │   ├── technical.json
│   │   ├── hr.json
│   │   ├── english.json
│   │   └── crm.json
│   ├── rfw/                      # Ready for what?
│   │   ├── subjects.json         # konu listesi ve meta
│   │   ├── air-law.json
│   │   ├── agk.json
│   │   ├── performance-planning.json
│   │   ├── human-performance.json
│   │   ├── meteorology.json
│   │   ├── general-navigation.json
│   │   ├── radio-navigation.json
│   │   ├── operational-procedures.json
│   │   ├── principles-of-flight.json
│   │   ├── communications.json
│   │   └── generators.json       # hesap sorusu şablonları
│   ├── daily-brief/
│   │   ├── themes.json
│   │   └── cards.json
│   ├── black-box/
│   │   └── cases/
│   │       ├── tenerife-1977.json
│   │       └── ...
│   ├── shared/
│   │   ├── sources.json          # kaynak kütüphanesi (tek yerde)
│   │   └── tags.json             # CRM becerileri, hikaye etiketleri
│   └── ui/
│       ├── tr.json               # arayüz metinleri
│       └── en.json
├── public/
│   ├── icons/                    # PWA ikonları
│   └── images/                   # METAR/harita görselleri (yalnızca lisansı uygun)
├── scripts/
│   ├── validate-content.ts       # şema + çapraz referans doğrulama
│   ├── content-report.ts         # modül/konu/durum bazında sayım
│   └── new-item.ts               # boş içerik iskeleti üretir (isteğe bağlı)
├── src/
│   ├── main.tsx
│   ├── app/
│   │   ├── App.tsx
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── schemas/                  # Zod şemaları (tek doğruluk kaynağı)
│   │   ├── common.ts
│   │   ├── checkride.ts
│   │   ├── rfw.ts
│   │   ├── dailyBrief.ts
│   │   ├── blackBox.ts
│   │   └── progress.ts
│   ├── content/                  # JSON yükleyiciler (lazy, modül bazında)
│   ├── storage/
│   │   ├── progressStore.ts      # localStorage okuma/yazma
│   │   ├── migrations.ts         # şema sürüm göçleri
│   │   └── backup.ts             # dışa/içe aktarma
│   ├── lib/
│   │   ├── date.ts               # yerel gün hesapları (cihaz saat dilimi)
│   │   ├── leitner.ts
│   │   ├── random.ts             # tohumlu rastgele (testlenebilir)
│   │   ├── timer.ts              # zaman damgası tabanlı sayaç
│   │   ├── scoring.ts            # Flight Deck formülleri, seri
│   │   ├── plan.ts               # günlük plan üretimi
│   │   ├── dailyBrief.ts         # kart seçim algoritması
│   │   ├── checkride.ts          # oturum motoru (mod, bölüm süreleri)
│   │   ├── recorder.ts           # MediaRecorder sarmalayıcı
│   │   └── generators.ts         # hesap sorusu üretici
│   ├── i18n/
│   │   ├── I18nProvider.tsx
│   │   └── useT.ts
│   ├── ui/                       # tasarım sistemi bileşenleri
│   │   ├── tokens.css
│   │   ├── Button/ Card/ ProgressBar/ Timer/ Tabs/ Sheet/ ...
│   ├── features/
│   │   ├── checkride/
│   │   ├── rfw/
│   │   ├── daily-brief/
│   │   ├── black-box/
│   │   ├── flight-deck/
│   │   └── settings/             # dil, yedekleme, mülakat tarihi, hakkında
│   └── test/                     # test yardımcıları, fixture'lar
├── tests/e2e/                    # Playwright
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

Kural: `data/` altına yalnızca içerik ekibi (yazar) yazar; `src/` altına yalnızca geliştiriciler yazar. Şema değişikliği (`src/schemas/`) platform geliştiricinin işidir ve içerik ekibine bildirilir.

## 3. Yönlendirme (rotalar)

| Rota | Ekran |
|---|---|
| `#/` | Ana sayfa: Daily Brief kartı en üstte, altında bugünkü plan ve modül girişleri |
| `#/brief` | Daily Brief kartı + mini test |
| `#/brief/archive` | Görülmüş kartlar listesi |
| `#/checkride` | Mod ve bölüm seçimi |
| `#/checkride/session/:sessionId` | Soru ekranı |
| `#/checkride/report/:sessionId` | Tur sonu raporu |
| `#/checkride/stories` | Hikaye bankası |
| `#/rfw` | Konu seçimi, vadesi gelen tekrar sayısı |
| `#/rfw/session/:sessionId` | Soru ekranı |
| `#/rfw/summary/:sessionId` | Oturum özeti |
| `#/blackbox` | Vaka listesi, CRM becerisi filtresi |
| `#/blackbox/:caseId` | Vaka akışı |
| `#/deck` | Flight Deck panosu |
| `#/settings` | Dil, mülakat tarihi, yedekleme, verileri sıfırla, hakkında |

Bilinmeyen rota → ana sayfaya yönlendir ve kısa uyarı göster.

## 4. İçerik yükleme

- JSON dosyaları `import.meta.glob('/data/**/*.json')` ile modül bazında **lazy** yüklenir; Vite bunları hash'li dosyalar olarak çıkarır, PWA precache bunları kapsar.
- Üretim derlemesinde yalnızca `status: "approved"` öğeler yer alır. Geliştirme modunda `draft` ve `reviewed` öğeler de görünür ve rozetle işaretlenir. (Öneri — AK-11.)
- Derleme öncesi `scripts/validate-content.ts` çalışır (`npm run validate`). `prebuild` adımına bağlıdır, yani doğrulama geçmezse `npm run build` başarısız olur.

### Doğrulama betiği ne kontrol eder

1. Her dosya ilgili Zod şemasına uyuyor.
2. Tüm `id`'ler tüm veri setinde benzersiz.
3. Çapraz referanslar var: `sourceIds` → `shared/sources.json`; Daily Brief `linkedQuestionIds` → RFW soruları; CRM etiketleri → `shared/tags.json`.
4. Her teknik soru, kart ve vakada en az bir kaynak var (**kaynak alanı boş olan öğe geçmez**).
5. TR ve EN metin alanlarının ikisi de dolu (boş string geçmez).
6. Çoktan seçmeli sorularda tam olarak bir doğru seçenek var; seçenekler benzersiz.
7. Sayım raporu: modül/konu/durum bazında öğe sayısı (`npm run content:report`).

## 5. İlerleme depolama

- Tek anahtar: `pilotprep:v1` → JSON nesnesi (`ProgressState`, bkz. `04` §7).
- Yazma: değişiklik sonrası 300 ms gecikmeli toplu yazma (debounce) + `visibilitychange`/`pagehide` anında hemen yazma.
- Okuma: açılışta bir kez; bozuksa yedeği (`pilotprep:v1:prev`) dene, o da bozuksa temiz başla ve kullanıcıya bildir.
- Her yazmadan önce mevcut değer `pilotprep:v1:prev` anahtarına kopyalanır.
- `schemaVersion` alanı vardır; açılışta `migrations.ts` sırayla göç uygular.
- Kota hatası (`QuotaExceededError`) yakalanır, kullanıcıya "yedek al" uyarısı gösterilir.
- Ses kayıtları **kalıcı saklanmaz** (oturum içinde bellekte tutulur, sayfa kapanınca silinir) — öneri, AK-12.

### Dışa/içe aktarma

- Dışa aktarma: `pilotprep-backup-YYYY-MM-DD.json` dosyası indirilir. İçerik: `{ app: "PilotPrep", exportedAt, schemaVersion, progress }`.
- İçe aktarma: dosya seçilir → Zod ile doğrulanır → gerekirse göç → önizleme (kaç soru, kaç oturum, son tarih) → "Mevcut ilerlemenin üzerine yaz" onayı → yazılır.
- Bozuk veya başka uygulamaya ait dosya → açıklayıcı hata, mevcut veriye dokunulmaz.

## 6. Tarih ve saat

- Tüm "gün" hesapları cihazın yerel saat dilimine göre `YYYY-MM-DD` (yerel gün) olarak yapılır (`lib/date.ts`).
- Zaman damgaları ISO 8601 UTC olarak saklanır; gösterimde yerel saate çevrilir.
- Testlerde saat sahte (fake timers) olarak sabitlenir; yaz saati ve gece yarısı geçişleri test edilir.

## 7. Sayaç (Checkride)

- Sayaç `setInterval` sayımına değil, **başlangıç zaman damgası ile `Date.now()` farkına** dayanır. Sekme değişse, telefon kilitlense bile doğru kalan süreyi gösterir (kabul kriteri: "Sekme değişince sayaç durmaz").
- Oturum durumu (soru sırası, başlangıç zamanı) depoya yazılır; sayfa yenilense oturum kaldığı yerden devam eder.

## 8. PWA ve çevrimdışı

- Uygulama kabuğu, tüm JS/CSS, tüm `data` JSON'ları ve ikonlar precache edilir.
- Güncelleme stratejisi: yeni sürüm bulununca "Yeni sürüm hazır — yenile" bandı (otomatik zorla yenileme yok; kullanıcı oturumu kesilmez).
- `manifest.webmanifest`: ad, kısa ad, tema rengi, ikonlar (192, 512, maskable), `display: standalone`, `start_url` ve `scope` repo alt yoluna göre.
- Vite `base` değeri repo adına göre ayarlanır (ör. `/PilotPrep/`), bkz. `13`.

## 9. Uluslararasılaştırma (TR/EN)

- Arayüz dili: ilk açılışta tarayıcı dili `tr` ile başlıyorsa Türkçe, değilse İngilizce; ayarlardan değiştirilir ve kaydedilir.
- İçerik metinleri `LocalizedText = { tr: string; en: string }` tipindedir (bkz. `04`).
- Checkride İngilizce bölümü: soru metni her iki dilde tutulur, ama soru ekranında varsayılan olarak **İngilizce** gösterilir (bölümün amacı İngilizce pratik). Arayüz dili Türkçe olsa bile.
- Teknik terimler (ör. "TAS", "QNH", "V1") çevrilmez; Türkçe metinde de aynı yazılır. Terim listesi `10` §5.

## 10. Tasarım sistemi (özet)

Sahibi tasarımcı. Ayrıntılar Aşama 0 çıktısı `docs/design-system.md` (tasarımcı yazar).

- Token'lar: renk, boşluk (4 px ızgara), yazı tipi ölçeği, köşe yarıçapı, gölge. Karanlık mod için token'lar baştan değişken olarak kurulur.
- Dokunma hedefi en az 44×44 px; birincil eylemler ekranın alt yarısında (tek elle kullanım).
- Kontrast WCAG AA.
- Yazı tipi: sistem yazı tipi yığını (çevrimdışı ve hız için) — öneri, AK-06.
- İkonlar: SVG, repo içinde; lisansı uygun ikon seti (AK-13).

## 11. Güvenlik ve gizlilik

- Harici istek yok: CDN, font, analitik yok. Tüm kaynaklar aynı kökten.
- Kaynak bağlantıları (rapor URL'leri) `target="_blank" rel="noopener noreferrer"` ile açılır.
- Kullanıcı girdisi (cevap metinleri, hikayeler) yalnızca metin olarak işlenir; HTML olarak basılmaz.
- İçerik JSON'unda HTML yok; biçim gerekiyorsa sınırlı Markdown alt kümesi (kalın, italik, liste) güvenli bir renderer ile — öneri, AK-14.
