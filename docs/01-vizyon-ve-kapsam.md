# 01 — Vizyon ve Kapsam

## 1. Amaç

PilotPrep, pilotaj öğrencisinin **havayolu iş mülakatlarına** hazırlanmasına ve **genel pilot bilgisini** her gün az ama düzenli çalışarak geliştirmesine yardım eden, telefonda rahat kullanılan, internetsiz de çalışan statik bir web sitesidir.

Tek cümle: *Her gün 20 dakikada mülakata biraz daha hazır.*

## 2. Hedef kullanıcı

| Özellik | Değer |
|---|---|
| Birincil kullanıcı | Kaan: pilotaj öğrencisi, DA20/DA40/DA42 deneyimi, IFR/VFR |
| Hedef havayolları | THY, Pegasus, SunExpress |
| Mülakat tarihi | Belirli değil (site tarih girilmeden de çalışır; tarih isteğe bağlı) |
| Dil | Türkçe ve İngilizce içerik |
| Cihaz | Öncelikle telefon, tek elle kullanım; masaüstü de desteklenir |
| Bağlantı | Uçuş günü internet olmayabilir → çevrimdışı çalışma zorunlu |

İkincil kullanıcı (ileride): siteyi kullanan diğer pilot adayları. v1 bunlar için ayrıca bir şey yapmaz ama içerik kişisel veri içermez, böylece paylaşılabilir.

## 3. Ürün ilkeleri

1. **Önce telefon.** Her ekran 360 px genişlikte tek elle kullanılabilir.
2. **Sıfır sunucu.** GitHub Pages'te statik dosyalar. Hesap yok, giriş yok, takip yok.
3. **Veri kullanıcıda.** İlerleme `localStorage`da; JSON olarak dışa/içe aktarılır.
4. **Kaynaklı içerik.** Her teknik bilgi bir kaynağa bağlanır. Kaynaksız içerik yayına girmez.
5. **Kısa oturumlar.** Her modül 5–15 dakikalık oturumlara göre tasarlanır.
6. **Dürüst ölçüm.** Skorlar gerçek kullanım verisinden hesaplanır, şişirilmez.

## 4. v1 kapsamı (bu sürümde yapılacaklar)

### 4.1 Modüller

| # | Modül | Kısa tanım | v1 içerik hedefi | Detay |
|---|---|---|---|---|
| 1 | **Checkride** | Mülakat simülatörü: hızlı tur, tam simülasyon, zayıf konu turu; STAR, sesli prova, hikaye bankası | 160 soru (Teknik 60, İK ve kişilik 40, İngilizce 30, CRM ve durumsal 30) | `05` |
| 2 | **Ready for what?** | Teknik soru bankası, EASA ATPL konuları, Leitner tekrar | ~300 soru (10 konu × 30) | `06` |
| 3 | **Daily Brief** | Günün kavram kartı + 3 soruluk mini test | 90 kart (3 aylık döngü) | `07` |
| 4 | **Black Box** | Resmi kaza raporlarından CRM vaka odası | 10 vaka | `08` |
| 5 | **Flight Deck** | Hazırlık panosu: skor, ısı haritası, seri, günlük plan, yedekleme | İçerik yok, hesaplama | `09` |

> Not: Kaynak tasarım dokümanında Flight Deck "6." başlığıyla numaralanmıştır; 5 numaralı bir modül yoktur. Bu sette modüller 1–5 olarak sıralandı, içerik değişmedi.

### 4.2 Ortak altyapı

- Vite + React + TypeScript, hash tabanlı yönlendirme
- `/data` altında JSON içerik, derleme sırasında şema doğrulaması
- `localStorage` ilerleme kaydı, sürümlü şema, dışa/içe aktarma
- PWA: çevrimdışı açılış, ana ekrana ekleme
- TR/EN arayüz ve içerik
- GitHub Actions ile her `main` push'unda GitHub Pages'e otomatik yayın
- Mobil öncelikli tasarım dili

### 4.3 v1'de olmayanlar (kapsam dışı)

| Kapsam dışı | Neden | Nerede |
|---|---|---|
| Sunucu, veritabanı, kullanıcı hesabı | Statik site kararı | — |
| Cihazlar arası otomatik senkron | Sunucu yok; manuel yedekleme var | `14` (Gist senkronu) |
| AI geri bildirimi | API anahtarı ve maliyet; v1 sade | `14` |
| Video kaydı, konuşma analizi | v1 sesli prova ile sınırlı | `14` |
| Havayoluna özel soru setleri | Önce genel set; sonra havayolu profilleri | `14` |
| Bildirimler | Tarayıcı izin karmaşası | `14` |
| Karanlık mod | Tasarım işi v1 sonrası | `14` (tasarımcı token'ları buna hazır kurar) |
| Analitik, çerez, reklam | Gizlilik ilkesi | Hiçbir zaman (aksi Kaan kararı olmadıkça) |
| Ticari soru bankalarından alıntı | Telif | Hiçbir zaman |

## 5. Başarı ölçütleri (v1.0 çıkışında)

| Ölçüt | Hedef | Nasıl ölçülür |
|---|---|---|
| İçerik hacmi | 160 + ~300 + 90 + 10 öğe, hepsi `approved` | Derleme betiği sayım raporu |
| Kaynak kapsaması | Teknik soruların, kartların ve vakaların %100'ünde kaynak | Şema doğrulama |
| Çevrimdışı | İlk ziyaretten sonra uçak modunda tüm modüller açılır | `12` E2E testi + elle test |
| Performans | Orta seviye telefonda ilk açılış hızlı (hedef: Lighthouse Performance ≥ 90) | Lighthouse (mobil) |
| Erişilebilirlik | Lighthouse Accessibility ≥ 95, klavye ile tüm akışlar | Lighthouse + elle test |
| Veri güvenliği | Yedek dosyası başka cihazda geri yüklenince tüm ilerleme aynen gelir | `12` test senaryosu |
| Kullanım | Kaan'ın 14 gün boyunca günlük kullanımı (öznel değerlendirme) | Aşama 7 sonrası Kaan geri bildirimi |

Lighthouse eşikleri bir öneridir; Aşama 7'de Kaan onaylar (bkz. `15` AK-10).

## 6. Varsayımlar ve kısıtlar

- Hedef kullanıcı tek kişi; içerik herkese açık repoda yayınlanabilir (repo görünürlüğü: `15` AK-02).
- GitHub Pages ücretsiz planı, özel repo ile Pages için ücretli plan gerekebilir — repo herkese açık olacaksa sorun yok. Bu, AK-02 kararına bağlı.
- Mülakat soruları hakkında havayollarının resmi bir soru listesi yayımladığı varsayılmaz. Mülakat soruları kamuya açık genel bilgi, aday deneyimleri ve teknik müfredattan **kendi cümlelerimizle** üretilir ve "örnek soru" olarak sunulur; "THY'de kesin bu soruluyor" gibi iddia edilmez.
- Teknik içerik EASA ATPL müfredat başlıklarına göre düzenlenir; resmi sınav sorusu değildir, bu sitede açıkça belirtilir.

## 7. Yasal ve etik notlar (sitede gösterilecek)

Sitenin "Hakkında" sayfasında şu üç not bulunur (metin yazar tarafından TR/EN yazılır, Kaan onaylar):

1. Bu site resmi eğitim materyali değildir; onaylı eğitim kaynaklarının yerine geçmez.
2. Sorular resmi sınav sorusu değildir; EASA ATPL konu başlıklarına göre bağımsız yazılmıştır.
3. Kaza vakaları resmi inceleme raporlarına dayanır, özetler kendi cümlelerimizledir, her vaka orijinal rapora bağlanır.
