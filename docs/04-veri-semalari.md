# 04 — Veri Şemaları

Sahibi: **Platform Geliştirici**. Tek doğruluk kaynağı `src/schemas/*.ts` (Zod). Bu doküman şemaların insan tarafından okunabilir halidir; kod ile çelişirse kod düzeltilir veya bu doküman güncellenir — ikisi aynı PR'da.

Örneklerdeki içerik yalnızca biçimi göstermek içindir. Gerçek içerik `10` numaralı hatta göre üretilir ve doğrulanır.

## 1. Ortak tipler (`common.ts`)

```ts
type LocalizedText = { tr: string; en: string };     // ikisi de boş olamaz
type ContentStatus = "draft" | "reviewed" | "approved";
type Difficulty = 1 | 2 | 3;                         // 1 kolay, 2 orta, 3 zor

interface ContentMeta {
  id: string;                 // benzersiz, kebab-case, değişmez (bkz. §8)
  status: ContentStatus;
  sourceIds: string[];        // shared/sources.json'daki kaynaklar; teknik içerikte en az 1
  author: string;             // "content-writer" veya kişi adı
  reviewedBy?: string;        // "fact-checker" vb.; status >= reviewed ise zorunlu
  updatedAt: string;          // YYYY-MM-DD
  version: number;            // içerik her anlamlı değiştiğinde +1
}
```

### 1.1 Kaynak kütüphanesi (`data/shared/sources.json`)

```json
{
  "sources": [
    {
      "id": "src-icao-annex3",
      "type": "regulation",
      "title": "ICAO Annex 3 — Meteorological Service for International Air Navigation",
      "publisher": "ICAO",
      "edition": "<araştırmacı doldurur>",
      "url": "<resmi sayfa>",
      "accessedAt": "2026-12-20",
      "license": "Paraphrase only; no verbatim reproduction",
      "notes": "Bölüm/paragraf referansı soruda `sourceRefs` ile verilir"
    }
  ]
}
```

`type`: `regulation` | `manual` | `handbook` | `accident-report` | `textbook` | `website` | `other`.

İçerikte kaynak, `sourceIds` + isteğe bağlı `sourceRefs` ile verilir:

```ts
sourceRefs?: { sourceId: string; locator: string }[]; // ör. "Chapter 4, 4.2"
```

### 1.2 Etiketler (`data/shared/tags.json`)

```json
{
  "crmSkills": [
    { "id": "communication",          "label": { "tr": "İletişim", "en": "Communication" } },
    { "id": "situational-awareness",  "label": { "tr": "Durum farkındalığı", "en": "Situational awareness" } },
    { "id": "workload-management",    "label": { "tr": "İş yükü yönetimi", "en": "Workload management" } },
    { "id": "decision-making",        "label": { "tr": "Karar verme", "en": "Decision making" } },
    { "id": "leadership",             "label": { "tr": "Liderlik", "en": "Leadership" } }
  ],
  "storyTags": [
    { "id": "leadership",          "label": { "tr": "Liderlik", "en": "Leadership" } },
    { "id": "mistake",             "label": { "tr": "Hata", "en": "Mistake" } },
    { "id": "conflict",            "label": { "tr": "Çatışma", "en": "Conflict" } },
    { "id": "decision-under-pressure", "label": { "tr": "Baskı altında karar", "en": "Decision under pressure" } }
  ]
}
```

Liste ihtiyaca göre genişler (ör. "takım çalışması", "başarısızlık"); ekleme yazar önerir, orkestratör onaylar.

## 2. Checkride (`data/checkride/*.json`)

```ts
type CheckrideSection = "technical" | "hr" | "english" | "crm";

interface CheckrideQuestion extends ContentMeta {
  section: CheckrideSection;
  difficulty: Difficulty;
  question: LocalizedText;
  hints: LocalizedText[];              // süre bitince açılır; 1-3 madde
  expectedPoints: LocalizedText[];     // "iyi cevapta olması gerekenler"; 3-6 madde
  followUps: LocalizedText[];          // panelin ikinci soruları; 0-3 madde
  useStar: boolean;                    // İK/CRM davranışsal soruları için true
  storyTags: string[];                 // hikaye bankası eşlemesi (tags.json/storyTags)
  relatedQuestionIds?: string[];       // RFW soru id'leri (teknik bölüm için)
}
```

Teknik bölüm sorularında `sourceIds` zorunlu (en az 1). İK ve İngilizce sorularında kaynak isteğe bağlıdır; boşsa `sourceIds: []` ve `author` yazılır (bunlar genel mülakat pratiğidir). Bu ayrım Kaan onayına bağlıdır — AK-15.

Örnek:

```json
{
  "id": "cr-hr-0007",
  "status": "draft",
  "sourceIds": [],
  "author": "content-writer",
  "updatedAt": "2026-12-20",
  "version": 1,
  "section": "hr",
  "difficulty": 2,
  "question": {
    "tr": "Bir ekip arkadaşınla görüş ayrılığı yaşadığın bir durumu anlatır mısın?",
    "en": "Tell us about a time you disagreed with a team member."
  },
  "hints": [
    { "tr": "STAR şablonunu kullan.", "en": "Use the STAR structure." }
  ],
  "expectedPoints": [
    { "tr": "Somut ve kısa bir durum tarifi", "en": "A specific, brief situation" },
    { "tr": "Senin rolün ve hedefin", "en": "Your role and goal" },
    { "tr": "Saygılı iletişimle atılan adımlar", "en": "Steps taken with respectful communication" },
    { "tr": "Ölçülebilir veya net sonuç", "en": "A clear or measurable result" },
    { "tr": "Çıkarılan ders", "en": "What you learned" }
  ],
  "followUps": [
    { "tr": "Bugün olsa neyi farklı yapardın?", "en": "What would you do differently today?" }
  ],
  "useStar": true,
  "storyTags": ["conflict"]
}
```

## 3. Ready for what? (`data/rfw/*.json`)

### 3.1 Konu listesi (`subjects.json`)

```ts
interface Subject {
  id: string;                  // "meteorology"
  easaCode?: string;           // ör. "050" — Aşama 0'da EASA kaynağından doğrulanır (AK-16)
  name: LocalizedText;
  interviewPriority: "high" | "medium" | "low";
  targetCount: number;         // v1: 30
}
```

Konular ve mülakat önceliği (tasarım dokümanından):

| id | Ad | Öncelik |
|---|---|---|
| `principles-of-flight` | Principles of Flight | high |
| `meteorology` | Meteorology | high |
| `general-navigation` | General Navigation | high |
| `radio-navigation` | Radio Navigation | high |
| `air-law` | Air Law | high |
| `agk` | Aircraft General Knowledge | medium |
| `performance-planning` | Flight Performance and Planning | medium |
| `human-performance` | Human Performance | medium |
| `communications` | Communications | low |
| `operational-procedures` | Operational Procedures | low |

Not: Tasarım dokümanı "Navigation"ı yüksek önceliğe koyuyor; General ve Radio Navigation ikisi de yüksek kabul edildi. EASA müfredatında AGK, Performance ve Planning birden çok alt konuya ayrılır; v1 tasarım dokümanındaki 10 başlığı kullanır (AK-16).

### 3.2 Soru

```ts
type RfwQuestionType = "mcq" | "true-false" | "calc" | "visual";

interface RfwQuestionBase extends ContentMeta {
  subjectId: string;
  type: RfwQuestionType;
  difficulty: Difficulty;
  prompt: LocalizedText;
  explanation: LocalizedText;      // her zaman zorunlu
  classic?: boolean;               // "mülakatlarda sık sorulan klasik soru"
  tags?: string[];                 // kavram etiketleri (ör. "stall", "metar")
}

interface McqQuestion extends RfwQuestionBase {
  type: "mcq";
  options: { id: string; text: LocalizedText }[];  // 3-4 seçenek
  correctOptionId: string;
}

interface TrueFalseQuestion extends RfwQuestionBase {
  type: "true-false";
  answer: boolean;
}

interface CalcQuestion extends RfwQuestionBase {
  type: "calc";
  generatorId?: string;            // generators.json; varsa sayılar her seferinde değişir
  answer?: number;                 // sabit soru ise
  unit: string;                    // "kt", "°", "kg", "L", "min"
  tolerance: number;               // kabul edilen mutlak hata
}

interface VisualQuestion extends RfwQuestionBase {
  type: "visual";
  visual: { kind: "metar" | "taf" | "chart" | "image"; text?: string; imagePath?: string; alt: LocalizedText };
  options: { id: string; text: LocalizedText }[];
  correctOptionId: string;
}
```

Örnek (görsel okuma — METAR):

```json
{
  "id": "rfw-met-0012",
  "status": "draft",
  "sourceIds": ["src-icao-annex3"],
  "sourceRefs": [{ "sourceId": "src-icao-annex3", "locator": "<araştırmacı doldurur>" }],
  "author": "content-writer",
  "updatedAt": "2026-12-20",
  "version": 1,
  "subjectId": "meteorology",
  "type": "visual",
  "difficulty": 1,
  "prompt": { "tr": "METAR'daki BKN015 ne anlama gelir?", "en": "What does BKN015 mean in this METAR?" },
  "visual": {
    "kind": "metar",
    "text": "LTFM 171050Z 04012KT 9999 BKN015 08/05 Q1021 NOSIG",
    "alt": { "tr": "Örnek METAR metni", "en": "Sample METAR text" }
  },
  "options": [
    { "id": "a", "text": { "tr": "1.500 ft'te kırık (5-7 okta) bulut", "en": "Broken (5-7 oktas) cloud at 1,500 ft" } },
    { "id": "b", "text": { "tr": "15.000 ft'te kırık bulut", "en": "Broken cloud at 15,000 ft" } },
    { "id": "c", "text": { "tr": "1.500 ft'te dağınık (3-4 okta) bulut", "en": "Scattered (3-4 oktas) cloud at 1,500 ft" } }
  ],
  "correctOptionId": "a",
  "explanation": {
    "tr": "BKN 5-7 okta kapalılığı, 015 ise yüzlerce feet cinsinden bulut tabanını (1.500 ft) gösterir.",
    "en": "BKN means 5-7 oktas of cover; 015 is the cloud base in hundreds of feet (1,500 ft)."
  },
  "tags": ["metar", "cloud"]
}
```

### 3.3 Hesap sorusu üreticisi (`generators.json`)

```ts
interface CalcGenerator {
  id: string;                         // "gen-wind-correction"
  subjectId: string;
  prompt: LocalizedText;              // {{tas}}, {{wd}} gibi yer tutucular
  variables: Record<string, { min: number; max: number; step: number }>;
  formula: string;                    // lib/generators.ts içindeki adlandırılmış fonksiyon: "windCorrectionAngle"
  unit: string;
  tolerance: number;
  sourceIds: string[];
  explanationTemplate: LocalizedText;
}
```

Formüller JSON'da değil, **kodda** (`lib/generators.ts`) adlandırılmış, birim testli fonksiyonlardır. JSON yalnızca fonksiyon adını verir — içerik dosyasından kod çalıştırılmaz.

v1 üreticileri (öneri; geliştirici + kontrolcü formülleri kaynaktan doğrular): rüzgar düzeltme açısı ve yer hızı, TAS (basit yaklaşım), yakıt (süre × saatlik tüketim + rezerv), zaman-mesafe-hız. Kesin liste AK-17.

## 4. Daily Brief (`data/daily-brief/*.json`)

```ts
interface Theme {
  id: string;                           // "meteorology"
  name: LocalizedText;
  weekday: 1 | 2 | 3 | 4 | 5 | 6 | 7;   // ISO: 1 = Pazartesi
}

interface BriefCard extends ContentMeta {
  themeId: string;
  title: LocalizedText;
  body: LocalizedText;                  // 3-4 cümle
  whyItMatters: LocalizedText;          // kokpitte ve mülakatta neden önemli
  howAskedInInterview: LocalizedText;   // mülakatta nasıl sorulur
  linkedQuestionIds: string[];          // RFW soru id'leri; mini test buradan (tam 3, AK-18)
  order: number;                        // tema içi sıra
}
```

Haftalık tema: tasarım dokümanında örnek Pazartesi meteoroloji, Salı navigasyon, Çarşamba uçak bilgisi. Diğer günler açık karar (AK-19).

## 5. Black Box (`data/black-box/cases/<id>.json`)

```ts
interface BlackBoxCase extends ContentMeta {
  title: LocalizedText;                       // ör. "Tenerife, 1977"
  year: number;
  aircraftAndOperation: LocalizedText;        // uçak ve operasyon türü
  summary: LocalizedText;                     // kısa özet, kendi cümlelerimizle
  timeline: { step: number; text: LocalizedText }[];        // 5-8 adım
  decisionPoints: {
    id: string;
    afterTimelineStep: number;                // hangi adımdan sonra durulur
    prompt: LocalizedText;                    // "Sen ne yapardın?"
    options: { id: string; text: LocalizedText }[];         // 2-4 seçenek
    whatHappened: LocalizedText;              // gerçekte ne oldu
    discussion: LocalizedText;                // seçeneklerin CRM açısından tartışması
  }[];                                        // 2-4 karar noktası
  findings: LocalizedText[];                  // rapor bulguları (özet)
  crmSkills: string[];                        // tags.json/crmSkills
  crmLessons: LocalizedText[];
  oneMinuteExample: LocalizedText;            // 1 dakikalık anlatım örneği
  reportSourceId: string;                     // resmi rapor (sources.json, type=accident-report)
}
```

`reportSourceId` zorunlu: **Her vaka resmi rapora bağlanır** (kabul kriteri).

## 6. Arayüz metinleri (`data/ui/tr.json`, `en.json`)

Düz anahtar-değer: `"checkride.mode.quick": "Hızlı tur"`. İki dosyada aynı anahtar kümesi olmalı; doğrulama betiği eksik anahtarı hata sayar.

## 7. İlerleme durumu (`src/schemas/progress.ts`)

```ts
interface ProgressState {
  schemaVersion: 1;
  createdAt: string;                         // ISO
  settings: {
    uiLanguage: "tr" | "en";
    interviewDate?: string;                  // YYYY-MM-DD, isteğe bağlı
    lastBackupAt?: string;                   // YYYY-MM-DD, son yedek indirme (AK-38)
    dailyGoalMinutes?: number;               // boşsa kuraldan hesaplanır (bkz. 09)
  };
  activity: {
    days: Record<string, { minutes: number; actions: number }>; // anahtar: yerel gün
  };
  rfw: {
    cards: Record<string, {                  // anahtar: soru id
      box: 1 | 2 | 3 | 4 | 5;
      baseBox?: 1 | 2 | 3 | 4 | 5;       // bugünden önceki kutu; aynı gün yeniden cevapta buradan hesaplanır (AK-27)
      dueDate: string;                       // yerel gün
      lastAnsweredAt: string;
      correctCount: number;
      wrongCount: number;
    }>;
    sessions: RfwSession[];                  // son 100 tutulur
  };
  checkride: {
    sessions: CheckrideSession[];            // son 50 tutulur
    reviewList: string[];                    // tekrar listesi (soru id)
    stories: Story[];                        // hikaye bankası
  };
  dailyBrief: {
    seenCardIds: string[];                   // bu döngüde görülenler
    cycle: number;
    assignments: Record<string, string>;     // yerel gün → kart id (gün içinde sabit kalsın)
    learned: Record<string, string>;         // kart id → "Öğrendim" tarihi
    quizResults: Record<string, { correct: number; total: number }>; // yerel gün → sonuç
  };
  blackBox: {
    cases: Record<string, {
      startedAt: string;
      completedAt?: string;
      choices: Record<string, { optionId?: string; freeText?: string }>;
      oneMinuteText?: string;
    }>;
  };
}

interface RfwSession {
  id: string; startedAt: string; endedAt?: string;
  mode: "topic" | "timed-mixed" | "wrong-only" | "due-review";
  subjectIds: string[];
  answers: { questionId: string; correct: boolean; answeredAt: string; ms: number }[];
}

interface CheckrideSession {
  id: string; startedAt: string; endedAt?: string;
  mode: "quick" | "full" | "weak";
  items: {
    questionId: string;
    startedAt: string;
    answerText?: string;
    spokenSeconds?: number;                  // kayıt süresi
    coveredPointIdx: number[];               // işaretlenen beklenen maddeler
    score?: 1 | 2 | 3 | 4 | 5;
  }[];
}

interface Story {
  id: string;
  title: string;
  tags: string[];                            // storyTags
  situation: string; task: string; action: string; result: string;
  updatedAt: string;
}
```

Saklama sınırları (son 100/50 oturum) öneridir — AK-20. Skor hesapları oturum listesinden değil, özet alanlardan yapılabilir; geliştirici gerekirse `stats` önbellek alanı ekler (şema sürümü artırılarak).

## 8. Kimlik (id) kuralları

| Tür | Biçim | Örnek |
|---|---|---|
| Checkride sorusu | `cr-<section>-<4 hane>` | `cr-tech-0001`, `cr-hr-0007`, `cr-en-0012`, `cr-crm-0003` |
| RFW sorusu | `rfw-<konu kısaltması>-<4 hane>` | `rfw-met-0012`, `rfw-pof-0003` |
| RFW üretici | `gen-<ad>` | `gen-wind-correction` |
| Brief kartı | `db-<4 hane>` | `db-0042` |
| Vaka | `bb-<kısa-ad>-<yıl>` | `bb-tenerife-1977` |
| Kaynak | `src-<kısa-ad>` | `src-ntsb-aar-xx-xx` |

RFW konu kısaltmaları: `law`, `agk`, `perf`, `hp`, `met`, `gnav`, `rnav`, `ops`, `pof`, `com`.

**Id'ler asla değiştirilmez ve yeniden kullanılmaz.** Kaldırılan içerik silinmez, `status: "draft"` yapılır (üretimden düşer, kullanıcı ilerlemesi bozulmaz). Kullanıcı ilerlemesinde artık var olmayan id'ler sessizce yok sayılır.

## 9. Şema değişikliği süreci

1. Platform geliştirici `src/schemas/` + bu dokümanı aynı PR'da günceller.
2. İlerleme şeması değişiyorsa `schemaVersion` +1 ve `migrations.ts`'e göç + test.
3. İçerik şeması değişiyorsa mevcut JSON'lar aynı PR'da göç betiğiyle güncellenir; doğrulama yeşil olmalı.
4. Orkestratör içerik ekibine değişikliği bildirir.
