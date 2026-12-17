# Tasarım Dili (v0.1 — Aşama 0)

Sahibi: Tasarımcı. Değerler `src/ui/tokens.css` içindedir; burada yalnızca karar ve kural özeti vardır.

## Renk

| Token | Değer | Kullanım | Kontrast (beyaz zemin) |
|---|---|---|---|
| `--color-bg` | `#f7f8fa` | Sayfa zemini | — |
| `--color-surface` | `#ffffff` | Kart, üst bar, alt gezinme | — |
| `--color-text` | `#1b2430` | Metin | >12:1 |
| `--color-text-muted` | `#56606e` | İkincil metin | 5.9:1 |
| `--color-primary` | `#1d4ed8` | Birincil düğme, aktif sekme | 6.7:1 (beyaz metinle) |
| `--color-success` / `--color-danger` | `#166534` / `#b91c1c` | Durum | AA |
| `--color-focus` | `#f59e0b` | Odak halkası | Klavye gezinmesi |

## Ölçü ve yerleşim

- Izgara: 4 px (`--space-1` … `--space-6`).
- Dokunma hedefi en az 44×44 px (`--touch-target`).
- Tasarım genişliği 360 px; yatay kaydırma olmaz.
- Birincil eylemler ekranın alt yarısında (tek elle kullanım).
- Alt gezinme: 6 sekme, 44 px yükseklik, güvenli alan (`safe-area`) payı.

## Tipografi

- Sistem yazı tipi yığını (`--font-stack`), çevrimdışı ve hız için (AK-06).
- Metin 16 px tabanlı; boyutlar `--font-size-*` ölçeğinde.

## İkonlar

- SVG, repo içinde (`public/icons/`). Açık kaynak ikon seti AK-13 kapsamında seçilecek;
  şimdilik uygulama simgesi (`icon.svg`) tek başına kullanılır.

## Durumlar (her ekran için tanımlanır)

Boş, yükleniyor, hata, başarı. Aşama 0'da yalnızca kabuk ve boş ekranlar vardır.

## Erişilebilirlik

- Odak halkası her etkileşimli öğede görünür.
- Metin ve düğme etiketleri TR/EN çevrilmiştir.
- Hedef: Lighthouse Accessibility ≥ 95 (Aşama 7'de ölçülür).
