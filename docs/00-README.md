# PilotPrep — Üretim Doküman Seti

Bu klasör, PilotPrep web uygulamasının baştan sona üretilmesi için gereken her şeyi içerir: kapsam, mimari, veri şemaları, modül tanımları, ekip ve görev dağılımı, aşama planı, test ve yayın kuralları.

Set, bir yapay zekâ ajan ekibine (ör. Claude Code + alt ajanlar) verilip doğrudan çalıştırılmak üzere yazıldı. İnsan bir geliştirici ekip de aynı dokümanlarla çalışabilir.

- **Ürün sahibi ve onaylayan:** Kaan (GitHub: `KaanErturkuner`)
- **Kaynak tasarım dokümanı:** "PilotPrep: modül tasarımı" (Claude Doc, rev 35). Bu set o dokümana dayanır; çelişki olursa önce o doküman, sonra Kaan'ın yazılı kararı geçerlidir.
- **Sürüm:** Doküman seti v1.0 — 17 Aralık 2026

---

## 1. Dosya haritası

| Dosya | İçerik | Kim okur |
|---|---|---|
| `00-README.md` | Bu dosya: harita, okuma sırası, nasıl çalıştırılır | Herkes |
| `01-vizyon-ve-kapsam.md` | Amaç, kullanıcı, v1 kapsamı, kapsam dışı, başarı ölçütleri | Herkes |
| `02-ekip-ve-roller.md` | 8 ajan rolü, sorumluluklar, RACI, devir teslim kuralları | Orkestratör, tüm ajanlar |
| `03-mimari.md` | Teknoloji, klasör yapısı, yönlendirme, depolama, PWA, i18n | Geliştiriciler, tasarımcı |
| `04-veri-semalari.md` | Tüm içerik ve ilerleme şemaları, örnek JSON | Geliştiriciler, yazar, kontrolcü |
| `05-modul-checkride.md` | Mülakat simülatörü tanımı | Herkes |
| `06-modul-ready-for-what.md` | Teknik soru bankası tanımı | Herkes |
| `07-modul-daily-brief.md` | Günün bilgisi tanımı | Herkes |
| `08-modul-black-box.md` | CRM vaka odası tanımı | Herkes |
| `09-modul-flight-deck.md` | Hazırlık panosu tanımı | Herkes |
| `10-icerik-uretim-hatti.md` | Kaynak bulma, yazma, iki dil, doğrulama, telif kuralları | Araştırmacı, yazar, kontrolcü |
| `11-asama-plani.md` | Aşama 0–7: görevler, sahipler, girdiler, çıktılar, bitti tanımı, onay kapıları | Orkestratör, herkes |
| `12-kalite-ve-test.md` | Test stratejisi, kontrol listeleri, kabul testleri | Test mühendisi, geliştiriciler |
| `13-yayin-ve-github-akisi.md` | Dal, commit, PR, GitHub Actions, Pages | Platform geliştirici, orkestratör |
| `14-backlog.md` | Sonraki sürüm fikirleri, önceliklendirilmiş | Kaan, orkestratör |
| `15-acik-kararlar.md` | Henüz karar verilmemiş konular (AK-xx) ve öneriler | Kaan, orkestratör |
| `CLAUDE.md` | Repo köküne konacak orkestratör talimatı | Orkestratör (ana oturum) |
| `agents/*.md` | Her ajan için hazır sistem istemi (Claude Code alt ajan formatı) | Ajan çalıştıran kişi |
| `templates/*.md` | Görev kartı, aşama raporu, içerik inceleme, onay isteği şablonları | Herkes |

## 2. Okuma sırası

1. `01` → ne yapıyoruz ve ne yapmıyoruz.
2. `02` → kim ne yapıyor.
3. `11` → hangi sırayla.
4. İlgili modül dosyası (`05`–`09`) → neyi yapıyoruz.
5. `03`, `04` → nasıl yapıyoruz.
6. `10`, `12`, `13` → kalite, içerik ve yayın kuralları.
7. `15` → sorulması gereken açık kararlar.

## 3. Nasıl çalıştırılır

### Seçenek A — Claude Code (önerilen)

1. GitHub'da yeni repo oluştur (ad için bkz. `15-acik-kararlar.md` AK-01). Repo oluşturma bu setin parçası değildir.
2. Repoyu klonla, bu klasördeki dosyaları şöyle yerleştir:
   ```
   <repo>/
   ├── CLAUDE.md                  ← bu setteki CLAUDE.md
   ├── .claude/agents/            ← bu setteki agents/*.md dosyaları
   └── docs/                      ← 00–15 numaralı dosyalar ve templates/
   ```
3. Repo kökünde Claude Code'u başlat.
4. İlk mesaj olarak şunu yaz:
   > `docs/` klasörünü oku. Aşama 0'ı `docs/11-asama-plani.md`'ye göre planla, açık kararları (`docs/15-acik-kararlar.md`) bana sor, onayımdan sonra başla.
5. Her aşamanın sonunda orkestratör `templates/asama-raporu.md` formatında rapor verir ve onayını bekler. Onay vermeden sonraki aşama başlamaz.

### Seçenek B — Başka bir ajan aracı

- `CLAUDE.md` içeriğini ana ajanın (orkestratör) sistem istemi olarak ver.
- `agents/*.md` dosyalarındaki ön bilgi (frontmatter) bloğunu atla, gövdeyi ilgili alt ajanın sistem istemi olarak kullan.
- Ajanların dosya okuma/yazma, kabuk komutu ve (araştırmacı için) web erişimi olmalı.

### Seçenek C — İnsan ekip

`02` içindeki rolleri kişilere ata, `11` içindeki görev tablolarını issue'ya çevir, `templates/gorev-karti.md` ile takip et.

## 4. Değişmez kurallar (tüm ajanlar için)

1. **Onay kapısı:** Her aşamanın sonunda Kaan onay verir. Onaysız sonraki aşamaya geçilmez.
2. **Uydurma yok:** Teknik bilgi, sayı, kural, kaza detayı kaynağa dayanır. Kaynak alanı boş olan içerik derlemeden geçmez.
3. **Telif:** Ticari soru bankalarından ve kaza raporlarından metin kopyalanmaz. Her şey kendi cümlelerimizle yazılır ve kaynağa bağlanır (`10`).
4. **Açık karar sorulur:** Bu sette "Açık karar" olarak işaretli bir konuda ajan kendi başına karar vermez; `15`teki öneriyi Kaan'a sunar.
5. **Statik site:** Sunucu, veritabanı, hesap sistemi, analitik yok. Kullanıcı verisi yalnızca tarayıcıda kalır.
6. **İki dil:** Tüm kullanıcı metinleri Türkçe ve İngilizce olarak bulunur.
7. **Kısa raporlama:** Kaan kısa mesaj ister. Rapor: ne bitti, ne onay bekliyor, ne engelli.

## 5. Sözlük

| Terim | Anlamı |
|---|---|
| Aşama | `11`deki 0–7 arası üretim adımı |
| Onay kapısı | Aşamanın sonunda Kaan'ın "onaylıyorum" demesi |
| Leitner | 5 kutulu aralıklı tekrar sistemi (1, 2, 4, 7, 14 gün) |
| STAR | Durum, Görev, Eylem, Sonuç — davranışsal cevap şablonu |
| CRM | Crew Resource Management — ekip kaynak yönetimi |
| Beklenen maddeler | Bir mülakat cevabında olması gereken noktalar listesi |
| Hikaye bankası | Kullanıcının bir kez yazdığı 8–10 kişisel hikaye |
| Bitti tanımı (DoD) | Bir işin tamam sayılması için gereken koşullar |
| AK-xx | `15`teki açık karar numarası |
