# عازب | AZIB

منصة اجتماعية **غير ربحية** لتيسير الزواج في السوق الأول (صنعاء/اليمن).

مساعدات مالية بمراجعة أهلية بشرية · أعراس جماعية · شركاء بخصومات · سوق خير للتبرعات العينية · وظائف ومتطوعون · أدوات تخطيط · محتوى توعوي وميثاق وتقارير أثر · إشعارات وبحث موحّدان يحترمان الخصوصية.

> **الإدارة ليست هنا.** طوابير المراجعة والصرف والإشراف في **AZIB Admin** المستقل.

---

## حالة المشروع

**المرحلة التالية:** **P20 (Offline / Perf / A11y)**.
**P19 منفَّذة جزئياً** (2026-12-17) — **لا تُغلق كاملاً حتى يُحسم `#7` (الاحتفاظ)**.

| المؤشر | الحالة |
|---|---|
| Expo SDK | ~58.1.5 (محاذاة ثانية داخل P19 — Doctor 20/20) |
| React / React Native | 19.3 / 0.88.2 |
| TypeScript | ~6.0.3 (strict + noUncheckedIndexedAccess) |
| العقود | `src/contracts-vendor` من **v0.1.0** · **460 ملفاً** بـchecksum |
| المهايئات الخلفية | ✅ **34/34** عند حقن عميل · صفر موك |
| **الجلسة** | ✅ **access بالذاكرة · refresh في SecureStore** — لا AsyncStorage للتوكنات |
| **كلمة المرور** | ✅ **خادمياً 8 + letters_digits** · `secure_password_change=true` |
| **الرفع** | ✅ **إنفاذ بالبايتات خادمياً + حذف المخالف** (مُثبَت بالغياب) |
| **حد المعدل** | ✅ جدول + RPC · خدمي فقط · fail-closed |
| الاختبارات | **349 suites · 2017 tests** (`ci.yml`) |
| حاضنة العقود | **11 / 98 — مُؤلَّف بانتظار تثبيت من السجل** (`db-contracts.yml`) |
| backend | **51 مهاجرة · 44/219 pgTAP · 58 جدولاً · 11 دالة** |
| CI الأمني | ✅ **gitleaks · audit:gate · security:pii** — **بلا `continue-on-error` ولا `\|\| true`** |
| البوابات | G1–G7b مغلقة · backend على **`gate-G7a3`** · **`gate-G8` جزئية** |
| **مشروع سحابي** | ⛔ لا مشروع — التحقق محلي فقط |
| **استخدام backend من التطبيق** | ⛔ **بوابة `mode === 'demo'` (82 ملفاً) لم تُمسّ** |

---

## كيف تُشغَّل الحاضنة الخلفية

**لا تُشغَّل محلياً بلا stack.** المسار الوحيد عبر `.github/workflows/db-contracts.yml`:
استنساخ backend عند **`gate-G7a1`** + contracts عند `v0.1.0` → توليد enums/بذر → `supabase start` (**مخرجاته محجوبة**) → `db reset` بالبذر + صف كتالوج واحد → **حارس انحراف الأنواع** → `npm run test:contracts`.

**الحاضنة ترفض أي هدف غير محلي** وتشترط `SUPABASE_LOCAL=1`. و**`npm test` لا يشغّلها**.

---

## قيود صادقة معروفة

- **الاحتفاظ `BLOCKED_BY_7`:** لا مدد ولا محو مجدول · `request_account_deletion` **يؤرشف** و`retentionDays:null`. **قبول مخاطرة موقّع (الخيار ب · 2026-12-17) لا يرفع الحاجز.**
- **#36:** مُثبت منطقياً · **مفتوح جهازياً (P20)** — الفتحة اصطناعية لا keychain.
- **«جلسة قديمة تُرفض»** غير قابل للإثبات · **نافذة JWT ساعة** بعد الإبطال · **B22 غير منفَّذ**.
- **`mode:'post'` لم يُربط بتدفق الرفع** · **تنظيف الخروج بمسار backend فقط**.
- **الخطط/القوائم وسجل البحث غير مشفّرة على القرص** (#100 ⇒ P20) · cleartext/R8 ⇒ P20.
- **إخفاء المؤرشف تضييق قراءة لا ضابط RLS** (B28/#144).
- **8 قدرات Auth · دفع/SMS/بريد/Push · FTS (#142) · البثّ الحيّ (#143)** NotConnected أو غير مُختبَر.
- **قفل الحساب:** حد المعدل **لكل IP لا لكل حساب** — قبول مخاطرة.
- **HMAC/Pepper غير مُثبتين HTTPياً** · **ازدواج #120/#128** ⇒ P20/P21.
- **نصوص Legal قوالب** (#32/#9) تحجب الإطلاق · **`locations` بلا بذر** · **#11 مؤجّل**.
- **سماح gitleaks بمسارين** بضابطين تعويضيين (checksum · `'mocks'` في `SCAN_ROOTS`).

---

## المبادئ الحاكمة

غير ربحي: لا عمولات ولا اشتراكات ولا رسوم على المستفيدين · لا خدمات تعارف ولا ملفات عامة للأفراد · لا مساعدة دون تحقق بشري (التقييم **Advisory**) · **Non-Custodial** · ثروة الأقارب والميراث غير المستلم **لا تُسقط الاستحقاق** · **الميثاق لا يُصنّف الأسر**.

**نية تبرع ≠ مبلغ مستلم** · **تكلفة مقسّمة ≠ دين** · **شارة توثيق ≠ حقل يكتبه الشريك** · **تقدير حاسبة ≠ سعر** · **رقم تجريبي ≠ إنجاز** · **إشعار ≠ كشف هوية** · **إخفاء مسار ≠ حماية** · **تضييق قراءة ≠ ضابط أمان**.

---

## البيئة التقنية

Expo + React Native + TypeScript (strict) + Expo Router · Zustand + TanStack Query · React Hook Form + Zod · i18next (`ar`, RTL) · Reanimated + Gesture Handler + svg · **SecureStore عبر token-vault** · expo-crypto/document-picker/linking/sharing · expo-print + expo-asset · AsyncStorage (الخطط) · expo-notifications + expo-device · **`@supabase/supabase-js` 2.120.1** · `src/contracts-vendor` من `azib-contracts v0.1.0` · Jest + RNTL v14 · GitHub Actions · npm.

---

## الحوكمة

`docs/AGENT_RULES.md` · `PROJECT_CONTEXT.md` · `DEVELOPMENT_PROGRESS.md` · `docs/DECISIONS.md` (**ADR-0001…0142**) · `docs/ARCHITECTURE.md` · **`docs/SECURITY.md`** · **`docs/MASVS_CHECKLIST.md`** · **`docs/PRIVACY_POLICY_DRAFT.md`** (مسوّدة) · **`docs/DATA_RETENTION.md`** (بلا أرقام) · `docs/THREAT_MODEL.md` · `docs/INTEGRATION_GUIDE.md` · **`docs/LAUNCH_GATES.md`** · `docs/PRODUCT_POLICIES.md` · `docs/GLOSSARY.md` · `docs/ASSET_LICENSES.md`.

## الترخيص
يُحدَّد في P23 قبل أي نشر عام للكود.

> **مستودع عام.** لا أسرار ولا بيانات شخصية حقيقية ولا مفاتيح دفع.
