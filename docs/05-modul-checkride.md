# 05 — Modül 1: Checkride (Mülakat Simülatörü)

Rota: `#/checkride` · Üretim aşaması: **Aşama 4** · Ekran sahibi: Frontend · Mantık: Platform (`timer`, `random`) · İçerik: Yazar + Doğruluk K.

## 1. Amaç

Kaan'ın gerçek bir havayolu mülakatına benzer koşullarda, süre baskısı altında cevap verme pratiği yapması; cevaplarını "iyi cevapta olması gerekenler" listesiyle kendisinin puanlaması ve zayıf alanlarını görmesi.

## 2. Bölümler

| Bölüm | Kod | İçerik | v1 hedef |
|---|---|---|---|
| Teknik | `technical` | Mülakatta sözlü sorulan teknik sorular (ör. "Stall nedir, nasıl kurtarırsın?") | 60 |
| İK ve kişilik | `hr` | Motivasyon, kişilik, davranışsal (STAR) sorular | 40 |
| İngilizce | `english` | İngilizce sorulan genel ve havacılık soruları | 30 |
| CRM ve durumsal | `crm` | "Kaptan hata yaparsa ne yaparsın?" türü durumsal sorular | 30 |
| **Toplam** | | | **160** |

Dağılım önerisi (her bölüm içinde): zorluk 1/2/3 ≈ %30/%50/%20 — yazar uygular, kontrolcü kontrol eder.

## 3. Modlar

| Mod | Tanım | Kurallar |
|---|---|---|
| Hızlı tur (`quick`) | 5 rastgele soru, soru başına 90 saniye | Seçilen bölüm(ler)den; son 7 günde sorulanlar mümkünse tekrar seçilmez |
| Tam simülasyon (`full`) | Bölümler sırayla, panel mülakatı gibi | İK 10 dk → Teknik 15 dk → İngilizce 10 dk. Bölüm süresi bitince sonraki bölüme geçilir |
| Zayıf konu turu (`weak`) | En düşük ortalama puanlı bölümden sorular | En az 3 puanlanmış soru olan bölümler arasından; veri yoksa kullanıcıya "önce bir tur yap" mesajı |

**Açık kararlar:**
- Tam simülasyonda CRM bölümü yok (tasarım dokümanı İK/Teknik/İngilizce sayıyor). CRM eklensin mi, süresi ne olsun? — AK-22.
- Tam simülasyonda soru başına süre: bölüm süresi içinde serbest mi, soru başına sabit mi? Öneri: bölüm süresi toplam, soru başına öneri süre 90 sn, kullanıcı "sonraki soru" ile geçer — AK-23.
- Zayıf konu turunda soru sayısı. Öneri: 5 — AK-23.

## 4. Özellikler

1. **Cevap alanı + STAR şablonu:** `useStar: true` sorularda cevap alanı dört alt alana ayrılır (Durum, Görev, Eylem, Sonuç); kullanıcı isterse tek alana geçer.
2. **Beklenen maddeler:** Cevaptan (veya süre bitiminden) sonra açılır. Kullanıcı kapsadıklarını işaretler → önerilen puan hesaplanır.
3. **Sesli prova:** Tarayıcı mikrofonuyla kayıt (`MediaRecorder`), geri dinleme, konuşma süresi ölçümü.
4. **Takip soruları:** Beklenen maddelerden sonra gösterilir; kullanıcı isterse aynı ekranda sözlü/yazılı cevaplar (puanlanmaz).
5. **Hikaye bankası:** Kullanıcı 8–10 kişisel hikayesini STAR formatında bir kez yazar ve etiketler (liderlik, hata, çatışma, baskı altında karar…). Bir soru `storyTags` ile eşleşen hikayeleri soru ekranında "Bu soruda kullanabileceğin hikayeler" olarak önerir.

## 5. Kullanıcı akışı

```
[Checkride ana]
  ├─ Mod seç (Hızlı / Tam / Zayıf)
  ├─ Bölüm seç (Hızlı ve Zayıf için; Tam'da sabit)
  └─ Başla
        ↓
[Soru ekranı]  sayaç ▸ soru metni ▸ (eşleşen hikayeler) ▸ cevap alanı / STAR alanları ▸ [● Kaydet] ▸ [Bitirdim]
        ↓ (Bitirdim veya süre bitti)
[Değerlendirme]  ipuçları ▸ beklenen maddeler (işaret kutuları) ▸ önerilen puan (1-5, değiştirilebilir) ▸ takip soruları ▸ [Sonraki]
        ↓ (son soru)
[Tur sonu raporu]  bölüm puanları ▸ en zayıf 3 soru ▸ [Tekrar listesine ekle] ▸ [Yeni tur] / [Panoya dön]
```

### 5.1 Puanlama

- Önerilen puan = `1 + round(4 × işaretlenen / toplam beklenen madde)` → 1–5 arası.
- Kullanıcı önerilen puanı 1–5 arasında değiştirebilir; kaydedilen puan kullanıcının son seçimidir.
- Formül öneridir — AK-24.

### 5.2 Süre bitince

- Cevap alanı kilitlenmez (yazmaya devam edebilir) ama sayaç "süre doldu" durumuna geçer, sayaç kırmızıya döner ve `aria-live` ile duyurulur; değerlendirme bölümü açılır. (Öneri — AK-23.)

### 5.3 Tekrar listesi

- Tur sonundaki en zayıf 3 soru "tekrar listesine eklenebilir" (`checkride.reviewList`). Bu liste Ready for what? Leitner sisteminden ayrıdır, çünkü mülakat soruları doğru/yanlış değildir. Checkride ana ekranında "Tekrar listesi (N)" girişi bulunur. — Öneri, AK-25.

## 6. Ekranlar (tasarımcı ayrıntılandırır: `docs/screens/checkride.md`)

| Ekran | Ana öğeler | Durumlar |
|---|---|---|
| Checkride ana | Mod kartları, bölüm seçimi, son tur özeti, tekrar listesi, hikaye bankası girişi | İlk kullanım (boş), devam eden oturum varsa "Devam et" |
| Soru | Sayaç, ilerleme (2/5), soru, eşleşen hikayeler (katlanır), cevap alanı/STAR, kayıt düğmesi, Bitirdim | Kayıt sürüyor, mikrofon reddedildi, süre doldu |
| Değerlendirme | İpuçları, beklenen maddeler kontrol listesi, puan seçici, takip soruları, ses kaydını dinle | — |
| Tur raporu | Bölüm bazlı ortalama, en zayıf 3, tekrar listesine ekle | — |
| Hikaye bankası | Hikaye listesi, etiket filtresi, ekle/düzenle (S/T/A/R alanları + etiketler), sil | Boş (8–10 hikaye yazmaya davet), kaç hikaye etiketsiz |

## 7. Teknik notlar

- Sayaç zaman damgası tabanlıdır (`03` §7). Oturum durumu her soru değişiminde depoya yazılır; yenilemede kaldığı sorudan devam eder (kalan süre gerçek süreye göre).
- Rastgele seçim `lib/random.ts` (tohumlu) ile; tohum oturum kaydında saklanır.
- Ses: `navigator.mediaDevices.getUserMedia({ audio: true })` yalnızca "Kaydet" dokunuşunda istenir. Kayıt `Blob` olarak bellekte tutulur; oturum bitince/ sayfa kapanınca atılır (AK-12). Konuşma süresi = kayıt süresi.
- `MediaRecorder` desteklenmiyorsa veya izin reddedilirse kayıt düğmesi gizlenir/devre dışı olur ve "Yazılı modda devam ediyorsun" bilgisi gösterilir.
- İngilizce bölümü: soru varsayılan İngilizce, "Türkçesini göster" düğmesi.

## 8. Kabul kriterleri

Tasarım dokümanından:
- [ ] **AC-CR-1** Telefonda tek elle rahat kullanılır (birincil eylemler ekranın alt yarısında, dokunma hedefleri ≥ 44 px, 360 px genişlikte yatay kaydırma yok).
- [ ] **AC-CR-2** Sekme değişince sayaç durmaz (sekmeden 30 sn çıkıp dönünce kalan süre 30 sn azalmış olur).
- [ ] **AC-CR-3** Mikrofon izni verilmezse yazılı modla devam edilir (hata yok, akış kesilmez).

Bu setin eklediği (tasarım dokümanındaki özelliklerin testi):
- [ ] **AC-CR-4** Hızlı tur tam 5 soru, her biri 90 sn sayaçla gelir.
- [ ] **AC-CR-5** Tam simülasyon bölümleri İK → Teknik → İngilizce sırasıyla 10/15/10 dk sürelerle ilerler.
- [ ] **AC-CR-6** Zayıf konu turu en düşük ortalamalı bölümü seçer; veri yoksa açıklayıcı mesaj verir.
- [ ] **AC-CR-7** Beklenen maddeler cevaptan önce görünmez; işaretleme önerilen puanı günceller; kullanıcı puanı değiştirebilir.
- [ ] **AC-CR-8** Tur raporu bölüm puanlarını ve en zayıf 3 soruyu gösterir; tekrar listesine ekleme çalışır.
- [ ] **AC-CR-9** Hikaye bankasında hikaye eklenir/düzenlenir/silinir; etiketi eşleşen soruda öneri olarak görünür.
- [ ] **AC-CR-10** Sayfa yenilenirse oturum kaldığı sorudan devam eder.
- [ ] **AC-CR-11** Çevrimdışı tam çalışır (ses kaydı dahil, internet gerekmez).
- [ ] **AC-CR-12** Tüm metinler TR/EN; İngilizce bölüm sorusu varsayılan İngilizce.

## 9. Uç durumlar

| Durum | Beklenen davranış |
|---|---|
| Seçilen bölümde 5'ten az onaylı soru var | Olan kadar soru; bilgi mesajı |
| Kullanıcı soru ortasında uygulamadan çıkar, 1 saat sonra döner | Oturum devam eder, süresi dolmuş soru "süre doldu" durumunda açılır |
| Kayıt sürerken süre biter | Kayıt durdurulur ve kaydedilir |
| Telefon araması kaydı keser | Kayıt o ana kadar saklanır, hata gösterilmez |
| Hikaye bankası boş | Soru ekranında hikaye bölümü yerine "Hikaye bankanı doldur" bağlantısı |
| Hiç puanlanmış tur yok | Zayıf tur devre dışı + açıklama |

## 10. İçerik üretim notları

- Teknik bölüm soruları Ready for what? konularıyla ilişkilendirilir (`relatedQuestionIds`), kaynak zorunlu.
- İK soruları genel mülakat pratiğidir, belirli havayoluna atfedilmez.
- İngilizce bölüm: ICAO dil yeterliliği alanlarını hedefleyen genel konuşma soruları ve havacılık konuları. ICAO dil yeterliliği tanımları için araştırmacı kaynak bulur.
- CRM/durumsal sorular Black Box'taki CRM becerileriyle aynı etiket setini kullanır.
- Hikaye bankası içeriği **yalnızca Kaan tarafından yazılır**; ajanlar örnek hikaye uydurmaz. Boş durum ekranında yalnızca STAR açıklaması ve etiket listesi bulunur.
