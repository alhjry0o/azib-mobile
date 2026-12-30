# INTEGRATION_GUIDE — دليل التكامل

> أُنشئ في P18b لأن الملف لم يكن موجوداً في الحزمة. يوثّق ما اتصل وما بقي Not Connected.

---

---

## P18b — طبقة المهايئات الخلفية (مغلقة 2026-12-17)

### ما اتصل فعلاً
| الطبقة | الحالة | الدليل |
|---|---|---|
| **34/34 مهايئ مستودع** | ✅ مربوط عند حقن عميل | `db-contracts.yml` **6/77** على stack محلي |
| **AuthProvider** | ✅ **7 قدرات حقيقية** | signIn · signOut · getSession · refreshSession · signUp · changePassword · exportAccountData |
| **StorageProvider** | ✅ upload/delete/getPublicUrl | 5 حاويات · المسار يبدأ بمعرّف المالك |
| **DatabaseProvider** | ✅ marker + healthCheck | — |
| **Realtime** | ✅ اشتراك على **منشور فقط** بـ`wait:true` | `souk_messages` · `wedding_messages` · `wedding_polls` · `wedding_votes` |
| **الأنواع** | ✅ ملتزَمة + حارس انحراف في CI | `src/types/database.ts` |

### ما بقي Not Connected بصدق
- **8 قدرات Auth:** OTP · إعادة كلمة المرور · قائمة/إبطال الجلسات · جدولة الحذف وإلغاؤها.
- **الدفع · SMS · البريد · Push** — لا مزوّد ولا مشروع سحابي.
- **`recordView`** (عدّاد المشاهدات) · **`volunteers.delete`** · **`volunteerTasks.create`**.
- **`soukChat/weddingChat.reportMessage`** (سياسة UPDATE ناقصة) · **`weddingBudgets.updateServiceRequest`** · **`weddingChat.purgeOlderThan`**.
- **`applications.submit(id)`** · **`audit.list/getById`** · **SearchProvider خلفي (FTS)**.
- **تمهيد عضوية العرس** — `addMember` الأولى Forbidden حتى RPC خادمي.

### كيف تُشغَّل الحاضنة
**لا تُشغَّل محلياً بلا stack.** المسار الوحيد:
1. `.github/workflows/db-contracts.yml` يستنسخ **`azib-backend` عند `gate-G7a1`** و`azib-contracts` عند `v0.1.0`.
2. يولّد الـenums/البذر، يشغّل `supabase start` (**مخرجاته محجوبة**)، ثم `db reset` بالبذر + **صف كتالوج واحد** (`ci/contracts-fixture.sql`).
3. **حارس انحراف الأنواع** يقارن الملتزَم بالمُولَّد.
4. `npm run test:contracts` ⇒ **6 مجموعات / 77 توكيداً**.

**الحاضنة ترفض أي هدف غير `127.0.0.1`/`localhost`** وتشترط `SUPABASE_LOCAL=1`.
**`npm test` لا يشغّلها** ⇒ يبقى **345/1980**.

### قيود demo gate (مهم)
**82 ملفاً** يعتمد `mode === 'demo'`. **الشاشات لم تُمسّ** ⇒ **التطبيق غير قابل للاستخدام في وضع backend** حتى مرحلة لاحقة ترفع البوابة إلى فحص توفّر. **المهايئات مُثبتة بالعقود لا بالشاشات.**

### 🔴 تنبيه أمني
بعد backend `0050`، **إخفاء الصفوف المؤرشفة صار تضييق قراءة في المُهايئ لا ضابط RLS**. RLS بقي **مالكاً**، لكن **صف مؤرشف مقروء لمالكه عبر API مباشر**.

---

## P19 — ما اتصل وما بقي (2026-12-17)

### اتصل فعلاً بدليل HTTP/RPC على stack حقيقي
| المسار | الدليل |
|---|---|
| سياسة كلمة المرور خادمياً (8 · letters_digits · secure_password_change) | `password-policy.test.ts` (5) |
| `validate-upload mode:'post'` — بايتات + حذف المخالف | `upload-enforcement.test.ts` (4) |
| `export_my_data` — بلا طرف آخر ولا تقييم | `privacy-lifecycle.test.ts` (5) |
| `request_account_deletion` — أرشفة · `retentionDays:null` | `privacy-lifecycle.test.ts` |
| استعادة الجلسة بعد إعادة التشغيل | `session-recovery.test.ts` (3) |
| IDOR / كتابة عابرة / anon | `idor-negative.test.ts` (4) |

### بقي NotConnected أو غير مربوط
- **`mode:'post'` لم يُربط بتدفق الرفع في التطبيق** (`features/**` محظورة).
- **تنظيف الخروج بمسار backend فقط** — مسار demo غير مربوط.
- **`submit-application` (HMAC) لم يُستدعَ HTTPياً** — typecheck فقط.
- **8 قدرات Auth** · دفع/SMS/بريد/Push · **FTS خلفي (#142)** · **البثّ الحيّ (#143)**.
- **إبطال الجلسات (B22)** · **بوابة demo (82 ملفاً)**.

### تشغيل الحاضنة
**لا تُشغَّل محلياً بلا stack.** `.github/workflows/db-contracts.yml`: تنظيف حاويات `supabase_*` + إثبات خلو **54324** → استنساخ backend عند **`gate-G7a3`** + contracts `v0.1.0` → توليد → `supabase start` (محجوب) → `db reset` بالبذر والـfixture → **حارس الانحراف** → `npm run test:contracts` (**11/98**).
**ترفض أي هدف غير محلي** وتشترط `SUPABASE_LOCAL=1`. **`npm test` لا يشغّلها** (**349/2017**).

### بوابات أمنية في `ci.yml`
**gitleaks · `audit:gate` · `security:pii`** — **بلا `continue-on-error` ولا `|| true`**.

---

## P20 — ما اتصل وما بقي (2026-12-30)
- **بناء Android في Actions** (dispatch فقط · بلا EAS/EXPO_TOKEN) · R8 بأثر mapping.txt · release موقّع debug (تحقق لا نشر).
- **استعادة الشبكة:** onlineManager↔NetInfo في ShellBanners.
- **#100 native · #94 · #109 handler** منفّذة · جهاز 9/9.
- **بقي:** #36 جهازياً (بوابة demo) · #28 EXIF · #110 جهازياً · #143 (لا stack حي) · cleartext/Metro (debug) · Push/iOS · #132.
- **الأعداد:** ci 353/2045 · db-contracts 11/98 · backend لم يُمسّ.
