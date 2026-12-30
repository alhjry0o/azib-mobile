# DEVELOPMENT_PROGRESS — حالة المراحل

> يُحدَّث في نهاية كل مرحلة. الحالات: `Not Started` / `In Progress` / `Blocked` / `Done`.
> **Done** = تنفيذ + تحقق فعلي + تحديث وثائق + تقرير صادق.
> **عام المستودع:** لا أسرار ولا بيانات حقيقية.

---

## جدول المراحل (24 + مراحل التشابك)

| # | المرحلة | الحالة | تاريخ الإنجاز | ملاحظات |
|---|---------|--------|----------------|---------|
| P01 | Governance | Done | 2026-11-08 | وثائق فقط. |
| P02 | Init | Done | 2026-11-09 | SDK 58 · React 19.3 · Node 26 · ESLint 9. |
| P03 | Core Platform | Done | 2026-11-12 | 12 providers · 16 repos · seed · ARCHITECTURE. |
| P04 | Design System | Done | 2026-11-14 | 42 مكوّناً · 565 اختباراً · 71 suite. |
| P05 | Shell + Onboarding | Done | 2026-11-16 | 3 أجزاء · 623 اختباراً · ADR-0012…0015. |
| P06 | Auth / Profile / Settings / Legal | Done | 2026-11-16 | 3 أجزاء · 780 / 110 · ADR-0016…0022. |
| P07 | Home Dashboard & Discovery | Done | 2026-11-16 | جزءان · 869 / 129 · ADR-0023…0026. |
| P08 | Assistance & Eligibility Engine | Done | 2026-11-16 | 3 أجزاء · 1020 / 155 · ADR-0027…0032. |
| P09 | Financial Assistance Architecture | Done | 2026-11-16 | 3 أجزاء · 1138 / 178 · ADR-0033…0039. |
| P10 | Group Weddings | Done | 2026-11-16 | 3 أجزاء · 1270 / 207 · ADR-0040…0050. |
| P11 | Partners + Ambassadors | Done | 2026-11-26 | 3 أجزاء · 1396 / 231 · ADR-0051…0060. |
| P12 | Souk Al Khair | Done | 2026-11-26 | 3 أجزاء · 1503 / 252 · ADR-0061…0073. |
| P13 | Jobs & Volunteer Network | Done | 2026-11-26 | 3 أجزاء · 1605 / 274 · ADR-0074…0086. |
| P14 | Budget Calculator & Preparation Guide | Done | 2026-11-26 | 3 أجزاء · 1709 / 291 · ADR-0087…0098. **#94 مفتوح.** |
| P15 | Education, Charter & Impact Reports | Done | 2026-11-26 | 3 أجزاء · 1805 / 311 · ADR-0099…0111. **#105/#17 مفتوح.** |
| P16 | Notifications & Unified Search | Done | 2026-12-05 | **5 ردود (إخفاق القاعدة 7)** · 336 / 1941 · ADR-0112…0123. |
| M2 (P16.5) | Contracts Consolidation & State Unification | Done | 2026-12-08 | 3 أجزاء · 343 / 1993 · ADR-0124/0125 · **G1**. |
| P17 (Lite) | Staff Console Deferral & Applicant-Side Completion | Done | 2026-12-09 | جزءان · 350 / 2025 · ADR-0126 · **G2**. |
| **M2b (P17.5)** | **Adopt azib-contracts Package** | **Done** | **2026-12-09** | **vendored مثبّت بوسم `v0.1.0`** · **345/345 suites · 1980/1980 tests** · lint **0 أخطاء/0 تحذيرات** · Doctor 20/20 · CI أخضر · ADR-0127 · **G5 مُحقَّقة بالأدلة**. |
| Admin AD01–AD03 | Governance · Setup · Contracts | Done (في مستودعيهما) | 2026-12-09 | contracts **43/329** · Admin **6/25** · **G3/G4**. |
| AD09 | Backend Foundation ⇒ G6 | Done (في `azib-backend`) | 2026-12-17 | 16 مهاجرة · **15/53 pgTAP** · 3 دوال Edge · **G6**. |
| P18a | Backend Layer 1 (في `azib-backend`) | Done | 2026-12-17 | **50 مهاجرة بعد `0050`** · **38/175 pgTAP** · 57 جدولاً · 11 دالة · **G7a + `gate-G7a1`**. |
| **P18b** | **Supabase Adapters & Contract Harness** | **Done** | **2026-12-17** | **34/34 مهايئاً** · `ci.yml` **345/1980** · `db-contracts.yml` **6/77** · ADR-0128…0134 · **G7b مُحقَّقة بالأدلة**. |
| **P19** | **Security & Privacy Hardening** | **Done جزئياً** | **2026-12-17** | **3 أجزاء** · `ci.yml` **349/2017** ·  `db-contracts` **11/98** · backend **51 · 44/219 · 58 · 11** · ADR-0135…0142 · **`gate-G8` جزئية — `#7` لم يُحسم**. |
| P20 | Offline / Perf / A11y | **Done (انحراف نطاق معلن + فجوات قياس)** | 2026-12-30 | **3 أجزاء** · \`ci.yml\` **353/2045** · \`db-contracts\` **11/98** · backend لم يُمسّ · ADR-0143…0150 · جهاز 9/9 · R8 بأثر mapping.txt · **#100 native/#94/#109 منفّذة** · أربعة بنود HRD-4 مؤجّلة مع #132 · **\`gate-G9\` مقترحة**. |
| P21 | Testing | Not Started | — | **الصف التالي** · Playwright + pgTAP + فحص هشاشة التوقيت (#106) + البنود الجهازية المفتوحة + فجوات القياس. |
| P22 | GitHub Actions | Not Started | — | الفاحص في P05؛ Doctor في P12؛ حارس الحدود في M2؛ **حارس checksum في M2b**. |
| P23 | Docs | Not Started | — | يُستكمل README. |
| P24 | Final Integration | Not Started | — | مسار كامل حقيقي. |

---

## قوائم التحقق السابقة (مختصرة)

### P01–P15
- [x] الحوكمة · Expo SDK 58 · Core Platform · Design System · Shell · Auth/Profile/Settings/Legal · Home · Assistance+Engine · Finance · Weddings · Partners · Souk · Jobs+Volunteers · Tools · Education/Charter/Impact.

### P16
- [x] ناقل 16 نوعاً · سجل الأنواع/القوالب/الأولويات · الهدوء والتفضيلات · التجميع والعزل · التطبيع العربي · قائمة سماح البحث · مركز الإشعارات · الشارة (#20) · البحث الموحّد · أحداث السوق (#84) والتوجيه (#85) · 336 / 1941.

### M2 (P16.5)
- [x] 3 محاور + 31 انتقالاً + ثوابت · هجرة الـ13 عند القراءة · إعادة التسمية الذرّية · النقل إلى `src/contracts` + 8 shims + الفاحص · 343 / 1993.

### P17 (Lite)
- [x] `FEATURE_STAFF_CONSOLE` (افتراضي false · مفروض في الإنتاج · لا يمنح صلاحية) · صفحة `(staff)` صادقة · `AuditSink` إلحاق فقط · اشتقاق محور الصرف من كل الصفوف · `toApplicantView` في الشارات · `canTransition`/`canOpenAppeal` مصدر واحد (**#119 مُغلق**) · 350 / 2025.

---

## قائمة تحقق M2b (P17.5)

### المسار والحسم
- [x] **محاولة اعتماد Git فشلت فعلاً:** `npm error code EALLOWGIT — Fetching packages of type "git" have been disabled`. **npm 12.2.3 (`allow-git=none`) ضابط سلسلة توريد** — **ليس ESM ولا عيب كود**.
- [x] **لم يُعطّل الضابط** ولم يُضف `allow-git=all` ⇒ **المسار vendored** كما ينص البرومبت.
- [x] **صيانة منفصلة:** حُذف الاعتماد الفاشل · حُذف probe الفاشل · `expo install --fix` حاذى 6 حزم ⇒ **Doctor 20/20** · الأساس **351/2039**.
- [x] **`src/contracts-vendor/` مولَّد من `v0.1.0`** · SHA **`72ba151e8c96fe8d87c5b757af6ebe2870ef2e54`** · **460 ملفاً** + `manifest.json`.
- [x] **التحقّق بـ`git tag --points-at HEAD`** لا `describe --exact-match` — **الوسمان `v0.1.0` و`gate-G4` على الالتزام نفسه**.
- [x] **الـvendor داخل `src/`** ⇒ babel-jest وMetro يحوّلانه ⇒ **صفر تعديل Jest/Metro · لا موك سلوكي**.

### الحراس وإعادة التوجيه
- [x] **`check-contracts-vendor.cjs` مربوط بـ`lint`** · يفشل على أي تعديل يدوي/نقص/زيادة.
- [x] **تقاعد `check-contracts-boundary.cjs` واختباره** (9 اختبارات) — كان سيرمي ENOENT.
- [x] **`repoint-contracts.cjs --write` طُبّق على 17 ملفاً** بعد أن كان غير مُطبَّق (9 أخطاء استيراد باقية).
- [x] **الـvendor مستثنى في `ignores` بـESLint** — **227 تحذير «Unused eslint-disable»** زالت بالاستثناء، **لا بتقشير اللافتات** (يكسر checksum) ولا `--fix` ولا خفض البوابة.
- [x] **كل السكربتات `.cjs` بـ`module.exports`** (ADR-0125).

### الحذف والإبقاء
- [x] **حُذف:** `src/contracts/**` · **5 shims** · الحارس القديم واختباره · **اختبارات الآلات الأربع** (30).
- [x] **🔴 إغفال حاجز مُصلَح:** اختبارات الآلات تستورد الـshims **نسبياً** (`'../workflow'`) فلم يلتقطها `grep` الذي بحث عن `state-machine/workflow`.
- [x] **أُبقي بقرار:** **`core/errors.ts`/`core/result.ts` حدّ إعادة تصدير دائم بلا منطق** (~200 مستهلك لم يُمسّوا · الـprobe يثبت **الهوية**) · **`home/stats-privacy.ts`** (تجميع حيّ، ليس shim خالصاً).
- [x] **theme السبع** من الـvendor · **`shadows` بـ`satisfies Record<string, ViewStyle>`** · `tokens/index/themes/dark/ThemeProvider/useTheme` **لم تُمسّ**.
- [x] **لم تُحذف ولم تُعدّل:** `core/__tests__/{errors,result}.test.ts` (25 runtime) · `theme/__tests__/contrast.test.ts` (**26 runtime · 17 زوجاً**) · `home/__tests__/stats-privacy.test.ts` (11) · `search/state/__tests__/normalize-arabic.test.ts` (5).

### دفتر الأعداد — بالمقيس
| البند | suites | tests |
|---|---|---|
| الأساس بعد الصيانة | 351 | 2039 |
| − `check-contracts-boundary.test.ts` | −1 | **−9** |
| − `src/contracts/enums/__tests__` (7 ملفات) | −7 | −49 |
| − اختبارات الآلات الأربع | −4 | −30 |
| + `check-contracts-vendor` 8 · `sync-contracts` 3 · `repoint-contracts` 6 · `consumption` 8 · `contracts-view-roundtrip` 2 · `contracts-view-i18n` 2 | +6 | +29 |
| **المقيس** | **345** | **1980** |

**تصحيح محاسبة مُثبَت:** حارس الحدود القديم كان **9 اختبارات لا 10** — يحلّ فرق الـ+1 المُعلن سابقاً بلا سبب مُختلَق.

**مسارات إعادة التوطين:**
- `src/contracts/enums/__tests__/legacy-view-roundtrip.test.ts` → **`src/features/assistance/__tests__/contracts-view-roundtrip.test.ts`** (2)
- تأكيدات i18n من `src/contracts/enums/__tests__/applicant-view.test.ts` → **`src/features/assistance/__tests__/contracts-view-i18n.test.ts`** (2)

### النتيجة
- [x] **345/345 · 1980/1980 · lint 0 أخطاء/0 تحذيرات · typecheck نظيف · Doctor 20/20 · CI أخضر** (بتقرير المالك 2026-12-09).
- [x] contracts **43/329** · Admin **6/25** — **لم يُمسّا**.
- [x] **G5 مُغلقة:** سطر `CONTRACTS_VERSION=v0.1.0` + ربط `contracts:check` بـ`lint` (يمر) + وسم `gate-G5` على هذا الالتزام.
- [ ] **#120 مغلق جزئياً** · **#128** ازدواج zod · **#129** انضباط الـvendor · **#130** ربط `contracts:check` · **#131** استثناء ESLint.

---

## قائمة تحقق P18b — أربعة أجزاء (انحراف سقف معتمد مرة واحدة)

### P18b.1 — النواة + 3 مزوّدين + 10 مهايئات
- [x] `client.ts` (وحيد استيراد SDK وقت التشغيل) · `session.ts` (`currentUserId` بـ`import type`) · `errors.ts` · `rows.ts` · `session-storage.ts` · `realtime.ts`.
- [x] **جسر الجلسة على SecureStore عبر `token-vault`** — **لا AsyncStorage للتوكنات** · `detectSessionInUrl:false`.
- [x] **3 مزوّدين**: auth (**7 حقيقية / 8 NotConnected**) · storage (مسار بمعرّف المالك) · database.
- [x] **التفرّع على العميل المحقون لا على `isSupabaseConfigured`** ⇒ **345/1980 لم تنحدر بالبناء**.
- [x] الأنواع المولَّدة ملتزَمة + `check-db-types-drift.cjs`.
- [x] **B19 محسوم من `0039`**: INSERT على `notifications` **ممنوح للمالك** ⇒ ليس حاجزاً.

### P18b.2 — 15 مهايئاً (شركاء · سوق · وظائف · تطوع)
- [x] **مساعدان مشتركان** (`saved-items` · `reports`) — صفر تكرار ثلاثي.
- [x] **13 مساراً مرفوضاً بصدق** · لا UPDATE مباشر لأي حالة.
- [x] **`soukChat.reportMessage ⇒ NotConnected`** (منح UPDATE موجود، سياسة UPDATE ناقصة).
- [x] **`view_count` غير ممنوح** ⇒ `recordView` NotConnected · `getViews` لا يُصفّر غير المقروء.
- [x] **`volunteers.delete` · `volunteerTasks.create` ⇒ Forbidden**.
- [x] **الأرشفة حيث `deleted_at` ممنوح** + مرشّح قراءة حيث سياسة المالك بلا شرط.

### P18b.3 (أ) — 9 مهايئات + Realtime للتصويت
- [x] **34/34 مهايئاً · صفر موك مع عميل محقون**.
- [x] `weddings.create` يرفض `coOrganizerIds` · `FORBIDDEN` يشمل `withdrawalPolicyVersion`.
- [x] **الحذف النهائي للخطط/القوائم معتمد** (`deleted_at` غير ممنوح UPDATE، DELETE ممنوح).
- [x] **`wedding-realtime.ts`** على `wedding_polls`/`wedding_votes` — **بلا منفذ عقدي** ⇒ وحدة إضافية غير مربوطة.
- [x] **انسداد تمهيد عضوية العرس معلن** · `updateServiceRequest`/`purgeOlderThan` Forbidden.

### P18b.3 (ب) — الحاضنة + workflow
- [x] **`crud.contract.ts` و`append-only.contract.ts` حرفياً** على `budgetPlans`/`checklists`/`donations` بأصل `real`.
- [x] **حاضنة backend مستقلة** لـapplication/profile/program/audit (**30 توكيداً**) — **صفر تعديل للعقود الخمسة · صفر تضعيف منح**.
- [x] **`weddings.test.ts` يقيس الانسداد** ولا يخترع نجاحاً · **مسبار توصيل Realtime بلا مقبس**.
- [x] **`tools-engagement.test.ts`**: حذف نهائي معتمد · `initiatives` idempotent · حفظ مقال بslug · **إثبات فلتر الأرشفة عبر `request_account_deletion()`**.
- [x] **`db-contracts.yml`** يستنسخ backend عند **`gate-G7a1`** · stack محلي · `SUPABASE_LOCAL=1` · حارس الانحراف · `test:contracts`.

### 🔴 الإصلاحات الستة بعد P18b.3 (ب)
- [x] **1 — `jest.contracts.config.js` عاد يرث الأساس كاملاً** ويبدّل **أربعة مفاتيح فقط**. السبب: إزالة الـpreset أزالت **التحويل نفسه**؛ و`setupFiles: []` **لا يُلغي** setupFiles القادمة من الـpreset لأن **Jest يدمجها**.
- [x] **2 — `jest.contracts.preset.js` جديد** يرث `jest-expo/jest-preset` **ويُفرغ `setupFiles` و`setupFilesAfterEnv`**. السبب: setupFiles الخاصة بـRN **تستبدل `global.fetch` بنسخة XHR** لا تعمل في Jest ⇒ **`"undefined" is not valid JSON`**.
- [x] **3 — backend `0050_archival_read_filter.sql`**: نقل `deleted_at is null` **من سياسات SELECT إلى مرشّح القراءة** لـ`profiles`/`assistance_applications`/`donations`. السبب: **Postgres يُطبّق شرط SELECT على الصف الجديد في UPDATE** ⇒ الأرشفة كانت ترمي **`42501 new row violates row-level security policy`**. **الملكية · WITH CHECK للإدراج · منع كتابة الحالات: لم تُمسّ.** وسم **`gate-G7a1`**.
- [x] **4 — مرشّحات `.is('deleted_at', null)`** في `profiles.ts`/`applications.ts`/`donations.ts` حتى يكون `getById ⇒ null` بعد الأرشفة صادقاً.
- [x] **5 — `append-only-donations.test.ts`: حساب جديد لكل اختبار.** السبب: العقد المحمي يوكّد **أعداداً مطلقة (3 و5)**، والتنظيف بالأرشفة كان يترك **تراكمات (4 و9)**. الحساب الجديد يضمن الصفر بالبناء.
- [x] **6 — `db-contracts.yml` يستنسخ `gate-G7a1`** لا `gate-G7a`، لأن **`0050` غير موجودة في الوسم القديم**.

### دفتر الأعداد — بالمقيس
| المشروع | ملفات | توكيدات | ملاحظة |
|---|---:|---:|---|
| `ci.yml` (`npm test`) | **345** | **1980** | **صفر انحدار** عبر P18b.1/2/3أ/3ب |
| `db-contracts.yml` (`test:contracts`) | **6** | **77** | 9 + 9 + 5 + 30 + 11 + 13 |
| backend pgTAP | 38 | 175 | **لم يتغيّر بـ`0050`** |

### دروس P18b المُلزِمة
- [ ] **إزالة `preset` من إعداد Jest تُزيل التحويل** — لا تُفرّغ الإعداد، **ارثه وبدّل مفاتيح محددة**.
- [ ] **`setupFiles: []` لا يُلغي ما يأتي من الـpreset** (Jest يدمج) ⇒ **preset مخصّص يُفرّغها** هو الحل.
- [ ] **setupFiles الخاصة بـRN تستبدل `global.fetch`** ⇒ أي عميل HTTP حقيقي يفشل بـ`"undefined" is not valid JSON`.
- [ ] **شرط `deleted_at is null` في سياسة SELECT يمنع الأرشفة** — Postgres يفحص الصف الجديد في UPDATE ⇒ **الفلتر مكانه القراءة لا السياسة**.
- [ ] **عقد يوكّد أعداداً مطلقة يحتاج حساباً جديداً لكل اختبار** لا تنظيفاً بالأرشفة.
- [ ] **الوسم يجب أن يحوي المهاجرة التي يعتمد عليها الـworkflow** (`gate-G7a1` لا `gate-G7a`).
- [ ] **التفرّع على حقن العميل** يُثبت صفر الانحدار **بالبناء** لا بالحظ.
- [ ] **مسار غير ممنوح ⇒ Forbidden/NotConnected صادق** — **لا تضعيف منح لتمرير عقد**.

---

## قائمة تحقق P19 — ثلاثة أجزاء (السقف عاد بعد تجاوز P18b لمرة واحدة)

### P19.1 — backend
- [x] **`0051_edge_rate_limits`**: جدول + `consume_rate_limit` · RLS + revoke · **لا منح لـauthenticated/anon** · **غير منشور** · يُبقي نافذتين ذاتياً.
- [x] **`config.jsonc`**: `minimum_password_length=8` · `password_requirements="letters_digits"` · `secure_password_change=true`. **`require_current_password` بقي معطّلاً**.
- [x] **اختبارات سلبية مولَّدة من الكتالوج**: 5 فاعلين (`anon` · مالك · غير مالك · staff aal2 بصلاحية · staff aal2 بلا صلاحية) × 45 جدولاً.
- [x] **منع UPDATE الحالة** بـ`set status = status where false` (غير فارغ بلا fixtures) + استثناءان معلنَان.
- [x] **`0041` يسدّ #145**: دلالة `0050` بنصفيها (أرشفة تعمل · **الإخفاء ليس ضابط أمان**).
- [x] **`0042` فحص PII** على المناظير الستة · **`0043` حد المعدل**.
- [x] **`_shared/rate-limit.ts` fail-closed** · **`validate-upload` بطبقتين**.

### P19.2 — mobile
- [x] **فصل التوكن**: access في الذاكرة · refresh في SecureStore · **`expires_at=1`**.
- [x] **`signOut` global→local** + **تنظيف الخروج** في المخزنين (بلا ترحيل AsyncStorage).
- [x] **بوابة audit من طبقتين** + **سجل 7 مدخلات** · override **`cross-spawn ^7.1.1`**.
- [x] **gitleaks · Dependabot · `security:pii`** · **إزالة `continue-on-error` و`|| true`**.
- [x] **`.gitleaks.toml` بصيغة `[allowlist]` المفردة** بمسارات فقط · **لا قاعدة معطّلة**.
- [x] **محاذاة Expo SDK 58 الثانية داخل P19** ⇒ Doctor 20/20 · **بلا `expo.install.exclude`**.

### P19.3 — الإثبات HTTPي والضابط التعويضي
- [x] **`password-policy` (5)** · **`upload-enforcement` (4)** · **`privacy-lifecycle` (5)** · **`idor-negative` (4)** · **`auth-provider` (8)**.
- [x] **`'mocks'` في `SCAN_ROOTS`** + اختبارا تغطية ⇒ **الضابط التعويضي لسماح gitleaks**.
- [x] **ملء `id`** من الـscan المقيس · **`css-select` `id:null` مشروع** (`via[]` نصوص فقط).
- [x] **الأنواع أُعيد توليدها والتزامها** بعد `0051` ⇒ حارس الانحراف أخضر.

### 🔴 سلسلة التصحيحات الـ26 — كاملة لا مختصرة

**P19.1**
1. **`validate-upload`**: حُذف **سطرا `export { SIGNED_URL_UNUSED }` المكرران (43 و188)** · و`KIND_BUCKET` صار **`Record<UploadKind, Bucket>`** لأن `noUncheckedIndexedAccess` يجعل فهرس `Record<string,…>` محتمل الغياب.
2. **`0038`**: منح على الجداول المؤقتة (الكتابة تحت دور مُبدَّل كانت ترمي permission denied) · **`probe_ids`** لالتقاط المالك/غير المالك **حتمياً** (ترتيب `created_at` متطابق داخل معاملة واحدة) · **عنصر السوق صار `draft`** لأن `available` **قابل للتصفح عمداً** فليس IDOR · استعادة الدور داخل حلقة `anon` بـ`set_config` مباشرة (**anon لا يملك USAGE على schema tests**).
3. **`0039``:** **psql لا يُبدّل `:'var'` داخل `$$…$$`** ⇒ المعرّفات تُمرَّر بجدول مؤقت · منح على أربعة جداول مؤقتة.
4. **`0040`**: مسبار الكتابة المتقاطعة كان يكتب في **بادئة الجلسة نفسها** ⇒ صار في بادئة **المالك الآخر** · استعادة الدور بعد `anon` بـ`set_config`.
5. **رُفض «التصحيح الذاتي» `plan(7)⇒plan(8)`** في `0043` — **`plan(7)` كان صحيحاً** والمجموع **219 لا 220**.
6. **`0016`**: العدّاد **57⇒58**.
7. **`config.jsonc`**: 8 · letters_digits · `secure_password_change=true` · **`require_current_password` معطّل** (المهايئ لا يمرّرها).

**P19.2**
8. **`parse5` أُضيف للسجل** (`GHSA-wp8c-jm64-5g84`) — كان **جذر high غير مُدرَج يُسقط البوابة حتماً**.
9. **حُذفت أربع severity خاطئة** (`minimatch`/`glob`/`css-what`/`terser` **moderate** لا high) **+ مدخل zod المكرر** ⇒ **7 مدخلات**.
10. **`persistent` أُضيف** إلى `FakeVault` و`Slot` (**TS2345**).
11. **`export function` حُذفت** من دوال `audit-gate.cjs` الأربع.
12. **تعليقات `eslint-disable` التخمينية حُذفت** — فخّ **ADR-0127** (لافتة غير مستخدمة تُسقط بوابة 0 تحذيرات).
13. **`autoRefreshToken:true`** ليطابق `client.ts` · **العميل الثاني يُنشأ بعد التسجيل**.
14. **`expires_at: 0 ⇒ 1`** — الصفر **falsy** وقد يُقرأ «لا انتهاء» ⇒ لا تجديد قسري. **`1` ثانية epoch truthy وماضية**.
15. **`.gitleaks.toml`**: **`[[allowlists]]` قُرئت ولم تُطبَّق على القواعد الموروثة** (الدليل: حتى سماح مسار حرفي لم يُطبَّق) ⇒ **`[allowlist]` المفردة بمسارات فقط**. **لا قاعدة عُطّلت و`--exit-code=2` باقٍ.**
16. **`db-contracts.yml`**: تنظيف حاويات `supabase_*` المتخلّفة + **إثبات خلو المنفذ 54324** قبل `start`.
17. **محاذاة Expo SDK 58 الثانية داخل P19**: expo ~58.1.5 · expo-linking ~58.0.18 · expo-router ~58.1.2 · expo-sharing ~58.0.25 · expo-splash-screen ~58.0.16 · jest-expo ~58.0.18 ⇒ **Doctor 20/20** · **بلا `expo.install.exclude`**.
18. **override `cross-spawn ^7.1.1`** + إعادة توليد الـlock.

**P19.3**
19. **`upload-enforcement`**: حاوية `avatars` حدّها **5MiB** فكانت سترفض 5MiB+1 **قبل الدالة** ⇒ **`application-docs` (10MiB) + `kind:'application-doc'`**.
20. **`privacy-lifecycle`**: إدراج `profiles` كان بلا **`gender`/`marital_status`** (NOT NULL).
21. **اختبار PII**: `partner.contactPhone` **لا يطابق** `SENSITIVE` ⇒ **`partner.phone`**.
22. **`idor-negative`**: حذف غير المالك على `application_documents` **يرمي 42501 (لا منح DELETE)** لا صفر صفوف ⇒ **التوكيد صُحّح per ADR-0009** · **لم يُضف أي منح**.
23. **`auth-provider.test`**: `reasonKey` غير موجود في `DeleteAccountInput` ⇒ المُنفّذ يتجاهل المعامل أصلاً.
24. **🔴 `validate-upload` عيب حقيقي كشفته الحاضنة**: كان **يُجرّد بادئة المالك ثم يُنزّل المسار المُجرَّد**، واسم الكائن في Storage **يشمل البادئة** ⇒ **كل تنزيل يفشل (404) وكل حذف يستهدف اسماً غير موجود** (رفض بلا حذف فعلي). **الإصلاح: `objectName` = المسار الكامل للتنزيل والحذف معاً** · وفحص البادئة **تفويض فقط**.
25. **إعادة تثبيت الوسم مرتين**: `gate-G7a1 ⇒ a2` (التهيئة + الدالة + `0051`) ثم **`a2 ⇒ a3`** (إصلاح اسم الكائن). **الوسم يجب أن يحوي ما يعتمد عليه workflow مستودع آخر — migrations والتهيئة وكود الدالة.**
26. **الأنواع أُعيد توليدها والتزامها** بعد `0051` ⇒ حارس الانحراف أخضر.

### دفتر الأعداد
| المشروع | قبل P19 | بعد P19 |
|---|---:|---:|
| `ci.yml` suites | 348 | **349** |
| `ci.yml` tests | 2007 | **2017** |
| `db-contracts` suites | 7 | **11** |
| `db-contracts` tests | 80 | **98** |
| backend مهاجرات | 50 | **51** |
| backend pgTAP | 38/175 | **44/219** |
| backend جداول | 57 | **58** |

### دروس P19 المُلزِمة
- [ ] **psql لا يُبدّل `:'var'` داخل `$$…$$`** ⇒ مرّر المعرّفات بجدول مؤقت.
- [ ] **الجداول المؤقتة تحتاج منحاً** إذا كُتبت تحت دور مُبدَّل · و**anon لا يملك USAGE على schema tests** ⇒ استعادة الدور بـ`set_config` مباشرة.
- [ ] **`available` قابل للتصفح عمداً** ⇒ ليس IDOR؛ اختر حالة غير عامة للمسبار.
- [ ] **`0` falsy** ⇒ لا تستخدمه لفرض انتهاء؛ **`1` ثانية epoch** truthy وماضية.
- [ ] **`[[allowlists]]` قد تُقرأ ولا تُطبَّق على القواعد الموروثة** ⇒ **`[allowlist]` المفردة**؛ والسماح بمسار **يُنقص التغطية** ⇒ **ضابط تعويضي إلزامي**.
- [ ] **حد الحاوية يسبق الدالة** ⇒ اختر حاوية حدّها أعلى من الحالة المختبرة.
- [ ] **اسم الكائن في Storage يشمل البادئة** ⇒ جرّد للتفويض فقط، واستخدم **الاسم الكامل** للتنزيل والحذف.
- [ ] **الوسم العابر يجب أن يحوي المهاجرات والتهيئة وكود الدالة** لا المهاجرات فقط.
- [ ] **لا «تصحيح ذاتي» يخالف المقيس** — `plan(7)` كان صحيحاً؛ المقيس يحكم.
- [ ] **`noUncheckedIndexedAccess`** ⇒ `Record<Union,…>` لا `Record<string,…>` للفهرسة القطعية.

---

## قائمة تحقق P20 — ثلاثة أجزاء (لا رابع)
### P20.1 — البناء + #109 + #100
- [x] `android-dev-build.yml` (dispatch فقط · prebuild · assembleDebug+Release · بوابة mapping.txt · خطوة قياس).
- [x] `expo-build-properties` (cleartext=false · enableMinifyInReleaseBuilds=true · shrinkResources=false) + `expo-dev-client`.
- [x] `setNotificationHandler` في وحدة الحدود (native) + موك عام.
- [x] `token-vault` فتحات مسمّاة (الافتراضية حرفية) + `secure-persistence` تقسيم جيلين + ترحيل + ويب AsyncStorage.
### P20.2 — الوصول + الاستعادة
- [x] `useOnlineManager` (NetInfo↔onlineManager) مركّب في `ShellBanners`.
- [x] `Text` 200% · `TextInput sm`≥44 · `SegmentedControl sm`≥44+hitSlop · `ListItem` hints · اختبارات a11y.
### P20.3 — Avatar + تدقيق الأيقونات
- [x] `Avatar` `accessible` فقط · `AvatarA11y.test` (2).
- [x] تدقيق 11/11 موسوم ⇒ صفر تعديل · الاستثناء غير مستهلك.
### دفتر الأعداد — بالمقيس
| الجزء | suites | tests |
|---|---:|---:|
| أساس P20.1 | 350 | 2031 |
| + P20.2 | 352 | 2043 |
| + AvatarA11y (P20.3) | **353** | **2045** |
`db-contracts` **11/98** · backend **51·44/219·58·11** لم يُمسّ · contracts 43/329 · Admin 6/25.
### 🔴 سلسلة التصحيحات الـ19 — كاملة
1. `toAppError` غير مستخدم في `persisted-factory` ⇒ حذف (lint).
2. `persisted-plans`: مفتاح واحد لكل اختبار لا لكل نداء `getRepo()`.
3. `secure-persistence.test`: موك SecureStore ملفّي بحالة داخل المصنع يضمن `jest.fn`.
4. **خطأ مراجع:** بوابة R8 بحثت `minifyEnabled true` الحرفي والـgradle يكتب مرجع متغيّر ⇒ إثبات بأثر mapping.txt.
5. 4 علامات `i18n-allow-arabic` على أسطر اختبار UTF-8.
6. `category:'housing' as const` (Array.from يوسّع الحرف).
7. `android-dev-build.yml` workflow_dispatch فقط.
8. TDZ الإشعارات: `jest.fn()` داخل المصنع والتوكيد عبر `Notifications.setNotificationHandler`.
9. تلوّث الاختبارات: `__reset` في المصنع العالمي + `beforeEach` عام (نداء اختياري).
10. حلقة تركيز Button: `await fireEvent`+إعادة استعلام · Button لم يُمسّ.
11. `useOnlineManager`: `setEventListener` يعيد void ⇒ التقاط unsubscribe داخل الـsetup.
12. **خطأ مراجع مرتين:** فرضية تلوّث singleton ثم توكيد «بعد التفكيك» يقيس الموك ⇒ موك يحاكي عقد NetInfo (unsubscribe يوقف التسليم).
13. **خطأ مراجع:** توجيه `checkCircle` زائد — `check` صالح ومُختبَر.
14. `node-forge` جذر high جديد ⇒ override ^1.5.0 + مدخل يسرد 7 استشارات ⇒ السجل 8.
15. تحسّن مقيس: critical 1⇒0 · high 22⇒10 · total 51⇒39 · plist/cross-spawn غائبة.
16. **خطأ مراجع:** «expo-crypto تجزئة فقط» غير صحيح (يحوي AES-GCM) · قرار المالك بالتقسيم نُفّذ.
17. **خطأ مراجع:** «Offline/Perf/A11y مبنيّة أصلاً» تعميم خاطئ (أربعة غير موجودة).
18. **خطأ مراجع:** افتراض ~/Downloads على Cloud Shell ⇒ القياس خطوة في الـworkflow.
19. **خطأ مراجع:** «أزرار أيقونة بلا label في features» أبطله القياس (11/11 موسومة).
### دروس P20 المُلزِمة
- [ ] **لا توكيد ولا رقعة على سلوك مكتبة قبل قراءة مصدرها/أنواعها** — الفرضية ليست دليلاً (5 أخطاء مراجع).
- [ ] **إثبات R8 بأثره (mapping.txt غير فارغ)** لا باسم خيار gradle (مرجع متغيّر).
- [ ] **نقل التخزين يكسر عزل الاختبارات** ⇒ `__reset` عالمي + مفاتيح فريدة.
- [ ] **TDZ:** `jest.mock` يُرفع لا `const` ⇒ `jest.fn()` داخل المصنع.
- [ ] **القياس يُنقل خطوةً في CI** لا افتراض مسار محلي.
- [ ] **المقيس يسود على الفرضية** (أيقونات 11/11 · zod deduped · expo-crypto AES).
### انحراف نطاق معلن (HRD §4/§10)
أربعة بنود مؤجّلة بقرار المالك مع #132: **Query Persistence · Offline Queue · expo-image · FlashList** — تُجدول للطور الذي يرفع بوابة demo (P24 أو ما يسبقه). لا تُبنى ولا تُحذف صامتة.
### حاجز إطلاق جديد
الـrelease موقّع بمفتاح debug ⇒ تحقق جهاز فقط لا نشر · مفتاح إصدار حقيقي حاجز (P23/AD26).

---

## ✅ القاعدة 7 في M2 وP17 وM2b

**M2: 3 أجزاء · P17 Lite: جزءان · M2b: جزءان** — بقوائم ملفات كاملة مقدّماً. دورات إصلاح وقعت، لكن **لم يُطلب جزء زائد ولم تُؤجَّل وحدة صامتة**.

### 🔴 إخفاق P16 السابق (يبقى مسجّلاً)
**القاعدة 7 سقفها 3 أجزاء. P16 نُفّذت في 5 ردود.** السبب: قائمة ملفات P16.0 لم تغطِّ كل ملف مُعلن تعديله. **الدرس:** تُطلب كل الملفات الممسوسة فعلاً، وعلى المالك مطابقة القائمتين قبل الاعتماد.

---

## التزامات الصيانة المنفصلة

- [x] **P16 الأول:** `expo install expo-notifications expo-device`.
- [x] **P16 الثاني:** `expo install --fix` ⇒ `expo ~58.1.1` · `expo-router ~58.0.34`.
- [x] **M2:** إعلان `zod` ⇒ **#37 مُغلق** · سطر `lint` لحارس الحدود.
- [x] **M2b:** حُذف اعتماد Git الفاشل · `expo install --fix` ⇒ **expo ~58.1.3 · expo-router ~58.1.0 · react-native 0.88.2 · screens ~4.31.0 · secure-store ~58.0.4 · status-bar ~58.0.6** · سطر `lint` لحارس checksum + `contracts:sync`.
- [x] **`expo-file-system` بقي `~58.0.13`** — تقرير الصيانة ذكر `~58.0.18`، **والملف الحالي يخالفه** (الملف هو الحقيقة).
- [x] `ci.yml` و`app.config.ts` **لم يُمسّا** · ولا `continue-on-error` على أي بوابة.
- [x] **P18b:** `expo install --fix` + `npm install` حاذيا ستة أصناف (`expo ~58.1.4` · `expo-blur ~58.0.7` · `expo-notifications ~58.1.12` · `expo-router ~58.1.1` · `react-native-worklets 0.13.3` · `jest-expo ~58.0.17`) ⇒ **Doctor 20/20** · **345/1980 لم تنحدر** · **لم يُستخدم `expo.install.exclude`**.

---

## الدروس المُلزِمة (تراكمية)

### البيئة والتبعيات (جديد من M2b)
- [ ] **`EALLOWGIT` حاجز بيئة لا عيب كود** — npm 12 يمنع Git deps وسكربتات التثبيت افتراضياً؛ **لا تُعطّل ضابط سلسلة توريد لتحصل على الأخضر**.
- [ ] **وسمان على التزام واحد حالة طبيعية** ⇒ تحقّق بـ`git tag --points-at` لا بـ`describe --exact-match`.
- [ ] **الكود المولَّد يُستثنى من ESLint ولا تُقشَر لافتاته** — التقشير يكسر الـchecksum، و`--fix` فخّ، وخفض `reportUnusedDisableDirectives` إضعاف بوابة.
- [ ] **الحذف مشروط بنجاح المزامنة** — تعليمات جعلت الحذف خطوة مستقلة بلا شرط صريح، وهذا نقص في التسلسل.

### البحث والحذف
- [ ] **`grep` بنمط مسار يفوّت الاستيرادات النسبية** — الاختبارات التي تستورد `'../shim'` لا يلتقطها البحث عن `dir/shim`.
- [ ] **حذف استخدام متغيّر يستلزم فحص استيراده** · **وحذف إعادة تصدير يستلزم تقليص الاستيراد**.
- [ ] **`grep` نص المسار في كل `src/` و`app/`** بما فيها اختبارات ميزات أخرى.

### الأعداد والصدق
- [ ] **دفتر الأعداد يُبنى من المقيس لا من التقدير** — والفروق تُحلّ بالدليل لا بسببٍ مُختلَق.
- [ ] **لا ادعاء نجاح غير مُشغَّل** · **لا تستشهد بملف لم يُرسل**.
- [ ] **الإصدارات من الملف الحالي لا من تقرير ولا من ذاكرة**.
- [ ] **البراميل والجداول بإضافة/تغيير صف محدد + مقارنة قبل/بعد**.
- [ ] **لا تُضعف بوابة CI لتحصل على الأخضر.**

### الاختبارات والموكات
- [ ] **`await render` في RNTL v14** · **`SafeAreaProvider` بـ`initialMetrics` لكل اختبار يرسم `Screen`**.
- [ ] **موك `jest.fn` بنفس معاملات المستدعي** · `as never` على الحقل المخالف نفسه.
- [ ] **موك يستورد حزمة أصلية على مستوى الوحدة ⇒ موك عام في `jest.setup.ts`**.
- [ ] **العربية في الاختبارات تحتاج العلامة على نفس السطر**.
- [ ] **لا تعيين ولا قراءة `ref` أثناء الرسم** · **`await view.rerender(...)` بعد كل متغيّر وحدة**.
- [ ] **`AsyncStorage.clear()` أول سطر للمستودع المثبّت** · **لا توكيد شكلي** · **CI أخضر ≠ سلوك صحيح**.

### الأنواع والبنية
- [ ] **لا تفترض بنية حاوية** — الحاوية تُسطّح المزوّدين؛ `repositories` وحدها حقيبة.
- [ ] **تضييق نوع يستلزم `as const` على مصفوفات `for-of`**.
- [ ] **انقل المفردات قبل الآلات · النقي فقط · لا برميل جذري عند تصادم أسماء · كل استيراد داخل الحدود نسبي**.
- [ ] **سكربت CLI قابل للاختبار الوحدوي ⇒ `.cjs` بـ`module.exports`**.
- [ ] **أي خطر مُعلَن يستطيع إسقاط مجموعة فهو حاجز**، لا «مراقبة».

---

## مؤجلات M2b (في PROJECT_CONTEXT §8)

- [ ] **#120 مغلق جزئياً:** ازدواج **9 آلات نطاق + 3 محركات + `src/schemas/**`** باقٍ.
- [ ] **#128** تباعد جيل zod (vendor ^4.6.7 ↔ Mobile ^3.25.76) ⇒ P20/P21.
- [ ] **#129** انضباط الـvendor (مولَّد · لا تحرير يدوي) · **#131** استثناء ESLint — **مقبولان معلنَين**.
- [x] **#130** سطر `CONTRACTS_VERSION=v0.1.0` أُضيف، و`contracts:check` مربوط بـ`lint` ويمر.
- [x] **#125 مُغلق (P18a)** — محور الصرف مشتق ذرّياً في نفس المعاملة.
- [ ] **#124/#126** كما هي · **#118** مفتوح · **#37/#119/#130 مُغلقة**.
- [ ] **جديد (P19):** **#147 `#7` `RISK_ACCEPTED` والحاجز باقٍ** · #148 **#36 جهازياً** · #149 جلسة قديمة · #150 `mode:'post'` غير مربوط · #151 تنظيف demo · #152 سماح gitleaks + ضابط تعويضي · #153 نافذة JWT · #154 **B22** · #155 قفل الحساب · #156 **مُغلق** (11/98 مقيس) · #157 معرّفات MASVS.
- [x] **#145 مُغلق (P19.1)** — `0041` يوثّق دلالة `0050` بنصفيها.
- [ ] **جديد (P18b):** #132 بوابة demo · #133 **#36** · #134 **#49** · #135 **B18** · #136 **B22** · #137 عدّاد المشاهدات · #138 volunteers/volunteerTasks · #139 reportMessage · #140 تمهيد العرس · #141 serviceRequest/purge · #142 FTS · #143 البثّ الحيّ · #144 **إخفاء المؤرشف خرج من RLS** · #145 `0050` بلا pgTAP · #146 تجاوز السقف مرة واحدة.
- [ ] **#102/#103/#104/#106/#107/#108/#109/#110/#111/#113** كما هي.
- [ ] **#94/#96/#100/#48/#58/#105/#17/#24** كما هي · تحقق الأجهزة ⇒ P20/P21.
- [ ] **#65/#66/#67/#71/#87/#88** و**#33/#34/#35** و**#97/#98/#99** و**#80** حزم رقع اختيارية.

---

## القرارات البشرية المفتوحة (Blockers)

> لا تُسند الوثيقة الهندسية (10.1) أي قرار بشري حاجز إلى **AD09**. القيم أدناه **مؤقتة موسومة ومستخدمة فعلاً**، وتحجب **الاعتماد النهائي/التشغيل** لا بدء مرحلة، إلا حيث نُصّ صراحةً. **M2b لم يُدخل أي قيمة سياسة.**

| # | القرار | يحجب |
|---|--------|------|
| 1 | حدود الاستحقاق ونطاقات الدخل | **P08** (اعتماد المحرك) |
| 2 | سلّم النطاقات (الأوزان محسومة) | **P08** (اعتماد المحرك) |
| 3 | مدة الاعتراض (14 يوماً مؤقتة) | الاعتماد النهائي |
| 4 | سياسة الانسحاب (30 يوماً مؤقتة) | الاعتماد النهائي |
| 5 | الاستثناء من مساعدة واحدة | الاعتماد النهائي |
| 6 | فئة خصومات الشركاء | الاعتماد النهائي |
| 7 | الاحتفاظ + الحذف + الدردشة + المستندات + السير + الخطط + موافقات النشر + سجل البحث | P19 / P23 |
| 8 | الحد الأدنى لإخفاء الإحصاءات (10 مؤقت) | الاعتماد النهائي |
| 9 | مراجعة قانونية لنصوص Legal | الإطلاق |
| 10 | عرض النقاط وموافقة النشر | الاعتماد النهائي |
| 11 | سياسة المزوّد المرخّص | P18 · تبرع حقيقي |
| 12 | إعادة توزيع الحصص المخصصة | إتمام `custom` |
| 13 | مدة إعادة التحقق الدورية | الاعتماد النهائي |
| 14 | قيم سوق خير التشغيلية | الاعتماد النهائي |
| 15 | قيم P13 التشغيلية | الاعتماد النهائي |
| 16 | سقوف مخططات الأدوات (60/120) | الاعتماد النهائي |
| 17 | مراجعة شرعية/اجتماعية للمحتوى والميثاق | **النشر الحقيقي للمحتوى والميثاق** |
| 18 | قيم P16 التشغيلية (هدوء/debounce/سجل) | الاعتماد النهائي |

---

## بوابات التشابك

| البوابة | الشرط | الحالة |
|---|---|---|
| G1 | `azib-mobile` — M2 | موجودة على التزام في Mobile |
| G2 | `azib-mobile` — P17 Lite | موجودة على التزام آخر في Mobile |
| G3 | Admin AD01 + AD02 | **مُحقَّقة** |
| G4 | AD03 + وسم `v0.1.0` | **مُحقَّقة** (الوسم على `72ba151…`) |
| **G5** | **M2b + سطر Marker + ربط `contracts:check`** | **مغلقة** (`gate-G5`) |
| G6 | AD09 (في `azib-backend`) | **مغلقة** (`gate-G6`) |
| G7a | P18a — الطبقة 1 في `azib-backend` | **مغلقة** (`gate-G7a`) |
| — | **`gate-G7a1`** — backend بعد `0050` (50 مهاجرة) | **موضوع** |
| **G7b** | **P18b — المهايئات + حاضنة العقود** | **مُحقَّقة بالأدلة** — الوسم `gate-G7b` بعد الدمج |
| — | **`gate-G7a2`** — backend (التهيئة + الدالة + `0051`) | **موضوع** |
| — | **`gate-G7a3`** — backend (إصلاح اسم الكائن) — **ما يعتمد عليه workflow الموبايل** | **موضوع** |
| **G8** | **P19 — Security** | **موضوعة** — جزئية · `#7` لم يُحسم |
| **G9 (مقترح)** | **P20 — Offline/Perf/A11y** | **مقترحة** — إغلاق مع انحراف نطاق معلن وفجوات قياس · الوسم بعد الدمج |
