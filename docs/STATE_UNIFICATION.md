# STATE_UNIFICATION — توحيد الحالات في ثلاثة محاور (M2 / P16.5)

> مرجع الجداول المعتمدة لـ`src/contracts/enums`. **لا سياسة ولا سعر في هذا الملف.**
> القرارات: **ADR-0124** (التوحيد) · **ADR-0125** (حدود `contracts`).
> تاريخ الإغلاق: **2026-12-08** · الأساس: **343 suites · 1993 tests** خضراء.

---

## 1) المحاور الثلاثة

| المحور | القيم | العدد |
|---|---|---|
| `application_status` | draft · submitted · under_review · info_required · committee_review · approved · rejected · waitlisted · suspended · withdrawn · closed | **11** |
| `appeal_status` | none · open · resolved | 3 |
| `disbursement_status` (إسقاط إداري) | none · proposed · approved · paid_recorded · confirmed | 5 |

**تنبيه دلالي:** `disbursement_status` هنا **إسقاط للوحة الإدارة**. عقد التمويل العامل يحتفظ بـ`pending` (alias قراءة) و**`disputed`** و**`rejected`** — **لم تُحذف**. و`confirmed` = **تأكيد المستفيد**، والدفع المسجّل = `paid_recorded` حصراً.

---

## 2) جدول انتقالات `application_status` (31 صفاً)

| # | من | إلى | الفاعل |
|---|---|---|---|
| 1 | draft | submitted | applicant |
| 2 | draft | withdrawn | applicant |
| 3 | submitted | under_review | reviewer |
| 4 | submitted | withdrawn | applicant |
| 5 | under_review | info_required | reviewer |
| 6 | under_review | committee_review | reviewer |
| 7 | under_review | waitlisted | reviewer |
| 8 | under_review | rejected | reviewer |
| 9 | under_review | suspended | reviewer |
| 10 | under_review | withdrawn | applicant |
| 11 | info_required | under_review | applicant |
| 12 | info_required | withdrawn | applicant |
| 13 | committee_review | approved | reviewer |
| 14 | committee_review | rejected | reviewer |
| 15 | committee_review | waitlisted | reviewer |
| 16 | committee_review | info_required | reviewer |
| 17 | committee_review | suspended | reviewer |
| 18 | committee_review | withdrawn | applicant |
| 19 | waitlisted | committee_review | reviewer |
| 20 | waitlisted | approved | reviewer |
| 21 | waitlisted | closed | reviewer |
| 22 | waitlisted | withdrawn | applicant |
| 23 | approved | suspended | reviewer |
| 24 | approved | withdrawn | applicant |
| 25 | approved | closed | reviewer |
| 26 | rejected | under_review | reviewer **(بصلاحية)** |
| 27 | rejected | closed | reviewer |
| 28 | suspended | under_review | reviewer **(بصلاحية)** |
| 29 | suspended | closed | reviewer |
| 30 | suspended | withdrawn | applicant |
| 31 | withdrawn | closed | reviewer |

**قواعد صريحة:**
- **`closed` نهائية:** لا صف يخرج منها.
- **`under_review → approved` ممنوع:** الموافقة من `committee_review` أو `waitlisted` فقط.
- **`info_required → under_review`** لا إلى `submitted` ⇒ الاستكمال يعود للمراجعة. و`repo.submit` يبقى متساهلاً (`draft|info_required`) لأن العقد لا يفرض الآلة (ADR-0027).
- **إعادة الفتح بصلاحية:** الصفّان 26 و28 مُعلَمان في `PRIVILEGED_APPLICATION_TRANSITIONS`.

### محورا الاعتراض والصرف

| المحور | من → إلى |
|---|---|
| appeal | none → open · open → resolved (**لا اعتراض ثانٍ بعد resolved**) |
| disbursement | none → proposed · proposed → approved · proposed → none · approved → paid_recorded · approved → none · paid_recorded → confirmed (**نهائية**) |

---

## 3) الثوابت عبر المحاور

| الثابت | كود المخالفة |
|---|---|
| `appeal = open ⇒ application_status = rejected` | `APPEAL_REQUIRES_REJECTED` |
| `disbursement ≠ none ⇒ application_status ∈ {approved, closed, suspended}` | `DISBURSEMENT_REQUIRES_APPROVED` |
| قيمة محور غير معروفة | `INVALID_APPEAL_STATUS` / `INVALID_DISBURSEMENT_STATUS` |
| بدء الاعتراض مسموح فقط عند `rejected` و`appeal = none` | `canOpenAppeal` |
| بدء الصرف مسموح فقط عند `approved` و`disbursement = none` | `canStartDisbursement` |

**`crossAxisViolations` تُعيد أكواداً لا استثناءً** — لأن `contracts` لا يستورد `AppError`. SERVICE يحولها إلى خطأ.

**تجاوز محوري مصرّح واحد:** `resolveAppeal` قد يضبط `approved` من `rejected` عبر `updateStatus` مباشرة، لأن الجدول لا يحوي هذا الصف وهو يطابق صف الهجرة `appeal_resolved → approved|rejected` (ADR-0124).

---

## 4) جدول الهجرة الكامل (13 قيمة قديمة)

| قديم | application_status | appeal_status | disbursement_status |
|---|---|---|---|
| draft | draft | none | none |
| submitted | submitted | none | none |
| in_review | under_review | none | none |
| **reviewing** (alias P03) | under_review | none | none |
| info_requested | info_required | none | none |
| approved | approved | none | none |
| rejected | rejected | none | none |
| appealed | rejected | **open** | none |
| appeal_resolved | **حسب النتيجة** (approved/rejected) | **resolved** | none |
| disbursing | approved | none | **proposed/approved/paid_recorded** |
| **disbursed** | closed | none | **confirmed** أو **paid_recorded** |
| completed | closed | none | **confirmed** |
| cancelled | withdrawn | none | none |

**ثلاثة fail-safe (لا يمنح حقاً بلا دليل):**
1. `appeal_resolved` بلا `appealOutcome` ⇒ **rejected**.
2. `disbursing` بلا `disbursementStage` ⇒ **proposed** (أقل مرحلة).
3. `disbursed` بلا `receiptConfirmed: true` ⇒ **paid_recorded** لا `confirmed`.

**قيمة مجهولة ⇒ `null`** (لا رجوع صامت إلى `draft`).

**الهجرة عند القراءة** في: `repositories/mock/application.ts` (`getById` · `list` · `listByApplicant` · `updateStatus` · `update` · `submit`) · `home/anonymize.ts` · `impact/services/platform-impact-service.ts` — كلها عبر `normalizeApplicationState`. **قيمة محور صريحة لا تُنقص أبداً.**

---

## 5) `toApplicantView` — مفتاح العرض المبسّط

يعيد مفاتيح `assistance:workflow.status.*` **القائمة** كي لا يتغيّر النص المرئي.

| الحالة | المحوران | مفتاح العرض |
|---|---|---|
| draft | — | `draft` |
| submitted | — | `submitted` |
| under_review **أو committee_review** | — | `in_review` («قيد المراجعة») |
| info_required | — | `info_requested` |
| approved | disbursement = none | `approved` |
| approved | disbursement ≠ none | `disbursing` |
| rejected | appeal = none | `rejected` |
| rejected | appeal = open | `appealed` |
| rejected | appeal = resolved | `appeal_resolved` |
| waitlisted | — | `waitlisted` |
| suspended | — | `suspended` |
| withdrawn | — | `cancelled` («ملغى») |
| closed | confirmed | `completed` |
| closed | paid_recorded | `disbursed` |
| closed | proposed/approved | `disbursing` |
| closed | none | `closed` |

**`committee_review` لا يُكشف أبداً** — يُعرض «قيد المراجعة» تماماً كـ`under_review`.

### أمثلة round-trip (النص المعروض لا هوية المفتاح)

| قديم | مُهاجَر | العرض | النص العربي القديم = الجديد |
|---|---|---|---|
| reviewing | under_review/none/none | `in_review` | «قيد المراجعة» ✓ |
| in_review | under_review/none/none | `in_review` | «قيد المراجعة» ✓ |
| appealed | rejected/open/none | `appealed` | «اعتراض مقدَّم» ✓ |
| disbursing | approved/none/proposed | `disbursing` | «قيد الصرف» ✓ |
| disbursed | closed/none/paid_recorded | `disbursed` | «تم الصرف» ✓ |
| completed | closed/none/confirmed | `completed` | «مكتمل» ✓ |
| cancelled | withdrawn/none/none | `cancelled` | «ملغى» ✓ |

**الاختبار:** `legacy-view-roundtrip.test.ts` يقارن `translate(view)` بـ`translate('assistance:workflow.status.' + legacy)` **للـ13 في ar وen**. و**`reviewing`/`in_review` ينهاران إلى مفتاح واحد بنص متطابق** ⇒ المقارنة على النص لا على هوية المفتاح.

---

## 6) `donationDisplayCategory`

| حالة التبرع | الفئة |
|---|---|
| intent_created · provider_pending · provider_confirmed | **pledged** |
| verified | **confirmed** |
| declined | declined |
| cancelled | cancelled |
| أي قيمة أخرى/مجهولة | **pledged** (لا تُقدَّم كمال مستلم) |

**`declined` و`cancelled` لا تُدمجان في `pledged`** (قرار المالك د-7). و`donationDisplayKey` يُنتج `assistance:finance.display.<category>` — **بلا مستهلك بعد** (#118).

---

## 7) مواضع الحالات القديمة المشروعة (لا يُدّعى «صفر حالة قديمة»)

| الموضع | السبب |
|---|---|
| `contracts/enums/legacy-application.ts` | **جدول الهجرة نفسه** — مصدر الحقيقة للقيم القديمة |
| `contracts/enums/__tests__/legacy-migration.test.ts` · `legacy-view-roundtrip.test.ts` · `read-normalization.test.ts` | تغطية الـ13 والـround-trip |
| `impact/services/__tests__/{platform-impact-service,stories-service,story-consent}.test.ts` | **fixtures قديمة تُهاجر عند القراءة** — استثناء معلن يحفظ التغطية |
| تعليقات الـshims (`core/*`, `assistance/state-machine/workflow`, `finance/state-machines/*`) | توثيق سبب النقل |
| `locales/{ar,en}/assistance.json` → `workflow.status.*` القديمة | **مفاتيح عرض** يعيدها `toApplicantView` (قرار د-8) |

**النطاق:** القصر على **محور الطلب + `confirmed_by_beneficiary`**. النطاقات الأخرى (offer/souk/volunteer/wedding/donation/report/onboarding) **تحتفظ بحالاتها** ولم تُعاد تسميتها.

---

## 8) حدود `src/contracts` (ADR-0125) — **تاريخي**

> **🔴 حُذف `src/contracts` في M2b (ADR-0127).** المسارات والحارس و«8 shims» في هذا القسم وصفٌ لحالة M2. **المرجع الحالي:** `src/contracts-vendor` المولَّد من وسم مثبّت، و**حارس checksum** بدل حارس الحدود، و**§15-هـ** في `docs/ARCHITECTURE.md`.
> **الجداول أعلاه (المحاور · الانتقالات · الثوابت · الهجرة · العرض) سارية حرفياً** — لم تتغيّر أي قيمة حالة.

- **كل استيراد نسبي** · لا `@/` ولا حزمة خارجية ولا مسار مطلق.
- **الفاحص:** `scripts/check-contracts-boundary.cjs` مربوط بـ`lint` · يرفض أي `@/` · **يستثني `__tests__` و`*.test.*`**.
- **`.cjs` لا `.mjs`:** `jest-runtime` يرفض `require()` لـESM ⇒ لا ينفع رفع Node، ولا يُعدَّل إعداد Jest العام لأجل ملف واحد.
- **لا برميل جذري:** تصادم `DisbursementStatus`/`DISBURSEMENT_STATUSES`/`isDisbursementTerminal` بين محور الإدارة (5) وآلة التمويل (7) ⇒ الاستهلاك بمسار الوحدة، وأنواع التمويل بأسماء `Finance*` في برميل `enums`.
- **8 shims** تُحذف في M2b · **الحد بقي 10**.

### المؤجّل إلى AD03 (مخطّط لا نقص)
آلات **الشركاء · العروض · سوق الخير · الوظائف · التطوع · الأعراس** · `assistance/engine/**` · `weddings/engine/**` · `tools/budget/state/**` · **المخططات المشتركة** · **Tokens**. **وثيقة Admin تستخرجها من مساراتها الحالية.**
