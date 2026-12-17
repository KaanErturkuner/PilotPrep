# 11 — Aşama Planı (Aşama 0–7)

Sahibi: **Orkestratör**. Her aşamanın sonunda Kaan'dan onay alınır; **onay gelmeden bir sonrakine geçilmez** (tasarım dokümanı kuralı).

Kısaltmalar: ORK orkestratör · ARŞ araştırmacı · YAZ içerik yazarı · DK doğruluk kontrolcüsü · TAS tasarımcı · PLT platform geliştirici · FE frontend geliştirici · TEST test mühendisi. Görev id'si: `A<aşama>-<no>`.

## Genel bakış

| Aşama | Ad | Ana çıktı | Kaan'ın onayladığı |
|---|---|---|---|
| 0 | Kurulum | Boş site Pages'te yayında | Adres açılıyor, tasarım dili |
| 1 | Çekirdek | Yönlendirme, ilerleme, yedekleme, pano iskeleti, çevrimdışı | İnternetsiz açılış, yedek geri yükleme |
| 2 | Soru bankası motoru | Leitner + 2 konudan 50 soru | Örnek soruların seviyesi ve dili |
| 3 | İçerik genişletme | ~300 teknik soru | Her 50 soruda 5 örnek; toplam |
| 4 | Mülakat simülatörü | 160 soru, STAR, sesli prova, hikaye bankası | Akış ve örnek sorular |
| 5 | Günün bilgisi | 90 kart + mini testler | Örnek kartlar, ana sayfa |
| 6 | CRM vaka odası | 10 vaka | Vaka listesi ve her vaka |
| 7 | Cila ve v1.0 | Mobil test, erişilebilirlik, hız, sürüm notu, pano tamamlama | v1.0 yayını |

### Paralellik

Tasarım dokümanı aşamaları sıralı onaylı tanımlar. Kod ve içerik hatları içinde paralel çalışma serbesttir. Bir aşamanın onayı beklenirken **sonraki aşamanın yalnızca araştırma işi** (ARŞ kaynak paketi, kod veya yayın değil) başlayabilir mi? Öneri: evet, Kaan izin verirse — AK-42. İzin yoksa tamamen sıralı gidilir.

### Her aşamada tekrarlanan adımlar

| Adım | Sahip |
|---|---|
| Aşamayı engelleyen açık kararları Kaan'a sor (`15`) | ORK |
| Görev kartlarını oluştur | ORK |
| İşleri dağıt, takip et | ORK |
| Aşama sonu test raporu `docs/test-reports/stage-N.md` | TEST |
| Aşama raporu + onay isteği | ORK |
| Dokümanları güncelle (karar değiştiyse) | ORK |

---

## Aşama 0 — Kurulum

**Amaç:** Repo, klasör yapısı, JSON şemaları, tasarım dili ve GitHub Actions ile yayın.
**Önkoşul (Kaan):** Repo oluşturuldu, ajanlara yazma erişimi var, Pages kaynağı "GitHub Actions" seçildi (`13` §5).
**Engelleyen açık kararlar:** AK-01 (repo adı), AK-02 (görünürlük), AK-03 (lisans), AK-04…AK-09 (teknik seçimler), AK-13 (ikon seti), AK-14 (metin biçimi), AK-21 (`content-work/`), AK-42 (paralel araştırma).

| Id | Görev | Sahip | Bağımlı | Girdi | Çıktı |
|---|---|---|---|---|---|
| A0-01 | Açık kararları sor ve kaydet | ORK | — | `15` | `15` güncel |
| A0-02 | Proje iskeleti: Vite + React + TS strict, ESLint, Prettier, Vitest, Playwright, `.nvmrc`, npm script'leri | PLT | A0-01 | `03` | `package.json`, config dosyaları |
| A0-03 | Klasör yapısı (`03` §2), boş `data/` dosyaları geçerli boş dizilerle | PLT | A0-02 | `03` | Klasörler |
| A0-04 | Zod şemaları (tüm modüller + progress) ve tip dışa aktarımı | PLT | A0-02 | `04` | `src/schemas/*` + birim testleri |
| A0-05 | `scripts/validate-content.ts` ve `content-report.ts`; `prebuild`'e bağlama | PLT | A0-04 | `03` §4 | Betikler + bozuk fixture ile başarısız test |
| A0-06 | CI (`ci.yml`) ve yayın (`deploy.yml`) iş akışları, Vite `base` | PLT | A0-02 | `13` | Workflow dosyaları |
| A0-07 | Tasarım dili: `docs/design-system.md`, `src/ui/tokens.css` | TAS | A0-01 | `03` §10 | Doküman + token CSS |
| A0-08 | Uygulama kabuğu: üst/alt gezinme, boş modül sayfaları, dil değiştirici iskeleti | FE | A0-03, A0-07 | `03` §3 | Rotalar açılıyor |
| A0-09 | `data/ui/tr.json`, `en.json` ilk anahtarlar (gezinme, modül adları, Hakkında notları) | YAZ | A0-08 | `01` §7 | UI metinleri |
| A0-10 | EASA konu kodları ve konu ayrımı doğrulaması (AK-16 için kaynaklı not) | ARŞ | A0-01 | `04` §3.1 | `content-work/research/easa-subjects.md` |
| A0-11 | Repo dosyaları: README, LICENSE, PR/issue şablonları, `CLAUDE.md`, `.claude/agents/`, `docs/` | ORK | A0-01 | Bu set | Dosyalar repoda |
| A0-12 | Duman testi: site açılıyor, rotalar, 404 yok | TEST | A0-06, A0-08 | `12` | `stage-0.md` |

**Çıktı:** Boş site Pages'te yayında.
**Bitti tanımı:**
- [ ] Pages adresi açılıyor; tüm rotalar (`#/`, `#/rfw` …) boş sayfa olarak çalışıyor.
- [ ] `deploy.yml` hatasız tamamlanıyor; `main`'e push otomatik yayınlıyor.
- [ ] `ci.yml` PR'da lint, typecheck, test, validate, build çalıştırıyor.
- [ ] Bozuk bir JSON fixture ile `npm run validate` başarısız oluyor (testli).
- [ ] Tasarım dili dokümanı Kaan'a gösterildi.

**Onay kapısı:** Kaan adresi açar, tasarım dilini (renkler, yazı, düğme örneği) görür ve onaylar.

---

## Aşama 1 — Çekirdek

**Amaç:** Sayfa yönlendirme, ilerleme kaydı, yedekleme, pano iskeleti, çevrimdışı çalışma.
**Engelleyen açık kararlar:** AK-12 (ses saklama), AK-20 (saklama sınırları), AK-37 (süre ölçümü), AK-38 (yedek hatırlatma), AK-43 (pano tamamlama zamanı). PWA aracı (AK-08) Aşama 0'da kararlaştırılmış olmalı.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A1-01 | `lib/date.ts` (yerel gün, hafta), `lib/timer.ts`, `lib/random.ts` + testler (gece yarısı, yaz saati) | PLT | — | Kütüphaneler |
| A1-02 | `storage/progressStore.ts`: tek anahtar, prev kopya, debounce, flush, kota hatası | PLT | A1-01 | Depo + testler |
| A1-03 | `storage/migrations.ts` iskeleti (v1) + test | PLT | A1-02 | Göç altyapısı |
| A1-04 | `storage/backup.ts`: dışa/içe aktarma, Zod doğrulama, önizleme verisi | PLT | A1-02 | Yedekleme + testler |
| A1-05 | PWA: manifest, ikonlar, precache, "yeni sürüm" bandı | PLT | — | Çevrimdışı açılış |
| A1-06 | `activity` kaydı (aktif gün, dakika) ve `lib/scoring.ts` iskeleti (seri, düzen) | PLT | A1-02 | Fonksiyonlar + testler |
| A1-07 | Ekran tanımları: Ana sayfa, Flight Deck iskeleti, Ayarlar | TAS | — | `docs/screens/home.md`, `flight-deck.md`, `settings.md` |
| A1-08 | i18n sağlayıcı, `useT`, dil kaydı | FE | — | Dil değişimi |
| A1-09 | Ana sayfa iskeleti (Daily Brief yeri boş, "Bugünkü plan" yer tutucu) | FE | A1-07 | Ekran |
| A1-10 | Flight Deck iskeleti: 6 kutucuk, veri yok durumları, seri/süre, mülakat tarihi alanı | FE | A1-06, A1-07 | Ekran |
| A1-11 | Ayarlar: dil, mülakat tarihi, yedek indir/geri yükle (önizleme + onay), verileri sıfırla (çift onay), Hakkında | FE | A1-04, A1-07 | Ekran |
| A1-12 | E2E: çevrimdışı açılış; yedek → temizle → geri yükle; geçersiz yedek | TEST | A1-05, A1-11 | Testler + `stage-1.md` |

**Bitti tanımı (tasarım dokümanı):** Site internetsiz açılıyor, yedek dosyası geri yüklenebiliyor.
Ek:
- [ ] Geçersiz yedek mevcut veriyi bozmuyor.
- [ ] Dil değişimi kalıcı.
- [ ] Depo bozulursa uygulama çökmüyor (prev'den veya temiz başlıyor).

**Onay kapısı:** Kaan telefonunda siteyi açar, ana ekrana ekler, uçak modunda tekrar açar; yedek indirip geri yükler.

---

## Aşama 2 — Soru Bankası Motoru

**Amaç:** Leitner sistemi ve iki konudan ilk 50 soru.
**Engelleyen açık kararlar:** AK-11, AK-16, AK-17, AK-26, AK-27, AK-28, AK-40.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A2-01 | İçerik planı: 2 konu × 25, tip dağılımı | ORK | AK-26 | `content-work/plans/rfw.md` |
| A2-02 | Kaynak paketleri (2 konu) + `sources.json` | ARŞ | A2-01 | `content-work/research/<konu>.md` |
| A2-03 | `lib/leitner.ts` + kapsamlı birim testleri (`06` §4) | PLT | — | Kütüphane |
| A2-04 | `lib/generators.ts` ilk üreticiler (AK-17) + testler; formül kaynakları yorumda | PLT | A2-02 | Üreticiler |
| A2-05 | Üretici formül ve aralık doğrulaması (3 elle örnek / üretici) | DK | A2-04 | `content-work/reviews/generators.md` |
| A2-06 | Ekran tanımları: RFW ana, soru, geri bildirim, özet | TAS | — | `docs/screens/rfw.md` |
| A2-07 | RFW ekranları ve 4 mod; soru tipleri bileşenleri (mcq, tf, calc, visual) | FE | A2-03, A2-06 | Özellik |
| A2-08 | Flight Deck: ısı haritası ve "bugün tekrar" bağlantısı | FE | A2-07 | Kutucuklar |
| A2-09 | Terim listesi ilk sürüm | YAZ | A2-02 | `content-work/terminology.md` |
| A2-10 | 50 soru yazımı (2 konu, ~4 parti) | YAZ | A2-02, A2-09 | `data/rfw/*.json` (draft) |
| A2-11 | 50 sorunun doğrulaması | DK | A2-10 | reviewed + notlar |
| A2-12 | Kaan'a örneklem: 5 soru + terim listesi | ORK | A2-11 | Onay isteği |
| A2-13 | E2E: oturum akışları, Leitner vade, yenileme devamı | TEST | A2-07 | `stage-2.md` |

**Bitti tanımı:**
- [ ] `06` kabul kriterleri AC-RFW-1…10 geçiyor (içerik hacmi hariç).
- [ ] 50 soru `approved`.
- [ ] Isı haritası ve "bugün tekrar" gerçek veriyle çalışıyor.

**Onay kapısı (tasarım dokümanı):** Kaan'ın onayı — örnek soruların seviyesi ve dili.

---

## Aşama 3 — İçerik Genişletme

**Amaç:** 300 teknik soru. Araştırmacı toplar, yazar yazar, kontrolcü doğrular. Her 50 soruda Kaan'a 5 örnek gösterilir.
**Engelleyen açık kararlar:** AK-39 (örneklem kuralı), AK-41 (kopya eşiği).

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A3-01 | İçerik planı: kalan 8 konu × 30 + ilk 2 konuya +5'er; konu sırası önceliğe göre | ORK | — | Plan |
| A3-02 | 8 konu kaynak paketi (öncelik sırasıyla, yazımın önünde) | ARŞ | A3-01 | Paketler |
| A3-03 | Yazım partileri (15'lik) | YAZ | A3-02 | Taslaklar |
| A3-04 | Doğrulama partileri | DK | A3-03 | reviewed |
| A3-05 | Her 50'de örneklem (≈5 kez) | ORK | A3-04 | Onaylar |
| A3-06 | Ek üreticiler (gerekirse) + doğrulama | PLT, DK | A3-02 | Üreticiler |
| A3-07 | `classic` soru işaretlemesi (konu başına ≥5) | YAZ | A3-03 | İşaretler |
| A3-08 | Görsel sorular için SVG/görseller (lisanslı) | TAS | A3-03 | `public/images/` |
| A3-09 | İçerik raporu ve dağılım kontrolü | ORK | A3-05 | Rapor |
| A3-10 | Gerileme testi | TEST | A3-05 | `stage-3.md` |

Akış paralel ve kayan çalışır: ARŞ bir konu önde, YAZ ortada, DK bir parti geride.

**Bitti tanımı:**
- [ ] 10 konu × ≥30 soru, hepsi `approved`, hepsi kaynaklı.
- [ ] Her konuda ≥5 `classic` soru.
- [ ] Tip ve zorluk dağılımı planla ±%10.
- [ ] Tüm örneklemler Kaan tarafından onaylı.

**Onay kapısı:** Son örneklem + içerik raporu.

---

## Aşama 4 — Mülakat Simülatörü

**Amaç:** 160 soru, STAR şablonu, sesli prova, hikaye bankası (`05`).
**Engelleyen açık kararlar:** AK-12, AK-15, AK-22, AK-23, AK-24, AK-25.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A4-01 | İçerik planı: bölüm başına adet, zorluk, STAR, hikaye etiketleri | ORK | — | Plan |
| A4-02 | Kaynak paketleri: teknik (RFW paketleri yeniden kullanılır), İngilizce (ICAO dil yeterliliği), CRM, mülakat süreci (kamuya açık bilgi) | ARŞ | A4-01 | Paketler |
| A4-03 | Ekran tanımları (5 ekran) | TAS | — | `docs/screens/checkride.md` |
| A4-04 | Oturum motoru: mod seçimi, soru seçimi, bölüm süreleri, devam ettirme | PLT | — | `lib/checkride.ts` + testler |
| A4-05 | Ses kaydı servisi (MediaRecorder sarmalayıcı, izin reddi, süre) | PLT | — | `lib/recorder.ts` |
| A4-06 | Checkride ekranları, STAR alanları, değerlendirme, puan, tur raporu | FE | A4-03, A4-04 | Özellik |
| A4-07 | Hikaye bankası ekranları ve soru eşleşmesi | FE | A4-03 | Özellik |
| A4-08 | 160 soru yazımı | YAZ | A4-02 | Taslaklar |
| A4-09 | Doğrulama | DK | A4-08 | reviewed |
| A4-10 | Örneklemler (her 50) | ORK | A4-09 | Onaylar |
| A4-11 | Flight Deck mülakat bileşeni bağlantısı | FE | A4-06 | Kutucuk |
| A4-12 | E2E: AC-CR-1…12 (sekme değişimi saat kontrolü, mikrofon reddi) | TEST | A4-06 | `stage-4.md` |

**Bitti tanımı:**
- [ ] AC-CR-1…12 geçiyor.
- [ ] 160 soru `approved` (60/40/30/30).
- [ ] Hikaye bankası boş halde, ajanlarca uydurulmuş hikaye yok.

**Onay kapısı:** Kaan telefonda bir hızlı tur yapar (mikrofon izni ver/reddet), hikaye bankasına bir hikaye ekler, örnekleri onaylar.

---

## Aşama 5 — Günün Bilgisi

**Amaç:** 90 kart ve mini testler (`07`).
**Engelleyen açık kararlar:** AK-18, AK-19, AK-29, AK-30, AK-31.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A5-01 | Tema takvimi ve kart planı (tema × adet, bağlı soru eşlemesi) | ORK | AK-19 | Plan |
| A5-02 | Eksik bağlı sorular için RFW soru talebi (varsa) | ORK → YAZ/DK | A5-01 | Ek RFW soruları |
| A5-03 | Kart seçim algoritması + 90+ günlük simülasyon testi | PLT | — | `lib/dailyBrief.ts` |
| A5-04 | Seri tanımının son hali (AK-31) | PLT | — | `scoring.ts` güncel |
| A5-05 | Ekran tanımları | TAS | — | `docs/screens/daily-brief.md` |
| A5-06 | Ana sayfa kartı, mini test, sonuç, arşiv | FE | A5-03, A5-05 | Özellik |
| A5-07 | Kaynak paketleri (RFW paketlerinden yararlanılır) | ARŞ | A5-01 | Paketler |
| A5-08 | 90 kart yazımı | YAZ | A5-07 | Taslaklar |
| A5-09 | Doğrulama | DK | A5-08 | reviewed |
| A5-10 | Örneklemler (2 kez) | ORK | A5-09 | Onaylar |
| A5-11 | E2E: AC-DB-1…9 | TEST | A5-06 | `stage-5.md` |

**Bitti tanımı:** AC-DB-1…9 geçiyor; 90 kart `approved`, her biri 3 bağlı soruyla.
**Onay kapısı:** Kaan ana sayfayı birkaç gün kullanır (veya saat değiştirilmiş test sürümüyle bakar), örnek kartları onaylar.

---

## Aşama 6 — CRM Vaka Odası

**Amaç:** 10 vaka (`08`).
**Engelleyen açık kararlar:** AK-32, AK-33, AK-34.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A6-01 | Vaka listesi onayı: her aday için resmi rapor erişimi kontrolü | ARŞ → ORK | — | Onaylı liste |
| A6-02 | Vaka başına rapor okuma paketi (zaman çizelgesi, bulgular, öneriler, karar noktası adayları — kendi cümlelerle) | ARŞ | A6-01 | 10 paket |
| A6-03 | Ekran tanımları | TAS | — | `docs/screens/black-box.md` |
| A6-04 | Vaka akışı ekranları, filtre, 1 dakika (sayaç + kayıt yeniden kullanımı) | FE | A6-03 | Özellik |
| A6-05 | 10 vaka yazımı | YAZ | A6-02 | Taslaklar |
| A6-06 | Doğrulama (rapora karşı, ton, telif) | DK | A6-05 | reviewed |
| A6-07 | Her vaka Kaan'a gösterilir | ORK | A6-06 | Onaylar |
| A6-08 | Flight Deck CRM bileşeni bağlantısı | FE | A6-04 | Kutucuk |
| A6-09 | E2E: AC-BB-1…9 | TEST | A6-04 | `stage-6.md` |

**Bitti tanımı:** AC-BB-1…9 geçiyor; 10 vaka `approved`, her biri rapora bağlı.
**Onay kapısı:** Kaan en az iki vakayı baştan sona yapar, listeyi onaylar.

---

## Aşama 7 — Cila ve v1.0

**Amaç:** Mobil test, erişilebilirlik, hız ve sürüm notu. Ek olarak Flight Deck'in tamamlanması (skor, günlük plan) — tasarım dokümanında ayrı aşaması olmadığı için buraya konuldu (öneri, AK-43).
**Engelleyen açık kararlar:** AK-10, AK-35, AK-36.

| Id | Görev | Sahip | Bağımlı | Çıktı |
|---|---|---|---|---|
| A7-01 | Skor formülü ve günlük plan (`09` §3, §5) | PLT | — | `scoring.ts`, `plan.ts` |
| A7-02 | Flight Deck son hali + ana sayfa "Bugünkü plan" | FE | A7-01 | Özellik |
| A7-03 | Gerçek cihaz testleri (Kaan'ın telefonu + bir Android + bir iOS tarayıcı) | TEST | — | Rapor |
| A7-04 | Erişilebilirlik denetimi (Lighthouse + klavye + ekran okuyucu örnek akış) | TEST, TAS | — | Bulgular |
| A7-05 | Performans: paket boyutu, lazy yükleme, Lighthouse mobil | PLT | — | Rapor + düzeltmeler |
| A7-06 | Bulgu düzeltmeleri | FE, PLT | A7-03…05 | PR'lar |
| A7-07 | İçerik güncellik ve bağlantı kontrolü (tüm `sources.json` URL'leri) | ARŞ, DK | — | Rapor |
| A7-08 | Tam gerileme: tüm AC'ler | TEST | A7-06 | `stage-7.md` |
| A7-09 | Sürüm notu (TR/EN), README, `v1.0.0` etiketi | ORK, YAZ | A7-08 | `CHANGELOG.md`, GitHub Release taslağı |

**Bitti tanımı:**
- [ ] Tüm modül AC'leri ve AC-FD-1…8 geçiyor.
- [ ] Lighthouse mobil eşikleri (AK-10) karşılanıyor.
- [ ] Kırık kaynak bağlantısı yok.
- [ ] Sürüm notu hazır.

**Onay kapısı:** Kaan v1.0 yayınını onaylar. GitHub Release yayımlama Kaan'ın onayıyla yapılır.

---

## Tahmini iş yükü (göreli)

Ajan çalışma hızı belirsiz olduğundan takvim süresi verilmez. Göreli büyüklük (S/M/L/XL):

| Aşama | Kod | İçerik | Toplam |
|---|---|---|---|
| 0 | M | S | M |
| 1 | L | S | L |
| 2 | L | M | L |
| 3 | S | XL | XL |
| 4 | L | L | XL |
| 5 | M | L | L |
| 6 | M | L | L |
| 7 | M | S | M |
