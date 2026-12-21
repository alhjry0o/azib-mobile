# عازب | AZIB

منصة اجتماعية **غير ربحية** لتيسير الزواج في السوق الأول (صنعاء/اليمن).

- مساعدات مالية منضبطة بمراجعة أهلية بشرية · أعراس جماعية · شركاء بخصومات.
- سوق خير للتبرعات العينية · وظائف ومتطوعون · أدوات تخطيط شخصية.
- محتوى توعوي وميثاق تيسير الزواج وتقارير أثر شفافة.
- إشعارات موحّدة وبحث موحّد يحترم الخصوصية.

> **الإدارة ليست هنا.** طوابير المراجعة والصرف والإشراف وإدارة القواعد في **AZIB Admin** المستقل.

---

## حالة المشروع

**المرحلة التالية:** **P19 (Security)** — بعد وسم `gate-G7b`.
**P18b مغلقة** (2026-12-17): **34/34 مهايئاً** خلفياً + حاضنة عقود على stack حقيقي.

| المؤشر | الحالة |
|--------|--------|
| Expo SDK | ~58.1.4 (محاذاة رقع SDK 58 — Doctor 20/20) |
| React / React Native | 19.3 / 0.88.2 |
| TypeScript | ~6.0.3 (strict + noUncheckedIndexedAccess) |
| Node | 26 |
| **العقود** | `src/contracts-vendor` من **v0.1.0** · SHA `72ba151…` · **460 ملفاً** بـchecksum |
| **المهايئات الخلفية** | ✅ **34/34** عند حقن عميل · **صفر موك** على ذلك المسار |
| **المزوّدون الخلفيون** | ✅ auth (**7 حقيقية / 8 NotConnected**) · storage · database |
| **جلسة المستخدم** | ✅ **SecureStore عبر token-vault** — لا AsyncStorage للتوكنات |
| **Realtime** | ✅ `wait:true` على **32 منشوراً** · **12 محجوباً** لا يُشترك فيها |
| **الأنواع** | ✅ `src/types/database.ts` ملتزَمة + **حارس انحراف في CI** |
| Design System | ✅ 42 مكوّناً + tokens من الـvendor |
| المصادقة/الملف/الإعدادات | ✅ 15 capability · Module 20 |
| المساعدات/التمويل/الأعراس/الشركاء/السوق/الوظائف/التطوع/الأدوات | ✅ منفَّذة |
| التوعية والميثاق والأثر | ✅ 7 تصنيفات · 9 مقاييس · قصص بموافقة |
| الإشعارات/البحث | ✅ ناقل 16 نوعاً · 7 أنواع سماح |
| **Push خارجي** | ⛔ **Not Connected بصدق** |
| **لوحة الموظفين** | ⛔ **مؤجّلة إلى AZIB Admin** · علم افتراضي `false` مفروض في الإنتاج |
| الاختبارات | **345 suites · 1980 tests** (`ci.yml`) |
| **حاضنة العقود** | **6 suites · 77 tests** (`db-contracts.yml` · stack محلي) |
| CI | أخضر: Doctor 20/20 · Lint 0/0 · Dead Buttons · Typecheck · Test · Web Export · **حارس الانحراف** |
| البوابات | G1–G6 · G7a مغلقة · backend على `gate-G7a1` · **G7b مُحقَّقة بالأدلة** |
| **مشروع سحابي** | ⛔ **لا مشروع** — التحقق محلي فقط |
| **استخدام backend من التطبيق** | ⛔ **بوابة `mode === 'demo'` (82 ملفاً) لم تُمسّ** |

---

## كيف تُشغَّل الحاضنة الخلفية

**لا تُشغَّل محلياً بلا stack.** المسار الوحيد عبر `.github/workflows/db-contracts.yml`:
استنساخ backend عند **`gate-G7a1`** + contracts عند `v0.1.0` → توليد enums/بذر → `supabase start` (**مخرجاته محجوبة**) → `db reset` بالبذر + صف كتالوج واحد → **حارس انحراف الأنواع** → `npm run test:contracts`.

**الحاضنة ترفض أي هدف غير محلي** وتشترط `SUPABASE_LOCAL=1`. و**`npm test` لا يشغّلها**.

---

## قيود صادقة معروفة

- **التطبيق غير قابل للاستخدام في backend بعد:** **82 ملفاً** يعتمد `mode === 'demo'`؛ المهايئات مُثبتة **بالعقود لا بالشاشات**.
- **🔴 بعد backend `0050`:** إخفاء المؤرشف **تضييق قراءة في المُهايئ لا ضابط RLS** — صف مؤرشف مقروء **لمالكه** عبر API مباشر.
- **#36 غير مغلق:** SecureStore قد يرفض جلسة >2048 بايت، و`token-vault` يبتلع الفشل ⇒ صمود الجلسة غير مضمون.
- **8 قدرات Auth معطّلة** بصدق: OTP · إعادة كلمة المرور · الجلسات · جدولة الحذف.
- **مسارات مرفوضة بصدق:** `recordView` · `volunteers.delete` · `volunteerTasks.create` · `reportMessage` (سوق/عرس) · `updateServiceRequest` · `purgeOlderThan` · `applications.submit(id)` · `audit.list/getById`.
- **انسداد تمهيد عضوية العرس** — يحتاج RPC خادمي.
- **SearchProvider خلفي (FTS) غير منفَّذ** · **البثّ الحيّ غير مُختبَر** (مسبار بلا مقبس).
- **الدوال الإحدى عشرة في backend لم تُستدعَ HTTPياً** — typecheck فقط.
- **`0050` بلا اختبار pgTAP جديد** (38/175 كما هي).
- **ازدواج باقٍ:** 9 آلات نطاق + 3 محركات + `src/schemas/**` (#120 جزئي) · **تباعد جيل zod** (#128).
- **Push/SMS/البريد/الدفع Not Connected** · **الجدولة مؤجّلة** · **`locations` بلا بذر** · **نافذة الاحتفاظ معلّقة**.
- **PDF لم يُتحقق على Android** · **الخطط غير مشفّرة على القرص** (#100).
- **إخفاقات مسارية مسجّلة:** P16 في 5 ردود · **P18b.3 تجاوز السقف مرة واحدة بموافقة** (ADR-0134).

---

## المبادئ الحاكمة

- غير ربحي: لا عمولات، لا اشتراكات، لا رسوم على المستفيدين.
- لا خدمات تعارف، ولا ملفات عامة للأفراد. اختيار الزوج مسؤولية الأسر.
- لا مساعدة دون تحقق بشري. تقييم آلي **Advisory** فقط.
- Non-Custodial: لا محفظة، لا Escrow، لا تحويل داخلي، لا أرصدة.
- ثروة الأقارب والميراث غير المستلم **لا تُسقط الاستحقاق**.
- **الميثاق لا يُصنّف الأسر ولا يرتّبها ولا يضغط عليها.**
- **نية تبرع ≠ مبلغ مستلم** · **تكلفة مقسّمة ≠ دين** · **شارة توثيق ≠ حقل يكتبه الشريك** · **تبرع عيني ≠ سلعة** · **راتب معلَن ≠ وعد ملزم** · **تقدير حاسبة ≠ سعر** · **رقم تجريبي ≠ إنجاز** · **إشعار ≠ كشف هوية** · **دفع مسجّل ≠ تأكيد مستفيد** · **إخفاء مسار ≠ حماية** · **تضييق قراءة ≠ ضابط أمان**.

---

## البيئة التقنية

Expo + React Native + TypeScript (strict) + Expo Router · Zustand + TanStack Query · React Hook Form + Zod · i18next (`ar`, RTL) · Reanimated + Gesture Handler + svg · **SecureStore عبر token-vault** · expo-crypto/document-picker/linking/sharing · expo-print + expo-asset · AsyncStorage (الخطط) · expo-notifications + expo-device · **`@supabase/supabase-js` 2.120.1** · `src/contracts-vendor` من `azib-contracts v0.1.0` · Jest + RNTL v14 · GitHub Actions · npm.

---

## الحوكمة

- `docs/AGENT_RULES.md` — القواعد الملزمة.
- `PROJECT_CONTEXT.md` — الحالة والإصدارات و`CONTRACTS_VERSION`.
- `DEVELOPMENT_PROGRESS.md` — المراحل ودفتر الأعداد.
- `docs/DECISIONS.md` — **ADR-0001 … ADR-0134**.
- `docs/ARCHITECTURE.md` — البنية · **§15-هـ طبقة المهايئات**.
- **`docs/INTEGRATION_GUIDE.md`** — ما اتصل وما بقي · تشغيل الحاضنة · قيود demo gate.
- `docs/STATE_UNIFICATION.md` · `docs/ELIGIBILITY_ENGINE.md` · `docs/FINANCE_ARCHITECTURE.md` · `docs/COST_SHARING.md` · `docs/INTEGRATIONS.md` · `docs/DESIGN_SYSTEM.md`.
- `docs/PRODUCT_POLICIES.md` · `docs/GLOSSARY.md` · `docs/ASSET_LICENSES.md` · `docs/THREAT_MODEL.md`.

---

## الترخيص

يُحدَّد في P23 قبل أي نشر عام للكود.

---

> **هذا المستودع عام.** لا أسرار، ولا بيانات شخصية حقيقية، ولا مفاتيح دفع.
