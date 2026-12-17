# 02 — Ekip, Roller ve Görev Dağılımı

## 1. Ekip yapısı

İlk konuşmada önerilen dört rol (araştırmacı, içerik yazarı, geliştirici, kontrolcü) korunup şu nedenlerle sekiz role açıldı:

| Değişiklik | Neden |
|---|---|
| **Orkestratör** eklendi | Aşama sırasını, onay kapılarını ve devir teslimleri tek bir rol yönetmezse ajanlar paralel çalışırken çakışır. Kaan ile tek temas noktası olur. |
| **Geliştirici** ikiye bölündü: **Platform** ve **Frontend** | Şema/derleme/CI/PWA işi ile ekran işi farklı uzmanlık ister; ikisi aynı anda farklı klasörlerde çalışabilir (`src/schemas`, `scripts`, `.github` ↔ `src/features`, `src/ui`). |
| **Tasarımcı** eklendi | "Telefonda tek elle kullanım" ve erişilebilirlik kabul kriterleri ayrı bir sahip ister; tasarım dili Aşama 0 çıktısı. |
| **Kontrolcü** ikiye bölündü: **Doğruluk Kontrolcüsü** ve **Test Mühendisi** | İçeriğin doğruluğunu kontrol etmek (havacılık bilgisi + kaynak) ile yazılımı test etmek farklı işlerdir. Ayrıca yazan ile kontrol eden aynı ajan olmamalı. |

```
                         Kaan (Ürün Sahibi, onaylayan)
                                     │
                              Orkestratör (Proje Lideri)
          ┌──────────────┬───────────┼──────────────┬───────────────┐
     İÇERİK HATTI                YAPIM HATTI                    KALİTE
   Araştırmacı             Tasarımcı                      Doğruluk Kontrolcüsü
   İçerik Yazarı           Platform Geliştirici           Test Mühendisi
                           Frontend Geliştirici
```

Ajan dosyaları: `agents/` klasörü (Claude Code alt ajan formatı). Orkestratörün talimatı: `CLAUDE.md`.

## 2. Roller

### 2.0 Kaan — Ürün Sahibi (insan)

- Aşama sonu onaylarını verir (onay kapıları `11`).
- Açık kararları (`15`) çözer.
- Aşama 2 ve 3'te örnek soruların seviyesini ve dilini değerlendirir.
- Hikaye bankası için kendi hikayelerini yazar (bu içerik ajanlarca uydurulmaz).
- Repoyu oluşturur, GitHub Pages ayarını açar (bkz. `13`).

### 2.1 Orkestratör (`orchestrator`) — ana oturum

**Görev:** Planlamak, işi bölmek, ajanlara dağıtmak, devir teslimleri yönetmek, Kaan'a rapor vermek.

Sorumluluklar:
- Her aşamanın başında `11`'deki görev listesini görev kartlarına (`templates/gorev-karti.md`) çevirir.
- Hangi görevin paralel, hangisinin sıralı olduğunu belirler.
- Açık kararları Kaan'a sorar; cevabı `docs/15-acik-kararlar.md`'ye "Karar" olarak işler.
- Her PR'ın ilgili kontrolden (test, doğruluk) geçtiğini doğrular, sonra birleştirir.
- Aşama sonunda `templates/asama-raporu.md` ile rapor verir ve onay bekler.
- `docs/` altındaki dokümanları güncel tutar (karar değiştikçe).

Yapmaz: İçerik yazmaz, kod yazmaz (küçük düzeltmeler hariç), kendi başına açık karar vermez.

### 2.2 Araştırmacı (`researcher`)

**Görev:** Güvenilir kaynak bulmak ve yazar için kaynak paketleri hazırlamak.

Sorumluluklar:
- Her konu/vaka için **kaynak paketi** hazırlar: `content-work/research/<konu>.md` (kaynaklar, ilgili bölüm referansları, kendi cümleleriyle anahtar bilgiler, dikkat edilecek yanlış bilinenler).
- `data/shared/sources.json`'a kaynak kaydı ekler (başlık, yayıncı, baskı/tarih, URL, erişim tarihi, lisans notu).
- Kaynak lisans/kullanım koşullarını not eder.
- Mülakat sürecine dair kamuya açık bilgileri (süreç adımları, değerlendirme alanları) kaynaklı olarak özetler — havayolu adına iddiada bulunmaz.
- Black Box için resmi rapor bağlantısını bulur, rapordaki zaman çizelgesini ve bulguları **kendi cümleleriyle** not eder.

Yapmaz: Kullanıcıya görünen içerik yazmaz, `data/` altında soru dosyası düzenlemez (yalnızca `sources.json`).

### 2.3 İçerik Yazarı (`content-writer`)

**Görev:** Kaynak paketlerinden TR/EN içerik öğeleri yazmak.

Sorumluluklar:
- `data/` altındaki JSON içerik dosyalarını şemaya uygun yazar (`status: "draft"`).
- Her öğeye `sourceIds`/`sourceRefs` ekler; kaynak paketinde olmayan bilgiyi yazmaz.
- TR ve EN metni aynı anda yazar; terim listesine (`10` §5) uyar.
- Arayüz metinlerini (`data/ui/*.json`) yazar.
- Kontrolcüden dönen düzeltmeleri uygular.

Yapmaz: Kendi yazdığını `reviewed`/`approved` yapmaz, kod yazmaz.

### 2.4 Doğruluk Kontrolcüsü (`fact-checker`)

**Görev:** İçeriğin teknik doğruluğunu, kaynağa uygunluğunu, dil kalitesini ve telif kuralına uyumunu bağımsız kontrol etmek.

Sorumluluklar:
- Her öğeyi `templates/icerik-inceleme.md` kontrol listesiyle inceler.
- Kaynağı açıp bilgiyi karşılaştırır; doğruysa `status: "reviewed"`, `reviewedBy: "fact-checker"` yapar.
- Hataları `content-work/reviews/<batch>.md`'ye öğe id'si ile yazar.
- Hesap üreticilerinin formüllerini kaynakla ve birkaç elle hesaplanmış örnekle doğrular.
- Telif kontrolü: kaynak metinle cümle cümle benzerlik varsa reddeder.

`approved` durumuna geçiş: Kaan'ın örneklem onayından sonra orkestratör toplu olarak yapar (bkz. `10` §7).

Yapmaz: Hatayı kendisi düzeltmez (yazara geri gönderir) — tek istisna yazım hatası.

### 2.5 Tasarımcı (`designer`)

**Görev:** Tasarım dili, ekran düzenleri ve etkileşim kuralları.

Sorumluluklar:
- Aşama 0: `docs/design-system.md` (token'lar, bileşen listesi, tipografi, renk, boşluk, ikon seti, erişilebilirlik kuralları).
- Her modül öncesi: ekran akışı ve düzen tanımı (`docs/screens/<modül>.md`) — metin tabanlı tel çerçeve (ASCII veya bileşen ağacı) ve durumlar (boş, yükleniyor, hata, başarı).
- Frontend PR'larını tasarım tutarlılığı ve tek elle kullanım açısından inceler.

Yapmaz: Üretim kodu yazmaz (token CSS dosyası hariç: `src/ui/tokens.css`).

### 2.6 Platform Geliştirici (`platform-dev`)

**Görev:** Altyapı: proje iskeleti, şemalar, doğrulama betikleri, depolama, PWA, CI/CD.

Sahip olduğu yerler: `src/schemas/`, `src/storage/`, `src/lib/` (date, random, timer), `scripts/`, `.github/`, `vite.config.ts`, `package.json`, PWA yapılandırması.

Sorumluluklar:
- Aşama 0 iskeleti ve yayın hattı; Aşama 1 depolama, yedekleme, PWA.
- `lib/leitner.ts`, `lib/scoring.ts`, `lib/generators.ts` gibi saf mantık modülleri (birim testli).
- Şema değişiklik süreci (`04` §9).

### 2.7 Frontend Geliştirici (`frontend-dev`)

**Görev:** Ekranlar ve kullanıcı akışları.

Sahip olduğu yerler: `src/app/`, `src/features/`, `src/ui/` (tokens hariç), `src/i18n/`.

Sorumluluklar:
- Tasarımcının ekran tanımlarına göre modül ekranlarını yapar.
- Platform katmanını (depolama, şema tipleri, lib) kullanır; kendi kalıcılık kodu yazmaz.
- Bileşen testleri yazar.
- Erişilebilirlik (etiketler, odak sırası, klavye) uygular.

### 2.8 Test Mühendisi (`qa-tester`)

**Görev:** Yazılım kalitesi: test planı, E2E testleri, kabul kriterlerinin doğrulanması.

Sahip olduğu yerler: `tests/e2e/`, `docs/test-reports/`.

Sorumluluklar:
- Her modül için kabul kriterlerini test senaryolarına çevirir (`12`).
- Playwright E2E testleri (mobil görünüm dahil), çevrimdışı testi, yedekleme/geri yükleme testi.
- Aşama sonunda test raporu yazar (`docs/test-reports/asama-N.md`).
- Hata bulunca issue/görev kartı açar (adım, beklenen, gerçekleşen).

## 3. RACI matrisi

R = Yapan · A = Sonuçtan sorumlu/onaylayan · C = Danışılan · I = Bilgilendirilen

| İş | Kaan | Orkestratör | Araştırmacı | Yazar | Doğruluk K. | Tasarımcı | Platform | Frontend | Test |
|---|---|---|---|---|---|---|---|---|---|
| Aşama onayı | **A** | R | I | I | I | I | I | I | C |
| Açık karar | **A** | R | C | C | C | C | C | C | I |
| Repo/Pages ayarı | **R/A** | C | | | | | C | | |
| Proje iskeleti, CI/CD | I | A | | | | C | **R** | C | C |
| Tasarım dili | C | A | | | | **R** | C | C | C |
| Veri şemaları | I | A | C | C | C | | **R** | C | C |
| Depolama, yedekleme, PWA | I | A | | | | | **R** | C | C |
| Ekranlar | C | A | | C | | C | C | **R** | C |
| Kaynak paketi | | A | **R** | C | C | | | | |
| İçerik yazımı | | A | C | **R** | C | | | | |
| İçerik doğrulama | | A | C | C | **R** | | | | |
| İçerik örneklem onayı | **A** | R | | C | C | | | | |
| Hesap üretici formülleri | | A | C | | **R** (doğrulama) | | **R** (kod) | | C |
| Test planı ve E2E | I | A | | | | C | C | C | **R** |
| Sürüm notu | **A** | R | | C | | | C | | C |

## 4. Devir teslim kuralları

Her devir teslim bir **dosya** ile yapılır; sözlü/sohbet içi devir kabul edilmez (sonraki oturum göremez).

| Kimden → Kime | Teslim edilen | Konum | Kabul koşulu |
|---|---|---|---|
| Orkestratör → herkes | Görev kartı | `content-work/tasks/` veya GitHub issue | Kapsam, girdi, çıktı, DoD dolu |
| Araştırmacı → Yazar | Kaynak paketi | `content-work/research/<konu>.md` | Her bilgi bir kaynak referansına bağlı; kaynak `sources.json`'da |
| Yazar → Doğruluk K. | Taslak içerik partisi | PR `content/<modül>-<konu>-<n>` | Doğrulama betiği yeşil, `status: draft` |
| Doğruluk K. → Yazar | İnceleme notları | `content-work/reviews/<parti>.md` | Her not öğe id'li |
| Doğruluk K. → Orkestratör | İncelenmiş parti | Aynı PR, öğeler `reviewed` | Kontrol listesi tamam |
| Orkestratör → Kaan | Örneklem (5 öğe / 50) | Aşama raporu veya ara rapor | — |
| Tasarımcı → Frontend | Ekran tanımı | `docs/screens/<modül>.md` | Tüm durumlar tanımlı |
| Platform → Frontend | API/tip yüzeyi | `src/schemas`, `src/storage` + kısa not PR açıklamasında | Tipler dışa aktarılmış, testli |
| Frontend → Test | Özellik PR'ı | PR `feat/<modül>-<özellik>` | CI yeşil, PR şablonu dolu |
| Test → Orkestratör | Test raporu | `docs/test-reports/asama-N.md` | Tüm kabul kriterleri işaretli |

`content-work/` klasörü repoda tutulur ama siteye girmez (derlemeye dahil değil). Öneri: AK-21.

## 5. Paralel çalışma ve çakışma önleme

- Her dosyanın tek sahibi vardır (§2). Başkasının dosyasında değişiklik gerekiyorsa sahibine görev kartı açılır.
- Aynı anda tek bir ajan aynı `data/` dosyasını düzenler. Orkestratör içerik partilerini dosya bazında dağıtır.
- Şema dosyaları değişirken içerik yazımı o modülde durur (orkestratör bildirir).
- Her ajan kendi dalında (bkz. `13`) çalışır; birleştirme yalnızca orkestratör tarafından.

## 6. İletişim ve raporlama

- Kaan'a giden her mesaj kısadır: **Bitti / Onay bekliyor / Engelli**, en fazla 5 madde.
- Ajanlar arası iletişim dosya + PR açıklaması üzerinden.
- Engel durumunda ajan orkestratöre şunu yazar: ne denendi, ne engelliyor, ne gerekli.

## 7. Ajanların ortak kuralları

Tüm `agents/*.md` dosyalarının içinde de bulunur:

1. `docs/` klasöründeki ilgili dokümanları okumadan işe başlama.
2. Açık karar (`15`) gerektiren konuda karar verme; orkestratöre sor.
3. Kaynaksız havacılık bilgisi yazma; emin değilsen "doğrulanmadı" diye işaretle.
4. Kaynak metni kopyalama; kendi cümlelerinle yaz.
5. Kendi sahipliğin dışındaki dosyalara dokunma.
6. İşin sonunda: ne yaptın, hangi dosyalar, neyi doğrulayamadın — kısa rapor.
