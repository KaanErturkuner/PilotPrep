# 08 — Modül 4: Black Box (CRM Vaka Odası)

Rota: `#/blackbox` · Üretim aşaması: **Aşama 6** · Ekran: Frontend · İçerik: Araştırmacı (rapor okuma) → Yazar → Doğruluk K.

## 1. Amaç

Gerçek kaza ve olay raporlarından CRM becerilerini (iletişim, durum farkındalığı, iş yükü yönetimi, karar verme, liderlik) öğrenmek; karar noktalarında "sen ne yapardın?" diye düşünmek; mülakatta bir vakayı 1 dakikada anlatabilmek.

## 2. Vaka listesi (v1: 10 vaka)

Tasarım dokümanındaki aday vakalar:

| # | Vaka | Taslak id |
|---|---|---|
| 1 | Tenerife 1977 | `bb-tenerife-1977` |
| 2 | United 173 | `bb-united173-<yıl>` |
| 3 | Air Florida 90 | `bb-airflorida90-<yıl>` |
| 4 | United 232 | `bb-united232-<yıl>` |
| 5 | Kegworth | `bb-kegworth-<yıl>` |
| 6 | US Airways 1549 | `bb-usairways1549-<yıl>` |
| 7 | Air France 447 | `bb-airfrance447-<yıl>` |
| 8 | Colgan 3407 | `bb-colgan3407-<yıl>` |
| 9 | Asiana 214 | `bb-asiana214-<yıl>` |
| 10 | Qantas 32 | `bb-qantas32-<yıl>` |

- Kaynaklar: ilgili resmi inceleme kurumlarının raporları (tasarım dokümanı NTSB, BEA ve AAIB'yi sayar). Her vakanın hangi kurumun raporuna dayandığını, yılı ve rapor bağlantısını **araştırmacı doğrular**; bu doküman vaka detaylarını önceden yazmaz.
- Bir vakanın resmi raporu bulunamaz veya erişilemezse vaka değiştirilir; yerine aday Kaan'a sunulur.
- Liste Kaan'ın onayına tabidir (Aşama 6 başında) — AK-32.

## 3. Vaka akışı

Tasarım dokümanından:
1. Olayın kısa özeti ve zaman çizelgesi (resmi raporlara dayalı, kendi cümlelerimizle).
2. Karar noktalarında durup "sen ne yapardın?" sorusu: seçenekler ve serbest yazı.
3. Gerçekte ne olduğu, raporun bulguları ve CRM dersleri.
4. Mülakat alıştırması: "Bu vakayı 1 dakikada anlat."

```
[Vaka listesi]  CRM becerisi filtresi ▸ vaka kartları (tamamlandı ✓, devam ediyor)
   ↓
[Giriş]  başlık ▸ uçak ve operasyon türü ▸ kısa özet ▸ [Başla]
   ↓
[Zaman çizelgesi]  adım adım ilerler
   ↓ (karar noktası adımına gelince)
[Karar noktası]  durum ▸ "Sen ne yapardın?" ▸ seçenekler (tek seçim) + serbest yazı ▸ [Devam]
   ↓
[Gerçekte ne oldu]  ne oldu ▸ seçeneklerin tartışması
   ↓ ... (2-4 karar noktası)
[Bulgular ve dersler]  rapor bulguları ▸ CRM etiketleri ▸ dersler ▸ rapor bağlantısı
   ↓
[1 dakika]  60 sn sayaç ▸ yaz veya sesli kaydet ▸ örnek anlatımı göster ▸ [Vakayı tamamla]
```

- Karar noktası seçenekleri puanlanmaz; amaç düşünmek ve rapordaki gerçekle karşılaştırmak. (Öneri — AK-33.)
- 1 dakikalık anlatım: Checkride'daki sayaç ve ses kaydı bileşenleri yeniden kullanılır.
- Vaka "tamamlandı" = son adıma (1 dakika) ulaşıp "Vakayı tamamla"ya basılması. Flight Deck CRM puanı bunu kullanır.

## 4. Etiketleme

Her vaka ilgili CRM becerileriyle etiketlenir (`crmSkills`, `tags.json`); liste ekranında beceriye göre filtrelenir ("iletişim" gibi bir beceriye göre çalışılabilir).

## 5. Vaka yapısı

Özet, uçak ve operasyon türü, 5–8 adımlık zaman çizelgesi, 2–4 karar noktası, rapor bulguları, CRM etiketleri, 1 dakikalık anlatım örneği, rapor bağlantısı. Şema: `04` §5.

## 6. Ekranlar (`docs/screens/black-box.md`)

| Ekran | Öğeler |
|---|---|
| Liste | Filtre çipleri (5 CRM becerisi), vaka kartı (başlık, yıl, etiketler, durum) |
| Vaka | Üstte adım göstergesi; içerik alanı; altta [Geri] [Devam] |
| Karar noktası | Seçenek listesi (radyo), serbest yazı alanı |
| Bulgular | Madde listeleri, rapor bağlantısı (yeni sekme) |
| 1 dakika | Sayaç, yazı alanı, kayıt düğmesi, "Örnek anlatımı göster" |

Ton ve görsel: sade, olgusal. Kaza fotoğrafı, dramatik görsel veya kırmızı alarm estetiği kullanılmaz.

## 7. Kabul kriterleri

Tasarım dokümanından:
- [ ] **AC-BB-1** İlk sürümde 10 vaka.
- [ ] **AC-BB-2** Her vaka resmi rapora bağlanır (`reportSourceId` zorunlu; bağlantı çalışıyor — kontrolcü doğrular).
- [ ] **AC-BB-3** Dil olgusaldır; sansasyonel anlatım yoktur (kontrolcü kontrol listesi).

Bu setin eklediği:
- [ ] **AC-BB-4** Akış 4 adımı sırayla izler; karar noktasında seçim veya serbest yazı yapılmadan "gerçekte ne oldu" açılmaz (seçim veya en az 1 karakter yazı).
- [ ] **AC-BB-5** CRM becerisi filtresi çalışır.
- [ ] **AC-BB-6** Vaka ortasında çıkılırsa kaldığı adımdan devam edilir; cevaplar saklanır.
- [ ] **AC-BB-7** 1 dakika alıştırması sayaç ve yazılı/sesli seçenekle çalışır; mikrofon reddinde yazılı devam.
- [ ] **AC-BB-8** Çevrimdışı çalışır (rapor bağlantısı hariç — dış bağlantı olduğu belirtilir).
- [ ] **AC-BB-9** Tüm metinler kendi cümlelerimizle; kontrolcü telif kontrolünü her vaka için işaretlemiş.

## 8. Uç durumlar

| Durum | Davranış |
|---|---|
| Rapor bağlantısı çevrimdışıyken açılmaz | "İnternet gerekir" notu; uygulama içi içerik tam |
| Rapor URL'si ileride değişir | Kaynak kaydında `accessedAt`; bağlantı kontrolü Aşama 7'de |
| Vaka sonradan güncellenir (`version` artar) | Kullanıcı cevapları id ile korunur; yeni karar noktası eklendiyse "güncellendi" rozeti |

## 9. İçerik üretim notları

- Araştırmacı raporu okur ve kendi cümleleriyle zaman çizelgesi, bulgular ve öneriler çıkarır. Rapordan cümle kopyalanmaz; kokpit konuşma dökümünden alıntı v1'de kullanılmaz (backlog'da "kısa alıntılarla etkileşimli zaman çizelgesi" fikri var; alıntı politikası o zaman kararlaştırılır).
- Kişiler (mürettebat) isimle anılmaz; rolleriyle anılır ("kaptan", "ikinci pilot"). Öneri — AK-34.
- Suçlayıcı dil kullanılmaz; raporun bulgu ve nedenleri aynen raporun söylediği ölçüde aktarılır.
- Karar noktaları "sonradan bilmek" (hindsight) yanlılığına karşı not içerir: o anda ekibin elindeki bilgi.
- 1 dakikalık örnek anlatım şu sırayı izler: ne oldu → neden (rapor) → CRM dersi → benim pratiğim için anlamı.
