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
| P13 | **Jobs & Volunteer Network** | **Done** | **2026-11-26** | 3 أجزاء · **274/274 suites · 1605/1605 tests** · lint/typecheck نظيفان · doctor 20/20 · CI أخضر (بتقرير المالك) · ADR-0074…0086. |
| P14 | Calculator + Guide | Not Started | — | إرشادي فقط · **+5 رقع صغيرة مُعادة الجدولة** (#65/#66/#67/#87/#88). |
| P15 | Education + Charter + Impact | Not Started | — | **محجوب** حتى حد الإحصاءات؛ يوحّد الأثر وعرض الخصم. |
| P16 | Notifications + Search | Not Started | — | مصدر شارة Dock وإشعارات سوق خير والوظائف. |
| P17 | Staff Console | Not Started | — | طوابير الإشراف + لوحة الشركاء/الوظائف + Maker/Checker. |
| P18 | Supabase | Not Started | — | RLS للتقديمات/السير/مهام التطوع + تخزين دائم + عرض الملفات. |
| P19 | Security | Not Started | — | يستهلك `THREAT_MODEL.md` (محدَّث بـP13). |
| P20 | Offline / Perf / A11y | Not Started | — | تحقق الأجهزة المؤجل (P05–P13). |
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
- [x] i18next + 14 namespace · 12 contracts/mocks/NotConnected · 16 repos + Contract tests · seed.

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

---

## قائمة تحقق P13 (تفصيل)

### P13.1 — النواة النقية (11 suites · +71 اختباراً)
- [x] قراءة `crud.contract.ts` + `job.test.ts` + `volunteer.test.ts` أولاً.
- [x] **ترخية `Job.partnerId`** إلى `string \| null` اختياري في العقد والمخطط + `publisherId`/`publisherName`/`publisherTermsAcceptedAt`.
- [x] **إثبات عدم كسر العقد:** `validCreate{titleKey,partnerId}` يمرّ · `invalidCreate{titleKey:'',partnerId:''}` مرفوض (`IdSchema.min(1)` يرفض `''` رغم nullable/optional) · `validUpdate{status:'open'}` صالح.
- [x] `JobStatus` → 6 قيم؛ `VolunteerStatus` بقي `active`/`inactive` والافتراض `active` لم يُمسّ.
- [x] **الحالة الابتدائية للوظيفة `draft` محفوظة**؛ `status?: JobStatus` أُضيف للإنشاء، والـseed يمرّر `open` عبر `populator` معدّل ⇒ المتصفح لا يفرغ.
- [x] **3 مستودعات جديدة**: `JobApplicationRepository` (تقديمات + طوابع + سحب) · `JobEngagementRepository` (حفظ + بلاغات) · `VolunteerTaskRepository` (إسnad/قبول/إنهاء/تقييم) ⇒ **30**.
- [x] `state/job-machine.ts`: 6 حالات · **9 انتقالات** · `isClientWritableJobStatus` يرفض `expired`.
- [x] `state/application-machine.ts`: 6 حالات · **10 انتقالات** · فصل الفاعل · `buildTimeline` من طوابع حقيقية فقط · السحب يحرر مقعداً.
- [x] `volunteers/state/task-machine.ts`: 6 حالات · **6 انتقالات** · النهائية مغلقة.
- [x] `volunteers/state/availability.ts`: **7×3 = 21** خلية · `cellIndex`/`daySlotOf`/`toggleCell`/`countAvailable`/`normalizeAvailability` نقية بلا `Date`.
- [x] `volunteers/state/permissions.ts`: `VOLUNTEER_FORBIDDEN` صريحة · `canViewTaskRatings` deny-by-default.
- [x] `volunteers/state/rating.ts`: محورين 1..5 + ملاحظة ≤300 · `validateTaskReport` (≥20 ≤1000) · `readTaskRatingForStaff`.
- [x] `volunteers/state/task-view.ts`: `volunteerTaskToView`/`ambassadorTaskToView`/`filterTaskViews` + `toVolunteerTaskPartyView` **يحجب الدرجتين والملاحظة والمُقيِّم**.
- [x] `volunteers/state/skill-label.ts`: `skillLabelKey` ي映射 `volunteer.skills.*` إلى `marketplace:volunteers.skills.*` برفض افتراضي.
- [x] `jobs/state/{permissions,expiry,limits,filters,public-view,error-keys}.ts` · **`JOB_CV_LIMITS` مستقل**.
- [x] `jobs/services/{cv,job,application,engagement}-service.ts` · `volunteers/services/{registration,task}-service.ts`.
- [x] **`VolunteerDeps` = `{volunteers,tasks,audit}` فقط** — لا `applications`/`partnerVerifications`/`jobApplications`.
- [x] seed: تمديد jobs/volunteers + `job-network.ts` مستقل + `populator` يمرّر الوظيفة كاملة.
- [x] اختبارات: الآلات الثلاث استقصائياً · الصلاحيات · الانتهاء · الفلاتر · الشبكة · التقييم · الإسقاط · المخططات · المستودعات الثلاثة.

### P13.2 — الوظائف (6 suites · +16 اختباراً)
- [x] hooks: limits · browser · detail · composer · application (apply + my-applications) · applicants · saved · report.
- [x] components: `JobScaffold` · `JobBadges` (4) · `SalaryNote` · `ApplicationTimeline` · `JobCard`.
- [x] screens: Browser · Detail · Composer · Apply · MyApplications · Applicants · Saved · Report.
- [x] **`jobRequireReview` مفتاح في `system_settings` ومشتق داخل `publishJob`** — لا علم يمرّره المستدعي (توقيع 6→5، وكل المستدعين حُدّثوا).
- [x] **الإسقاط العام:** `toPublicJobView` فقط؛ لا `publisherId` ولا حقل `verified`؛ **الراتب موسوم في البطاقة والتفاصيل والفلتر**.
- [x] التقديم + السيرة عبر خط P08 · **`hasCv` فقط في القوائم** ومعرّف الملف بنداء صريح مفحوص.
- [x] **قائمة المتقدمين في مسار صاحب الوظيفة** — لا في المحاكي.
- [x] حفظ/إلغاء حفظ · بلاغ بسبب وتفصيل ≥10 + تدقيق.
- [x] **حذف `app/(features)/jobs.tsx`** + `app/jobs/` بـ`index.tsx` + المسارات/Allowlist + نصوص `jobs:*`.
- [x] **`grep -rn "(features)/jobs" src/ app/` ⇒ لا نتائج** قبل الدفع — منع دورة CI فاشلة (سابقة P12.2).

### P13.3 — المتطوعون والمحاكي (5 suites · +15 اختباراً)
- [x] hooks: `use-volunteer-profile` · `use-task-board` · `use-volunteer-task`.
- [x] components: `VolunteerScaffold` · `AvailabilityGrid` (يُصدَّر كـ`AvailabilityGridField`) · `TaskStatusBadge` · `TaskCard`.
- [x] screens: `VolunteerRegisterScreen` · `TaskBoardScreen` · `VolunteerTaskScreen`.
- [x] **لوحة موحّدة** تقرأ `volunteerTasks.listByVolunteer` + `ambassadors.listTasks` — **بلا ترحيل ولا حذف**.
- [x] قبول/رفض من مسار المستخدم · **إنهاء بتقرير ≥20** مع رسالة خطأ مرئية بـtestID صريح.
- [x] **التقييم لا يصل للمتطوع** — محجوب عند حدود الـhook ومُختبَر.
- [x] `features/dev/DevJobsScreen.tsx` **يُسند ويراجع بمحورين** عبر نفس الخدمات + `app/(dev)/jobs.tsx` + رابط من إعدادات المطور.
- [x] **حذف `app/(features)/volunteers.tsx`** + `app/volunteers/` بـ`index.tsx` + المسارات/Allowlist.
- [x] **المفاتيح الناقصة أُضيفت:** `ambassador.kinds.*` · `volunteers.kinds.*` · `volunteers.tasks.*` · `volunteers.skills.*` · `TASK_REPORT_REQUIRED`/`TOO_LONG`.
- [x] **ملفا الترجمة كاملان** (لا كتل) · **`grep -rn "(features)/volunteers"` ⇒ لا نتائج**.

### النتيجة النهائية
- [x] **274/274 test suites · 1605/1605 tests · lint وtypecheck نظيفان · expo-doctor 20/20 · CI أخضر** (بتقرير المالك 2026-11-26).
- [x] صفر انحدار في P03–P13.2 (1590 اختباراً).
- [x] **الإجمالي التراكمي لـP13: +22 suite · +102 اختباراً.**

### إصلاحات P13
- [x] **P13.1 (CI):** `jobExpiryFrom` مستوردة من الوحدة الخطأ (`limits` بدل `expiry`) ⇒ `TS2305` · أثر ترخية `partnerId` على `SeedJob` (`Omit`) ⇒ `TS18049` في `seed.test.ts` ⇒ `(j.partnerId ?? '')` · استيراد مكرر في `public-view`.
- [x] **P13.2:** لا أخطاء CI — **الفحص الاستباقي لنص المسار منعها**. تصحيحان لغويان في `ar/jobs.json` طُبّقا قبل الرفع.
- [x] **P13.3 (قبل الرفع):** testID `volunteer-task-report-field` غير مرسوم ⇒ حُذف `errorText` وأُضيف `<Text testID="volunteer-task-report-error">` بنمط المشروع، والاختبار حُدّث.
- [x] **P13.3 (CI):** `import/export` ×2 — تصادم اسم بين **النوع** `AvailabilityGrid` (عبر `export * from './state'`) و**المكوّن** `AvailabilityGrid` ⇒ `export { AvailabilityGrid as AvailabilityGridField }`. صفر انحدار؛ طبقة النطاق لم تُمسّ.

---

## الدروس المُلزِمة (تراكمية — تُطبَّق في كل مرحلة قادمة)

### البراميل والاستيرادات
- [ ] **`export *` + تصدير صريح قد يُنتجان تصادم اسم بين نوع وقيمة.** عند إضافة مكوّن إلى برميل ميزة، افحص أسماء الأنواع المُصدَّرة عبر `export * from './state'` — خصوصاً أسماء الأشكال (`Grid`/`View`/`Row`). الحل: اسم مستعار للمكوّن بسابقة `*Field`.
- [ ] **لا استيراد مكرر من نفس المسار** — راجع كل كتل الملف لا الأولى فقط.
- [ ] مكوّنات الميزة بمسارها النسبي · كل تعليمة استيراد بمسار كامل · كل الاستيرادات أعلى الملف.
- [ ] **الوحدة الصحيحة للدالة:** تحقّق من موضع التصدير قبل الاستيراد (`jobExpiryFrom` في `expiry` لا `limits`).
- [ ] **فشل حلّ نفس المسار من عدة مستهلكين = ملف غائب/مُسمّى خطأً**.

### الاختبارات
- [ ] **اختبار يؤكد testID لا ترسمه الشاشة = فشل مؤكد.** عرض الخطأ يحتاج testID صريحاً بنمط المشروع، لا `errorText` وحده.
- [ ] **عند نقل مسار: `grep` عن نصّه الحرفي في `src/` و`app/` قبل الدفع** — منع دورة فاشلة مرتين متتاليتين.
- [ ] **ترخية حقل تنتشر إلى الأنواع المشتقة** (`Omit`/`Pick`) ⇒ افحص اختبارات البذرة والمستهلكين.
- [ ] `await render/fireEvent/unmount` · **`rerender`** بعد متغيّر خارجي · لا `act` حول fireEvent.
- [ ] **الساعة المحقونة توافق ساعة التخزين** · fixture نصي مميّز · موكات بمعاملات صريحة.
- [ ] **لا توكيد شكلي** — أنشئ كيانات فعلية واضغط الأزرار وتحقّق من الحالة.
- [ ] `invalidateQueries({queryKey:[feature]})` مقيّد · `setQueryData` للجلسة قبل render.

### الخصوصية والنطاق
- [ ] **صغّر البيانات عند حدود الـhook لا في الواجهة** (`hasCv` بدل `cvFileId`؛ حجب الدرجتين والملاحظة والمُقيِّم).
- [ ] **التقييم الداخلي لا يُسقَط لأي طرف** · **الإجراء الخاص بالمستخدم في مساره** لا في المحاكي.
- [ ] **المحاكي يجب أن يغطي إجراءات الفريق** (إسناد/مراجعة) وإلا لا تكتمل الرحلة.
- [ ] **deny-list + غياب القدرة في التبعيات** (`Object.keys(deps)` مُختبَر).
- [ ] كل مسار بلا `RequireAuth` يُسقط إسقاطاً عاماً.

### الصحة والترجمة
- [ ] **الآلة قبل الكتابة** · `const snapshot` بعد الحارس · لا فكّ تغليف مزدوج · `AppError.*` فقط.
- [ ] لا `ok:true/value:null` لمورد غائب · **العلم التشغيلي يُشتق في الخدمة** لا يُمرّره المستدعي.
- [ ] **namespace غير موجود ⇒ مفاتيح خام:** مُخرِط نقي برفض افتراضي (`skillLabelKey`).
- [ ] **`locales/*.json` خارج فاحص العربية** ⇒ مراجعة بشرية لكل قيمة + **إخراج الملف كاملاً**.
- [ ] `EmptyState` بلا `illustration` مخصص · مرساة فريدة عند تكرار سطر الحارس.

### العملية
- [ ] **لا تُجدول رقعة في مرحلة لا تمسّ ملفاتها** — تحقّق من الجدول قبل إغلاق كل مرحلة (#92).
- [ ] **CI أخضر ≠ سلوك صحيح** · **لا تُضعف بوابة CI لتحصل على الأخضر**.
- [ ] لا تعديل على عقود المستودعات إلا إضافةً/ترخية آمنة وبموافقة (ADR)؛ ولا مساس بـContract Tests.

---

## مؤجلات P13 (في PROJECT_CONTEXT §8)
- [ ] **#65/#66/#67 أُعيدت جدولتها إلى P14** (لم تُنفَّذ في P13).
- [ ] **#87** التحقق من مفاتيح اقتراحات ميزانية العرس ⇒ P14.
- [ ] **#88** خرائط أخطاء `DevJobsScreen` ⇒ P14/P17.
- [ ] **#80** ترقية اختبارات `DevSoukScreen` ⇒ P17/P21.
- [ ] **#89** اعتماد قيم P13 التشغيلية ⇒ المالك (#15).
- [ ] **#90/#91** حفظ دائم + RLS + عرض الملفات ⇒ P18.
- [ ] **#37** إعلان `zod` · **#24** ضم الفاحص لـ`lint` ⇒ بموافقة على تعديل `package.json`.
- [ ] **#33/#34/#58/#64/#68/#71/#76/#78–#85** كما هي.
- [ ] تحقق الأجهزة (رفع السيرة/EXIF/RTL) ⇒ P20/P21 (#26, #28).

---

## القرارات البشرية المفتوحة (Blockers)

| # | القرار | يحجب |
|---|--------|------|
| 1 | حدود الاستحقاق ونطاقات الدخل | P15 · اعتماد المحرك |
| 2 | سلّم النطاقات (الأوزان محسومة) | اعتماد المحرك |
| 3 | مدة الاعتراض | P17 |
| 4 | سياسة الانسحاب (30 يوماً مؤقتة) | الاعتماد النهائي |
| 5 | الاستثناء من مساعدة واحدة | P17 |
| 6 | فئة خصومات الشركاء (`beneficiaries` مؤقتة) | الاعتماد النهائي · P15 |
| 7 | الاحتفاظ + الحذف + الدردشة + مستندات الشركاء + دردشة السوق + **السير ومهام التطوع** | P19 / P23 |
| 8 | الحد الأدنى لإخفاء الإحصاءات | P15 / P17 |
| 9 | مراجعة قانونية لنصوص Legal | الإطلاق |
| 10 | سياسة عرض النقاط وموافقة النشر | P15 / P17 |
| 11 | سياسة المزوّد المرخّص | P18 · تبرع حقيقي |
| 12 | إعادة توزيع الحصص المخصصة بعد الانسحاب | إتمام `custom` |
| 13 | مدة إعادة التحقق الدورية للشركاء (365 يوماً مؤقتة) | الاعتماد النهائي |
| 14 | قيم سوق خير التشغيلية | الاعتماد النهائي |
| 15 | **قيم P13 التشغيلية** (انتهاء/تقديمات/معدلات/سيرة/شبكة/تقييم/تقرير/مراجعة) | الاعتماد النهائي |
