# DATA_RETENTION — هيكل سياسة الاحتفاظ

> # ⚠️ كل المدد `PENDING_POLICY` — صفر أرقام
> **القرار `#7` لم يُحسم.** قرار المالك لـP19 هو **الخيار (ب)**: بناء النطاق غير المعتمد على الاحتفاظ، وإعلان المعتمد عليه **محجوباً**.
> **لا رقم احتفاظ مخترع · لا جدولة محو مختلقة · لا مهمة cron.**
> **التاريخ:** 2026-12-17 · **الحالة:** `BLOCKED_BY_7` · **يحجب الإطلاق والتشغيل الحقيقي** لا البناء.

---

## 1) ما هو منفَّذ اليوم فعلاً

| الإجراء | الحالة | الدليل |
|---|---|---|
| `request_account_deletion()` | **أرشفة + إخفاء هوية + إبطال** | `privacy-lifecycle.test.ts` — `archived:true` · `hardDelete:false` · **`retentionDays:null`** |
| إخفاء هوية الملف | `display_name='deleted-user'` · `phone=null` · `city=null` | مُختبَر |
| إبطال الأدوار والموافقات | `revoked_at` على `user_roles` و`consents` | مُختبَر |
| أرشفة الطلبات/التبرعات/الخطط/القوائم | `deleted_at` | مُختبَر |
| حذف المحفوظات | حذف فعلي (ليست سجلاً مهماً) | مُختبَر |
| **إخفاء المؤرشف عن المالك** | **تضييق قراءة في المُهايئ** — **ليس ضابط RLS** | `0050` · B28/#144 |
| **محو نهائي** | **غير منفَّذ** | — |
| **جدولة محو** | **غير منفَّذة** | `config.jsonc` بلا قسم cron |

## 2) جدول المدد — هيكل فقط

| الفئة | مدة الاحتفاظ | بعد انتهائها | من يحسمه | الحالة |
|---|---|---|---|---|
| طلبات المساعدة (`assistance_applications`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| مستندات الطلب (`application_documents` + كائنات Storage) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| التبرعات (`donations`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالي | `BLOCKED_BY_7` |
| الصرف (`disbursements`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالي | `BLOCKED_BY_7` |
| دردشة السوق (`souk_messages`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| دردشة الأعراس (`wedding_messages`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| السير الذاتية (`cv` bucket) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| الصور (`souk-photos` · `avatars`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| الخطط/القوائم على القرص | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| سجل البحث على القرص | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| موافقات النشر (`consents`) | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| سجل التدقيق (`audit_logs`) | `PENDING_POLICY` | **إلحاق فقط — لا حذف من أي دور** | قانوني + مالك | `BLOCKED_BY_7` |
| ملفات التصدير على الجهاز | `PENDING_POLICY` | `PENDING_POLICY` | قانوني + مالك | `BLOCKED_BY_7` |
| مهلة الخمول قبل الإبطال | `PENDING_POLICY` | — | مالك + قانوني | backend B4 |
| نافذة الإفصاح عن حادث | `PENDING_POLICY` | — | قانوني | `SECURITY.md §5` |

## 3) ما لا يُخترع

- **لا رقم أيام** لأي فئة.
- **لا `cron`** ولا مهمة محو ولا `pg_cron`.
- **لا حذف نهائي** لسجل مهم قبل قرار.
- **لا `retentionDays`** في أي استجابة — يبقى `null`.

## 4) استثناء واحد مُثبت لا يُقاس على غيره

**عدّادات حد المعدل (`edge_rate_limits`)** بنية تحتية عابرة **لا سجلات مستخدم**: مفتاحها `<function>:<actor uuid>` وبلا IP أو بريد أو حمولة. الـRPC يُبقي **نافذتين فقط لكل مفتاح** ذاتياً ⇒ **لا جدولة ولا يقع تحت `#7`**.

## 5) ما يجب حسمه لرفع الحاجز

1. مدة لكل فئة أعلاه + ما يحدث بعدها (محو / تجهيل / أرشفة دائمة).
2. مدة الاحتفاظ بسجل التدقيق **مع بقاء إلحاقه فقط**.
3. آلية التنفيذ: دالة محو + مشغّل معتمد (وسرّه في Secrets).
4. نافذة الإفصاح عن الحوادث.
5. **بعد الحسم:** ADR + مهاجرة جديدة + اختبارات pgTAP + تحديث `MASVS_CHECKLIST` من `BLOCKED_BY_7` إلى `IMPLEMENTED`.

> **P19 لا تُغلق كاملاً حتى يُحسم هذا الملف.** وقبول المخاطرة الموقّع (الخيار ب · 2026-12-17) **يسمح بالبناء ولا يرفع حاجز الإطلاق**.
