# عازب | AZIB
منصة اجتماعية **غير ربحية** لتيسير الزواج في السوق الأول (صنعاء/اليمن).
مساعدات مالية بمراجعة أهلية بشرية · أعراس جماعية · شركاء بخصومات · سوق خير للتبرعات العينية · وظائف ومتطوعون · أدوات تخطيط · محتوى توعوي وميثاق وتقارير أثر · إشعارات وبحث موحّدان يحترمان الخصوصية.
> **الإدارة ليست هنا.** طوابير المراجعة والصرف والإشراف في **AZIB Admin** المستقل.
---
## حالة المشروع
**المرحلة التالية:** **P21 (Testing)**.
**P20 مغلقة مع انحراف نطاق معلن وفجوات قياس معلَنة** (2026-12-30) — **لا جاهزية نشر**.
**P19 لا تُغلق كاملاً حتى يُحسم `#7` (الاحتفاظ)**.
| المؤشر | الحالة |
|---|---|
| Expo SDK | ~58.1.5 · expo-dev-client ~58.0.23 · expo-build-properties ~58.0.12 |
| React / React Native | 19.3 / 0.88.2 |
| Node / npm (مقيس) | 26.15.0 / 12.2.3 · `.nvmrc=26` |
| العقود | `src/contracts-vendor` من **v0.1.0** · 460 ملفاً بـchecksum |
| المهايئات الخلفية | ✅ 34/34 عند حقن عميل |
| الجلسة | ✅ access بالذاكرة · refresh في SecureStore (فتحات مسمّاة) |
| **#100 native** | ✅ خطط/قوائم مشفّرة (SecureStore مقسّم) · ويب/سجل البحث RISK_ACCEPTED |
| **R8** | ✅ بأثر mapping.txt (515,911 سطراً) + جهاز 9/9 · **release موقّع debug ⇒ تحقق لا نشر** |
| الاختبارات | **353 suites · 2045 tests** (`ci.yml`) |
| حاضنة العقود | **11 suites · 98 tests** (`db-contracts.yml`) |
| backend | **51 مهاجرة · 44/219 pgTAP · 58 جدولاً · 11 دالة** — لم يُمسّ في P20 |
| CI الأمني | ✅ gitleaks · audit:gate (critical 0 · high 10) · security:pii — بلا continue-on-error |
| البوابات | G1–G8 موضوعة · backend `gate-G7a3` · **`gate-G9` مقترحة** |
| مشروع سحابي | ⛔ لا مشروع — التحقق محلي فقط |
| استخدام backend من التطبيق | ⛔ بوابة `mode==='demo'` (82 ملفاً) لم تُمسّ |
---
## كيف تُشغَّل الحاضنة الخلفية
المسار الوحيد `.github/workflows/db-contracts.yml`: استنساخ backend عند **`gate-G7a3`** + contracts `v0.1.0` → توليد → `supabase start` (محجوب) → `db reset` → حارس الانحراف → `test:contracts`. ترفض أي هدف غير محلي وتشترط `SUPABASE_LOCAL=1`. `npm test` لا يشغّلها.
## بناء Android للجهاز
`.github/workflows/android-dev-build.yml` (**dispatch فقط**): prebuild + assembleDebug/Release بلا EAS/EXPO_TOKEN · بوابة mapping.txt · خطوة قياس الحزمة. الـrelease موقّع بمفتاح debug ⇒ للتثبيت والتحقق فقط لا للنشر.
---
## قيود صادقة معروفة
- **الاحتفاظ `BLOCKED_BY_7`** · `request_account_deletion` يؤرشف · `retentionDays:null`.
- **#36** مُثبت منطقياً · مفتوح جهازياً (بوابة demo) · **#28 EXIF** · **#110 جهازياً** · **#143** · cleartext/Metro (debug).
- **#100 ويب + سجل البحث** غير مشفّرين (RISK_ACCEPTED) · **#150/#151** · **#7** · **#11** · Push · iOS/keychain · **#132**.
- **توقيع الإصدار** حاجز إطلاق (P23/AD26) · **تقسيم ABI** مؤجّل بأرقامه · **أربعة بنود HRD-4** مؤجّلة مع #132.
- **فجوات قياس:** بدء التشغيل/التمرير/إعادة التصيير لم تُقَس.
- **نصوص Legal قوالب** (#32/#9) · **locations بلا بذر** · إخفاء المؤرشف تضييق قراءة لا ضابط RLS (B28/#144).
---
## المبادئ الحاكمة
غير ربحي: لا عمولات ولا اشتراكات ولا رسوم · لا خدمات تعارف ولا ملفات عامة للأفراد · لا مساعدة دون تحقق بشري (Advisory) · Non-Custodial · ثروة الأقارب والميراث غير المستلم لا تُسقط الاستحقاق · الميثاق لا يُصنّف الأسر.
**نية تبرع ≠ مبلغ مستلم** · **تكلفة مقسّمة ≠ دين** · **شارة توثيق ≠ حقل يكتبه الشريك** · **تقدير حاسبة ≠ سعر** · **رقم تجريبي ≠ إنجاز** · **إشعار ≠ كشف هوية** · **إخفاء مسار ≠ حماية** · **تضييق قراءة ≠ ضابط أمان** · **R8 مُثبت ≠ جاهزية نشر**.
---
## البيئة التقنية
Expo + RN + TypeScript(strict) + Expo Router · Zustand + TanStack Query · RHF + Zod · i18next(ar,RTL) · Reanimated + Gesture Handler + svg · SecureStore عبر token-vault · expo-crypto/print/asset · AsyncStorage(ويب/سجل) · expo-notifications + device · supabase-js 2.120.1 · contracts-vendor v0.1.0 · Jest + RNTL v14 · GitHub Actions · npm.
---
## الحوكمة
`docs/AGENT_RULES.md` · `PROJECT_CONTEXT.md` · `DEVELOPMENT_PROGRESS.md` · `docs/DECISIONS.md` (**ADR-0001…0150**) · `docs/ARCHITECTURE.md` · `docs/SECURITY.md` · `docs/MASVS_CHECKLIST.md` · `docs/PRIVACY_POLICY_DRAFT.md` · `docs/DATA_RETENTION.md` · `docs/THREAT_MODEL.md` · `docs/INTEGRATION_GUIDE.md` · `docs/LAUNCH_GATES.md` · **`docs/PERFORMANCE_BUDGET.md`** · **`docs/ACCESSIBILITY.md`** · `docs/PRODUCT_POLICIES.md` · `docs/GLOSSARY.md` · `docs/ASSET_LICENSES.md`.
## الترخيص
يُحدَّد في P23 قبل أي نشر عام للكود.
> **مستودع عام.** لا أسرار ولا بيانات شخصية حقيقية ولا مفاتيح دفع.
