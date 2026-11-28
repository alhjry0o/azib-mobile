# ARCHITECTURE — عازب | AZIB

> يوثّق البنية التقنية بعد **P13 (Jobs & Volunteer Network)**.
> **عام المستودع:** لا أسرار ولا بيانات شخصية.

---

## 1) نظرة عامة

```
┌──────────────────────────────────────────────────────────┐
│  app/ (Routes only)                                      │
│  Gate · (onboarding) (auth) (tabs) (features) (staff)    │
│  (dev) · profile · settings · legal · assistance ·        │
│  programs · weddings · partners · souk · jobs · volunteers│
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  src/features/{shell,onboarding,auth,profile,settings,   │
│    legal,home,assistance,finance,weddings,partners,souk, │
│    jobs,volunteers,dev}                                  │
│  + components/{ui,brand,shell}                           │
└───────────────────────┬──────────────────────────────────┘
                        │ hooks  ← تصغير البيانات هنا
┌───────────────────────▼──────────────────────────────────┐
│  TanStack Query (حالة الخادم) + Zustand (7 stores)        │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  ProviderContainer: 12 Providers + 30 Repos + Registry   │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  mock | demo-payment | not-connected | (supabase P18)    │
└───────────────────────┬──────────────────────────────────┘
┌───────────────────────▼──────────────────────────────────┐
│  core (Result/AppError/logger) · config · i18n · theme   │
│  وحدات حدود SDK: token-vault · image-pipeline ·          │
│    biometric · export-file · hash · document-pipeline ·  │
│    partners/external-actions                             │
└──────────────────────────────────────────────────────────┘
```

**القاعدة الذهبية:** `app/` لا تستورد `not-connected/*` ولا `adapters/*`؛ كل شيء عبر hooks أو `useProviderContainer()`.
**قاعدة الاستيراد:** مكوّنات الميزة بمسارها النسبي؛ برميل `components/ui` لنظام التصميم فقط؛ **اسم مستعار `*Field` عند تصادم نوع/مكوّن في برميل ميزة** (ADR-0086).
**قاعدة البيانات:** الإسقاط العام **وتصغير الحقول الحساسة** يجريان **عند حدود الـhook** لا في الواجهة.

---

## 2) خريطة المسارات

```
app/
├─ _layout · index(Gate) · +not-found · maintenance
├─ (onboarding)/ · (auth)/ 6 · (tabs)/ 5 · (features)/ 5 · (staff)/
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
├─ jobs/                         # P13 — يملك /jobs بـindex (ADR-0074)
│  ├─ _layout · index · new · saved · applications
│  └─ [id]/ index · apply · applicants · report
└─ volunteers/                   # P13 — كله RequireAuth
   ├─ _layout · index · register
   └─ tasks/[taskId]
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
| `weddings` (التبويب) · `weddings/[id]` (التفاصيل) | **عام بإسقاط عام** |
| `partners/{register,dashboard,ambassador,saved,offers/*}` | `RequireAuth` + ملكية الشريك |
| `partners` (التبويب) · `partners/[id]/*` | **عام (دليل)** |
| `souk/{new,mine,requests,inbox,coordination/*,handover/*,[id]/{request,report}}` | `RequireAuth` + طرفية/ملكية في الخدمة |
| `souk` (المتصفح) · `souk/[id]` (التفاصيل) | **عام بإسقاط عام** |
| **`jobs` (المتصفح) · `jobs/[id]` (التفاصيل)** | **عام بإسقاط عام** — لا `publisherId`، ولا حقل `verified`، والراتب موسوم |
| **`jobs/{new,saved,applications}`** | **`RequireAuth`** |
| **`jobs/[id]/{apply,report}`** | **`RequireAuth`** |
| **`jobs/[id]/applicants`** | **`RequireAuth`** + **ملكية الناشر في `queryFn`** (وإلا لا يُجلب أي متقدم) |
| **`volunteers/**` (index · register · tasks/[taskId])** | **`RequireAuth`** + **الملكية في الخدمة** (`assertAssignee`) |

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
المحرك النقي (rules→gates→components→bands→flags) · آلة 11 حالة في الخدمة · **document-pipeline** (فحص/إعادة ترميز/فشل⇒لا رفع) · مسودة ببصمات · Wizard 8 خطوات · متابعة/استكمال/قرار/اعتراض · محاكي `(dev)/assistance`.

---

## 6) طبقة التمويل (P09)
الفصل الرباعي · آلتا التبرع/الصرف · Maker≠Checker · حد تراكمي · إيصال مشتق · Idempotency حتمية · تقرير أثر real+verified · محاكي `(dev)/finance`.

---

## 7) طبقة الأعراس الجماعية (P10)
`engine` (cost-sharing/largest-remainder/withdrawal/discovery) · `state` (group-machine 6/10 · roles · poll-rules · approvals) · `chat` (filter/rate/retention/moderation) · 4 مستودعات · `subscribe` محلي · ميزانية بنسخ + إجماع · اتفاق Append-only · عد تنازلي + Confetti · محاكي Maker/Checker.

---

## 8) طبقة الشركاء والسفراء (P11)
`state` (partner-machine 6/10 · offer-machine 7/8 · verification · expiry · permissions) · `lib` (phone/external-links/categories/stats/filters) · 4 مستودعات · الشارة من سجل التحقق · روابط خارجية بقائمة سماح · تسجيل/لوحة/عروض · سفراء بمهام ميدانية · محاكي `(dev)/partners`.

---

## 9) طبقة سوق خير (P12)
`state` (item-machine 8/10 · request-machine 5/9 · contact-disclosure · handover · sale-lexicon · permissions · limits · filters · duplicate · stats · public-view) · 3 مستودعات · لا سعر · كشف اتصال تدريجي · تسليم مزدوج والرمز لطرف واحد · مكافحة تسليع · محاكي `(dev)/souk`.

---

## 10) طبقة الوظائف (P13)

### 10.1 البنية
```
state/     job-machine (6 حالات/9 انتقالات) · application-machine (6/10) ·
           permissions · expiry · limits · filters (11 تصنيفاً) ·
           public-view · error-keys
schemas/   JobDraft · JobApplication · JobReport
services/  cv (يعيد استخدام خط P08) · job · application · engagement
hooks/     limits · browser · detail · composer · application ·
           applicants · saved · report
components/JobScaffold · JobBadges (4) · SalaryNote ·
           ApplicationTimeline · JobCard
screens/   Browser · Detail · Composer · Apply · MyApplications ·
           Applicants · Saved · Report
```

### 10.2 آلة حالة الوظيفة (6 حالات · 9 انتقالات)

| من | إلى | الفاعل |
|---|---|---|
| `draft` | `pending_review` · `open` | publisher (**حسب الإعداد المشتق**) |
| `pending_review` | `open` · `rejected` | moderator |
| `open` | `closed` | publisher |
| `open` | `expired` | **system** |
| `closed` | `open` | publisher |
| `expired` | `draft` | publisher (إعادة إدراج) |
| `rejected` | `draft` | publisher |

`isClientWritableJobStatus('expired') === false`.

### 10.3 آلة حالة التقديم (6 حالات · 10 انتقالات)

| من | إلى | الفاعل |
|---|---|---|
| `submitted` | `viewed` · `shortlisted` · `rejected` | employer (صاحب الوظيفة) |
| `submitted` | `withdrawn` | applicant |
| `viewed` | `shortlisted` · `rejected` | employer |
| `viewed` | `withdrawn` | applicant |
| `shortlisted` | `hired` · `rejected` | employer |
| `shortlisted` | `withdrawn` | applicant |
| `hired` · `rejected` · `withdrawn` | — (نهائية) | — |

**Timeline من طوابع حقيقية فقط** (`buildTimeline`)؛ السحب يحرر مقعداً نشطاً.

### 10.4 المستودعات
| المستودع | المحتوى |
|----------|---------|
| `jobApplications` | تقديمات · طوابع الحالات · `cvFileId` خاص |
| `jobEngagement` | حفظ الوظائف + بلاغات وحسمها |

### 10.5 الخصوصية
- **`toPublicJobView`** يحجب `publisherId`؛ لا حقل `verified` في أي كيان.
- **`toEmployerApplicantView`** = `hasCv: boolean` فقط؛ لا `cvFileId`/`applicantId`/هاتف/بريد.
- **`readApplicantCvFileId`** نداء صريح يتحقق من ملكية الناشر.
- **الراتب** عبر `SalaryNote` واحد موسوم «غير متحقق» في البطاقة والتفاصيل والفلتر.
- **`jobRequireReview` مشتق في `publishJob`** من `limits` — لا علم من المستدعي.

---

## 11) طبقة المتطوعين (P13)

### 11.1 البنية
```
state/     task-machine (6 حالات/6 انتقالات) · availability (7×3) ·
           permissions (deny-list) · rating (محورين) ·
           task-view (إسقاط مشترك + إسقاط الطرف) · skill-label
schemas/   VolunteerRegistration · TaskReport · TaskRating
services/  registration (upsert) · task (assign/accept/decline/complete/cancel/review)
hooks/     profile · task-board · volunteer-task
components/VolunteerScaffold · AvailabilityGrid (يُصدَّر كـ…Field) ·
           TaskStatusBadge · TaskCard
screens/   VolunteerRegister · TaskBoard · VolunteerTask
```

### 11.2 آلة حالة مهمة التطوع (6 حالات · 6 انتقالات)

| من | إلى | الفاعل |
|---|---|---|
| `assigned` | `accepted` · `declined` | volunteer |
| `assigned` | `cancelled` | staff |
| `accepted` | `completed` | volunteer (**بتقرير ≥20 ≤1000**) |
| `accepted` | `cancelled` | staff |
| `completed` | `reviewed` | staff (**تقييم محورين**) |
| `declined` · `reviewed` · `cancelled` | — (نهائية) | — |

### 11.3 الربط بالسفراء بلا ترحيل (ADR-0077)
اللوحة تقرأ `volunteerTasks.listByVolunteer` **و**`ambassadors.listTasks`، وتعرضهما عبر `volunteerTaskToView`/`ambassadorTaskToView` + `filterTaskViews` ومكوّن `TaskCard` واحد. **النطاقان منفصلان بعقديهما وآلتيهما وصلاحياتهما** — توحيد العرض فقط.

### 11.4 الخصوصية
- **`VolunteerDeps` = `{volunteers, tasks, audit}`** — القدرة على الطلبات المالية/المستندات/تقديمات الوظائف **غائبة**.
- **`toVolunteerTaskPartyView`** يحجب `timelinessScore`/`completionScore`/`ratingNote`/`ratedBy`.
- **`readTaskRatingForStaff`** deny-by-default؛ `canReviewTasks` للفريق.
- **`skillLabelKey`** مُخرِط نقي برفض افتراضي — لا namespace اسمه `volunteer`.

---

## 12) AppMode

| الوضع | Adapters | Registry |
|-------|----------|----------|
| `demo` | 12 mock (الدفع = Demo Payment) + **30 mock repos** | `mock` → `connected` |
| `backend` (env كامل) | 12 NotConnected + 30 mock repos مؤقتاً | `configured` → `error` |
| `backend` (env ناقص) | نفسه | `disabled` → `error` |

---

## 13) Provider Contracts (12)
Auth (15) · Database · Storage · Notification · Payment (ADR-0005) · Email/Sms · Analytics · Maps/Search · Ai (ADR-0006) · Content.
**لا مزوّد 13** — البث اللحظي في المستودعات، والروابط الخارجية في وحدة حدودية.

---

## 14) Repository Contracts (30)
4 أنماط أصلية ⇒ 16، **+ 4 للمجموعة (P10)**، **+ 4 للشركاء (P11)**، **+ 3 لسوق خير (P12)**، **+ 3 للوظائف والتطوع (P13)** ⇒ 30.
**توسيعات:** Application (P08) · Donation/Disbursement (P09) · Wedding (P10) · Partner/Offer (P11) · Souk (P12) · **Job/Volunteer (P13)**.
**ترخية واحدة موثّقة:** `Job.partnerId` صار اختياري/`null` (ADR-0076) — `validCreate`/`invalidCreate`/`validUpdate` لم تتغيّر.
**قيود:** AppendOnly دلالة محفوظة · ReadOnly يمنع إنشاء محتوى · Audit بلا فلتر target · كل مستودعات P10–P13 في الذاكرة حتى P18.

---

## 15) Error Handling
`Result<T, AppError>` في كل المستودعات والمزوّدات.
**قاعدة:** لا كائن خطأ مُصنّع؛ `AppError.*` دائماً؛ ولا `ok:true/value:null` عند غياب مورد مطلوب.
أكواد P13: `INVALID_TRANSITION` · `JOB_NOT_FOUND` · `NOT_JOB_PUBLISHER` · `JOB_NOT_OPEN` · `JOB_RATE_LIMITED` · `JOB_CONTACT_IN_TEXT` · `PUBLISHER_TERMS_REQUIRED` · `APPLICATION_NOT_FOUND` · `ACTIVE_APPLICATION_LIMIT` · `DUPLICATE_APPLICATION` · `APPLY_RATE_LIMITED` · `OWN_JOB` · `NOT_APPLICATION_OWNER` · `CV_NOT_FOUND` · `TASK_NOT_FOUND` · `NOT_ASSIGNED` · `TASK_REPORT_REQUIRED` · `TASK_REPORT_TOO_LONG` · `INVALID_RATING` · `RATING_NOTE_TOO_LONG` · `REASON_REQUIRED` · `NO_PERMISSION`.
`jobErrorKey` يخرائطها إلى `jobs:errors.*`. **قيد:** `DevJobsScreen` يُسطّح كل فشل إلى `noPermission` (#88).

---

## 16) i18n و RTL
15 namespace · `ar` افتراضية · اللغة محفوظة.
نصوص P13 في `jobs:*` و`marketplace:volunteers.*`.
**لا namespace اسمه `volunteer`** ⇒ مُخرِط `skillLabelKey` (ADR-0085).
**دروس ملزمة:** تطابق صيغة المفاتيح · كل Hook قبل أي `return` مبكر · لا ساعة في render · `rerender` في الاختبارات · **`locales/*.json` خارج فاحص العربية ⇒ مراجعة بشرية** · **أخرِج ملف الترجمة كاملاً**.

---

## 17) الوحدات الحدودية لـSDK (ADR-0022)
token-vault · image-pipeline · biometric · export-file · hash · document-pipeline · partners/external-actions.
**P13 لم يضف وحدة ولا حزمة** — أعاد استخدام خط P08 بحدود `JOB_CV_LIMITS` المستقلة (ADR-0084).

---

## 18) Seed
`mocks/seed/*` خارج `src/`: محتوى مُختلق، `dataOrigin='demo'`، لا PII.
مستقلة لا تمسّ الحزمة: `assistance.ts` · `wedding-planning.ts` · `partner-marketplace.ts` · `souk-marketplace.ts` · **`job-network.ts`**.
**`populator` يمرّر عنصر الوظيفة كاملاً** ليحفظ `status:'open'` ⇒ المتصفح لا يفرغ.
**`populateDemoSeed` لم يُربط ببقية مستودعات P10–P13** (#14).

---

## 19) أدوات المطور والفحوص
`(dev)/index` · `integrations` · `auth` · `assistance` · `finance` · `partners` · `souk` · **`jobs`** · بوابة إنتاج على كل `(dev)/*`.
`check-hardcoded-arabic.mjs` · `check-dead-buttons.mjs`.
**قيود الفحوص:** لا تكشف زراً معطّلاً منطقياً، ولا testID غير مرسوم، ولا تصادم أسماء، ولا تسرّباً لغوياً في JSON.
**`expo-doctor` مثبّت** (ADR-0073).
**فحص يدوي إلزامي قبل الدفع:** `grep` عن نص أي مسار منقول في `src/` و`app/`.

---

## 20) Testing
- **Jest + jest-expo + RNTL v14** — **274 suites · 1605 tests** عند إغلاق P13 (بتقرير المالك).
- اصطلاحات: `__tests__` · `await render/fireEvent/unmount` · **`rerender`** · موكات بمعاملات صريحة · لا `act` حول fireEvent · `invalidateQueries({queryKey:[feature]})` · `setQueryData` للجلسة قبل render · الساعة المحقونة توافق ساعة التخزين · fixture نصي مميّز · **كل رسالة خطأ معروضة لها testID صريح**.
- **غير مغطى بـJest:** الحركة الفعلية، Blur، الخطوط، EXIF، بصمة المحتوى، رفع الوسائط/السير، Carousel RTL، Confetti/الحلقات، tel:/wa.me/الخرائط، عرض الصور/الملفات، التدفق الكامل ⇒ P20/P21.
- **تغطية شكلية معلنة:** `DevSoukScreen` (فراغ/وضع/تبديل) ⇒ تُرقّى بنمط `DevJobsScreen` (#80).

---

## 21) CI
`npm ci` → **Expo Doctor (مثبّت)** → audit (informational) → `lint` (يشمل العربية) → **Dead Buttons Check** → `typecheck` → `test --ci` → `web:export`.
**لا `continue-on-error` على أي بوابة جودة.**

---

## 22) الحالات الحرجة التي يجب عدم كسرها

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
20. حجب العدد يحجب المبلغ معه — والبوابة على العدد لا على المقدار.
21. دلو Real لا يُعرض في الرئيسية قبل P18.
22. لا استعلام واحد كبير للرئيسية.
23. حد الـStagger 8.
24. المحرك لا يُنتج قراراً.
25. ثروة الأقارب والميراث غير المستلم لا تدخل أي حساب.
26. كل عتبة ونطاق من ملف القواعد.
27. النقاط لا تُعرض للمتقدم.
28. لا معرّف خام في المسودة أو السجل.
29. آلة الحالات تُفرَض في الخدمة.
30. محاكيات `(dev)` demo فقط ولا تُغني عن مسار المستخدم، **ويجب أن تغطي إجراءات الفريق**.
31. العميل لا يكتب `verified` (تبرع).
32. لا إيصال قبل `verified`.
33. Maker ≠ Checker + إثبات + حد تراكمي + تأكيد المستفيد.
34. بيانات Demo لا تدخل تقرير الأثر.
35. لا تأكيد دفع مُختَرع.
36. دلالة AppendOnly محفوظة.
37. مجموع حصص التكاليف = الإجمالي دائماً، وبأعداد صحيحة.
38. لا اعتماد ميزانية بلا إجماع؛ أي تعديل يصفّر الموافقات.
39. الخدمة تسلك مسار الآلة المعلن ولا تقفز حالتين.
40. كل مسار بلا `RequireAuth` يُسقط إسقاطاً عاماً.
41. اسم العرض داخل المجموعة بموافقة صاحبه فقط.
42. قواعد الدردشة مفروضة في الخدمة.
43. شارة التوثيق من سجل تحقق ساري فقط؛ والنشر مشروط به.
44. الروابط الخارجية بقائمة سماح، وتأكيد قبل المغادرة.
45. السفير لا يملك قدرة الوصول لمستندات التحقق أو بيانات المستفيدين.
46. مشاهدات تجميعية بلا هويات.
47. الآلة قبل الكتابة؛ ولا خطأ مُصنّع ولا نجاح كاذب.
48. مكوّنات الميزة تُستورد بمسارها النسبي.
49. لا `price`/`amountPaid`/`currency` في سوق خير.
50. لا رقم تواصل ولا عنوان دقيق في وصف عنصر عام.
51. كشف الاتصال يستلزم القبول + موافقة الطرفين + الطرفية.
52. رمز التسليم لطرف واحد، ويُصغَّر عند حدود الـhook.
53. التقييم خاص بالفريق؛ وهوية المبلّغ لا تُعرض للمشتكى عليه.
54. `titleKey`+`category` المطلوبان الوحيدان في عقد سوق خير؛ والحالة الابتدائية معامل اختياري.
55. **السيرة `hasCv` فقط في القوائم، وتُقرأ بنداء صريح لصاحب الوظيفة المعنية.**
56. **قائمة المتقدمين للناشر المعني فقط؛ ولا هاتف/بريد/معرّف متقدم.**
57. **لا شارة «موثّق» لناشر وظيفة؛ والراتب موسوم «غير متحقق» في كل سطح ولا يدخل الأثر.**
58. **`VolunteerDeps` بلا طلبات مالية/مستندات/تقديمات وظائف؛ وتقييم المهمة لا يصل للمتطوع.**
59. **العلم التشغيلي مشتق في الخدمة (`jobRequireReview`)؛ و`expired` بفاعل system.**
60. **لا تصادم اسم بين نوع ومكوّن في برميل ميزة ⇒ اسم مستعار `*Field`.**
