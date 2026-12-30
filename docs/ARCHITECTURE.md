# ARCHITECTURE — عازب | AZIB

> يوثّق البنية التقنية بعد **P15 (Education, Charter Initiative & Impact Reports)**.
> **عام المستودع:** لا أسرار ولا بيانات شخصية.

---

## 1) نظرة عامة

```
┌──────────────────────────────────────────────────────────┐
│  app/ (Routes only)                                      │
│  Gate · (onboarding) (auth) (tabs) (features) (staff)    │
│  (dev) · profile · settings · legal · assistance ·        │
│  programs · weddings · partners · souk · jobs ·           │
│  volunteers · tools · learn · initiatives · impact ·      │
│  notifications · search                                   │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  src/features/{shell,onboarding,auth,profile,settings,   │
│    legal,home,assistance,finance,weddings,partners,souk, │
│    jobs,volunteers,tools,learn,initiatives,impact,       │
│    notifications,search,dev}                             │
│  + components/{ui,brand,shell}                           │
└───────────────────────┬──────────────────────────────────┘
                        │ hooks  ← الملكية + البوابة + التصغير
┌───────────────────────▼──────────────────────────────────┐
│  TanStack Query (حالة الخادم) + Zustand (7 stores)        │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  ProviderContainer: 12 Providers + 34 Repos + Registry   │
│  ├─ 32 مستودعاً في الذاكرة                                │
│  └─ مستودعان مثبّتان (persisted-factory → AsyncStorage)   │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  mock | demo-payment | not-connected | (supabase P18)    │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  core (Result/AppError/logger) · config · i18n · theme   │
│ contracts-vendor (مولَّد من وسم v0.1.0 · checksum): │
│    privacy · errors/result — كل استيراد نسبي              │
│  core/audit (AuditSink إلحاق فقط) · config/featureFlags   │
│  core/events (ناقل متزامن) · core/text (shim)             │
│  providers/adapters/expo-notifications (حدود Push/محلي)  │
│  وحدات حدود SDK: token-vault · image-pipeline ·          │
│    biometric · export-file · hash · document-pipeline ·  │
│    partners/external-actions · tools/pdf-service ·        │
│    learn/video-boundary (ثانية لـexpo-linking بموافقة)     │
└──────────────────────────────────────────────────────────┘
```

**القاعدة الذهبية:** `app/` لا تستورد `not-connected/*` ولا `adapters/*`؛ كل شيء عبر hooks أو `useProviderContainer()`.
**قاعدة الاستيراد:** مكوّنات الميزة بمسارها النسبي؛ برميل `components/ui` لنظام التصميم فقط؛ اسم مستعار `*Field` عند تصادم نوع/مكوّن.
**قاعدة البراميل:** **إضافة سطر + مقارنة صريحة قبل/بعد** (ADR-0098).
**قاعدة البيانات:** الملكية والبوابة والإسقاط وتصغير الحقول تجري **عند حدود الـhook** لا في الواجهة.

---

## 2) خريطة المسارات

```
app/
├─ _layout · index(Gate) · +not-found · maintenance
├─ (onboarding)/ · (auth)/ 6 · (tabs)/ 5 · (features)/ _layout فقط · (staff)/
├─ (dev)/ index · integrations · auth · assistance · finance · partners · souk · jobs · gallery
├─ profile/ index · edit
├─ settings/ 13 شاشة
├─ legal/ [doc]
├─ assistance/ index · conditions · pre-check · new · mine · [id]/4
├─ programs/ index · [id] · kind/[kind] · donate/[id] · donations ·
│            receipts · disbursements · impact · provider-requirements
├─ weddings/ new · [id]/9
├─ partners/ register · dashboard · ambassador · saved · offers/* · [id]/*
├─ souk/ index · new · mine · requests · inbox · coordination/* · handover/* · [id]/*
├─ jobs/ index · new · saved · applications · [id]/{index,apply,applicants,report}
├─ volunteers/ index · register · tasks/[taskId]
├─ tools/ index · compare · guide · calculator/{index,[planId]}
├─ learn/                        # P15 — عام إلا المحفوظات
│  ├─ _layout · index · saved
│  ├─ category/[key]
│  └─ article/[slug]
├─ initiatives/                  # P15 — كله RequireAuth
│  ├─ _layout · index
├─ impact/                       # P15 — عام بإسقاط محجوب
│  ├─ _layout · index · stories
├─ notifications/                # P16 — كله RequireAuth
│  ├─ _layout · index · preferences
└─ search/                       # P16 — عام بإسقاط عام
   ├─ _layout · index
```

**مصدر الحقيقة:** `src/constants/routes.ts`.

### 2.1 الحراس (بدقة)
| المسار | الحارس |
|--------|--------|
| `(tabs)/*` | `useShellGate` |
| `(staff)/*` | `StaffLayoutGate` + `hasStaffRole` (deny-by-default) |
| `(dev)/*` | بوابة إنتاج → NotFound |
| `profile/*` · بعض `settings/*` | `RequireAuth` |
| `assistance/{new,mine,[id]/*}` | `RequireAuth` + ملكية |
| `programs/{donate,donations,receipts,disbursements}` | `RequireAuth` + ملكية |
| `weddings/new` · `weddings/[id]/{members,polls,budget,agreement,chat,countdown,completion,services}` | `RequireAuth` |
| `weddings` (التبويب) · `weddings/[id]` | **عام بإسقاط عام** |
| `partners/{register,dashboard,ambassador,saved,offers/*}` | `RequireAuth` + ملكية الشريك |
| `partners` (التبويب) · `partners/[id]/*` | **عام (دليل)** |
| `souk/{new,mine,requests,inbox,coordination/*,handover/*,[id]/{request,report}}` | `RequireAuth` + طرفية/ملكية |
| `souk` (المتصفح) · `souk/[id]` | **عام بإسقاط عام** |
| `jobs/{new,saved,applications,[id]/{apply,report}}` | `RequireAuth` |
| `jobs/[id]/applicants` | `RequireAuth` + **ملكية الناشر في `queryFn`** |
| `jobs` (المتصفح) · `jobs/[id]` | **عام بإسقاط عام** |
| `volunteers/**` | `RequireAuth` + `assertAssignee` |
| `tools/**` | `RequireAuth` + الملكية في الخدمة والـhook |
| **`learn` (القائمة) · `learn/category/[key]` · `learn/article/[slug]`** | **عام** — محتوى توعوي موسوم، بلا PII |
| **`learn/saved`** | **`RequireAuth`** + عزل per-owner |
| **`initiatives/**` (index)** | **`RequireAuth`** + ملكية الالتزام في الخدمة |
| **`impact/**` (index · stories)** | **عام** بإسقاط مجهول/محجوب · **backend لا يعرض demo** |
| **`notifications/**` (index · preferences)** | **`RequireAuth`** + **الملكية في الخدمة قبل أي قراءة/تعليم/حذف** |
| **`search` (index)** | **عام** بإسقاط عام · **7 أنواع سماح فقط** · لا طلبات ولا مستندات ولا أفراد |
| **`(staff)/**`** | **`FEATURE_STAFF_CONSOLE`** (افتراضي false · مفروض في الإنتاج) ⇒ `not-found`؛ **ثم** `StaffLayoutGate` بأدوار Staff (deny-by-default). **العلم لا يمنح صلاحية.** |

> الحارس واجهة فقط؛ الحماية الفعلية RLS في P18 (قاعدة 19).

---

## 3) طبقة المصادقة (P06)
`auth-machine` · `token-vault` · `use-auth` · `use-otp` · `consents` · `RequireAuth` · 6 شاشات. عقد Auth = **15 capability**.
**المتاجر (7):** app-mode · onboarding · language · auth · settings · shell · assistance-draft.

---

## 4) طبقة الرئيسية (P07)
`HomeConfigSource` قابل للتبديل · استعلام لكل قسم · `SectionShell`/`Boundary`/`Lazy`/`Stagger(≤8)` · 8 أقسام · بوابة موافقة fail-closed · تعقيم · إخفاء الأعداد والمبالغ · فصل Demo/Real.

---

## 5) طبقة المساعدات (P08)
المحرك النقي · آلة 11 حالة في الخدمة · **document-pipeline** · مسودة ببصمات · Wizard 8 خطوات · متابعة/استكمال/قرار/اعتراض · محاكي `(dev)/assistance`.

---

## 6) طبقة التمويل (P09)
الفصل الرباعي · آلتا التبرع/الصرف · Maker≠Checker · إيصال مشتق · Idempotency · **`computeImpactReport` (real+verified)** · محاكي `(dev)/finance`.

---

## 7) طبقة الأعراس الجماعية (P10)
`engine` · `state` (group-machine · roles · poll-rules · approvals) · `chat` · 4 مستودعات · `subscribe` محلي · ميزانية بنسخ + إجماع · اتفاق Append-only · عد تنازلي + Confetti.

---

## 8) طبقة الشركاء والسفراء (P11)
`state` (partner-machine · offer-machine · verification · expiry · permissions) · `lib` (phone/external-links/categories/stats/filters) · 4 مستودعات · الشارة من السجل · روابط خارجية بقائمة سماح · محاكي `(dev)/partners`.

---

## 9) طبقة سوق خير (P12)
`state` (item-machine · request-machine · contact-disclosure · handover · sale-lexicon · permissions · limits · filters · duplicate · stats · public-view) · 3 مستودعات · لا سعر · كشف تدريجي · تسليم مزدوج · مكافحة تسليع · محاكي `(dev)/souk`.

---

## 10) طبقة الوظائف (P13)
`state` (job-machine 6/9 · application-machine 6/10 · permissions · expiry · limits · filters · public-view · error-keys) · مستودعا التقديمات والحفظ/البلاغات · ناشر خفيف موسوم · السيرة `hasCv` فقط · `jobRequireReview` مشتق · محاكي `(dev)/jobs`.

---

## 11) طبقة المتطوعين (P13)
`state` (task-machine 6/6 · availability 7×3 · permissions deny-list · rating محورين · task-view · skill-label) · `volunteerTasks` · لوحة موحّدة العرض بلا ترحيل · `VolunteerDeps` بلا قدرة على الطلبات/المستندات.

---

## 12) طبقة أدوات التخطيط (P14)
`budget/state` (categories · engine · savings · scenarios · compare) · `guide/state` (item-state · progress) + 7 قوالب `.ts` · مستودعان **مثبّتان** · `export-service` (JSON/CSV) · **`pdf-service`** (حدود `expo-print` + ذاكرة خط + حارس ويب).

---

## 13) طبقة التوعية (P15)

### 13.1 البنية
```
state/       categories (7) · sanitizer · markdown (AST) · reading-time · video-links
services/    article-service (قراءة + حفظ) · video-boundary (حدود expo-linking الثانية)
hooks/       use-articles (قائمة + محفوظة) · use-article (تفاصيل + حفظ)
components/  LearnScaffold · ContentNotice · ArticleCard · MarkdownView ·
             ApprovalCard · VideoLinkCard
screens/     ArticleListScreen (يخدم /learn و/category/[key]) ·
             ArticleDetailScreen · SavedArticlesScreen
```

### 13.2 العارض (ADR-0100)
`sanitizeMarkdown` ⇒ `parseMarkdown` ⇒ **AST** (heading/paragraph/list/quote) ⇒ `parseInline` (bold/italic/link) ⇒ **`Text` فقط**.
`lineHeight = fontSize × 1.75` · `letterSpacing: 0` · `textAlign` من `isRTL`. **لا WebView ولا HTML مُخرَج.**

### 13.3 الفيديو (ADR-0101/0109)
`ALLOWED_VIDEO_PREFIXES` = `https://www.youtube.com/` و`https://youtu.be/` (**شرطة نهائية إلزامية**).
`video-boundary` يتحقق من `isAllowedVideoUrl` **و** `isAllowedExternalUrl` ثم `Linking.openURL`. **حوار تأكيد قبل المغادرة.**

### 13.4 الاعتماد والوسم
`ApprovalCard` يعرض `reviewerName`/`reviewedAt`/`sourceKeys`. و`ContentNotice` دائم: **«محتوى تجريبي» + «ليس معلومة شرعية أو قانونية»**.
**النشر الحقيقي معلّق على `PRODUCT_POLICIES #17`.**

---

## 14) طبقة المبادرات (P15)

### 14.1 البنية
```
state/       charter (4 بنود بمفاتيح) · commitment (نشاط/موافقة اسم/عدد/أسماء)
services/    charter-service (commit · withdraw · setNameDisplayConsent)
hooks/       use-charter
components/  InitiativeScaffold
screens/     CharterScreen
```

### 14.2 الضوابط
| الضابط | الموضع |
|--------|--------|
| الإقرار بكل البنود شرط | `commitToCharter` ⇒ `CLAUSES_NOT_ACKNOWLEDGED` |
| الالتزام idempotent وهو نشط | `commitToCharter` |
| السحب يُلغي موافقة الاسم | `withdrawCommitment` |
| موافقة الاسم منفصلة وقابلة للسحب | `setNameDisplayConsent` (ترفض بعد السحب) |
| **العدد محجوب دون الحد** | `countActiveCommitments` ⇒ `suppressSmallNumber` |
| الأسماء بلا ترتيب زمني ولا شارات | `selectNameDisplayCandidates` (مرتّبة بـ`userId`) |
| لا جلب ملف شخصي إلا بموافقة سارية | `use-charter` queryFn |
| لا تصنيف ولا ضغط | نص صريح + غياب أي درجة في الكود |

---

## 15) طبقة الأثر (P15)

### 15.1 البنية
```
state/       metrics-registry (9 · الملف المركزي) · aggregation (الإخفاء + resolveMinCount) ·
             period · demo-separation
services/    platform-impact-service (يفوّض computeImpactReport) ·
             stories-service (مُهايئ + تفويض البوابة)
hooks/       use-impact · use-success-stories
components/  ImpactScaffold · MetricCard · MetricBars
screens/     ImpactScreen · StoriesScreen
```

### 15.2 المقاييس (سجل مركزي — ADR-0111)
| المفتاح | المصدر | ملاحظة |
|---------|--------|--------|
| `assistanceCompleted` | الطلبات | `completed` + `disbursed` |
| `assistanceInReview` | الطلبات | `in_review` (+ `reviewing` alias) + `info_requested` + `appealed` |
| `groupWeddings` | الأعراس | `agreed`/`completed`/`closed` |
| `verifiedPartners` | سجلات التحقق | **من السجل الساري** |
| `activeOffers` | العروض | `active` |
| `verifiedDiscountValue` | **لا مصدر** | **`unavailable` بسبب معلن** |
| `activeVolunteers` | المتطوعون | `active` |
| `openJobs` | الوظائف | `open` |
| `inKindHandedOver` | سوق خير | `handed_over` (+ `claimed`) |

**كل نتيجة تحمل:** `definitionKey` · `sourceKey` · `evaluatedAt` · `availability` · `count`.

### 15.3 الفصل والتفويض
`selectBucket` لا يخلط الأصلين · `canShowBucket` ⇒ **backend = real فقط** · الـhook يفرضه · الخدمة تُعيد `shown:false` · Scaffold يعرض NotConnected قبل الأطفال.
**الثلاثة المالية مُفوَّضة لـ`computeImpactReport`**، و`hasRealData` **ليس بوابةً**.

### 15.4 القصص (ADR-0108)
`consentFromApplication` قراءة بنيوية بـ`typeof` لكل حقل + **رفض افتراضي** ⇒ `toPublicationConsent` ⇒ `selectPublishableStories` ⇒ **`selectPublicSupportCases` القائمة**.
الإسقاط: `id` · `categoryKey` · `governorateKey` · `dataOrigin` فقط.

---

## 15-أ) طبقة الإشعارات (P16)

```
state/       registry (16 نوعاً) · templates · priority · quiet-hours ·
             grouping · preferences · ownership
services/    notification-service (أحداث ⇒ إشعارات · ملكية قبل الكتابة) ·
             event-subscription (موضع الاشتراك الوحيد)
hooks/       use-notifications (يغذّي الشارة) · use-notification-preferences
components/  NotificationScaffold · NotificationCard · PushStatusCard ·
             NotificationEventsHost (لا يرسم شيئاً)
screens/     NotificationCenterScreen · NotificationPreferencesScreen
```

**الضوابط:** حمولة مفاتيح/معرّفات · `resolveRoute` يرفض وجهة نصفية · `safeDeepLink` يرفض `://` · الهدوء يكتم Push فقط و`urgent` يتجاوز · **backend لا يشترك** · **الـDock و`use-notifications-badge` لم يُمسّا** (#20 مُغلق بتغذية المتجر).
**قيد معلن:** الأعراس ما زالت تُنشئ عبر `notifyWedding` مباشرة (ADR-0123) · `setNotificationHandler` غير مضبوط.

---

## 15-ب) طبقة البحث الموحّد (P16)

```
state/       normalize-arabic (إعادة تصدير من core/text) · allowlist ·
             ranking · highlight · filters
services/    search-index (إسقاط عام من المستودعات) ·
             unified-search-service (ترتيب/فلاتر عبر الوحدات القائمة)
hooks/       use-unified-search (debounce · سجل · اقتراحات)
components/  SearchResultCard (تمييز يقطع النص الأصلي)
screens/     UnifiedSearchScreen
```

**تقسيم المسؤولية:** المزوّد **يرشّح مطبَّعاً** (`queryDocuments`) · الميزة **ترتّب وتفلتر وتميّز** ⇒ **لا منطق موازٍ**.
**الضوابط:** 7 أنواع سماح · 11 ممنوعة · 16 حقلاً ممنوعاً · `selectSafeDocuments` يُسقط لا يرمي · **`souk-items` غير مُدرَج** · السجل محلي محدود قابل للمسح.

---

## 15-ج) طبقة العقود المشتركة — تاريخياً `src/contracts` (M2 / ADR-0125)

> **🔴 حُذف في M2b.** هذا القسم يوثّق حالة M2 التاريخية. **المرجع الحالي هو §15-هـ (طبقة الـvendor).**

```
errors.ts · result.ts        # منقولان من core (errors بلا استيرادات · result type-only)
enums/                       # application-status (11) · axes (appeal 3 + disbursement 5)
                             # legacy-application (13 + migrate + normalize)
                             # applicant-view · donation-display
                             # disbursement · donation (مفردات التمويل العاملة)
machines/                    # workflow (31 انتقالاً) · disbursement-machine ·
                             # donation-machine · guards
text/normalize-arabic.ts     # المصدر الأصلي (core/text و features/search/state shims)
privacy/suppression.ts       # النقي فقط · الحد 10
```

**اتجاه التبعية (لا انقلاب):** `repositories/contracts/{disbursement,donation}` **تستورد** المفردات من `contracts/enums` وتعيد تصديرها؛ و`contracts` **لا يستورد** أي شيء من الخارج. **المفردات نُقلت قبل الآلات.**

**الحدود مفروضة آلياً:** `scripts/check-contracts-boundary.cjs` مربوط بـ`lint` — يرفض أي `@/` (حتى `@/contracts`) وأي حزمة خارجية وأي مسار نسبي يهرب من الحدود · **يستثني `__tests__` و`*.test.*`**. **`.cjs` لا `.mjs`** لأن `jest-runtime` يرفض `require()` لـESM.

**8 shims في المسارات القديمة** (`core/{errors,result}` · `core/text/normalize-arabic` · `assistance/state-machine/workflow` · `finance/state-machines/{disbursement-machine,donation-machine,guards}` · `home/stats-privacy`) تعيد التصدير الكامل ⇒ كل مستهلك قائم بلا تغيير. **تُحذف في M2b.**

**لا برميل جذري `contracts/index.ts`:** تصادم `DisbursementStatus`/`DISBURSEMENT_STATUSES`/`isDisbursementTerminal` بين محور الإدارة (5) وآلة التمويل (7) ⇒ الاستهلاك بمسار الوحدة، وبرميل `enums` يُصدّر أنواع التمويل بأسماء `Finance*`.

**النقي فقط من الإخفاء:** التجميع (`computeCommunityStats`/`totalRecordCount`) بقي في `home/stats-privacy.ts` لأنه يستورد أنواع الكيانات.

**مؤجّل إلى AD03:** آلات الشركاء/العروض/السوق/الوظائف/التطوع/الأعراس · `assistance/engine/**` · `weddings/engine/**` · `tools/budget/state/**` · المخططات المشتركة · Tokens.

---

## 15-د) حدود Mobile مقابل AZIB Admin (P17 Lite / ADR-0126)

| النطاق | Mobile (هذا المستودع) | AZIB Admin (مستقل) |
|---|---|---|
| مقدّم الطلب | ✅ استكمال · قرار · اعتراض · متابعة صرف · تأكيد استلام · سحب | — |
| متبرع / شريك / متطوع | ✅ مساراتهم الكاملة | — |
| طوابير المراجعة | ⛔ **لا شيء** | ✅ الطلبات/الشركاء/السوق/الوظائف |
| الصرف بضبط مزدوج | محاكي `(dev)` فقط | ✅ Maker/Checker حقيقي |
| الإشراف والبلاغات | تقديم بلاغ فقط | ✅ الفرز والتعيين والحسم |
| إدارة قواعد الأهلية | ⛔ قراءة فقط | ✅ التحرير والنسخ |
| **إغلاق الطلب** | ⛔ لا إغلاق تلقائي | ✅ قرار المراجع ⇒ يفعّل `assistanceCompleted` (#124) |

**العلم:** `src/config/featureFlags.ts` → `FEATURE_STAFF_CONSOLE` افتراضي **false**، **مفروض false عند `env.APP_MODE === 'production'`** (نفس محمول بوابة `(dev)`؛ **لا استخدام لـ`ENV`**). يُخفي مجموعة `(staff)` و`StaffShortcutSection`. **العلم لا يمنح صلاحية** — فحص الأدوار في `StaffLayoutGate` باقٍ بعده وdeny-by-default، والتحقق الفعلي RLS في P18.

**`AuditSink` (`src/core/audit`):** واجهة **`append` فقط** + `createAuditSink(repo)` **يُسقط `getById`/`list`**. أنواع بنيوية أدنى ⇒ **لا استيراد لأنواع المستودعات في `core`**. و`appendApplicationAudit` ضُيّق معامله إليه (صفر كسر للمستدعين).

**اشتقاق محور الصرف (`contracts/enums/disbursement-axis.ts`):** من **كل صفوف الطلب** بقاعدة **`min`**؛ `rejected ⇒ مُتجاهَل` · `disputed ⇒ approved` (ناقص معلن) · `pending ⇒ proposed`. **`crossAxisViolations` قبل أي كتابة**، وفشل المزامنة **يُسجّل ولا يُفشل** عملية ناجحة (**غير ذرّية** ⇒ P18).

**عرض الحالة:** كل شارة facing-applicant عبر `toApplicantView`؛ و**الخط الزمني يرشّح `application.*` + `isApplicationStatus`** ⇒ لا تُمرَّر حالة صرف كأنها حالة طلب. **السحب والاعتراض من `contracts` حصراً** (`canTransition` / `canOpenAppeal`).

---

## 15-هـ) طبقة الـvendor `src/contracts-vendor` (M2b / ADR-0127)

```
src/contracts-vendor/          # مولَّد من azib-contracts v0.1.0 · 460 ملفاً
├─ index.js/.d.ts              # البرميل الجذري (aliases ADMIN_* / JOB_APPLICATION_*)
├─ errors · result             # AppError · Result
├─ enums/                      # المحاور الثلاثة · الهجرة · العرض · المفردات المالية
├─ state-machines/             # 4 آلات أساسية + 9 آلات نطاق + allowed-actions
├─ schemas/ (+ admin/)         # 20 مشتركاً + 14 إدارياً
├─ eligibility · cost-sharing · budget · tokens · privacy · search
├─ permissions · sod · dto · types
└─ manifest.json               # version · tag · commit · checksums
```

**لماذا vendored لا اعتماد Git:** `npm 12.2.3` يمنع اعتمادات Git افتراضياً (**`EALLOWGIT`** · `allow-git=none`) — **ضابط سلسلة توريد لم يُعطّل**. الفشل عند **التثبيت**، قبل أي تحويل أو تحليل ⇒ استثناء `transformIgnorePatterns` أو `moduleNameMapper` لا يعالجه.

**اتجاه التبعية:** `features/repositories/providers/theme` → `contracts-vendor` → (لا شيء خارجها). **`core/errors.ts` و`core/result.ts` حدّ إعادة تصدير دائم بلا منطق** ⇒ ~200 مستهلك لم يُمسّوا، والـprobe يثبت **الهوية** لا نسخة.

**الـvendor داخل `src/`** ⇒ **babel-jest وMetro يحوّلانه تلقائياً** (`transformIgnorePatterns` يستثني `node_modules` فقط) ⇒ **صفر تعديل Jest/Metro · لا موك سلوكي**.

**الحراسة:** `scripts/check-contracts-vendor.cjs` **مربوط بـ`lint`** — يقرأ `manifest.json` ويفشل على أي **تعديل يدوي / نقص / زيادة**. التحديث عبر **`sync-contracts.cjs`** من clone عند الوسم، ويتحقق بـ**`git tag --points-at HEAD`** (لا `describe --exact-match` — وسمان على التزام واحد حالة طبيعية).

**ESLint:** `src/contracts-vendor/**` في `ignores`. **الكود المولَّد نظيف** ⇒ لافتاته «غير مستخدمة» (227 تحذيراً). **الاستثناء لا التقشير** — التقشير يكسر الـchecksum، و`--fix` فخّ، وخفض `reportUnusedDisableDirectives` إضعاف بوابة.

**theme:** الوحدات السبع إعادة تصدير من الـvendor؛ **`shadows` بـ`satisfies Record<string, ViewStyle>`** ⇒ توافق RN بلا توسيع النوع. `tokens/index/themes/dark/ThemeProvider/useTheme` لم تُمسّ.

**ازدواج معلن باقٍ (#120 جزئي):** 9 آلات نطاق بمسارات الميزات · 3 محركات · `src/schemas/**`. **وتباعد جيل zod (#128):** vendor ^4.6.7 ↔ Mobile ^3.25.76.

---

## 15-و) طبقة المهايئات الخلفية (P18b / ADR-0128…0133)

    src/adapters/supabase/
    ├─ client.ts          # وحده يستورد SDK وقت التشغيل · detectSessionInUrl:false
    ├─ session.ts         # currentUserId — import type فقط
    ├─ session-storage.ts # جسر SecureStore عبر token-vault (فتحة واحدة)
    ├─ errors.ts          # 42501→Forbidden · 23505→Conflict · PGRST116→NotFound
    ├─ rows.ts            # camelise سطحي · isUuid · page/rangeOf
    └─ realtime.ts        # wait:true · 32 منشوراً · رفض غير المنشور
    src/providers/supabase/   # auth (7 حقيقية/8 NotConnected) · storage · database
    src/repositories/supabase/ # 34 مهايئاً + saved-items/reports/json/wedding-realtime

**التفرّع على العميل المحقون لا على البيئة** ⇒ بلا عميل، سلوك backend **مطابق حرفياً** للسابق ⇒ **345/1980 صفر انحدار بالبناء**. و**`supabase-js` خارج رسم الاستيراد الافتراضي**.

**الحاويات:** `createProviderContainer({..., supabaseClient?})` و`createRepositoryContainer({..., supabaseClient?})` — **إضافة فقط**، ولا مزوّد 13.

**الحاضنة المنفصلة:** `jest.contracts.config.js` **يرث الأساس** ويبدّل 4 مفاتيح · **`jest.contracts.preset.js`** يرث `jest-expo/jest-preset` **ويُفرّغ `setupFiles`/`setupFilesAfterEnv`** (وإلا استُبدل `global.fetch` بنسخة XHR) · `tests/contracts-backend.setup.ts` **لا يموّك شيئاً** · الحاضنة **ترفض أي هدف غير محلي**.

**🔴 `0050` (backend):** `deleted_at is null` **خرج من سياسات SELECT** إلى **مرشّح قراءة المُهايئ** ⇒ **الإخفاء تضييق قراءة لا ضابط أمان**؛ RLS بقي مالكاً (ADR-0133).

**بوابة demo باقية:** **82 ملفاً** يعتمد `mode === 'demo'` ⇒ **التطبيق غير قابل للاستخدام في backend**؛ المهايئات مُثبتة **بالعقود لا بالشاشات** (#132).

---

## 16) AppMode

| الوضع | Adapters | Registry |
|-------|----------|----------|
| `demo` | 12 mock + **34 mock repos** (منها 2 مثبّتان) | `mock` → `connected` |
| `backend` (env كامل) | 12 NotConnected + 34 mock repos مؤقتاً | `configured` → `error` |
| `backend` (env ناقص) | نفسه | `disabled` → `error` |

**الأثر في backend:** لا أرقام demo إطلاقاً (ثلاث طبقات منع).

---

## 17) Provider Contracts (12)
Auth (15) · Database · Storage · Notification · Payment (ADR-0005) · Email/Sms · Analytics · Maps/Search · Ai (ADR-0006) · Content.
**لا مزوّد 13** — البث في المستودعات، والروابط والطباعة في وحدات حدودية.

---

## 18) Repository Contracts (34)
4 أنماط أصلية ⇒ 16، **+ 4 (P10)**، **+ 4 (P11)**، **+ 3 (P12)**، **+ 3 (P13)**، **+ 2 (P14)**، **+ 2 (P15)** ⇒ 34.
**توسيعات:** Application · Donation/Disbursement · Wedding · Partner/Offer · Souk · Job/Volunteer · **Content (إضافةً مع بقاء ReadOnly)**.
**ترخية واحدة موثّقة:** `Job.partnerId` اختياري/`null` (ADR-0076).
**مصنعان:** `crud-factory` (ذاكرة) و`persisted-factory` (AsyncStorage — للخطط والقوائم فقط).
**قيود:** Content/Audit ReadOnly أو AppendOnly · `populateDemoSeed` لا يغطي P10–P15 (استثناءان: `jobs` كامل، و`content` يُبذر في الحاوية).

---

## 19) Error Handling
`Result<T, AppError>` في كل المستودعات والمزوّدات.
**قاعدة:** لا كائن خطأ مُصنّع؛ `AppError.*` دائماً؛ ولا `ok:true/value:null` عند غياب مورد.
أكواد P15: `ARTICLE_NOT_FOUND` · `NO_SESSION` · `INVALID_SAVE` · `VIDEO_URL_BLOCKED` · `COMMITMENT_NOT_FOUND` · `NOT_COMMITMENT_OWNER` · `CLAUSES_NOT_ACKNOWLEDGED` · `UNKNOWN_CLAUSE` · `COMMITMENT_WITHDRAWN` · `INCOMPLETE_PERIOD` · `INVALID_PERIOD` · `INVERTED_PERIOD`.
**قيد:** `DevJobsScreen` يُسطّح كل فشل إلى `noPermission` (#88).

---

## 20) i18n و RTL
15 namespace · `ar` افتراضية · اللغة محفوظة. **لا namespace جديد في P15** (ADR-0110).
نصوص P15 في `learn:*` (التوعية + `charter.*` + `impact.*`).
**الوحدة (ريال/YER) من نص i18n** — `useHomeFormatters` يوفّر `number`/`percent`/`date` فقط.
**دروس ملزمة:** فحص **وجود** كل مفتاح · **ملف الترجمة كاملاً** · `locales/*.json` خارج فاحص العربية ⇒ مراجعة بشرية · لا ساعة في render · `rerender` في الاختبارات.

---

## 21) الوحدات الحدودية لـSDK (ADR-0022)
token-vault · image-pipeline · biometric · export-file (ممدّدة) · hash · document-pipeline · partners/external-actions · tools/pdf-service · **learn/video-boundary** · **providers/adapters/expo-notifications**.
**موك عام إلزامي:** أي حزمة أصلية يستوردها مزوّد على مستوى الوحدة تحتاج موكاً في `jest.setup.ts` (ADR-0122) — طُبّق على `expo-notifications` و`expo-device`.
**استثناء مصرّح به:** وحدتان لـ`expo-linking` بموافقة المالك (ADR-0109) — بند توحيد #103.

---

## 22) Seed
`mocks/seed/*` خارج `src/`: محتوى مُختلق، `dataOrigin='demo'`، لا PII.
مستقلة خارج الحزمة (15 مجموعة ثابتة): `assistance` · `wedding-planning` · `partner-marketplace` · `souk-marketplace` · `job-network` · **`learn-content`**.
**بذور المقالات تُمرَّر في الحاوية** لأن الموك يقبل `(options, seed)`.
**قوالب الأدوات ليست seed** — مفاتيح في `src/features/tools/guide/templates/*.ts`.

---

## 23) أدوات المطور والفحوص
`(dev)/index` · `integrations` · `auth` · `assistance` · `finance` · `partners` · `souk` · `jobs` · بوابة إنتاج على كل `(dev)/*`.
`check-hardcoded-arabic.mjs` · `check-dead-buttons.mjs`.
**قيود الفحوص:** لا تكشف زراً معطّلاً منطقياً، ولا testID غير مرسوم، ولا تصادم أسماء، ولا براميل أُسقطت منها وحدات غير مستهلكة، ولا **توكيداً ضعيفاً على حاوية لا تُبدّل قيمة** (#102).
**`expo-doctor` مثبّت** (ADR-0073).
**فحص يدوي إلزامي قبل الدفع:** `grep` نص أي مسار منقول في **كل** `src/` و`app/` بما فيها اختبارات ميزات أخرى.

---

## 24) Testing
- **Jest + jest-expo + RNTL v14** — **345 suites · 1980 tests** عند إغلاق P18b (بتقرير المالك).
- **مشروع حاضنة منفصل:** `db-contracts.yml` ⇒ **6 suites · 77 tests** على **stack محلي حقيقي**، بلا موك سلوكي. `crud`/`append-only` **حرفياً** على `budgetPlans`/`checklists`/`donations`؛ وحاضنة backend مستقلة (**30**) لـapplication/profile/program/audit.
- **الحاضنة خارج `npm test`** (`testPathIgnorePatterns`) و**ترفض أي هدف غير محلي**.
- **نقص العدد مقصود ومُطابَق:** اختبارات الوحدات المنقولة إلى الحزمة لا تُكرَّر هنا؛ **التكامل بقي** (round-trip · i18n · `core/errors+result` 25 · contrast 26 بـ17 زوجاً · stats-privacy 11 · normalize-arabic 5).
- **كل اختبار يرسم `Screen`** يلفّ بـ`SafeAreaProvider` + `initialMetrics` صريحة، و**كل `render` بـ`await`**.
- **فاحص الحدود مُختبَر وحدوياً** على حالات مصطنعة عبر `require('...cjs')` — لا يمسّ المستودع عند الاستيراد.
- **موك عام في `jest.setup.ts`** لـ`expo-notifications` و`expo-device`؛ موك ملف الاختبار يفوز عليه.
- اصطلاحات: `__tests__` · `await render/fireEvent/unmount` · **`rerender` بعد متغيّر وحدة (إلزامي)** · **لا تعيين لمتغيّر وحدة أثناء الرسم** · `AsyncStorage.clear()` أول سطر للمستودع المثبّت · موكات بمعاملات المستدعي · الساعة توافق التخزين · **لا توكيد شكلي**.
- **غير مغطى بـJest:** الحركة، Blur، الخطوط، EXIF، رفع الوسائط/السير، Carousel RTL، Confetti، الروابط على جهاز، عرض الصور، **توليد PDF حقيقي والخط المضمّن** ⇒ P20/P21.
- **بنود مفتوحة:** `DevSoukScreen` شكلية (#80) · اختبار «real bucket» لا يبدّل الدلو (#102) · **هشاشة توقيت في اختبارات الشاشات القديمة** (#106).

---

## 25) CI
**`ci.yml`:** checkout → **gitleaks** → setup-node → `npm ci` → **Expo Doctor (مثبّت)** → **`audit:gate`** (critical=0 · كل جذر high مُدرَج) → **`security:pii`** → `lint` (العربية + حارس checksum + `contracts:check`) → **Dead Buttons Check** → `typecheck` → `test --ci` (**349/2017**) → `web:export`.
**🔴 لا `continue-on-error` ولا `|| true` على أي بوابة** — خطوة audit الصورية أُزيلت.

**`db-contracts.yml` (منفصل):** تنظيف حاويات `supabase_*` المتخلّفة + **إثبات خلو المنفذ 54324** → استنساخ backend عند **`gate-G7a3`** + contracts عند `v0.1.0` → توليد الـenums/البذر → `supabase start` (**مخرجاته محجوبة**) → `db reset` بالبذر والـfixture → **حارس انحراف الأنواع** → `test:contracts` (**11/98**). **لا `continue-on-error` على أي بوابة.**
**\`contracts:check\` مربوط بـ\`lint\`** منذ M2b (#130 مغلق).
**لا `continue-on-error` على أي بوابة جودة.**

---

## 26) الحالات الحرجة التي يجب عدم كسرها

1. `PaymentProvider` بلا charge/capture/refund/createIntent/createPaymentMethod.
2. `AiProvider` بلا decide/approve/reject/block.
3. `dataOrigin='demo'` على كل كائنات Seed.
4. لا `service_role` ولا أسرار في العميل.
5. `backend` لا ينكسر عند غياب env.
6. `@/` aliases عبر resolver-typescript.
7. لا زر بلا وظيفة — ولا زر معطّل منطقياً.
8. قائمة سماح الروابط لا تُوسَّع إلا بـADR + اختبار.
9. حارس Staff deny-by-default.
10. `(dev)` محجوب في الإنتاج.
11. اللغة محفوظة وتُطبَّق عند الإقلاع.
12. مجلد الاختبار `__tests__`.
13. لا توكنات في Zustand/AsyncStorage/الروابط/السجلات/التصدير.
14. إعادة مصادقة قبل تغيير كلمة المرور وقبل جدولة الحذف.
15. فشل معالجة الصورة/المستند/السيرة ⇒ لا رفع.
16. كل capability معلَنة توجد كدالة في Mock وNotConnected.
17. واجهات Expo داخل وحداتها الحدودية (استثناء `expo-linking` مصرّح ومُسجّل).
18. لا نشر بلا موافقة سارية.
19. بطاقة الدعم وقصص الأثر بلا اسم/مبلغ/معرّف.
20. حجب العدد يحجب المبلغ معه — والبوابة على العدد.
21. دلو Real لا يُعرض في الرئيسية قبل P18.
22. لا استعلام واحد كبير للرئيسية.
23. حد الـStagger 8.
24. المحرك لا يُنتج قراراً.
25. ثروة الأقارب والميراث غير المستلم لا تدخل أي حساب.
26. كل عتبة ونطاق من ملف القواعد.
27. النقاط لا تُعرض للمتقدم.
28. لا معرّف خام في المسودة أو السجل.
29. آلة الحالات تُفرَض في الخدمة.
30. محاكيات `(dev)` demo فقط ولا تُغني عن مسار المستخدم.
31. العميل لا يكتب `verified` (تبرع).
32. لا إيصال قبل `verified`.
33. Maker ≠ Checker + إثبات + حد تراكمي.
34. بيانات Demo لا تدخل تقرير الأثر.
35. لا تأكيد دفع مُختَرع.
36. دلالة AppendOnly محفوظة.
37. مجموع حصص التكاليف = الإجمالي دائماً وبأعداد صحيحة.
38. لا اعتماد ميزانية بلا إجماع.
39. الخدمة تسلك مسار الآلة المعلن ولا تقفز حالتين.
40. كل مسار بلا `RequireAuth` يُسقط إسقاطاً عاماً.
41. اسم العرض داخل المجموعة بموافقة صاحبه فقط.
42. قواعد الدردشة مفروضة في الخدمة.
43. شارة التوثيق من سجل تحقق ساري فقط.
44. الروابط الخارجية بقائمة سماح وتأكيد.
45. السفير والمتطوع بلا قدرة على المستندات/المستفيدين.
46. مشاهدات وأعداد تجميعية محجوبة.
47. الآلة قبل الكتابة؛ ولا خطأ مُصنّع ولا نجاح كاذب.
48. مكوّنات الميزة بمسارها النسبي.
49. لا `price`/`amountPaid`/`currency` في سوق خير.
50. لا رقم تواصل ولا عنوان دقيق في وصف عام.
51. كشف الاتصال يستلزم القبول + موافقتين + طرفية.
52. رمز التسليم لطرف واحد ويُصغَّر عند حدود الـhook.
53. التقييم خاص بالفريق؛ وهوية المبلّغ محجوبة.
54. `titleKey`+`category` المطلوبان الوحيدان في عقد سوق خير.
55. السيرة `hasCv` فقط في القوائم.
56. قائمة المتقدمين للناشر المعني فقط.
57. لا شارة لناشر وظيفة؛ والراتب موسوم في كل سطح.
58. `VolunteerDeps` بلا طلبات مالية/مستندات/تقديمات.
59. العلم التشغيلي مشتق في الخدمة؛ و`expired` بفاعل system.
60. لا تصادم اسم بين نوع ومكوّن في برميل ميزة.
61. خطط الأدوات خاصة بمالكها؛ الملكية قبل أي كتابة.
62. المصنع المثبَّت يكتب قبل الالتزام بالذاكرة.
63. لا أسعار مضمّنة في القوالب؛ وتنبيه التقدير دائم.
64. التصدير محلي فقط؛ وكل نص مستخدم يدخل HTML يُهرَّب.
65. PDF أصلي فقط ⇒ حارس ويب يرفض قبل أي عمل.
66. ربط عنصر التجهيز ببند يتحقق من ملكية البند.
67. **`ContentRepository` يبقى ReadOnly؛ والبذور تُمرَّر صراحةً في الحاوية.**
68. **عارض المحتوى لا يُخرج HTML ولا يستخدم WebView؛ الرسم `Text` فقط.**
69. **روابط الفيديو بـHTTPS وبادلة تنتهي بشرطة، وتأكيد قبل المغادرة؛ و`ExternalKind` لا يُمسّ.**
70. **عدد الملتزمين محجوب دون الحد؛ والأسماء بموافقة منفصلة سارية بلا ترتيب ولا شارات.**
71. **موافقة النشر تُقرأ محروسة وترفض افتراضياً؛ والسحب يُسقط القصة فوراً.**
72. **backend لا يعرض أي رقم demo؛ والمقياس بلا مصدر `unavailable` بسبب معلن لا صفر.**
73. **حمولة الحدث ونص الإشعار مفاتيح ومعرّفات فقط؛ حارس PII في الناقل والمخطط معاً.**
74. **الملكية قبل قراءة/تعليم/حذف أي إشعار؛ ووجهته داخلية مكتملة فقط.**
75. **البحث من إسقاط عام بـ7 أنواع سماح؛ و`selectSafeDocuments` يُسقط لا يرمي.**
76. **مشترك واحد في الناقل، وbackend لا يشترك؛ والنشر لا يرمي ولا يغيّر نتيجة الميزة.**
77. **الحاوية تُسطّح المزوّدين (`container.notification`)؛ `repositories` وحدها حقيبة.**
78. **التطبيع مصدره `contracts/text`؛ `core/text` و`features/search/state` shims. المزوّد يرشّح والميزة ترتّب ⇒ لا منطق موازٍ.**
79. **كل استيراد داخل `src/contracts` نسبي؛ الفاحص يرفض أي `@/` أو حزمة خارجية أو هروباً من الحدود.**
80. **المفردات قبل الآلات؛ وعقود المستودعات تستورد من `contracts` لا العكس.**
81. **لا برميل جذري لـ`contracts` عند تصادم أسماء نطاقين؛ الاستهلاك بمسار الوحدة.**
82. **النقي فقط يُنقل؛ ما يستورد أنواع كيانات يبقى في ميزته.**
83. **سكربت CLI قابل للاختبار الوحدوي ⇒ `.cjs` بـ`module.exports`؛ لا تعديل إعداد Jest العام لأجل ملف.**
84. **لوحة الموظفين في AZIB Admin لا في الهاتف؛ `FEATURE_STAFF_CONSOLE` افتراضي false ومفروض في الإنتاج.**
85. **العلم يُخفي فقط ولا يمنح صلاحية؛ فحص الأدوار باقٍ بعده وdeny-by-default.**
86. **`AuditSink` إلحاق فقط؛ لا قراءة ولا تعديل ولا حذف، ولا أنواع مستودعات في `core`.**
87. **محور الصرف يُشتق من كل الصفوف بقاعدة `min`؛ إسقاط `rejected/disputed` صريح ومُختبَر.**
88. **لا إغلاق تلقائي للطلب؛ وكل عرض حالة facing-applicant عبر `toApplicantView`، والخط الزمني لأحداث الطلب فقط.**
89. **العقود تُستهلك من `src/contracts-vendor` المولَّد من وسم مثبّت — لا اعتماد Git ولا تعطيل لضابط npm.**
90. **الـvendor لا يُحرَّر يدوياً؛ التحديث عبر `sync-contracts.cjs` فقط، والـchecksum بوابة في `lint`.**
91. **`core/errors` و`core/result` حدّ إعادة تصدير دائم بلا منطق — لا نسخة ثانية من `AppError`/`Result`.**
92. **الكود المولَّد يُستثنى من ESLint ولا تُقشَر لافتاته ولا تُخفض `reportUnusedDisableDirectives`.**
93. **التحقّق من الوسم بـ`tag --points-at` لا `describe --exact-match` — تعدّد الوسوم على التزام واحد طبيعي.**
94. **المهايئات تُبنى عند حقن عميل فقط؛ وبلا عميل يبقى سلوك backend مطابقاً حرفياً.**
95. **`client.ts` وحده يستورد SDK وقت التشغيل؛ و`currentUserId` من `session.ts` بـ`import type`.**
96. **التوكنات في SecureStore عبر `token-vault` — لا AsyncStorage؛ وفتحة واحدة للجسر.**
97. **مسار غير ممنوح ⇒ Forbidden/NotConnected صادق — لا تضعيف منح لتمرير عقد.**
98. **فلتر الأرشفة في قراءة المُهايئ لا في سياسة SELECT (وإلا منعت الأرشفة بـ42501).**
99. **إزالة `preset` من إعداد Jest تُزيل التحويل؛ و`setupFiles: []` لا يُلغي المدموج ⇒ preset مخصّص.**
100. **اسم الكائن في Storage يشمل بادئة المالك** — التجريد للتفويض فقط، والاسم الكامل للتنزيل والحذف.
101. **حد الحاوية يسبق الدالة** — مسبار الحجم يختار حاوية حدّها أعلى من الحالة.
102. **`expires_at=1` لا `0`** لفرض انتهاء truthy وماضٍ.
103. **الوسم العابر يشمل المهاجرات والتهيئة وكود الدالة** (`gate-G7a3`).
104. **سجل audit في `scripts/` دائماً** — بيانات آلة لا نثر توثيقي.
---
## 27) تحديث P20 (2026-12-30)
### CI — android-dev-build.yml
`workflow_dispatch` فقط (ليس بوابة جودة): setup-node(.nvmrc)→npm ci→setup-java(17)→`expo prebuild --clean --no-install`→`assembleDebug assembleRelease`→**بوابة mapping.txt غير فارغ**→خطوة قياس الحزمة (MiB، دليل لا بوابة)→رفع APK. release موقّع debug (تحقق لا نشر).
### طبقة secure-persistence
`repositories/mock/secure-persistence.ts` تقسيم جيلين ≤1024 بايت UTF-8 عبر `token-vault.createNamedSlot` (ADR-0143/0144) · ترحيل من AsyncStorage · ويب AsyncStorage معلن. `persisted-factory` يستهلكه.
### useOnlineManager
`src/hooks/useOnlineManager.ts` يربط NetInfo بـonlineManager · مركّب في `ShellBanners` (ADR-0146).
### اصطلاح __reset
موك SecureStore العالمي يحمل `__reset` + `beforeEach` عام (ADR-0150) · موك ملفّي بلا `__reset` يُتخطّى.
