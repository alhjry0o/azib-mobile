# ARCHITECTURE — عازب | AZIB

> يوثّق البنية التقنية بعد **P14 (Wedding Budget Calculator & Preparation Guide)**.
> **عام المستودع:** لا أسرار ولا بيانات شخصية.

---

## 1) نظرة عامة

```
┌──────────────────────────────────────────────────────────┐
│  app/ (Routes only)                                      │
│  Gate · (onboarding) (auth) (tabs) (features) (staff)    │
│  (dev) · profile · settings · legal · assistance ·        │
│  programs · weddings · partners · souk · jobs ·           │
│  volunteers · tools                                      │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  src/features/{shell,onboarding,auth,profile,settings,   │
│    legal,home,assistance,finance,weddings,partners,souk, │
│    jobs,volunteers,tools,dev}                            │
│  + components/{ui,brand,shell}                           │
└───────────────────────┬──────────────────────────────────┘
                        │ hooks  ← الملكية + تصغير البيانات هنا
┌───────────────────────▼──────────────────────────────────┐
│  TanStack Query (حالة الخادم) + Zustand (7 stores)        │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  ProviderContainer: 12 Providers + 32 Repos + Registry   │
│  ├─ 30 مستودعاً في الذاكرة (crud-factory)                 │
│  └─ مستودعان مثبّتان (persisted-factory → AsyncStorage)   │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  mock | demo-payment | not-connected | (supabase P18)    │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  core (Result/AppError/logger) · config · i18n · theme   │
│  وحدات حدود SDK: token-vault · image-pipeline ·          │
│    biometric · export-file · hash · document-pipeline ·  │
│    partners/external-actions · tools/pdf-service          │
└──────────────────────────────────────────────────────────┘
```

**القاعدة الذهبية:** `app/` لا تستورد `not-connected/*` ولا `adapters/*`؛ كل شيء عبر hooks أو `useProviderContainer()`.
**قاعدة الاستيراد:** مكوّنات الميزة بمسارها النسبي؛ برميل `components/ui` لنظام التصميم فقط؛ اسم مستعار `*Field` عند تصادم نوع/مكوّن.
**قاعدة البراميل:** **إضافة سطر + مقارنة صريحة قبل/بعد** — typecheck يكشف المفقود المُستهلك فقط (ADR-0098).
**قاعدة البيانات:** الملكية والإسقاط وتصغير الحقول الحساسة تجري **عند حدود الـhook** لا في الواجهة.

---

## 2) خريطة المسارات

```
app/
├─ _layout · index(Gate) · +not-found · maintenance
├─ (onboarding)/ · (auth)/ 6 · (tabs)/ 5 · (features)/ 3 · (staff)/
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
└─ tools/                        # P14 — كله RequireAuth (ADR-0090)
   ├─ _layout · index · compare · guide
   └─ calculator/ index · [planId]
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
| **`tools/**` (index · calculator · calculator/[planId] · compare · guide)** | **`RequireAuth` كلها** + **الملكية في الخدمة والـhook** — لا سطح عام |

> الحارس واجهة فقط؛ الحماية الفعلية RLS في P18 (قاعدة 19).

---

## 3) طبقة المصادقة (P06)
`auth-machine` · `token-vault` · `use-auth` · `use-otp` · `consents` · `RequireAuth` · 6 شاشات. عقد Auth = **15 capability**.
**المتاجر (7):** app-mode · onboarding · language · auth · settings · shell · assistance-draft.

---

## 4) طبقة الرئيسية (P07)
`HomeConfigSource` قابل للتبديل · استعلام لكل قسم · `SectionShell`/`Boundary`/`Lazy`/`Stagger(≤8)` · 8 أقسام · بوابة موافقة fail-closed · تعقيم · إخفاء الأعداد والمبالغ · فصل Demo/Real.
**قيد:** قسم العروض يقرأ `discountPercent` فقط (#71).

---

## 5) طبقة المساعدات (P08)
المحرك النقي · آلة 11 حالة في الخدمة · **document-pipeline** · مسودة ببصمات · Wizard 8 خطوات · متابعة/استكمال/قرار/اعتراض · محاكي `(dev)/assistance`.

---

## 6) طبقة التمويل (P09)
الفصل الرباعي · آلتا التبرع/الصرف · Maker≠Checker · حد تراكمي · إيصال مشتق · Idempotency حتمية · تقرير أثر real+verified · محاكي `(dev)/finance`.

---

## 7) طبقة الأعراس الجماعية (P10)
`engine` (cost-sharing/largest-remainder/withdrawal/discovery) · `state` (group-machine · roles · poll-rules · approvals) · `chat` · 4 مستودعات · `subscribe` محلي · ميزانية بنسخ + إجماع · اتفاق Append-only · عد تنازلي + Confetti.

---

## 8) طبقة الشركاء والسفراء (P11)
`state` (partner-machine · offer-machine · verification · expiry · permissions) · `lib` (phone/external-links/categories/stats/filters) · 4 مستودعات · الشارة من سجل التحقق · روابط خارجية بقائمة سماح · محاكي `(dev)/partners`.

---

## 9) طبقة سوق خير (P12)
`state` (item-machine · request-machine · contact-disclosure · handover · sale-lexicon · permissions · limits · filters · duplicate · stats · public-view) · 3 مستودعات · لا سعر · كشف تدريجي · تسليم مزدوج · مكافحة تسليع · محاكي `(dev)/souk`.

---

## 10) طبقة الوظائف (P13)
`state` (job-machine 6/9 · application-machine 6/10 · permissions · expiry · limits · filters · public-view · error-keys) · مستودعا `jobApplications`/`jobEngagement` · ناشر خفيف موسوم · السيرة `hasCv` فقط · `jobRequireReview` مشتق · محاكي `(dev)/jobs`.

---

## 11) طبقة المتطوعين (P13)
`state` (task-machine 6/6 · availability 7×3 · permissions deny-list · rating محورين · task-view · skill-label) · `volunteerTasks` · لوحة موحّدة العرض بلا ترحيل · `VolunteerDeps` بلا قدرة على الطلبات/المستندات.

---

## 12) طبقة أدوات التخطيط (P14)

### 12.1 البنية
```
budget/state/     categories (10) · engine · savings · scenarios · compare
budget/services/  plan-service (الملكية قبل الكتابة)
budget/hooks/     use-budget-plans · use-budget-plan · use-plan-compare
budget/screens/   Plans · PlanEditor · Compare
guide/state/      item-state (4 حالات) · progress
guide/templates/  types + 7 قوالب .ts + index (مفاتيح i18n فقط)
guide/services/   checklist-service (+ChecklistLinkDeps)
guide/hooks/      use-checklists
guide/screens/    GuideHome
services/         export-service (JSON/CSV) · pdf-service (حدود expo-print)
components/       ToolsScaffold · EstimateNotice · MoneyInput · CategoryBars
screens/          ToolsHome
```

### 12.2 المحرك النقي (بلا React ولا IO ولا ساعة)
| الدالة | الضمان |
|--------|--------|
| `isSafeAmount` | `Number.isSafeInteger` && ≥ 0 |
| `computeTotals` | `remaining = max(0, total − saved)` · `savedPercent` صحيح · `byCategory` · `TOTAL_OVERFLOW` |
| `calendarMonthsBetween` | فرق أشهر UTC بحد أدنى **1** · `null` عند تاريخ فاسد |
| `computeSavingsPlan` | **`Math.ceil`** ⇒ `monthly × months ≥ remaining` · `reachesGoal` |
| `applyScenario` | **نقية** لا تُعدّل الأصل · ترفض بنداً مجهولاً أو مبلغاً غير آمن |
| `comparePlans` | 2–3 فقط · `spread`/`versusFirst` صحيحة |
| `computeProgress` | المقام بلا `optional` · صفر ⇒ 0% · ≤ 100% |

### 12.3 المستودعان المثبّتان (ADR-0089)
`createPersistedMockRepository` ⇒ تحميل كسول · تحقق كل سجل · **كتابة قبل الالتزام بالذاكرة** · `listByOwner` للعزل · مفتاح قابل للتجاوز في الاختبارات.
**المفاتيح:** `azib.budget-plans.v1` · `azib.checklists.v1`.

### 12.4 التصدير (ADR-0095)
`export-service` يبني JSON/CSV ⇒ **`saveAndShareTextFile`** من وحدة P06 الممدّدة.
`pdf-service` يبني HTML ⇒ **`printToFileAsync`** ⇒ **`shareExistingFile`**.
**المجلد `Paths.document`. لا شبكة ولا رفع.**

### 12.5 سلسلة الخط (ADR-0091)
`Asset.fromModule(Cairo_600SemiBold | Cairo_700Bold)` → `downloadAsync()` → `localUri` → `new File(uri).base64()` → `@font-face` data-URI بوزنين.
**ذاكرة مرة واحدة + تصفير عند الفشل.** وHTML بـ`dir="rtl"` `lang="ar"` و`esc()` لكل نص مستخدم.

### 12.6 حارس الويب (ADR-0096)
`Platform.OS === 'web'` ⇒ `PDF_WEB_UNSUPPORTED` **قبل** أي تحميل خط أو طباعة. الشاشة تعرض مفتاحاً مخصصاً بـtestID وتقترح JSON/CSV.

---

## 13) AppMode

| الوضع | Adapters | Registry |
|-------|----------|----------|
| `demo` | 12 mock (الدفع = Demo Payment) + **32 mock repos** (منها 2 مثبّتان) | `mock` → `connected` |
| `backend` (env كامل) | 12 NotConnected + 32 mock repos مؤقتاً | `configured` → `error` |
| `backend` (env ناقص) | نفسه | `disabled` → `error` |

---

## 14) Provider Contracts (12)
Auth (15) · Database · Storage · Notification · Payment (ADR-0005) · Email/Sms · Analytics · Maps/Search · Ai (ADR-0006) · Content.
**لا مزوّد 13** — البث اللحظي في المستودعات، والروابط الخارجية والطباعة في وحدات حدودية.

---

## 15) Repository Contracts (32)
4 أنماط أصلية ⇒ 16، **+ 4 (P10)**، **+ 4 (P11)**، **+ 3 (P12)**، **+ 3 (P13)**، **+ 2 (P14)** ⇒ 32.
**توسيعات:** Application · Donation/Disbursement · Wedding · Partner/Offer · Souk · Job/Volunteer.
**ترخية واحدة موثّقة:** `Job.partnerId` اختياري/`null` (ADR-0076).
**مصنعان:** `crud-factory` (ذاكرة) و**`persisted-factory` (AsyncStorage — للخطط والقوائم فقط)**.
**قيود:** AppendOnly دلالة محفوظة · ReadOnly يمنع إنشاء محتوى · Audit بلا فلتر target · 30 مستودعاً في الذاكرة حتى P18.

---

## 16) Error Handling
`Result<T, AppError>` في كل المستودعات والمزوّدات.
**قاعدة:** لا كائن خطأ مُصنّع؛ `AppError.*` دائماً؛ ولا `ok:true/value:null` عند غياب مورد مطلوب.
أكواد P14: `INVALID_SAVED_AMOUNT` · `INVALID_LINE_AMOUNT` · `TOTAL_OVERFLOW` · `INVALID_LINE_LABEL` · `INVALID_REMAINING` · `INVALID_TARGET_DATE` · `UNKNOWN_LINE` · `COMPARE_SIZE` · `INVALID_COMPARE_AMOUNT` · `PLAN_NOT_FOUND` · `NOT_PLAN_OWNER` · `INVALID_NAME` · `INVALID_AMOUNT` · `INVALID_CATEGORY` · `LINE_NOT_FOUND` · `LINE_LIMIT` · `INVALID_DATE` · `CHECKLIST_NOT_FOUND` · `NOT_CHECKLIST_OWNER` · `TEMPLATE_NOT_FOUND` · `ITEM_NOT_FOUND` · `INVALID_ITEM_STATE` · `INVALID_ITEM_LABEL` · `ITEM_LIMIT` · `BUDGET_LINE_NOT_FOUND` · `INVALID_EXPORT_AMOUNT` · `EMPTY_FILE_NAME` · `EMPTY_URI` · `FONT_URI_MISSING` · `FONT_EMPTY` · `PDF_NO_URI` · **`PDF_WEB_UNSUPPORTED`**.
**قيد:** `DevJobsScreen` يُسطّح كل فشل إلى `noPermission` (#88).

---

## 17) i18n و RTL
15 namespace · `ar` افتراضية · اللغة محفوظة.
نصوص P14 في `tools:*`.
**الوحدة (ريال/YER) من نص i18n** — `format.currency` غير موجود في `useHomeFormatters`؛ المتاح `number`/`percent`/`date`.
**دروس ملزمة:** فحص **وجود** كل مفتاح في ar/en (لا الصيغة فقط) · **ملف الترجمة كاملاً** · `locales/*.json` خارج فاحص العربية ⇒ مراجعة بشرية · لا ساعة في render · `rerender` في الاختبارات.

---

## 18) الوحدات الحدودية لـSDK (ADR-0022)
token-vault · image-pipeline · biometric · **export-file (ممدّدة)** · hash · document-pipeline · partners/external-actions · **tools/pdf-service**.
**P14 أضاف وحدتين فقط**: تمديد `export-file` إضافةً، و`pdf-service` جديدة. لا استدعاء `expo-print`/`expo-asset` خارج `pdf-service`.

---

## 19) Seed
`mocks/seed/*` خارج `src/`: محتوى مُختلق، `dataOrigin='demo'`، لا PII.
مستقلة: `assistance.ts` · `wedding-planning.ts` · `partner-marketplace.ts` · `souk-marketplace.ts` · `job-network.ts`.
**قوالب الأدوات ليست seed** — محتوى مفاتيح في `src/features/tools/guide/templates/*.ts`.
**`populateDemoSeed` لم يُربط بمستودعات P10–P14** (#14).

---

## 20) أدوات المطور والفحوص
`(dev)/index` · `integrations` · `auth` · `assistance` · `finance` · `partners` · `souk` · `jobs` · بوابة إنتاج على كل `(dev)/*`.
`check-hardcoded-arabic.mjs` · `check-dead-buttons.mjs`.
**قيود الفحوص:** لا تكشف زراً معطّلاً منطقياً، ولا testID غير مرسوم، ولا تصادم أسماء، ولا **براميل أُسقطت منها وحدات غير مستهلكة**، ولا تسرّباً لغوياً في JSON.
**`expo-doctor` مثبّت** (ADR-0073).
**فحص يدوي إلزامي قبل الدفع:** `grep` نص أي مسار منقول في `src/` و`app/`.

---

## 21) Testing
- **Jest + jest-expo + RNTL v14** — **291 suites · 1709 tests** عند إغلاق P14 (بتقرير المالك).
- اصطلاحات: `__tests__` · `await render/fireEvent/unmount` · **`rerender` بعد متغيّر وحدة** · **`await AsyncStorage.clear()` أول سطر** لكل اختبار يلمس مستودعاً مثبّتاً · موكات بمعاملات المستدعي نفسها · `invalidateQueries({queryKey:[feature]})` · الساعة توافق التخزين · **لا توكيد شكلي**.
- **غير مغطى بـJest:** الحركة الفعلية، Blur، الخطوط، EXIF، رفع الوسائط/السير، Carousel RTL، Confetti، tel:/wa.me/الخرائط، عرض الصور، **توليد PDF حقيقي والخط المضمّن** ⇒ P20/P21.
- **تغطية شكلية معلنة:** `DevSoukScreen` ⇒ تُرقّى في P17/P21 (#80).

---

## 22) CI
`npm ci` → **Expo Doctor (مثبّت)** → audit (informational) → `lint` (يشمل العربية) → **Dead Buttons Check** → `typecheck` → `test --ci` → `web:export`.
**لا `continue-on-error` على أي بوابة جودة.**

---

## 23) الحالات الحرجة التي يجب عدم كسرها

1. `PaymentProvider` بلا charge/capture/refund/createIntent/createPaymentMethod.
2. `AiProvider` بلا decide/approve/reject/block.
3. `dataOrigin='demo'` على كل كائنات Seed.
4. لا `service_role` ولا أسرار في العميل.
5. `backend` لا ينكسر عند غياب env.
6. `@/` aliases عبر resolver-typescript.
7. لا زر بلا وظيفة — ولا زر معطّل منطقياً بسبب مدخلات غائبة.
8. قائمة سماح الروابط لا تُوسَّع إلا بتحديث + اختبار.
9. حارس Staff deny-by-default.
10. `(dev)` محجوب في الإنتاج.
11. اللغة محفوظة وتُطبَّق عند الإقلاع.
12. مجلد الاختبار `__tests__`.
13. لا توكنات في Zustand/AsyncStorage/الروابط/السجلات/التصدير.
14. إعادة مصادقة قبل تغيير كلمة المرور وقبل جدولة الحذف.
15. فشل معالجة الصورة/المستند/السيرة ⇒ لا رفع.
16. كل capability معلَنة توجد كدالة في Mock وNotConnected.
17. واجهات Expo داخل وحداتها الحدودية.
18. لا نشر بلا موافقة سارية.
19. بطاقة الدعم بلا اسم/مبلغ/معرّف.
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
33. Maker ≠ Checker + إثبات + حد تراكمي + تأكيد المستفيد.
34. بيانات Demo لا تدخل تقرير الأثر.
35. لا تأكيد دفع مُختَرع.
36. دلالة AppendOnly محفوظة.
37. مجموع حصص التكاليف = الإجمالي دائماً، وبأعداد صحيحة.
38. لا اعتماد ميزانية بلا إجماع.
39. الخدمة تسلك مسار الآلة المعلن ولا تقفز حالتين.
40. كل مسار بلا `RequireAuth` يُسقط إسقاطاً عاماً.
41. اسم العرض داخل المجموعة بموافقة صاحبه فقط.
42. قواعد الدردشة مفروضة في الخدمة.
43. شارة التوثيق من سجل تحقق ساري فقط.
44. الروابط الخارجية بقائمة سماح وتأكيد.
45. السفير بلا قدرة على المستندات/المستفيدين.
46. مشاهدات تجميعية بلا هويات.
47. الآلة قبل الكتابة؛ ولا خطأ مُصنّع ولا نجاح كاذب.
48. مكوّنات الميزة بمسارها النسبي.
49. لا `price`/`amountPaid`/`currency` في سوق خير.
50. لا رقم تواصل ولا عنوان دقيق في وصف عنصر عام.
51. كشف الاتصال يستلزم القبول + موافقتين + طرفية.
52. رمز التسليم لطرف واحد ويُصغَّر عند حدود الـhook.
53. التقييم خاص بالفريق؛ وهوية المبلّغ محجوبة.
54. `titleKey`+`category` المطلوبان الوحيدان في عقد سوق خير.
55. السيرة `hasCv` فقط في القوائم.
56. قائمة المتقدمين للناشر المعني فقط.
57. لا شارة لناشر وظيفة؛ والراتب موسوم في كل سطح.
58. `VolunteerDeps` بلا طلبات مالية/مستندات/تقديمات؛ والتقييم لا يصل للمتطوع.
59. العلم التشغيلي مشتق في الخدمة؛ و`expired` بفاعل system.
60. لا تصادم اسم بين نوع ومكوّن في برميل ميزة.
61. **خطط الأدوات وقوائم التجهيز خاصة بمالكها؛ الملكية قبل أي كتابة أو قراءة تفصيلية.**
62. **المصنع المثبَّت يكتب دائماً قبل الالتزام بالذاكرة؛ ولا يبتلع رفض التخزين.**
63. **لا أسعار مضمّنة في القوالب؛ وتنبيه التقدير دائم في كل سطح.**
64. **التصدير محلي فقط؛ وكل نص مستخدم يدخل HTML يُهرَّب.**
65. **PDF أصلي فقط ⇒ حارس ويب يرفض قبل أي تحميل خط أو طباعة.**
66. **البراميل تُعدَّل بإضافة سطر + مقارنة قبل/بعد؛ ولا تُعاد كتابتها من الذاكرة.**
