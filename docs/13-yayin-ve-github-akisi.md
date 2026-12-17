# 13 — Yayın ve GitHub Akışı

Sahibi: **Platform Geliştirici** (iş akışları), **Orkestratör** (dal ve birleştirme düzeni). Repo ayarları ve yetkiler: **Kaan**.

## 1. Repo

| Alan | Değer |
|---|---|
| Sahip | `KaanErturkuner` |
| Ad | Açık karar AK-01 (öneri: `PilotPrep`) |
| Görünürlük | Açık karar AK-02 (öneri: public — GitHub Pages ücretsiz planda public repo ile çalışır) |
| Varsayılan dal | `main` |
| Yayın adresi | `https://kaanerturkuner.github.io/<repo-adı>/` (AK-01'e bağlı) |

Repo oluşturma, görünürlük, dal koruma ve Pages ayarı Kaan tarafından yapılır; ajanlar repo ayarlarını değiştirmez.

## 2. Dal modeli

Basit trunk tabanlı akış:

| Dal | Amaç | Örnek |
|---|---|---|
| `main` | Her zaman yayınlanabilir; her push Pages'e yayın | — |
| `feat/<modül>-<konu>` | Özellik | `feat/rfw-leitner` |
| `content/<modül>-<konu>-<parti>` | İçerik partisi | `content/rfw-met-01` |
| `fix/<konu>` | Hata düzeltme | `fix/timer-tab-switch` |
| `chore/<konu>` | Altyapı, bağımlılık | `chore/ci-cache` |
| `docs/<konu>` | Doküman | `docs/decision-ak-22` |

Kurallar:
- `main`'e doğrudan push yok; her şey PR ile (dal koruması önerilir: PR zorunlu + CI yeşil zorunlu — Kaan açar).
- PR küçük tutulur: bir görev kartı = bir PR (içerik: bir parti = bir PR).
- Birleştirme yöntemi: squash merge (öneri).
- Birleştirmeyi yalnızca orkestratör yapar.

## 3. Commit mesajları

Conventional Commits:

```
feat(rfw): add Leitner scheduling
fix(checkride): keep timer running on tab switch
content(rfw-met): add batch 01 (15 questions, draft)
docs(decisions): record AK-22
chore(ci): cache npm
test(e2e): offline reload
```

## 4. PR şablonu (`.github/pull_request_template.md`)

```md
## Ne değişti
<kısa>

## Görev kartı
A<aşama>-<no>

## Tür
- [ ] Özellik  - [ ] İçerik  - [ ] Düzeltme  - [ ] Altyapı  - [ ] Doküman

## Kontrol
- [ ] CI yeşil
- [ ] Testler eklendi/güncellendi
- [ ] TR/EN metinler tamam
- [ ] İçerikse: doğruluk kontrolcüsü inceledi (`content-work/reviews/...`)
- [ ] UI ise: tasarımcı inceledi
- [ ] İlgili dokümanlar güncellendi

## Kabul kriterleri
AC-...: <nasıl doğrulandı>
```

## 5. GitHub Pages ayarı (Kaan, bir kez)

1. Repo → Settings → Pages → Build and deployment → Source: **GitHub Actions**.
2. (Önerilen) Settings → Branches → `main` için koruma kuralı: PR zorunlu, durum kontrolü `ci` zorunlu.
3. Actions'ın çalışmasına izin verildiğini kontrol et (Settings → Actions → General).

## 6. İş akışları

### 6.1 `ci.yml` — PR ve `main` için

Adımlar:
1. Checkout
2. Node kurulumu (`.nvmrc`), npm önbelleği
3. `npm ci`
4. `npm run lint`
5. `npm run typecheck`
6. `npm run validate` (içerik)
7. `npm test` (Vitest)
8. `npm run build`
9. Playwright tarayıcı kurulumu + `npm run test:e2e:smoke` (hızlı set)
10. İçerik raporunu (`npm run content:report`) PR özetine yaz (job summary)

### 6.2 `deploy.yml` — `main` push

```yaml
name: deploy
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run validate
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Aksiyon sürümleri Aşama 0'da güncel kararlı sürümlerle doğrulanır ve sabitlenir.

### 6.3 Vite `base`

```ts
// vite.config.ts
export default defineConfig({
  base: '/<repo-adı>/',   // AK-01 kararından sonra
  // ...
});
```

PWA manifest'inde `start_url` ve `scope` aynı alt yolla uyumlu olmalı. Hash routing sayesinde Pages'te alt sayfa 404 sorunu yaşanmaz.

## 7. npm script'leri (sözleşme)

| Script | Ne yapar |
|---|---|
| `dev` | Geliştirme sunucusu (draft içerik görünür) |
| `build` | `prebuild` → `validate`, sonra üretim derlemesi |
| `preview` | Derlenmiş siteyi yerelde sunar |
| `lint` | ESLint |
| `typecheck` | `tsc --noEmit` |
| `test` | Vitest |
| `test:e2e` | Playwright tam set |
| `test:e2e:smoke` | Playwright hızlı set |
| `validate` | İçerik doğrulama |
| `content:report` | İçerik sayım raporu |

## 8. Sürümleme

- SemVer: v1.0.0 Aşama 7 sonunda. Aşama sonlarında ön sürüm etiketi önerilir: `v0.<aşama>.0` (ör. Aşama 2 sonu `v0.2.0`).
- `CHANGELOG.md` her aşama sonunda güncellenir (ORK).
- GitHub Release yayımı Kaan onayıyla.

## 9. Issue şablonları

- `task.md`: görev kartıyla aynı alanlar (`templates/gorev-karti.md`).
- `content-error.md`: öğe id, modül, ne yanlış, doğrusu ne, kaynak.

## 10. Gizli bilgiler

v1'de hiçbir gizli anahtar (secret) gerekmez. Pages dağıtımı `GITHUB_TOKEN` / OIDC ile çalışır. Bir ajanın secret eklemesi gerekiyorsa durur ve Kaan'a sorar.
