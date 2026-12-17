# 14 — Backlog (Sonraki Sürüm Fikirleri)

Kaynak: tasarım dokümanındaki "Sonraki sürüm fikirleri" bölümlerinin tamamı. v1 kapsamında değildir. Öncelik ve sürüm önerisi bu setindir; kesin sıralama v1.0 sonrası Kaan ile yapılır.

Öncelik: **Y** yüksek · **O** orta · **D** düşük. Efor: S/M/L.

## Checkride

| Id | Fikir | Öncelik | Efor | Not / bağımlılık |
|---|---|---|---|---|
| BL-CR-01 | İsteğe bağlı AI geri bildirimi (kendi API anahtarınla) | O | L | Statik sitede anahtar tarayıcıda kalır; güvenlik ve maliyet uyarısı gerekir |
| BL-CR-02 | Grup mülakatı senaryoları | O | M | Yeni içerik türü |
| BL-CR-03 | Seçim sınavlarındaki gibi zihinden hesap ve yön bulma hız testleri | Y | M | Üretici altyapısı (RFW) yeniden kullanılır |
| BL-CR-04 | Havayolu profilleri: THY, Pegasus, SunExpress için ayrı soru setleri ve süreç adımları | Y | L | Kaynaklı, kamuya açık bilgiyle; resmi soru iddiası yok |
| BL-CR-05 | Video kaydı: beden dili ve göz teması | D | M | Depolama boyutu; kalıcı saklama yok |
| BL-CR-06 | Konuşma analizi: dolgu kelime sayacı (ııı, şey), dakikadaki kelime sayısı | O | L | Tarayıcı konuşma tanıma desteği değişken; çevrimdışı sınırlı |
| BL-CR-07 | Panel modu: arkadaş aynı cihazda soruları okuyup puanlar | O | S | |
| BL-CR-08 | Havacılık terimleri için İngilizce telaffuz pratiği | D | M | |
| BL-CR-09 | Mülakat günü kontrol listesi: belgeler, kıyafet, uyku, ulaşım | Y | S | Hızlı kazanım |
| BL-CR-10 | Mülakat sonrası not: karşılaşılan soruları kaydedip bankaya ekleme | Y | S | Kişisel sorular yalnızca yerel depoda |

## Ready for what?

| Id | Fikir | Öncelik | Efor | Not |
|---|---|---|---|---|
| BL-RFW-01 | Her soruda "hata bildir" düğmesi; GitHub'da kayıt açar | Y | S | Önceden doldurulmuş issue bağlantısı (sunucu gerekmez) |
| BL-RFW-02 | SVG gösterge soruları: ADI, HSI, VOR | O | L | Tasarımcı + PLT |
| BL-RFW-03 | Soruya kendi notunu ekleme | O | S | Yerel depo |
| BL-RFW-04 | Yanlış yapılan kavramdan otomatik benzer soru önerisi | O | M | `tags` alanı kullanılır |
| BL-RFW-05 | Ekranda E6B benzeri hesap aracı | O | M | Üretici formülleri yeniden kullanılır |
| BL-RFW-06 | Resmi sınav formatında süreli deneme sınavı | D | M | Format kaynaklı doğrulanmalı |
| BL-RFW-07 | Doğruluk oranına göre kendini ayarlayan zorluk | D | M | |
| BL-RFW-08 | Kavram haritası: konular arası bağlantı grafiği | D | L | |
| BL-RFW-09 | Haftalık rapor: en çok yanlış yapılan 10 soru | Y | S | |

## Daily Brief

| Id | Fikir | Öncelik | Efor | Not |
|---|---|---|---|---|
| BL-DB-01 | Sabah saatinde tarayıcı bildirimi | O | M | Bildirim izni; statik sitede zamanlanmış bildirim sınırlı |
| BL-DB-02 | "Kokpitten bir an": prosedür/checklist adımının nedeni | Y | M | Yeni kart türü |
| BL-DB-03 | Günün kısaltması: her gün bir ICAO kısaltması | Y | S | |
| BL-DB-04 | Havacılık tarihinde bugün | D | M | Kaynaklı tarihler |
| BL-DB-05 | Haftalık mini yarışma: haftanın kartlarından 10 soru | O | S | |
| BL-DB-06 | Kartı sesli dinleme | O | S | Tarayıcı metinden konuşma (çevrimdışı ses kalitesi cihaza bağlı) |
| BL-DB-07 | Kartı görsel olarak paylaşma | D | M | |

## Black Box

| Id | Fikir | Öncelik | Efor | Not |
|---|---|---|---|---|
| BL-BB-01 | Kendi DA40 ve DA42 uçuşlarından mini vaka yazma alanı (mülakat hikayesi) | Y | S | Hikaye bankasıyla birleşebilir |
| BL-BB-02 | Threat and Error Management (TEM) şablonuyla vaka analizi | Y | M | |
| BL-BB-03 | Rol değiştirme: kaptan ve ikinci pilot gözüyle | O | M | |
| BL-BB-04 | Rapor kokpit dökümlerinden kısa alıntılarla etkileşimli zaman çizelgesi | D | L | Alıntı politikası gerekir (telif + saygı) |
| BL-BB-05 | Türkiye'deki kaza inceleme raporlarından vakalar | Y | M | Araştırmacı kaynak erişimini doğrular |
| BL-BB-06 | Vaka karşılaştırma: aynı hata türü iki olayda | O | M | |
| BL-BB-07 | Her vakaya bağlı tipik mülakat sorusu | Y | S | Checkride CRM bölümüyle bağlanır |

## Flight Deck

| Id | Fikir | Öncelik | Efor | Not |
|---|---|---|---|---|
| BL-FD-01 | Çalışma planını takvim dosyası (.ics) olarak dışa aktarma | O | S | |
| BL-FD-02 | Mülakat tarihi girilince geriye doğru otomatik plan | Y | M | |
| BL-FD-03 | Konu bazında zaman içindeki ilerleme grafiği | O | M | Geçmiş verisi saklama gerekir |
| BL-FD-04 | Rozetler ve haftalık hedefler | D | S | |
| BL-FD-05 | 3 gün çalışılmazsa nazik hatırlatma | O | S | Pano içi (bildirim BL-DB-01'e bağlı) |
| BL-FD-06 | GitHub Gist ile cihazlar arası senkron | O | L | Kullanıcı token'ı tarayıcıda; güvenlik incelemesi |
| BL-FD-07 | Karanlık mod | Y | S | Token yapısı v1'de hazır kurulur |
| BL-FD-08 | İsteğe bağlı arkadaşla ilerleme karşılaştırma | D | M | Gizlilik; dosya paylaşımıyla |

## Önerilen v1.1 paketi (Kaan onayına)

Az eforla yüksek değer: BL-CR-09, BL-CR-10, BL-RFW-01, BL-RFW-09, BL-DB-03, BL-BB-01, BL-BB-07, BL-FD-07.
