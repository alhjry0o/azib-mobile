# DEVELOPMENT_PROGRESS — حالة المراحل

> يُحدَّث في نهاية كل مرحلة. الحالات: `Not Started` / `In Progress` / `Blocked` / `Done`.
> **Done** = تنفيذ + اختبار + تحديث وثائق + تقرير صادق.
> **عام المستودع:** لا أسرار ولا بيانات حقيقية.

---

## جدول المراحل (24)

| # | المرحلة | الحالة | تاريخ الإنجاز | ملاحظات |
|---|---------|--------|----------------|---------|
| P01 | Governance | Done | 2026-11-08 | وثائق فقط. |
| P02 | Init | Done | 2026-11-09 | SDK 58 · React 19.3 · RN 0.88.1 · Node 26 · ESLint 9. |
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
| P14 | **Wedding Budget Calculator & Preparation Guide** | **Done** | **2026-11-26** | 3 أجزاء (الأخير بتسليمين) · **291/291 suites · 1709/1709 tests** · lint/typecheck نظيفان · doctor 20/20 · CI أخضر · ADR-0087…0098. **معيار PDF مفتوح (#94).** |
| P15 | Education + Charter + Impact | **Blocked** | — | **محجوبة بـ#8 و#1/#2** — لا بدء قبل اعتماد بشري. |
| P16 | Notifications + Search | Not Started | — | مصدر شارة Dock وإشعارات السوق والوظائف. |
| P17 | Staff Console | Not Started | — | طوابير الإشراف + لوحة الشركاء/الوظائف + Maker/Checker. |
| P18 | Supabase | Not Started | — | RLS لكل النطاقات + تخزين دائم + مزامنة الخطط. |
| P19 | Security | Not Started | — | يستهلك `THREAT_MODEL.md` (محدَّث بـP14). |
| P20 | Offline / Perf / A11y | Not Started | — | تحقق الأجهزة المؤجل (P05–P14). |
| P21 | Testing | Not Started | — | Playwright + pgTAP + ترقية اختبارات المحاكي. |
| P22 | GitHub Actions | Not Started | — | الفاحص أُضيف في P05؛ Doctor ثُبّت في P12. |
| P23 | Docs | Not Started | — | يُستكمل README. |
| P24 | Final Integration | Not Started | — | مسار كامل حقيقي. |

---

## قوائم التحقق السابقة (مختصرة)

### P01
- [x] `AGENT_RULES` (HRD + 22 قاعدة) · `PROJECT_CONTEXT` (9 أقسام) · `DEVELOPMENT_PROGRESS` (24 مرحلة).
- [x] `DECISIONS` · `PRODUCT_POLICIES` · `GLOSSARY` · `ASSET_LICENSES` · `THREAT_MODEL` · `README`.

### P02
- [x] Expo SDK 58 · TS strict + `noUncheckedIndexedAccess` + alias `@/*`.
- [x] ESLint flat + Prettier + سكربتات · Jest + فاحص العربية مربوط بـ`lint` · CI أخضر.

### P03
- [x] `Result` · `AppError` · `logger` مع redaction · `env` بـZod.
- [x] i18next + 15 namespace · 12 contracts/mocks/NotConnected · 16 repos + Contract tests · seed.

### P04
- [x] Tokens + ThemeProvider + 4 hooks + 17 زوج WCAG AA · 42 مكوّناً + Gallery + `DESIGN_SYSTEM.md`.

### P05
- [x] الهيكل · Splash + Onboarding + حفظ اللغة · Dev + Integrations + فاحص الأزرار · 623 اختباراً.

### P06
- [x] نواة المصادقة · الملف/الإعدادات/الصورة · الأمان/الجلسات/الحذف/التصدير/Legal · 780 / 110.

### P07
- [x] HomeConfig + 8 أقسام + بوابة الموافقة + إخفاء الأعداد والمبالغ + فصل Demo/Real · 869 / 129.

### P08
- [x] العقود/المحرك/الآلة · المستندات/المسودة/Wizard · المتابعة/الاعتراض/المحاكي · 1020 / 155.

### P09
- [x] عقدا التمويل/الآلتان/الحراس · الكتالوج/النية/الإيصالات · الصرف/الأثر/المحاكي · 1138 / 178.

### P10
- [x] تمديد Wedding + 4 مستودعات · المحرك/الآلة/التصويت/الموافقات/الدردشة · الميزانية/الاتفاق/الاحتفال · 1270 / 207.

### P11
- [x] تمديد Partner/Offer + 4 مستودعات · الشارة من السجل · الروابط الخارجية · التسجيل/اللوحة/العروض · السفراء · 1396 / 231.

### P12
- [x] تمديد Souk + 3 مستودعات · لا سعر · الكشف التدريجي · التسليم المزدوج · مكافحة التسليع · المحاكي · 1503 / 252.

### P13
- [x] تمديد Job/Volunteer + 3 مستودعات · ناشر خفيف · الراتب غير المتحقق · السيرة الخاصة · شبكة التوفر · المحاكي · 1605 / 274.

---

## قائمة تحقق P14 (تفصيل)

### P14.1 — النواة النقية (6 suites · +57 اختباراً)
- [x] **مستودعان جديدان**: `BudgetPlanRepository` · `ChecklistRepository` ⇒ **32** (الحاوية والبراميل إضافة فقط).
- [x] **مصنع مثبَّت على AsyncStorage** لهذين المستودعين فقط: تحميل كسول · **كتابة قبل الالتزام بالذاكرة** · عزل per-owner عبر `listByOwner` · بدء فارغ عند تلف Payload · إسقاط سجل يفشل تحققه · رفض الكتابة يُ surfaced لا يُبتلع.
- [x] `schemas/budget-plan.ts` · `schemas/checklist.ts` · `schemas/index.ts` **21 سطراً**.
- [x] `engine.ts`: `isSafeAmount` · `computeTotals` (`remaining = max(0, total − saved)`, `savedPercent`, `byCategory`, `TOTAL_OVERFLOW`) · `makeCustomLine`.
- [x] `savings.ts`: `calendarMonthsBetween` (UTC، حد أدنى 1) · `computeSavingsPlan` بـ`Math.ceil` و`reachesGoal`.
- [x] `scenarios.ts`: `applyScenario` نقية · `compareScenario` بفرق موقّع.
- [x] `compare.ts`: 2–3 خطط · `spread`/`versusFirst` صحيحة · رفض 1 أو 4.
- [x] `item-state.ts`: 4 حالات بدورة معلنة · `countsTowardProgress` يستبعد `optional`.
- [x] `progress.ts`: مقام بلا `optional` · صفر ⇒ 0% · لا يتجاوز 100%.
- [x] **7 قوالب `.ts`** + `types.ts` + `index.ts` بمفاتيح i18n فقط، مجمّدة، بلا أسعار.
- [x] اختبارات بجداول: 1,000,000/250,000 · 750,000÷12 · 750,000÷7 ⇒ 107,143 · 1e9÷3 ⇒ 333,333,334 · 999,999,999÷3 · أصفار · overflow · تقدم 63%.
- [x] اختبارات المستودعين: عقد CRUD + **بقاء بعد إعادة إنشاء المستودع** + عزل مستخدمين + تلف + أخطاء مفروضة.

### P14.2 — الحاسبة والدليل (6 suites · +17 اختباراً)
- [x] hooks: `use-budget-plans` · `use-budget-plan` · `use-plan-compare` · `use-checklists`.
- [x] `plan-service` / `checklist-service`: **الملكية قبل أي كتابة** · حدود آمنة · `ChecklistLinkDeps` لاحقاً.
- [x] components: `ToolsScaffold` · `EstimateNotice` · `MoneyInput` (معاينة ريال بـtestID) · `CategoryBars` (SVG بتسمية مباشرة).
- [x] screens: `ToolsHome` · `Plans` · `PlanEditor` · `Compare` · `GuideHome`.
- [x] **تنبيه التقدير في كل سطح** · حلقة `RingProgress` مُعادة الاستخدام · أعمدة SVG.
- [x] خطط متعددة (إنشاء/فتح/حذف بتأكيد) · سيناريو غير محفوظ · مقارنة جنباً إلى جنب.
- [x] دليل حقيقي: قالب ⇒ قائمة ⇒ تبدّل حالة ⇒ تقدم (لا مفاتيح خام).
- [x] **حذف `app/(features)/{calculator,guide}.tsx`** + `app/tools/` بـ`index.tsx` + المسارات/Allowlist.
- [x] **ملفا `tools.json` كاملان** + **فحص وجود كل مفتاح** (لا الصيغة فقط).
- [x] `grep` نص المسارين قبل الدفع ⇒ لا نتائج.

### P14.3 — التصدير والربط وPDF (5 suites · +30 اختباراً على تسليمين)
- [x] **تمديد وحدة التصدير بالخيار (ب)** في `features/settings/export-file.ts`: `saveAndShareTextFile` + `shareExistingFile` + helper ويب جديد يقبل `mimeType`؛ **`saveAndShareExport`/`downloadOnWeb` حرفيان**؛ **`Paths.document`** مصحّح.
- [x] `export-service`: `buildPlanJson` (وسم تقدير + إجماليات) · `buildPlanCsv` (تهريب فواصل/اقتباسات) · `exportBaseName` · تصدير محلي بلا شبكة.
- [x] عناصر مخصصة + حذف عنصر + **ربط ببند يملكه المستخدم** + إزالة الربط.
- [x] **`q` داخلي فقط** في `SoukBrowserScreen` و`PartnerBrowserScreen` (+`initialText` اختياري في الـhookين).
- [x] **`pdf-service`**: وحدة حدودية واحدة لـ`expo-print` · `Asset.fromModule` → `downloadAsync` → `localUri` → `new File(uri).base64()` · `@font-face` data-URI بوزنين · `dir="rtl"` `lang="ar"` · `esc()` لتهريب HTML · ذاكرة خط مرة واحدة + تصفير عند الفشل · `printToFileAsync` ⇒ `shareExistingFile` بـPDF mime/UTI.
- [x] **حارس الويب قبل أي تحميل خط أو طباعة** ⇒ `PDF_WEB_UNSUPPORTED` بمفتاح مخصص وtestID.
- [x] زر PDF في المحرر + **وسم «يحتاج تحققاً على جهاز Android» دائم**.
- [x] **تنظيف Allowlist**: حُذف `/calculator` و`/guide`، واستُبدل الحرفيان في `deep-links.test.ts`، **وأُضيف اختبار يثبت `not-found`**.
- [x] مفاتيح PDF جديدة في ar/en ومُدرجة في القائمة اليدوية للفحص.

### النتيجة النهائية
- [x] **291/291 test suites · 1709/1709 tests · lint وtypecheck نظيفان · expo-doctor 20/20 · CI أخضر** (بتقرير المالك 2026-11-26).
- [x] صفر انحدار في P03–P14.3 السابق (1694 اختباراً).
- [x] **الإجمالي التراكمي لـP14: +17 suite · +104 اختبارات.**
- [ ] **معيار PDF في HRD P14 §4 لم يُغلق** — لم يُتحقق على جهاز Android (#94).

### إصلاحات P14
- [x] **P14.1 (CI):** `CurrencySchema` ⇒ `z.literal('YER')` · `forceErrorKind` ضيّق ⇒ `MockRepositoryOptions['forceErrorKind']` · **`schemas/index.ts` أُسقطت منه 4 وحدات** ⇒ `TS2724` على `ApplicationPayloadSchema`؛ أُعيدت القائمة (19 + 2 = 21).
- [x] **P14.2 (قبل الرفع):** `format.currency` **غير موجود** ⇒ `format.number` في 5 ملفات/15 موضعاً + إضافة الوحدة إلى 7 مفاتيح · `Icon name="check"` غير متحقق ⇒ `checkCircle`.
- [x] **P14.2 (CI):** `[]` خارج `useMemo` في `use-plan-compare` (تحذير ESLint حقيقي) · **تسرّب AsyncStorage بين الاختبارات** ⇒ `await AsyncStorage.clear()` أول سطر في 4 ملفات · **هشاشة توقيت في `DecisionScreen.test`** ⇒ `await view.rerender(...)` صريح.
- [x] **P14.3 (قبل الرفع):** `ok: false as const` لا يطابق نوع الموك ⇒ cast على `ok` نفسه · cast على كائن غير متجانس ⇒ `as unknown as Record<…>` · **استشهادي بملف لم يُرسل** كدليل على الوزنين ⇒ تحقق المالك مباشرة على `index.d.ts`.
- [x] **P14.3 (CI):** `TS2554` — `mockFromModule` بلا معاملات ويُنادى بـ`id` ⇒ `jest.fn((_id: number) => …)` · `no-useless-constructor` ⇒ جسم `void _uri;`.

---

## التزاما الصيانة المنفصلان (P14)

- [x] **الأول:** `npx expo install expo-print` ⇒ `~58.0.9` · `npx expo-doctor` ⇒ 20/20 · **لا تعديل على `app.config.ts`** · دفع `package.json` + `lock` بلا ملف ميزة.
- [x] **الثاني:** `npx expo install expo-asset` ⇒ `~58.0.21` (إعلان تبعية موجودة transitively — **صدق لا وزن جديد**) · doctor 20/20 · دفع منفصل.
- [x] **`ci.yml` لم يُمسّ** في أي منهما، ولا `continue-on-error` على أي بوابة.

---

## الدروس المُلزِمة (تراكمية — تُطبَّق في كل مرحلة قادمة)

### الموكات والاختبارات
- [ ] **موك `jest.fn` يجب أن يقبل نفس معاملات المستدعي** — تعريفه بلا معاملات ثم مناداته بوسيط = `TS2554`.
- [ ] **constructor فارغ بمعامل غير مستخدم = تحذير lint** ⇒ أعطه جسماً (`void _uri;`) ولا تحذف المعامل إن كان المستدعي يمرّره.
- [ ] **`as never` يوضع على الحقل المخالف نفسه** (`ok`) لا على حقل آخر.
- [ ] **cast على كائن غير متجانس يمرّ عبر `unknown`** (`as unknown as Record<…>`).
- [ ] **الموك المثبَّت على AsyncStorage يفرض `await AsyncStorage.clear()` أول سطر في `beforeEach`**؛ `resetShellStores()` لا يمسح مفاتيح المستودعات.
- [ ] **كل اختبار شاشة يغيّر متغيّر وحدة يجب أن يستدعي `await view.rerender(...)`** — الاعتماد على `invalidateQueries` عرضي وحساس للحمل.
- [ ] **إضافة `useLocalSearchParams` إلى شاشة قائمة تستلزم تحديث موك `expo-router` في اختبارها** وإلا انهارت المجموعة كلها.
- [ ] `await render/fireEvent/unmount` · الساعة المحقونة توافق ساعة التخزين · fixture نصي مميّز · **لا توكيد شكلي**.

### الأنواع والبراميل
- [ ] **البراميل تُعدَّل بإضافة سطر + مقارنة صريحة قبل/بعد**؛ **typecheck يكشف المفقود المُستهلك فقط**.
- [ ] **لا `[]`/`{}` خارج `useMemo` إن كان سيُستخدم كـdep** — ESLint يمسكه.
- [ ] اسم مستعار `*Field` عند تصادم نوع/مكوّن · لا استيراد مكرر · مكوّنات الميزة بمسارها النسبي.
- [ ] `AppError.*` فقط · `const snapshot` بعد الحارس · لا فكّ تغليف مزدوج.

### التحقق والصدق
- [ ] **لا تستشهد بملف لم يُرسل كدليل** — اطلب أمر تحقق.
- [ ] **تحقّق من واجهة المنسّق قبل الاستخدام:** المتاح `number`/`percent`/`date` فقط؛ الوحدة من نص i18n.
- [ ] **الأيقونات بمسارها المُثبت:** `checkCircle` نعم، `check` غير متحقق.
- [ ] **كل رسالة خطأ لها testID ترسمه الشاشة فعلاً** — `errorText` وحده لا يكفي.
- [ ] **`grep` نص المسار قبل الدفع** · **ملف الترجمة كاملاً** · `locales/*.json` خارج فاحص العربية ⇒ مراجعة بشرية.
- [ ] **لا تُجدول رقعة في مرحلة لا تمسّ ملفاتها** — تحقّق من الجدول قبل إغلاق كل مرحلة.
- [ ] **CI أخضر ≠ سلوك صحيح** · **لا تُضعف بوابة CI لتحصل على الأخضر**.

### الخصوصية والنطاق
- [ ] الملكية/الآلة قبل الكتابة · تصغير البيانات عند حدود الـhook · التقييم الداخلي لا يُسقَط لأي طرف.
- [ ] كل مسار بلا `RequireAuth` يُسقط إسقاطاً عاماً · الإجراء الخاص بالمستخدم في مساره لا في المحاكي.
- [ ] لا أسعار مضمّنة · لا ادعاء مالي · لا شبكة في التصدير المحلي.

---

## مؤجلات P14 (في PROJECT_CONTEXT §8)
- [ ] **#94** تحقق PDF على جهاز Android ⇒ **يحجب معيار HRD P14 §4**.
- [ ] **#96** وسم سقوف 60/120 أو نقلها للإعدادات ⇒ المالك (#16).
- [ ] **#97** `resetPdfFontCache` خارج البرميل العام · **#98** `href()` في `CompareScreen` · **#99** تقييد الإبطال.
- [ ] **#100** تشفير الخطط المحلية أو نقلها للخادم ⇒ P18/P19.
- [ ] **#65/#66/#67/#71/#87/#88** ⇒ حزمة رقع اختيارية غير محجوبة (§9).
- [ ] **#33/#34/#35** ⇒ حزمة رقع الحساب · **#37/#24** ⇒ التزام صيانة منفصل.
- [ ] **#80** ترقية اختبارات `DevSoukScreen` ⇒ P17/P21.
- [ ] تحقق الأجهزة (PDF/الخط/RTL/رفع/EXIF) ⇒ P20/P21 (#26, #28).

---

## القرارات البشرية المفتوحة (Blockers)

| # | القرار | يحجب |
|---|--------|------|
| 1 | حدود الاستحقاق ونطاقات الدخل | **P15** · اعتماد المحرك |
| 2 | سلّم النطاقات (الأوزان محسومة) | **P15** · اعتماد المحرك |
| 3 | مدة الاعتراض | P17 |
| 4 | سياسة الانسحاب (30 يوماً مؤقتة) | الاعتماد النهائي |
| 5 | الاستثناء من مساعدة واحدة | P17 |
| 6 | فئة خصومات الشركاء (`beneficiaries` مؤقتة) | الاعتماد النهائي |
| 7 | الاحتفاظ + الحذف + الدردشة + المستندات + السير + **خطط الأدوات** | P19 / P23 |
| 8 | الحد الأدنى لإخفاء الإحصاءات | **P15** / P17 |
| 9 | مراجعة قانونية لنصوص Legal | الإطلاق |
| 10 | سياسة عرض النقاط وموافقة النشر | P15 / P17 |
| 11 | سياسة المزوّد المرخّص | P18 · تبرع حقيقي |
| 12 | إعادة توزيع الحصص المخصصة | إتمام `custom` |
| 13 | مدة إعادة التحقق الدورية (365 يوماً مؤقتة) | الاعتماد النهائي |
| 14 | قيم سوق خير التشغيلية | الاعتماد النهائي |
| 15 | قيم P13 التشغيلية | الاعتماد النهائي |
| 16 | **سقوف مخططات الأدوات (60 بنداً / 120 عنصراً)** | الاعتماد النهائي |
