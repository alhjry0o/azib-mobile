# PROJECT_CONTEXT — السياق الدائم لمشروع عازب | AZIB

> هذا الملف يُقرأ في بداية كل مرحلة. يُحدَّث في نهاية كل مرحلة قبل إعلانها Done.
> **عام المستودع:** لا أسرار، لا بيانات شخصية حقيقية.

آخر تحديث: **P20 — Offline / Perf / A11y (مغلقة مع انحراف نطاق معلن وفجوات قياس معلَنة — 2026-12-30).**
`ci.yml` **353/353 suites · 2045/2045 tests** · `db-contracts.yml` **11/11 suites · 98/98 tests** · gitleaks · audit:gate · security:pii · lint 0/0 · Doctor 20/20 · typecheck · web:export · حارس انحراف الأنواع — **كلها خضراء**.
backend **لم يُمسّ في P20**: **51 مهاجرة · 44/219 pgTAP · 58 جدولاً · 11 دالة**. الوسوم: `gate-G7b` · `gate-G8` (mobile) · **`gate-G7a3`** (backend — ما يعتمد عليه workflow الموبايل).
**🔴 P19 لا تُغلق كاملاً حتى يُحسم `#7` (الاحتفاظ)** — قبول المخاطرة (الخيار ب · 2026-12-17) لا يُسقط الحاجز.
**بوابة P20 المقترحة: `gate-G9`** — إغلاق مع انحراف نطاق معلن (أربعة بنود HRD-4 مؤجّلة مع #132) وفجوات قياس معلَنة (بدء التشغيل/التمرير/إعادة التصيير). **لا جاهزية نشر:** الـrelease موقّع بمفتاح debug (حاجز إطلاق جديد).

آخر تحديث قبلها: **P18b — Supabase Adapters & Contract Harness (مغلقة رسمياً — 2026-12-17).**

**قيد صادق:** المسار **vendored** لا اعتماد Git — **npm 12.2.3 يمنع Git deps (`EALLOWGIT`)**، ولم يُعطّل الضابط (§8 · ADR-0127).
**قيد صادق:** لوحة الموظفين مؤجّلة إلى **AZIB Admin** خلف علم افتراضي `false` ومفروض في الإنتاج (§8 · ADR-0126).
**قيود صادقة:** النشر الحقيقي للمحتوى والميثاق معلّق على المراجعة الشرعية/اجتماعية (§8 #105 · `PRODUCT_POLICIES #17`) · **Push يبقى Not Connected** · **أحداث الأعراس خارج الناقل** (§8 #107).

---

## 1) القرارات التقنية

| القرار | القيمة المعتمدة | الحالة | المرجع |
|--------|------------------|--------|--------|
| مدير الحزم | npm | مُعتمد | ADR-0001 |
| إطار العمل | Expo + RN + TypeScript (strict) + Expo Router | مُعتمد | HRD |
| حالة العميل | Zustand (7 stores) | مُعتمد | ADR-0002 |
| حالة الخادم | TanStack Query — استعلام لكل قسم/شاشة | مُعتمد | ADR-0002 |
| النماذج والتحقق | React Hook Form + Zod | مُعتمد | HRD |
| الترجمة | i18next (`ar`, RTL) + حفظ اللغة | مُعتمد | ADR-0013 |
| الحركة | Reanimated + Gesture Handler | مُعتمد | ADR-0011 |
| الخادم | Supabase خلف Provider Abstraction | مُعتمد (غير مربوط حتى P18) | HRD |
| المصادقة | عقد `AuthProvider` (15 capability) | مُعتمد | ADR-0016 |
| التوكنات | SecureStore · ذاكرة على الويب | مُعتمد | ADR-0017 |
| الموقع الجغرافي | تسلسل مُشتق، مخزَّن في `Profile.city` | مُعتمد | ADR-0019 |
| صورة المستخدم | قص مركزي + رابط في Query cache | مُعتمد | ADR-0020 |
| الحذف والتصدير والقانوني | جدولة + JSON + سجل نسخ | مُعتمد | ADR-0021 |
| واجهات Expo الأصلية | وحدات حدودية | مُعتمد | ADR-0022 |
| تكوين الرئيسية | HomeConfig قابل للتبديل + تخصيص محلي | مُعتمد | ADR-0023 |
| نشر المحتوى الحساس | بوابة موافقة fail-closed + تعقيم | مُعتمد | ADR-0024 |
| الإحصاءات | إخفاء الأعداد والمبالغ معها + فصل Demo/Real | مُعتمد | ADR-0025/0026 |
| عقد الطلب | 13 حالة + `update`/`submit` | مُعتمد | ADR-0027 |
| محرك الأهلية | دالة نقية + قواعد بنسخ + نقاط مخفية | مُعتمد | ADR-0028 |
| مسار المساعدات | مجموعة `app/assistance/` | مُعتمد | ADR-0029 |
| المسودة | حالة عميل ببصمات لا معرّفات | مُعتمد | ADR-0030 |
| المستندات | وحدة حدودية + بصمة وصفية + PDF بلا معالجة | مُعتمد | ADR-0031 |
| المراجعة | محاكي `(dev)` + خط زمني + كتالوج أسباب | مُعتمد | ADR-0032 |
| عقدا التمويل | تمديد إضافي + `advance` | مُعتمد | ADR-0033 |
| الفصل الرباعي | Intent / Provider / Verified / Disbursement | مُعتمد | ADR-0034 |
| مزوّد Demo Payment | `providers/mock/` + لا تأكيد مُختَرع | مُعتمد | ADR-0035 |
| أنواع البرامج | `Program.kind?` + قرض حسن إحالة فقط | مُعتمد | ADR-0036 |
| Idempotency | مفتاح حتمي مشتق | مُعتمد | ADR-0037 |
| الضبط المزدوج للصرف | Maker≠Checker + حد تراكمي + إثبات | مُعتمد | ADR-0038 |
| تقرير الأثر | real+verified فقط + حجب | مُعتمد | ADR-0039 |
| مستودعات المجموعة | تمديد Wedding + 4 مستودعات ⇒ 20 | مُعتمد | ADR-0040 |
| البث اللحظي | `subscribe` محلي في المستودع | مُعتمد | ADR-0041 |
| مسار الأعراس | التبويب Discovery · بلا `index.tsx` | مُعتمد | ADR-0042 |
| تقسيم التكاليف | محرك نقي + Largest Remainder | مُعتمد | ADR-0043 |
| سقف المجموعة | من `system_settings` + افتراض مؤقت | مُعتمد | ADR-0044 |
| التصويت | نصاب صحيح + كسر تعادل معلن | مُعتمد | ADR-0045 |
| دردشة الأعراس | فرض في الخدمة + احتفاظ محدود | مُعتمد | ADR-0046 |
| طلبات الخدمة | عروض كاقتراحات · بلا دفع ولا تتبّع | مُعتمد | ADR-0047 |
| Confetti | داخلي · للإنجاز فقط | مُعتمد | ADR-0048 |
| مسار الاعتماد | open→planning→agreed كاملاً | مُعتمد | ADR-0049 |
| الإسقاط العام | شهر لا يوم · ولا حلقات لغير الأعضاء | مُعتمد | ADR-0050 |
| مستودعات الشركاء | تمديد Partner/Offer + 4 ⇒ 24 | مُعتمد | ADR-0051 |
| شارة التوثيق | من سجل التحقق فقط + النشر مشروط به | مُعتمد | ADR-0052 |
| مسار الشركاء | التبويب Browser · بلا `index.tsx` | مُعتمد | ADR-0053 |
| الروابط الخارجية | قائمة سماح + تأكيد قبل المغادرة | مُعتمد (مُوسَّع بـADR-0101) | ADR-0054 |
| الانتهاء وإعادة التحقق | من `validUntil`/الإعدادات · العميل لا يكتب | مُعتمد | ADR-0055 |
| إحصاءات الشركاء | تجميعية بلا هويات + حجب | مُعتمد | ADR-0056 |
| صلاحيات السفير | deny-list + غياب القدرة في التبعيات | مُعتمد | ADR-0057 |
| الفئة المستفيدة | `beneficiaries` مؤقتاً · غير المعتمد مرفوض | مُعتمد | ADR-0058 |
| وسائط الشركاء | إعادة استخدام خط P08 + حدود مستقلة | مُعتمد | ADR-0059 |
| ترتيب الآلة | الفحص قبل الكتابة في كل خدمة | مُعتمد | ADR-0060 |
| مسار سوق خير | حذف الـPlaceholder + `app/souk/` بـindex | مُعتمد | ADR-0061 |
| مستودعات سوق خير | تمديد Souk + 3 ⇒ 27 | مُعتمد | ADR-0062 |
| لا سعر في سوق خير | تقدير غير موثق للإحصاء فقط | مُعتمد | ADR-0063 |
| كشف الاتصال | `accepted` + موافقتان + طرفية | مُعتمد | ADR-0064 |
| التسليم المزدوج | رمز لطرف واحد · تصغير عند الـhook | مُعتمد | ADR-0065 |
| تقييم تجربة سوق خير | جودة 1..5 · خاص بالفريق | مُعتمد | ADR-0066 |
| مكافحة التسليع | معجم تحذيري + شرط عدم بيع + علم تكرار | مُعتمد | ADR-0067 |
| قيم سوق خير | من `system_settings` + افتراضات موسومة | مُعتمد | ADR-0068 |
| إعادة الاستخدام (سوق) | خط P08 + فلتر/معدل P10 + حجب P07 | مُعتمد | ADR-0069 |
| دردشة التنسيق | `subscribe` محلي · بعد القبول فقط | مُعتمد | ADR-0070 |
| صندوق المتبرع | القبول إجراء مستخدم لا فريق | مُعتمد | ADR-0071 |
| بلاغات السوق | الأسباب والحالة الآن · الطابور في P17 | مُعتمد | ADR-0072 |
| بوابة Doctor | تثبيت `expo-doctor` + محاذاة الحزم كالتزام منفصل | مُعتمد | ADR-0073 |
| مسارا الوظائف والتطوع | حذف Placeholderين + مجموعتان بـindex | مُعتمد | ADR-0074 |
| مستودعات P13 | تمديد Job/Volunteer + 3 ⇒ 30 | مُعتمد | ADR-0075 |
| ناشر خفيف | ترخية `partnerId` + وسم «مُعلِن غير موثّق» | مُعتمد | ADR-0076 |
| السفير ≠ المتطوع | عرض موحّد · لا ترحيل ولا حذف | مُعتمد | ADR-0077 |
| الراتب | اختياري موسوم «غير متحقق» في كل سطح | مُعتمد | ADR-0078 |
| السيرة والحد الأدنى | `hasCv` فقط · قراءة صريحة للمعني | مُعتمد | ADR-0079 |
| العلم التشغيلي | `jobRequireReview` مشتق في الخدمة | مُعتمد | ADR-0080 |
| شبكة التوفر | 7×3 نقية بلا Date/منطقة زمنية | مُعتمد | ADR-0081 |
| تقييم المهمة | محوران 1..5 · خاص بالفريق | مُعتمد | ADR-0082 |
| صلاحيات المتطوع | deny-list + غياب القدرة | مُعتمد | ADR-0083 |
| إعادة الاستخدام (P13) | خط P08 + `JOB_CV_LIMITS` مستقل | مُعتمد | ADR-0084 |
| مُخرِط المهارات | `skillLabelKey` برفض افتراضي | مُعتمد | ADR-0085 |
| برميل الميزة | اسم مستعار `*Field` عند تصادم نوع/مكوّن | مُعتمد | ADR-0086 |
| `expo-print` | وحدة حدودية واحدة · تبعية موافَق عليها | مُعتمد | ADR-0087 |
| مستودعا الأدوات | BudgetPlan + Checklist ⇒ 32 | مُعتمد | ADR-0088 |
| offline-first | مصنع موك مثبَّت على AsyncStorage | مُعتمد | ADR-0089 |
| مسار الأدوات | حذف Placeholderين + `app/tools/` بـindex | مُعتمد | ADR-0090 |
| تضمين الخط | `expo-asset` + `File.base64()` ⇒ data-URI | مُعتمد | ADR-0091 |
| لا أسعار مضمّنة | كل رقم يدخله المستخدم · تنبيه دائم | مُعتمد | ADR-0092 |
| تقريب الادخار | `Math.ceil` + أشهر تقويمية بحد أدنى 1 | مُعتمد | ADR-0093 |
| قوالب الأدوات | وحدات `.ts` بمفاتيح i18n | مُعتمد | ADR-0094 |
| التصدير المحلي | تمديد (ب) لوحدة P06 · `Paths.document` | مُعتمد | ADR-0095 |
| حارس الويب | PDF أصلي فقط ⇒ رفض صادق | مُعتمد | ADR-0096 |
| الربط الداخلي | `q` للتنقل الداخلي · الـdeep links تُسقط query | مُعتمد | ADR-0097 |
| تعديل البراميل | إضافة سطر + مقارنة صريحة قبل/بعد | مُعتمد | ADR-0098 |
| **المحتوى للقراءة فقط** | **تمديد `ContentRecord` إضافةً · لا إنشاء من العميل** | **مُعتمد** | **ADR-0099** |
| **عارض Markdown** | **داخلي نقي · AST ⇒ `Text` فقط · بلا تبعية** | **مُعتمد** | **ADR-0100** |
| **سماح الفيديو** | **YouTube بـHTTPS وشرطة نهائية + تأكيد** | **مُعتمد** | **ADR-0101** |
| **مستودعا P15** | **Initiative + LearnEngagement ⇒ 34** | **مُعتمد** | **ADR-0102** |
| **الأثر بلا مستودع** | **محسوب + تفويض الثلاثة المالية** | **مُعتمد** | **ADR-0103** |
| **المقياس غير المتاح** | **سبب معلن · لا صفر ولا رقم مختلق** | **مُعتمد** | **ADR-0104** |
| **الميثاق الاختياري** | **إقرار صريح · سحب · موافقة اسم منفصلة** | **مُعتمد** | **ADR-0105** |
| **حد الإخفاء** | **من `system_settings` بافتراض 10 موسوم** | **مُعتمد** | **ADR-0106** |
| **فصل demo/real** | **صارم في الاتجاهين · backend لا يعرض demo** | **مُعتمد** | **ADR-0107** |
| **مُهايئ القصص** | **قراءة بنيوية محروسة fail-closed + تفويض** | **مُعتمد** | **ADR-0108** |
| **وحدتا `expo-linking`** | **الشركاء + التعلّم بموافقة المالك** | **مُعتمد** | **ADR-0109** |
| **لا namespace جديد** | **نصوص الميثاق والأثر تحت `learn:*`** | **مُعتمد** | **ADR-0110** |
| **سجل التعريفات** | **ملف مركزي: تعريف + مصدر + سبب الغياب** | **مُعتمد** | **ADR-0111** |
| **ناقل الأحداث** | **متزامن في الذاكرة · حمولة معرّفات ومفاتيح فقط** | **مُعتمد** | **ADR-0112** |
| **سجل أنواع الإشعارات** | **16 نوعاً بمفاتيح وأولويات ووجهات داخلية** | **مُعتمد** | **ADR-0113** |
| **التطبيع العربي** | **في `core/text` ليستخدمه المزوّد والميزة بلا انقلاب طبقات** | **مُعتمد** | **ADR-0114** |
| **`queryDocuments`** | **ترشيح مطبَّع في المزوّد · الترتيب في الميزة** | **مُعتمد** | **ADR-0115** |
| **قائمة سماح البحث** | **7 أنواع مسموحة · 11 ممنوعة · إسقاط عام** | **مُعتمد** | **ADR-0116** |
| **Push** | **واجهة جاهزة · Not Connected صادق وقيود Expo موثّقة** | **مُعتمد** | **ADR-0117** |
| **التفضيلات والهدوء** | **بنى منفصلة في `settings.store` · لا متجر ثامن** | **مُعتمد** | **ADR-0118** |
| **مضيف الاشتراك** | **موضع واحد في `_layout` · backend لا يشترك** | **مُعتمد** | **ADR-0119** |
| **النشر** | **`publishDomainEvent` لا يرمي أبداً** | **مُعتمد** | **ADR-0120** |
| **الحاوية مسطّحة** | **`container.notification` · `repositories` وحدها حقيبة** | **مُعتمد** | **ADR-0121** |
| **موك عام في jest.setup** | **حزمتان أصليتان مموّكتان عالمياً** | **مُعتمد** | **ADR-0122** |
| **الأعراس خارج الناقل** | **`notifyWedding` ينشئ مباشرة · بند توحيد معلن** | **مُعتمد** | **ADR-0123** |
| **توحيد الحالات** | **3 محاور · 11 حالة · 31 انتقالاً · هجرة الـ13 عند القراءة** | **مُعتمد** | **ADR-0124** |
| **حدود `src/contracts`** | **ذاتية الاكتفاء · استيراد نسبي · فاحص lint · 8 shims** | **مُعتمد** | **ADR-0125** |
| **لوحة الموظفين** | **مؤجّلة إلى AZIB Admin · علم افتراضي false مفروض في الإنتاج · لا يمنح صلاحية** | **مُعتمد** | **ADR-0126** |
| **استهلاك العقود** | **vendored مثبّت بوسم `v0.1.0` + checksum · لا اعتماد Git · `core/errors/result` حدّ دائم** | **مُعتمد** | **ADR-0127** |
| **المهايئات الخلفية** | **34/34 عند حقن عميل · التفرّع على العميل لا على `isSupabaseConfigured`** | **مُعتمد** | **ADR-0128** |
| **جسر الجلسة** | **SecureStore عبر `token-vault` · لا AsyncStorage للتوكنات** | **مُعتمد** | **ADR-0129** |
| **قدرات Auth** | **7 حقيقية · 8 NotConnected بأسباب معلَنة** | **مُعتمد** | **ADR-0130** |
| **حذف الخطط/القوائم** | **حذف نهائي معتمد** حيث `deleted_at` غير ممنوح وDELETE ممنوح | **مُعتمد** | **ADR-0131** |
| **حاضنة العقود** | **مشروع Jest منفصل + preset مخصّص · عقدان محميان حرفياً** | **مُعتمد** | **ADR-0132** |
| **فلتر الأرشفة** | **من سياسة SELECT إلى قراءة المُهايئ** (backend `0050`) | **مُعتمد** | **ADR-0133** |
| **جلسة المستخدم** | **access في الذاكرة · refresh في SecureStore · `expires_at=1` يجبر التجديد** | **مُعتمد** | **ADR-0135** |
| **الخروج** | **`signOut` global→local · نافذة JWT ساعة معلنة · تنظيف بمسار backend** | **مُعتمد** | **ADR-0136** |
| **سلسلة التوريد** | **بوابة audit من طبقتين + سجل مسمّى في `scripts/` دائماً** | **مُعتمد** | **ADR-0137** |
| **الرفع** | **طبقتان: استشارية قبل · إنفاذ بالبايتات بعد** + **اسم الكائن الكامل** | **مُعتمد** | **ADR-0138** |
| **كلمة المرور** | **خادمياً 8 + letters_digits · `secure_password_change=true`** | **مُعتمد** | **ADR-0139** |
| **فحص الأسرار** | **`[allowlist]` مفردة بمسارات فقط · ضابط تعويضي `'mocks'`** | **مُعتمد** | **ADR-0140** |
| **الاحتفاظ** | **`RISK_ACCEPTED` بالخيار (ب) · الحاجز باقٍ** | **مُعتمد** | **ADR-0141** |
| **الوسم العابر** | **يحوي المهاجرات والتهيئة وكود الدالة** (`a1⇒a2⇒a3`) | **مُعتمد** | **ADR-0142** |
| نموذج الأموال | Non-Custodial | مُعتمد | ADR-0005 |
| تقييم الأهلية | Advisory فقط + مراجعة بشرية | مُعتمد | ADR-0006 |
| أسلوب 3D | ثلاث طبقات | مُعتمد | ADR-0003 |
| الاختبارات | Jest + RNTL v14 (async) · Playwright · pgTAP | مُعتمد | ADR-0004 |
| CI | GitHub Actions + فاحص الأزرار الميتة | مُعتمد | ADR-0015 |
| الروابط العميقة | `azib://` بقائمة سماح + بادلات | مُعتمد | ADR-0014 |

---

## 2) إصدارات الأدوات

> **المصدر: `package.json` الفعلي + تقارير المالك.** لا قيم TBD ولا أرقام مُختلَقة.
> **التزاما صيانة منفصلان في P16:** الأول ثبّت `expo-notifications` + `expo-device`، والثاني حاذى رقع `expo`/`expo-router` بعد انحراف كشفه Doctor. **`ci.yml` و`app.config.ts` لم يُمسّا.**
> **M2b لم يُدخل أي تبعية:** الـvendor كود مولَّد من الوسم، والسكربتات بـNode المدمج. **التغيير في `package.json`:** سطر `lint` صار ينادي `scripts/check-contracts-vendor.cjs`، وأُضيف `contracts:sync`. و**`contracts:check` موجود وغير مربوط بـ`lint`** حتى يُضاف سطر Marker (§2.1).
> **`zod` مُعلن `^3.25.76` في `dependencies`** ⇒ #37 مغلق. (وثائق M2 قالت `^3.23.8`؛ **الملف الحالي هو الحقيقة**.)
> **التزام صيانة M2b:** حُذف اعتماد Git الفاشل، و`expo install --fix` حاذى **expo · expo-router · react-native · react-native-screens · expo-secure-store · expo-status-bar** ⇒ **Doctor 20/20**. **`expo-file-system` بقي `~58.0.13`** (تقرير الصيانة ذكر `~58.0.18` — **الملف يخالفه**).


CONTRACTS_VERSION=v0.1.0


| الأداة | الإصدار | مصدر التحقق | تاريخ |
|--------|---------|--------------|-------|
| Node.js | v26.15.0 | \`node -v\` (مقيس P20) | 2026-12-30 |
| npm | 12.2.3 | \`npm -v\` (مقيس P20) | 2026-12-30 |
| expo | ~58.1.5 | \`package.json\` (محاذاة P19) | 2026-12-30 |
| React Native | 0.88.2 | `package.json` (محاذاة M2b) | 2026-12-09 |
| React / React DOM | 19.3.0 | `package.json` | 2026-11-26 |
| expo-router | ~58.1.2 | \`package.json\` (محاذاة P19) | 2026-12-30 |
| expo-constants | ~58.0.15 | `package.json` | 2026-11-26 |
| expo-crypto | ~58.0.9 | `package.json` | 2026-11-26 |
| expo-document-picker | ~58.0.5 | `package.json` | 2026-11-26 |
| expo-file-system | ~58.0.13 | `package.json` | 2026-11-26 |
| expo-font | ~58.0.12 | `package.json` | 2026-11-26 |
| expo-blur | ~58.0.7 | `package.json` (محاذاة P18b) | 2026-12-17 |
| **expo-build-properties** | **~58.0.12** | `package.json` (P20 · cleartext/R8) | 2026-12-30 |
| **expo-dev-client** | **~58.0.23** | `package.json` (P20 · development build) | 2026-12-30 |
| expo-haptics | ~58.0.8 | `package.json` | 2026-11-26 |
| expo-image-manipulator | ~58.0.16 | `package.json` | 2026-11-26 |
| expo-image-picker | ~58.0.10 | `package.json` | 2026-11-26 |
| expo-linking | ~58.0.18 | \`package.json\` — **وحدتان حدوديتان مصرّح بهما** | 2026-12-30 |
| expo-local-authentication | ~58.0.3 | `package.json` | 2026-11-26 |
| expo-localization | ~58.0.5 | `package.json` | 2026-11-26 |
| expo-secure-store | ~58.0.4 | `package.json` (محاذاة M2b) | 2026-12-09 |
| expo-sharing | ~58.0.25 | \`package.json\` | 2026-12-30 |
| expo-splash-screen | ~58.0.16 | \`package.json\` | 2026-12-30 |
| expo-status-bar | ~58.0.6 | `package.json` (محاذاة M2b) | 2026-12-09 |
| expo-print | ~58.0.9 | `package.json` (التزام صيانة P14) | 2026-11-26 |
| expo-asset | ~58.0.21 | `package.json` (التزام صيانة P14) | 2026-11-26 |
| **expo-notifications** | **~58.1.12** | `package.json` (التزام صيانة P16 · محاذاة P18b) — **موك عام في `jest.setup.ts`** | 2026-12-17 |
| **expo-device** | **~58.0.5** | `package.json` (التزام صيانة P16) — **موك عام في `jest.setup.ts`** | 2026-12-05 |
| @expo-google-fonts/cairo | ^0.4.2 | `package.json` | 2026-11-26 |
| @expo-google-fonts/ibm-plex-sans-arabic | ^0.4.2 | `package.json` | 2026-11-26 |
| @react-native-community/netinfo | 12.0.1 | `package.json` | 2026-11-26 |
| @react-native-async-storage/async-storage | 2.2.0 | `package.json` | 2026-11-26 |
| @tanstack/react-query | ^5.107.1 | `package.json` | 2026-11-26 |
| @supabase/supabase-js | 2.120.1 | `package.json` (P18b.1) · `peerDependencies = { '@opentelemetry/api': '>=1.0.0' }` فقط ⇒ لا قيد React/RN | 2026-12-17 |
| react-hook-form | ^7.92.0 | `package.json` | 2026-11-26 |
| @hookform/resolvers | ^7.0.6 | `package.json` | 2026-11-26 |
| **zod** | **^3.25.76** | `package.json` الحالي | 2026-12-09 |
| react-native-reanimated | 4.7.1 | `package.json` | 2026-11-26 |
| react-native-gesture-handler | ~3.3.0 | `package.json` | 2026-11-26 |
| react-native-safe-area-context | ~5.11.1 | `package.json` | 2026-11-26 |
| react-native-screens | ~4.31.0 | `package.json` (محاذاة M2b) | 2026-12-09 |
| react-native-web | ~0.21.4 | `package.json` | 2026-11-26 |
| react-native-worklets | 0.13.3 | `package.json` (محاذاة P18b) | 2026-12-17 |
| react-native-svg | 15.16.0 | `package.json` | 2026-11-26 |
| zustand | ^5.1.0 | `package.json` | 2026-11-26 |
| i18next | ^27.1.0 | `package.json` | 2026-11-26 |
| react-i18next | ^18.0.1 | `package.json` | 2026-11-26 |
| lucide-react-native | ^1.72.0 | `package.json` | 2026-11-26 |
| TypeScript | ~6.0.3 | `package.json` | 2026-11-26 |
| @types/react | ~19.3.0 | `package.json` | 2026-11-26 |
| ESLint | ^9.0.0 | `package.json` (ADR-0007) | 2026-11-26 |
| eslint-config-expo | ^58.0.4 | `package.json` | 2026-11-26 |
| eslint-import-resolver-typescript | ^4.4.5 | `package.json` | 2026-11-26 |
| eslint-plugin-import | ^2.32.0 | `package.json` | 2026-11-26 |
| Jest | ^30.5.2 | `package.json` | 2026-11-26 |
| jest-expo | ~58.0.18 | \`package.json\` (محاذاة P19) | 2026-12-30 |
| @types/jest | ^30.0.0 | `package.json` | 2026-11-26 |
| @types/node | ^26.6.6 | `package.json` | 2026-11-26 |
| @testing-library/react-native | ^14.1.0 | `package.json` — **واجهات async** | 2026-11-26 |
| react-test-renderer | ^19.3.0 | `package.json` | 2026-11-26 |
| prettier | ^3.10.0 | `package.json` | 2026-11-26 |
| expo-doctor | 1.21.9 (مثبّت — devDependencies) | `package.json` (ADR-0073) | 2026-11-26 |
| Expo SDK (محاذاة ثانية داخل P19) | ~58.1.5 · expo-linking ~58.0.18 · expo-router ~58.1.2 · expo-sharing ~58.0.25 · expo-splash-screen ~58.0.16 · jest-expo ~58.0.18 | `package.json` · **Doctor 20/20** · **لم يُستخدم `expo.install.exclude`** | 2026-12-17 |

**`tsconfig.json`:** `strict` · `noUncheckedIndexedAccess` · `noImplicitOverride` · `noFallthroughCasesInSwitch` · paths `@/*` و`@/assets/*`. و`resolveJsonModule = true` موروث من `expo/tsconfig.base` بتحقق المالك.

---

## 3) بنية المجلدات (الفعلية بعد P15)

```
azib-mobile/
├─ app/                          # Routes ONLY — بلا منطق أعمال
│  ├─ _layout · index(Gate) · +not-found · maintenance
│  ├─ (onboarding)/ · (auth)/ 6 · (tabs)/ 5 · (features)/ فارغة بعد P16 · (staff)/
│  ├─ (dev)/ index · integrations · auth · assistance · finance · partners · souk · jobs · gallery
│  ├─ profile/ index · edit
│  ├─ settings/ 13 شاشة
│  ├─ legal/ [doc]
│  ├─ assistance/ index · conditions · pre-check · new · mine · [id]/4
│  ├─ programs/ index · [id] · kind/[kind] · donate/[id] · donations ·
│  │            receipts · disbursements · impact · provider-requirements
│  ├─ weddings/ new · [id]/9
│  ├─ partners/ register · dashboard · ambassador · saved · offers/* · [id]/*
│  ├─ souk/ index · new · mine · requests · inbox · coordination/* · handover/* · [id]/*
│  ├─ jobs/ index · new · saved · applications · [id]/{index,apply,applicants,report}
│  ├─ volunteers/ index · register · tasks/[taskId]
│  ├─ tools/ index · compare · guide · calculator/{index,[planId]}
│  ├─ learn/                     # P15 — عام إلا المحفوظات
│  │  ├─ _layout · index · saved
│  │  ├─ category/[key]
│  │  └─ article/[slug]
│  ├─ initiatives/               # P15 — كله RequireAuth
│  │  ├─ _layout · index
│  ├─ impact/                    # P15 — عام بإسقاط محجوب
│  │  ├─ _layout · index · stories
│  ├─ notifications/             # P16 — كله RequireAuth
│  │  ├─ _layout · index · preferences
│  └─ search/                    # P16 — عام بإسقاط عام
│     ├─ _layout · index
├─ src/
│  ├─ components/{ui,brand,shell}/
│  ├─ features/
│  │  ├─ shell/                  # + StaffConsoleNotice (P17: صفحة تأجيل صادقة)
│  │  ├─ onboarding/ · auth/ · profile/ · settings/ · legal/
│  │  ├─ home/ · assistance/ · finance/ · weddings/ · partners/ · souk/
│  │  ├─ jobs/ · volunteers/ · tools/
│  │  ├─ notifications/          # P16: state · services · hooks · components · screens
│  │  ├─ search/                 # P16: state · services · hooks · components · screens
│  │  ├─ learn/                  # P15
│  │  │  ├─ state/               # categories · sanitizer · markdown ·
│  │  │  │                       # reading-time · video-links
│  │  │  ├─ services/            # article-service · video-boundary
│  │  │  ├─ hooks/               # use-articles (list+saved) · use-article
│  │  │  ├─ components/          # LearnScaffold · ContentNotice · ArticleCard ·
│  │  │  │                       # MarkdownView · ApprovalCard · VideoLinkCard
│  │  │  └─ screens/             # ArticleList · ArticleDetail · SavedArticles
│  │  ├─ initiatives/            # P15
│  │  │  ├─ state/               # charter (4 بنود) · commitment
│  │  │  ├─ services/            # charter-service
│  │  │  ├─ hooks/               # use-charter
│  │  │  ├─ components/          # InitiativeScaffold
│  │  │  └─ screens/             # CharterScreen
│  │  ├─ impact/                 # P15
│  │  │  ├─ state/               # metrics-registry · aggregation · period ·
│  │  │  │                       # demo-separation
│  │  │  ├─ services/            # platform-impact-service · stories-service
│  │  │  ├─ hooks/               # use-impact · use-success-stories
│  │  │  ├─ components/          # ImpactScaffold · MetricCard · MetricBars
│  │  │  └─ screens/             # ImpactScreen · StoriesScreen
│  │  └─ dev/                    # DevSettings · Integrations · DevAuth · DevAssistance ·
│  │                             # DevFinance · DevPartners · DevSouk · DevJobs · demo-seed
│  ├─ repositories/              # 34 مستودعاً (16 + 4 + 4 + 3 + 3 + 2 + 2)
│  │  └─ mock/persisted-factory.ts   # مصنع مثبَّت على AsyncStorage (للأدوات فقط)
│  ├─ stores/                    # 7 stores
│  ├─ constants/routes.ts · locales/{ar,en}/ (15 ns — لا namespace جديد)
│  ├─ schemas/                   # + initiative · learn-engagement (23 سطراً في index)
│  ├─ contracts-vendor/          # M2b: مولَّد من azib-contracts v0.1.0 (460 ملفاً)
│  │  │                          # JS + .d.ts + خرائط · متتبَّع في Git · لا يُحرَّر يدوياً
│  │  │                          # checksum يفحصه lint · مستثنى من ESLint
│  │  └─ manifest.json           # version/tag/SHA/checksums
│  │                             # (src/contracts محذوف — ADR-0127)
│  ├─ core/events/               # P16: types · bus · publish (ناقل متزامن)
│  ├─ core/text/                 # M2b: يعيد تصدير contracts-vendor/search
│  ├─ core/{errors,result}.ts    # M2b: حدّ إعادة تصدير دائم بلا منطق (~200 مستهلك)
│  ├─ providers/adapters/        # P16: expo-notifications (وحدة حدودية واحدة)
│  ├─ core/audit/                # P17: AuditSink (إلحاق فقط) + مُهايئ يُسقط القراءة
│  ├─ config/featureFlags.ts     # P17: FEATURE_STAFF_CONSOLE (افتراضي false · مفروض في الإنتاج)
│  └─ hooks/ theme/ core/ config/ providers/ i18n/
├─ mocks/seed/                   # + locations · assistance · wedding-planning ·
│                                #   partner-marketplace · souk-marketplace ·
│                                #   job-network · learn-content
├─ scripts/                      # M2b: sync-contracts · check-contracts-vendor (بـlint)
│                                #      repoint-contracts · check-contracts-version
│                                #      (check-contracts-boundary.cjs متقاعد)
├─ tests/__tests__/scripts/
└─ docs/                         # + INTEGRATIONS · ELIGIBILITY_ENGINE ·
                                 #   FINANCE_ARCHITECTURE · COST_SHARING
```

**قواعد ثابتة:** Routes in `app/` only · Features in `src/features/` · **`__tests__` دائماً** · واجهات Expo في وحدات حدودية · مكوّنات الميزة بمسارها النسبي · اسم مستعار `*Field` عند تصادم نوع/مكوّن · **البراميل تُعدَّل بإضافة سطر + مقارنة قبل/بعد** · كل Hook قبل أي `return` مبكر · **الملكية/الآلة/البوابة قبل الكتابة** · **تصغير البيانات عند حدود الـhook** · **كل رسالة خطأ لها testID ترسمه الشاشة فعلاً** · **لا تعيين لمتغيّر وحدة أثناء الرسم**.

---

## 4) الوظائف المكتملة

| # | الوظيفة | المرحلة | ملاحظات |
|---|---------|---------|---------|
| 1–11 | الحوكمة · Expo SDK 58 · Core Platform · Providers · Repos · i18n · Seed | P01–P03 | بلا تغيير عقود. |
| 12–19 | Theme + 42 مكوّناً + Gallery + `DESIGN_SYSTEM.md` | P04 | 565 اختباراً. |
| 20–29 | المسارات · Gate · Dock · Hosts · Banners · ErrorBoundary · Deep Links · Splash · Onboarding · Dev + فاحص الأزرار | P05 | ADR-0012…0015. |
| 30–52 | المصادقة (15 capability) · الملف/الإعدادات/الصورة · الأمان/الجلسات/الحذف/التصدير/Legal | P06 | ADR-0016…0022. |
| 53–68 | HomeConfig · 8 أقسام · بوابة الموافقة · إخفاء الأعداد والمبالغ · فصل Demo/Real | P07 | ADR-0023…0026. |
| 69–88 | عقد Application · المحرك النقي · الآلة · المستندات/المسودة/Wizard · المتابعة/الاعتراض/المحاكي | P08 | ADR-0027…0032. |
| 89–107 | عقدا التمويل · الفصل الرباعي · Maker≠Checker · الإيصال · الأثر · المحاكي | P09 | ADR-0033…0039. |
| 108–128 | مستودعات المجموعة · تقسيم التكاليف · التصويت · الميزانية/الاتفاق · الدردشة · الاحتفال | P10 | ADR-0040…0050. |
| 129–146 | مستودعات الشركاء · الشارة من السجل · الروابط الخارجية · التسجيل/اللوحة/العروض · السفراء | P11 | ADR-0051…0060. |
| 147–166 | مستودعات سوق خير · لا سعر · الكشف التدريجي · التسليم المزدوج · مكافحة التسليع · المحاكي | P12 | ADR-0061…0073. |
| 167–186 | مستودعات الوظائف/التطوع · ناشر خفيف · الراتب غير المتحقق · السيرة الخاصة · شبكة التوفر · المحاكي | P13 | ADR-0074…0086. |
| 187–204 | مستودعا الأدوات المثبّتان · محرك الميزانية · الادخار/المقارنة · قوالب التجهيز · التصدير المحلي وPDF | P14 | ADR-0087…0098. |
| 205 | **تمديد `ContentRecord` إضافةً مع بقاء ReadOnly** + **بذور المقالات مُمرَّرة في الحاوية** | P15.1 | ADR-0099؛ لا إنشاء محتوى من العميل. |
| 206 | **مستودعان جديدان**: `Initiative` · `LearnEngagement` ⇒ **34** | P15.1 | ADR-0102؛ عزل الحفظ per-owner. |
| 207 | **عارض Markdown داخلي نقي**: AST + تعقيم + وقت قراءة | P15.1 | ADR-0100؛ لا HTML مُخرَج ولا WebView. |
| 208 | **روابط فيديو مسموحة**: HTTPS + شرطة نهائية + تأكيد قبل المغادرة | P15.1/2 | ADR-0101؛ يوسّع ADR-0054. |
| 209 | **سجل تعريفات المقاييس المركزي (9)** + الإخفاء في Domain | P15.1 | ADR-0111؛ تعريف ومصدر لكل مقياس. |
| 210 | **فلتر الفترة** + **فصل demo/real صارم في الاتجاهين** | P15.1/3 | ADR-0107؛ backend لا يعرض demo. |
| 211 | **مقياس غير متاح بسبب معلن** (`verifiedDiscountValue`) | P15.1/3 | ADR-0104؛ لا صفر ولا رقم مختلق. |
| 212 | **مُهايئ موافقة fail-closed** + تفويض بوابة القصص القائمة | P15.1/3 | ADR-0108؛ قراءة بنيوية محروسة. |
| 213 | **الميثاق**: إقرار صريح · سحب · موافقة اسم منفصلة · عدد محجوب · لا تصنيف | P15.1/3 | ADR-0105. |
| 214 | **حفظ مقالات معزول per-owner** | P15.1/2 | لا يُشارك مع أي جهة. |
| 215 | **7 تصنيفات + قائمة مقالات + بحث** | P15.2 | تصنيفات بمفاتيح i18n. |
| 216 | **مقال بعارض `Text`**: lineHeight ×1.75 · letterSpacing 0 · RTL | P15.2 | لا WebView ولا `dangerouslySetInnerHTML`. |
| 217 | **حقول الاعتماد ظاهرة** + **وسم دائم مزدوج** | P15.2 | مراجع/تاريخ/مصادر + «محتوى تجريبي» و«ليس معلومة شرعية أو قانونية». |
| 218 | **حفظ/إلغاء حفظ من المقال** | P15.2 | عبر المستودع المعزول. |
| 219 | **شاشة الميثاق**: بنود/التزام/سحب/عدد/أسماء | P15.3 | الأسماء بلا ترتيب زمني ولا شارات. |
| 220 | **شاشة الأثر**: مقاييس/فترة/أعمدة SVG/دلو | P15.3 | الثلاثة المالية مُفوَّضة لـ`computeImpactReport`. |
| 221 | **شاشة القصص** بموافقة نشر سارية قابلة للسحب | P15.3 | إسقاط مجهول: لا اسم/مبلغ/معرّف. |
| 222 | **`app/{learn,initiatives,impact}/`** + المسارات/Allowlist + نصوص `learn:*` | P15.2/3 | لا namespace جديد (ADR-0110). |
| 223 | **ناقل أحداث Domain** (16 نوعاً) · حمولة معرّفات ومفاتيح · **عزل أخطاء المشتركين** | P16.1 | ADR-0112؛ `publish` لا يرمي (ADR-0120). |
| 224 | **سجل أنواع الإشعارات + القوالب + الأولويات** بمفاتيح i18n ووجهات داخلية | P16.1 | ADR-0113؛ 16 تعريفاً = 16 نوع حدث. |
| 225 | **ساعات الهدوء والتفضيلات** نقية · الساعة محقونة · `urgent` يتجاوز Push فقط | P16.1 | ADR-0118؛ لا متجر ثامن. |
| 226 | **التجميع باليوم** + غير مقروء/أولوية أولاً + **العزل per-user** | P16.1 | `assertNotificationOwner` قبل أي كتابة. |
| 227 | **التطبيع العربي النقي** (همزة/تاء/ياء/تشكيل/تطويل) + خريطة فهارس للتمييز | P16.1/3-أ | ADR-0114؛ **ليس تجذيعاً** — «ال» لا تُزال. |
| 228 | **قائمة سماح البحث**: 7 أنواع · 11 ممنوعة · 16 حقلاً ممنوعاً · إسقاط عام | P16.1 | ADR-0116؛ `selectSafeDocuments` يُسقط لا يرمي. |
| 229 | **وحدة حدود `expo-notifications`** + **Push Not Connected صادق** | P16.2 | ADR-0117؛ قيود Expo Go/Android موثّقة. |
| 230 | **مركز الإشعارات** (قراءة/حذف/توجيه) + **شاشة التفضيلات** | P16.2 | `safeDeepLink` يرفض أي `://`. |
| 231 | **الشارة من المصدر الحقيقي** ⇒ **إغلاق #20** | P16.2 | `useEffect` يغذّي المتجر · **الـDock لم يُمسّ**. |
| 232 | **`queryDocuments`** + الفهرس العام + **البحث الموحّد** (فلاتر/ترتيب/اقتراحات/سجل/debounce) | P16.3-أ | ADR-0115؛ الترتيب في الميزة لا المزوّد. |
| 233 | **تركيب المضيف مرة واحدة** في `_layout` ⇒ **أحداث سوق خير (#84)** | P16.3-ب | ADR-0119؛ backend لا يشترك. |
| 234 | **#85 من الطرف إلى الطرف** + أحداث المساعدات + أحداث العروض | P16.3-ج | `soukRequestRouting` مشتق في الخدمة. |
| 235 | **3 محاور للحالة** (11 + 3 + 5) + **31 انتقالاً** + **ثوابت عبر المحاور** بأكواد مخالفة | M2.1 | ADR-0124؛ `closed` نهائية على محور الطلب. |
| 236 | **هجرة الـ13 كاملة** + **ثلاثة fail-safe** + `toApplicantView` + `donationDisplayCategory` | M2.1 | round-trip نصّي للـ13 في ar/en. |
| 237 | **إعادة التسمية الذرّية**: الاتحاد 11 + محوران إضافيان + **هجرة عند القراءة** في كل مسارات الموك | M2.2 | `anonymize` و`platform-impact` يُطبّعان عند القراءة. |
| 238 | **`confirmed_by_beneficiary → confirmed`** في كل مستهلكيه · **`disputed`/`rejected` باقيتان** | M2.2 | المعنى القديم لـ`confirmed` حُذف؛ الدفع المسجّل `paid_recorded`. |
| 239 | **الاعتراض محور لا حالة** (`openAppeal`/`resolveAppeal`) + تحديث اختبار العقد المشترك | M2.2 | تجاوز `rejected→approved` مصرّح ومطابق لصف الهجرة. |
| 240 | **النقل إلى `src/contracts`** (errors/result · الاتحادات المالية · 4 آلات · text · الإخفاء النقي) + **8 shims** + **الفاحص مربوط بـ`lint`** | M2.3 | ADR-0125؛ كل استيراد نسبي · `.cjs` لا `.mjs`. |
| 241 | **`FEATURE_STAFF_CONSOLE`** افتراضي false · **مفروض false عند `APP_MODE==='production'`** · يُخفي المجموعة ونقطة الدخول | P17.1 | ADR-0126؛ **العلم لا يمنح صلاحية** والأدوار deny-by-default. |
| 242 | **صفحة `(staff)` صادقة** تشرح AZIB Admin · بلا طوابير ولا أزرار مراجعة · شارة تجريبية | P17.1 | لا حذف لعمل سابق؛ `testID="staff-screen"` محفوظ. |
| 243 | **`AuditSink` إلحاق فقط** + مُهايئ يُسقط القراءة · تضييق معامل `appendApplicationAudit` | P17.1 | بلا أنواع مستودعات في `core`؛ صفر كسر للمستدعين. |
| 244 | **اشتقاق محور الصرف من كل الصفوف** (`min`) · إسقاط `rejected/disputed` · **ثوابت قبل الكتابة** | P17.2 | لا إغلاق تلقائي؛ مزامنة غير ذرّية معلنة (#125). |
| 245 | **`toApplicantView` في الشارات** + تصحيح `approved+confirmed ⇒ disbursed` · الخط الزمني يرشّح أحداث الطلب | P17.2 | round-trip الـ13 لم يُمسّ. |
| 246 | **`canTransition` للسحب و`canOpenAppeal` للاعتراض** من `contracts` ⇒ **إغلاق #119** | P17.2 | مصدر واحد بدل ثابت مكرّر وقراءة السجل. |
| 247 | **`src/contracts-vendor/` مولَّد من `v0.1.0`** (460 ملفاً) + `manifest.json` بالـversion/tag/SHA/checksums | M2b | **vendored لا Git** — `EALLOWGIT` في npm 12.2.3 (ADR-0127). |
| 248 | **`sync-contracts.cjs`** يتحقق بـ**`git tag --points-at HEAD`** لا `describe --exact-match` | M2b | وسمان على التزام واحد حالة طبيعية (`v0.1.0` + `gate-G4`). |
| 249 | **حارس checksum مربوط بـ`lint`** + تقاعد حارس الحدود واختباره | M2b | يفشل على أي تعديل يدوي/نقص/زيادة. |
| 250 | **`repoint-contracts.cjs`** أعاد توجيه **17 ملفاً** باستبدالات مُدرَجة للمراجعة | M2b | استبدال ميكانيكي بمطابقة المُحدِّد المقتبس كاملاً. |
| 251 | **`core/errors`/`core/result` حدّ دائم** + **theme السبع** من الـvendor + `shadows` بـ`satisfies` | M2b | ~200 مستهلك لم يُمسّوا · التباين 26 أخضر · الـprobe يثبت الهوية. |
| 252 | **الـvendor مستثنى من ESLint** (لا تقشير لافتات ولا `--fix` ولا خفض البوابة) | M2b | 227 تحذير «Unused eslint-disable» زالت بالاستثناء. |
| 253 | **نواة العميل + الأخطاء + جسر الجلسة + Realtime** | P18b.1 | `detectSessionInUrl:false` · بريد/كلمة مرور · `wait:true` · **SecureStore لا AsyncStorage**. |
| 254 | **3 مزوّدين خلفيين** (auth · storage · database) | P18b.1 | **7 قدرات Auth حقيقية · 8 NotConnected** · Storage بمسار يبدأ بمعرّف المالك. |
| 255 | **34/34 مهايئ مستودع** | P18b.1–3 | **التفرّع على العميل المحقون** ⇒ صفر انحدار بالبناء لا بالحظ. |
| 256 | **الأنواع المولَّدة ملتزَمة + حارس انحراف في CI** | P18b.1/3 | `src/types/database.ts` · `check-db-types-drift.cjs`. |
| 257 | **حاضنة العقود على stack حقيقي** | P18b.3ب | **6 مجموعات / 77 توكيداً** · `crud`/`append-only` **حرفياً** على `budgetPlans`/`checklists`/`donations`. |
| 258 | **حاضنة backend مستقلة** لـapplication/profile/program/audit | P18b.3ب | **30 توكيداً** تُوكّد عقد الخادم · **صفر تعديل للعقود الخمسة · صفر تضعيف منح**. |
| 259 | **`weddings` يقيس انسداد التمهيد** | P18b.3ب | `addMember` الأولى Forbidden · لا نجاح مُختلَق. |
| 260 | **Realtime للتصويت** (`wedding_polls`/`wedding_votes`) | P18b.3أ | وحدة إضافية بلا منفذ عقدي · **مسبار توصيل بنيوي بلا مقبس**. |
| 261 | **حد المعدل بجدول + RPC** (`0051` · `edge_rate_limits` · `consume_rate_limit`) | P19.1 | خدمي فقط · غير منشور · fail-closed · pgTAP `0043` (7). |
| 262 | **اختبارات سلبية شاملة مولَّدة** (5 فاعلين × 45 جدولاً) | P19.1 | pgTAP `0038`/`0039`/`0040` · **#145 مُغلق** بـ`0041`. |
| 263 | **فحص PII على المناظير العامة** | P19.1 | pgTAP `0042` (8). |
| 264 | **`validate-upload` بطبقتين + إنفاذ بالبايتات** | P19.1/3 | **عيب اسم الكائن أُصلح** · `upload-enforcement` (4) يثبت 415/413/403 **والحذف بالغياب**. |
| 265 | **فصل التوكن (#36)** | P19.2 | `session-storage` (9) + `session-recovery` (3) ⇒ **مُثبت منطقياً · مفتوح جهازياً**. |
| 266 | **`signOut` global→local + تنظيف الخروج** | P19.2 | `auth-provider` (8) · **مسار demo غير مربوط**. |
| 267 | **بوابة audit من طبقتين + سجل 7 مدخلات** | P19.2 | `audit-gate` (10) · **critical=0** · override `cross-spawn ^7.1.1`. |
| 268 | **gitleaks + Dependabot + `security:pii`** | P19.2/3 | **`[allowlist]` مفردة** · **`'mocks'` في `SCAN_ROOTS`** ضابط تعويضي. |
| 269 | **سياسة كلمة المرور خادمياً + `secure_password_change`** | P19.1/3 | `password-policy` (5) HTTPي. |
| 270 | **تصدير/حذف مُختبران فعلياً** | P19.3 | `privacy-lifecycle` (5) · **أرشفة لا محو · `retentionDays:null`**. |
| 271 | **4 وثائق أمنية جديدة** | توثيق P19 | `SECURITY` · `MASVS_CHECKLIST` (فئوي) · `PRIVACY_POLICY_DRAFT` · `DATA_RETENTION` (بلا أرقام). |
| 272 | **SecureStore مقسّم بجيلين للخطط/القوائم (#100 native)** + ترحيل من AsyncStorage | P20.1 | `secure-persistence` عبر `token-vault` فتحات مسمّاة · ويب يبقى AsyncStorage معلن. |
| 273 | **بناء Android في Actions بلا EAS** + إثبات R8 بأثر `mapping.txt` | P20.1 | `android-dev-build.yml` dispatch فقط · release موقّع debug (تحقق لا نشر). |
| 274 | **`useOnlineManager` يربط NetInfo بـ`onlineManager`** مركّب في `ShellBanners` | P20.2 | استعادة تلقائية من خطأ الشبكة. |
| 275 | **ضمانات الوصول** (200% · ≥44dp · hints · Avatar) + **تدقيق أيقونات 11/11 موسوم** | P20.2/.3 | صفر تعديل مواضع · الاستثناء غير مستهلك. |
| 276 | **override `node-forge ^1.5.0`** + صيانة السجل (8 مدخلات) | P20.2 | critical 1⇒0 · high 22⇒10 · total 51⇒39. |
> لا شيء آخر مكتمل. أي جدول آخر يبقى فارغاً حتى المرحلة المعنية.

---

## 5) غير المكتملة

- **AD09 (Backend Foundation) ⇒ G6** هو الصف التالي بعد إغلاق G5، في مستودع **`azib-backend`** جديد (§9).
- **#120 مغلق جزئياً فقط:** الآلات الأساسية والمفردات والتطبيع والإخفاء والـTokens صارت من الـvendor. **الازدواج باقٍ** في **9 آلات نطاق** بمسارات الميزات · **3 محركات** (`assistance/engine` · `weddings/engine` · `tools/budget/state`) · **`src/schemas/**`** — خارج نطاق M2b نصّاً.
- **الـ8 shims: 5 حُذفت · 2 حدّ دائم بقرار (`core/errors`/`result`) · 1 (`stats-privacy`) لم يكن shim خالصاً وبقي.**
- **لوحة الموظفين مؤجّلة إلى AZIB Admin** خلف علم افتراضي `false` · و**`assistanceCompleted` يبقى 0** حتى الإغلاق في Admin (#124).
- شاشات الميزات المتبقية Placeholders صادقة: لوحة الفريق P17. **`(features)/` فارغة بعد P16.**
- **أحداث الأعراس خارج الناقل** و**`wedding.date_changed` بلا موضع نداء** (#107/#108).
- **عرض الإشعار في المقدمة على الجهاز غير متحقق** (`setNotificationHandler` غير مضبوط · #109).
- **النشر الحقيقي للمحتوى والميثاق معلّق** على المراجعة الشرعية/اجتماعية (#105).
- **اختبار `ImpactScreen` المسمّى «real bucket» لا يبدّل الدلو فعلاً** (#102).
- **وحدتا `expo-linking`** بانتظار التوحيد (#103)؛ و**`populator`** يعدّ `content` غير مدعوم رغم تمرير البذرة (#104).
- **PDF لم يُتحقق على جهاز Android** (#94)؛ و**الخطط غير مشفّرة** (#100).
- **#48/#58 جُدولت لـP15 ولم تُنفَّذ** ⇒ P18 أو رقعة اختيارية (§8 · نمط #92).
- P18 يستبدل mocks بـSupabase + RLS على كل النطاقات + تخزين دائم.

---

## 6) الخدمات المتصلة

> **لا شيء متصل.** لا مشروع Supabase، لا مزوّد دفع مرخّص، لا تخزين سحابي، لا بريد، لا Push.
> وضع `backend` يعرض **Not Connected** بصدق، **ولا يعرض أي رقم تجريبي في الأثر**.
> عند ربط أي خدمة يُضاف صف: الخدمة، ما يتصل بها، البيئة، طريقة التحقق، التاريخ، **من تحقق**.

---

## 7) الخدمات التجريبية

| الخدمة | الحالة | الوسم في الواجهة |
|--------|--------|------------------|
| MockAuthProvider (15 capability) | يعمل عبر نفس عقد الإنتاج | DemoBanner + Badge |
| 12 Mock Providers + **34 Mock Repos** | تعمل في وضع demo | Registry يعرض `mock` |
| مستودعا الأدوات مثبّتان | AsyncStorage محلي · يعمل دون اتصال | لا وسم demo للخطط (بيانات مستخدم على جهازه) |
| OTP · جلسات/أجهزة · صورة Avatar | تجريبية موسومة | نصوصها الخاصة في كل namespace |
| أداة تعبئة الرئيسية | تنشر وتربط عبر العقود، يدوياً | `home:dev.*` |
| إحصاءات الرئيسية | دلو demo فقط، محجوب دون الحد | `home:sections.community-stats.demoOnly` |
| طلب مساعدة · رقم مرجعي · بصمة مستند | تجريبية موسومة | `assistance:*` |
| Demo Payment · نية تبرع · إيصال | لا حركة أموال ولا إيصال رسمي | `CertaintyBadge` + `receipts.demoNote` |
| صرف تجريبي · محاكي Maker/Checker | `(dev)` فقط | شارة Demo |
| مجموعات الأعراس · الدردشة · Confetti | عبر نفس العقود | شارة Demo + ملاحظة الاحتفاظ |
| شركاء وعروض تجريبية | الشارة من سجل تحقق فقط | «شريك تجريبي» + خصم placeholder |
| عناصر سوق خير · رمز تسليم · صور نائبة | عبر نفس العقود | «تبرع تجريبي» + ملاحظات صادقة |
| وظائف ومهام تطوع تجريبية | عبر نفس العقود | «وظيفة تجريبية» · «مهمة تجريبية» |
| حاسبة التكاليف وقوائم التجهيز | كل رقم يدخله المستخدم | تنبيه تقدير دائم في كل سطح |
| تصدير JSON/CSV/PDF | ملف محلي + لوحة مشاركة | `export.localNote` · `export.pdfDeviceNote` |
| **مقالات التوعية** | 3 بذور موسومة · ReadOnly | **«محتوى تجريبي» + «ليس معلومة شرعية أو قانونية»** |
| **حقول اعتماد المحتوى** | مراجع/تاريخ/مصادر من البذرة | ظاهرة داخل المقال |
| **التزامات الميثاق** | عبر نفس العقد · سحب فوري | العدد محجوب دون الحد · الأسماء بموافقة |
| **إحصاءات الأثر** | دلو demo بوسم · دلو real محجوب | `impact.demoNotice` / `realNotice` |
| **قصص النجاح** | لا تظهر بلا موافقة سارية | إسقاط مجهول + ملاحظة الموافقة |
| **مركز الإشعارات** | يُغذّيه الناقل من أحداث الميزات · **backend لا يشترك** | شارة Demo على كل إشعار تجريبي |
| **الشارة** | من عدد غير المقروء الحقيقي (**#20 مُغلق**) | — |
| **Push خارجي** | **Not Connected** · يحتاج FCM/APNs + بناء أصلي | `notifications.preferences.pushRequirements` |
| **البحث الموحّد** | فهرس عام من 7 أنواع · بذور موسومة | شارة Demo على النتائج التجريبية |
| **سجل البحث** | محلي على الجهاز · محدود وقابل للمسح | `search.privacyNote` |
| شجرة locations | بيانات demo | `profile:locations.pending` |

**الشرطان محققان:** وسم واضح + المرور عبر نفس `Provider`/`Repository` المستخدم في الإنتاج.

---

## 8) المشكلات المعروفة

| # | المشكلة | التأثير | الحالة | ملاحظات |
|---|---------|---------|--------|---------|
| 1 | حدود الاستحقاق ونطاقات الدخل غير معتمدة | عتبات مؤقتة | Open | **يحجب P08** (لا P15) — الوثيقة الهندسية 10.1. |
| 2 | أوزان التقييم محسومة · سلّم النطاقات مؤقت | — | Open (جزئياً) | **يحجب P08** (لا P15). |
| 3 | مدة الاعتراض | 14 يوماً مؤقتة | Open | قرار بشري. |
| 4 | سياسة الانسحاب من العرس | 30 يوماً مؤقتة | Open | الاعتماد النهائي معلّق. |
| 5 | استثناء «مساعدة واحدة» | مغلق مؤقتاً | Open | قرار بشري. |
| 6 | فئة خصومات الشركاء | `beneficiaries` مؤقتة | Open | الاعتماد النهائي معلّق. |
| 7 | مدة الاحتفاظ + الحذف + الدردشة + المستندات + السير + خطط الأدوات + **موافقات النشر** | 30 يوماً مؤقتة؛ بعضها غير منفَّذ | Open | يحجب P19/P23. |
| 8 | الحد الأدنى لإخفاء الإحصاءات | 10 مؤقت | Open | **استُخدم مؤقتاً موسوماً في P15** بموافقة المالك؛ يحجب P17. |
| 9 | `forceRTL` عند تبديل اللغة | — | **Closed (P05)** | ADR-0013. |
| 10 | أيقونات أصول التطبيق من قالب Expo | لا تعكس الهوية | Open | P22/P23. |
| 11 | لا تحقق آلي من وجود ملفات الحوكمة | يدوي | Open | `AGENT_RULES §6`. |
| 12 | ESLint مثبّت على 9.x | لا ميزات 10 | Accepted | ADR-0007. |
| 13 | `i18n-allow-arabic` في اختبار قديم | مقبول | Accepted | تنظيف P21. |
| 14 | `populateDemoSeed` لا يغطي content/notifications/search ولا مستودعات P10–P15 | لا بذرة تلقائية للنطاقات الجديدة | Open | استثناءان: `jobs` يمرّر العنصر كاملاً، و`content` يُبذر في الحاوية. |
| 15 | backend mode يستخدم mocks للـ34 repo | بيانات demo في backend | Accepted | يُصحَّح P18؛ **الأثر لا يعرض demo في backend**. |
| 16 | `RingProgress` بلا animation | تجربة أقل نعومة | Accepted | أُعيد استخدامه في P14. |
| 17 | `BottomSheet` single-snap | لا نقاط متعددة | Accepted | P20 إن لزم. |
| 18 | `Tabs` غير scrollable | ≤5 تبويبات | Accepted | القوائم استخدمت ScrollView أفقياً. |
| 19 | اختبارات Reanimated mock ثابت | الحركة لا تُختبر آلياً | Accepted | ADR-0011. |
| 20 | شارة الإشعارات بلا مصدر حقيقي | — | **Closed (P16)** | تُغذّى من عدد غير المقروء الحقيقي · الـDock لم يُمسّ. |
| 21 | شاشة Maintenance ثابتة | لا علم عن بُعد | Open | P18+. |
| 22 | الاتجاه الأصلي يكتمل بعد إعادة الفتح | لا مكتبة restart | Accepted | ملاحظة صادقة. |
| 23 | فاحص الأزرار regex-based | لا يغطي كل الأنماط | Accepted | ADR-0015. |
| 24 | الفاحص غير مضمّن في سكربت `lint` | خطوة CI مستقلة فقط | Open | **خيار لا بوابة**؛ يلزم موافقة على `package.json`. |
| 25 | أنماط اختبار React 19 / RNTL v14 | أخطاء متكررة إن تُجاهلت | Accepted | دروس ملزمة. |
| 26 | **تحقق الأجهزة (P05–P15)** | حركة/Blur/EXIF/رفع/PDF/خط/RTL/روابط | **جزئي (P20)** | جهاز 9/9: 200%/TalkBack/أهداف/Reduce Motion/طيران/R8/PDF. EXIF/رفع/روابط/Confetti ما زالت مفتوحة. |
| 27 | رابط صورة Avatar غير دائم | يضيع بإعادة التشغيل | Open | P18. |
| 28 | إزالة EXIF غير متحققة على جهاز | ادعاء خصوصية غير مُثبت | Open | P20. |
| 29 | شجرة locations تجريبية | ليست مرجعاً رسمياً | Open | `pending-human-review`. |
| 30 | الحذف مجدول لا منفَّذ | لا مسح فعلي | Open | P18 + قرار بشري. |
| 31 | الجلسات تسميات محلية | لا إنهاء عن بُعد | Open | P18. |
| 32 | نصوص Legal قوالب مؤقتة | **تحجب الإطلاق** | Open | مراجعة قانونية. |
| 33 | **صفّا الأمان والحذف معطّلان في فهرس الإعدادات** | لا مدخل من الواجهة | **قرار معتمد — تنفيذ معلّق** | رقعة اختيارية غير محجوبة. |
| 34 | `SignInPlaceholder.tsx` مُبقى بلا استخدام | كود ميت مؤقت | Open | يُحذف مع اختباره. |
| 35 | سحب الموافقات الأساسية = حذف الحساب | محجوب بـ#33 | Open | يُحل مع #33. |
| 36 | **صمود الجلسة (العَرَض: لا استعادة عند الإقلاع · السبب: SecureStore>2048 · الإصلاح المنطقي: فصل التوكن)** | يُعاد الدخول كل مرة | **مُثبت منطقياً · مفتوح جهازياً** | `session-storage`(9)+`session-recovery`(3) على stack حقيقي · #133/#148 موحّدة هنا · جهازياً يحتاج debug+Metro+stack (بوابة demo). |
| 37 | **`zod` غير مُعلن في `package.json`** | — | **Closed (M2 صيانة)** | مُعلن **`^3.25.76`** في `dependencies` بالملف الحالي (وثائق M2 قالت `^3.23.8` — صُحّحت). |
| 38 | مصدر HomeConfig ما زال Mock | لا مزامنة عبر الأجهزة | Open | ADR-0023. |
| 39 | لا حقول موافقة نشر في العقود | — | **Closed (P08)** | `publicationConsent`. |
| 40 | AppendOnly بلا انتقال | — | **Closed (P09)** | `advance`. |
| 41 | `ContentRepository` ReadOnly | لا إنشاء محتوى من العميل | **Accepted (مقصود)** | ADR-0099؛ المحتوى بشري. البذر يمرّ عبر الحاوية. |
| 42 | لا ربط حساب↔شريك | — | **Closed (P11)** | `Partner.ownerId`. |
| 43 | المتطوعون تسجيلات لا مهام | — | **Closed (P13)** | مهام حقيقية بتقارير. |
| 44 | مبالغ البرامج غير معروضة في المبادرات | معلومات ناقصة | Open | حتى اعتماد #1. |
| 45 | Carousel RTL + fallback الكسل | سلوك غير متحقق | Open | أجهزة + P20/P21. |
| 46 | انحراف صيغة مفاتيح i18n | كسر اختبارين في P07.2 | Accepted | درس مُلزِم. |
| 47 | `DESIGN_SYSTEM.md` أسطر قديمة | — | **Closed (P07)** | صُحّح. |
| 48 | **فئة الحاجة غير مجموعة في payload** | بطاقة الدعم وقصص الأثر بتسمية عامة | Open | **جُدولت لـP15 ولم تُنفَّذ** ⇒ P18 أو رقعة اختيارية. |
| 49 | `AuditRepository` بلا فلتر `target` | الخط الزمني client-side | Open | P18. |
| 50 | انتقالات سير العمل غير ذرّية | فشل جزئي يفصل الحالة عن البيانات | Open | P18. |
| 51 | بصمة المستند/الصورة وصفية | إعادة التسمية تُفلت | Open | محتوى + HMAC في P18. |
| 52 | PDF بلا معالجة (مستندات مرفوعة) | بيانات وصفية قد تبقى | Accepted | لا يمسّ PDF التصدير المُولَّد محلياً. |
| 53 | الرقم المرجعي من المزوّد التجريبي | ليس رسمياً | Open | P18. |
| 54 | الاستكمال يعدّل 4 أرقام + مستندات + ملاحظة | تحرير محدود | Open | P17/P18. |
| 55 | محاكي مراجعة الطلبات بديل مؤقت | لا صلاحيات فعلية | Open | P17. |
| 56 | `Date.now()` في نافذة الاعتراض | يحتاج `eslint-disable purity` | Accepted | نمط موثّق. |
| 57 | لا مزوّد دفع مرخّص ولا Webhook | `verified` غير قابل للوصول | Open | P18. |
| 58 | **إحصاءات الرئيسية تقرأ `confirmed` القديمة** | لا تتحدّث مع `verified` | Open | **جُدولت لـP15 ولم تُنفَّذ** ⇒ P18 أو رقعة اختيارية. |
| 59 | محاكي Maker/Checker بديل مؤقت | لا فصل مراجعين | Open | P17. |
| 60 | `Program.kind` غائب في الـseed | كل البرامج `grant` | Open | P18. |
| 61 | القرض الحسن بلا جهة إحالة | معلومات فقط | Open | يعتمد على #11. |
| 62 | تقرير الأثر فارغ في Demo | لا أرقام حقيقية | **Accepted** | مقصود (ADR-0039/0107). |
| 63 | الإيصال تجريبي غير رسمي | لا يصلح مستنداً مالياً | Open | P18. |
| 64 | الانسحاب في نمط `custom` | يحتاج إعادة إعلان الحصص | Open | قرار بشري (#12). |
| 65 | **`chat-unmute` يرفع أول كتم فقط** | كتم متعدد لا يُدار | Open | **جُدول مرتين ولم يُنفَّذ** ⇒ رقعة اختيارية. |
| 66 | **`WeddingChatApi` بلا `refetch`** | NotConnected بلا إعادة محاولة | Open | **جُدول مرتين ولم يُنفَّذ** ⇒ رقعة اختيارية. |
| 67 | **مفتاح `budget.errors.INVALID_TOTAL` ناقص** | يُعرض المفتاح الخام | Open | **جُدول مرتين ولم يُنفَّذ** ⇒ رقعة اختيارية. |
| 68 | `styles` الميت في `GroupBudgetScreen` | كود ميت تجميلي | Accepted | `void styles;`. |
| 69 | الميزانية/الموافقات/دردشة الأعراس في الذاكرة | لا حفظ دائم ولا RLS | Open | P18. |
| 70 | قيم تشغيلية مؤقتة للمجموعة | سقف 12 · نصاب >50% · معدل 5/10s | Open | بانتظار المالك. |
| 71 | **الرئيسية والاقتراحات تعرضان `discountPercent` فقط** | العروض غير النسبية تظهر 0% | Open | **جُدول في P14 ولم يُنفَّذ** ⇒ رقعة اختيارية. |
| 72 | صور الشركاء ومستندات التحقق في MockStorage | لا صمود ولا عزل وصول | Open | P18. |
| 73 | الحفظ والمشاهدات محلية | لا مزامنة عبر أجهزة | Open | P18. |
| 74 | محاكي الشركاء بديل عن لوحة P17 | لا صلاحيات | Open | P17. |
| 75 | إعادة التحقق الدورية 365 يوماً مؤقتة | مدة غير معتمدة | Open | قرار بشري (#13). |
| 76 | أكواد أخطاء السوق بلا خرائط i18n مخصصة | بعضها مفتاح عام | Open | P17. |
| 77 | `DevPartnersScreen` لا ينشئ شريكاً داخل الشاشة | تغطية محدودة | Accepted | مغطّاة في الخدمات. |
| 78 | احتفاظ دردشة سوق خير غير منفَّذ | بلا مدة حذف | Open | مع #7. |
| 79 | رمز التسليم تنسيقي موسوم Demo | ليس إثباتاً تشفيرياً | Open | P18. |
| 80 | اختبارات `DevSoukScreen` شكلية | فراغ/وضع/تبديل فقط | Open | تُرقّى بنمط `DevJobsScreen` في P17/P21. |
| 81 | صور سوق الخير عناصر نائبة موسومة | `memory://` غير قابل للعرض | Open | P18. |
| 82 | سوق خير كله في الذاكرة | لا RLS | Open | P18. |
| 83 | قيم سوق خير التشغيلية مؤقتة | طلبات 3 · صور 4 · انتهاء 60 يوماً | Open | موسومة (#14). |
| 84 | إشعارات سوق خير غير منفَّذة | — | **Closed (P16)** | أربعة أحداث من `request-service` بعد نجاح الطفرة فقط. |
| 85 | توجيه طلب الاستفادة غير مربوط بإعداد | — | **Closed (P16)** | `soukRequestRouting` مشتق في الخدمة وممرَّر من الـhook والمحاكي. |
| 86 | §2 بحاجة تحديث من `package.json` | — | **Closed (P13)** | حُدّث بالأرقام الفعلية. |
| 87 | مفاتيح `weddings:budget.suggestions{Title,Note}` و`openSuggestion` لم تُتحقق | قد تظهر مفاتيح خام | Open | رقعة اختيارية مع #67. |
| 88 | `DevJobsScreen` يُسطّح كل فشل إلى `errors.noPermission` | رسالة مضلّلة | Open | يُستخدم `jobErrorKey` في P17. |
| 89 | قيم P13 التشغيلية مؤقتة | انتهاء 30 يوماً · تقديمات 5 · معدلات | Open | موسومة (#15). |
| 90 | الوظائف/التقديمات/مهام التطوع في الذاكرة | لا RLS | Open | P18. |
| 91 | مرجع السيرة يُعرض نصياً فقط | لا عرض ملف فعلي | Open | P18. |
| 92 | **إخفاق جدولة متكرر** | بنود تُجدول في مرحلة لا تمسّ نطاقها | Open | **حدث في P13 وP14 وP15 (#48/#58)** ⇒ تحقّق من الجدول قبل الإغلاق. |
| 93 | بقايا `/calculator` و`/guide` في قائمة السماح | مسارات بلا وجهات | **Closed (P14)** | حُذفا واستُبدل الحرفيان في الاختبار. |
| 94 | **PDF على جهاز Android** | معيار HRD P14 §4 | **Closed (P20)** | جهاز: خط مضمّن + RTL + أرقام ✅. الويب يبقى مرفوضاً بصدق (#95). |
| 95 | PDF غير مدعوم على الويب | `expo-print` أصلي فقط | **Accepted** | قيد معلن برفض صادق. |
| 96 | سقفا `LinesSchema.max(60)` و`ItemsSchema.max(120)` | قيم مثبّتة بلا وسم | Open | يخالف نمط ADR-0044/0068 (#16). |
| 97 | `resetPdfFontCache` مُصدَّرة من البرميل العام | واجهة اختبارية في السطح العام | Open | تنظيف. |
| 98 | `CompareScreen` يستخدم `router.replace(… as never)` | تجاوز نوع بدل `href()` | Open | تحسين معلن غير حاجز. |
| 99 | تقييد `invalidateQueries` في `DecisionScreen.test` | إبطال أوسع من اللازم | Open | تحسين اختياري. |
| 100 | **تشفير الخطط/القوائم على القرص** | تقديرات مالية على القرص | **Closed (native) · RISK_ACCEPTED (ويب+سجل البحث)** | SecureStore مقسّم بجيلين + ترحيل · جهاز 10/30+ بنداً ✅ · الويب AsyncStorage والسجل ≤10 بقبول مخاطرة. |
| 101 | `video-boundary` بلا اختبار | سطح روابط غير مغطّى | **Closed (P15)** | غُطّي: سماح/مضيف منتحل/non-HTTPS/فشل Linking. |
| 102 | **اختبار `ImpactScreen` المسمّى «real bucket» لا يبدّل الدلو** | `SegmentedControl` لا يمنح testID للقطعة ⇒ توكيد ضعيف | Open | **خيار لا بوابة**؛ إما testID للقطعة أو إعادة تسمية الاختبار بصدق. |
| 103 | **وحدتا `expo-linking`** (الشركاء + التعلّم) | ازدواج سطح حدودي بموافقة المالك | Open | بند توحيد (ADR-0109). |
| 104 | **`populator` يعدّ `content` غير مدعوم** رغم تمرير البذرة في الحاوية | تقرير بذرة غير دقيق | Open | تصحيح التقرير أو ربط البذر. |
| 105 | **#17 المراجعة الشرعية/اجتماعية للمحتوى والميثاق** | **تحجب النشر الحقيقي** (لا البناء) | Open | من الوثيقة الهندسية 10.1؛ كان غائباً عن `PRODUCT_POLICIES`. |
| 106 | **هشاشة توقيت في اختبارات الشاشات القديمة** | الاعتماد على `invalidateQueries` بدل `rerender` | Open | **ظهر في ملفَّي P08** (`DecisionScreen` · `InfoRequestScreen`) ⇒ فحص شامل في P21. |
| 107 | **أحداث الأعراس خارج الناقل** | `notifyWedding` ينشئ مباشرة ⇒ مساران للإشعار | Open | تحويله يمسّ اختبارات خدمات لم تُرسل ⇒ **بند توحيد** (ADR-0123). |
| 108 | **`wedding.date_changed` بلا موضع نداء** | نوع مسجَّل لا يُطلق | Open | لا يوجد نداء لـ`dateChange` في أي خدمة مرسلة. |
| 109| **\`setNotificationHandler\` في وحدة الحدود** | عرض المقدمة | **منفَّذ · العرض جهازياً مفتوح (#110)** | مضبوط على مستوى الوحدة (native) · لا مسار UI مُصرّح للإثبات الجهاز. |
| 110 | **الإشعار المحلي على جهاز غير متحقق** | Jest يموّك الحزمتين | Open | يحتاج بناءً أصلياً وتجربة جهاز. |
| 111 | **قيم P16 التشغيلية بلا وسم** | هدوء 22:00–07:00 · debounce 250ms · سجل 10 | Open | يخالف نمط ADR-0044/0068 (`PRODUCT_POLICIES #18`). |
| 112 | **`jest.setup.ts` يموّك حزمتين أصليتين عالمياً** | حقيقة بنية اختبارات جديدة | Accepted | لازم لأن الموك يستوردهما على مستوى الوحدة (ADR-0122). |
| 113 | **إخفاق القاعدة 7 في P16** | 5 ردود بدل 3 | Open | السبب: قائمة ملفات P16.0 لم تغطِّ كل ملف مُعلن تعديله ⇒ درس مُلزِم لـP17+. **M2 حققت القاعدة 7 (3 أجزاء)** بقائمة كاملة مقدّماً. |
| 114 | إعادة تسمية الاتحاد ومستهلكيه | — | **Closed (M2.2)** | 11 حالة · القديم في جدول الهجرة واختباراته فقط. |
| 115 | `confirmed_by_beneficiary → confirmed` | — | **Closed (M2.2)** | كل المستهلكين · والمعنى القديم حُذف من الاتحاد والآلة. |
| 116 | هجرة المسودة | — | **Closed (تصحيح واقعي)** | `assistance-draft.store.ts` **لا يحمل حقل حالة** ⇒ لا هجرة مسودة؛ الهدف سجلات الطلب. |
| 117 | محور الصرف الموحّد إسقاط إداري | `disputed`/`rejected` خارج المحور الموحّد | **Accepted (مقصود)** | باقيتان في عقد التمويل؛ المحور الموحّد للوحة الإدارة (د-6). |
| 118 | **`donationDisplayKey` بلا مستهلك** | دالة مُصدَّرة غير مستخدمة | Open | تُربط بـ`CertaintyBadge` أو تُحذف بقرار. |
| 119 | `AppealScreen` يعتمد `application.appeal` لا المحور | — | **Closed (P17.2)** | `canOpenAppeal(status, appealStatus)` + نافذة القرار من `contracts` ⇒ مصدر واحد. |
| 120 | **وحدات مؤجّلة إلى AD03** | **9 آلات نطاق + 3 محركات + `src/schemas/**`** | **Closed جزئياً (M2b)** | الآلات الأساسية والمفردات والتطبيع والإخفاء والـTokens من الـvendor. **الازدواج باقٍ** في الباقي — خارج نطاق M2b نصّاً، **معلن لا مخفي**. |
| 121 | **مواضع حالات قديمة مشروعة باقية** | جدول الهجرة · اختباراته · fixtures تُهاجر عند القراءة · تعليقات shims · مفاتيح العرض | **Accepted (معلن)** | **لا يُدّعى «صفر حالة قديمة في المستودع»** — معدودة في `STATE_UNIFICATION.md §7`. |
| 122 | `application-workflow.test` استبدل تأكيد الحالات القديمة | باختبار الهجرة عند القراءة | **Accepted** | تغطية مكافئة معلنة (ADR-0124). |
| 123 | **دلالة `confirmed` في `stats-privacy`** | من «دفع مسجّل» إلى «تأكيد المستفيد» | **Accepted** | **أصح دلالياً** وموافق لعائلة #58؛ لا كسر نوعي. |
| 124 | **`assistanceCompleted` يبقى 0** | لا إغلاق تلقائي للطلب عند تأكيد الصرف | Open | الإغلاق قرار المراجع في **AZIB Admin** (ADR-0126)؛ المقياس يصدُق ولا يُجمَّل. |
| 125 | **مزامنة محور الصرف غير ذرّية** | فشلها يُسجّل تحذيراً ولا يُفشل عملية ناجحة | Open | نفس قيد عدم الذرّية القائم؛ **P18** يجعلها ذرّية. |
| 126 | **`disputed ⇒ approved` إسقاط ناقص** | المحور الموحّد لا يحوي `disputed` | **Accepted (معلن)** | تفصيل الاعتراض في **شاشة الصرف** فقط؛ مُختبَر صراحةً. |
| 127 | **`EALLOWGIT`: npm 12.2.3 يمنع Git deps** | لا اعتماد Git ممكناً افتراضياً | **Accepted (مقصود)** | ضابط سلسلة توريد **لم يُعطّل**؛ المسار vendored (ADR-0127). |
| 128 | **تباعد جيل zod** | vendor v4 ↔ Mobile v3 | **مقاس: لا ازدواج في الحزمة** | `npm ls zod`: نسخة واحدة 3.25.76 deduped · الـvendor يستورد zod التطبيق ⇒ المتبقي سؤال توافق جيل لا حجم. |
| 129 | **انضباط الـvendor** | 460 ملفاً مولَّداً متتبَّعاً في Git | **Accepted (مقصود)** | **لا تحرير يدوي**؛ أي تحديث عبر `sync-contracts.cjs` من clone عند الوسم، والـchecksum يفشل على أي تعديل. |
| 130 | **ربط `contracts:check` بـ`lint`** | — | **Closed (M2b)** | سطر `CONTRACTS_VERSION=v0.1.0` أُضيف، و`contracts:check` مربوط بـ`lint` ويمر: `OK - azib-contracts v0.1.0 matches CONTRACTS_VERSION`. |
| 131 | **الـvendor مستثنى من ESLint** | كود مولَّد خارج الفحص | **Accepted (معلن)** | البديل (تقشير اللافتات) يكسر الـchecksum، و`--fix` فخّ، وخفض `reportUnusedDisableDirectives` إضعاف بوابة. |
| 132 | **بوابة `mode === 'demo'` (82 ملفاً)** | التطبيق غير قابل للاستخدام في backend | Open | **قرار د-3 (ب)**: الشاشات لا تُمسّ؛ التبديل إلى فحص توفّر **مرحلة لاحقة**. |
| 133 | **#36 (السبب)** | SecureStore>2048 | **موحّدة في #36** | انظر صف #36 الموحّد. |
| 134 | **#49 يبقى مفتوحاً** | الخط الزمني يحتاج إضافة عقدية | Open | `audit.list/getById` ⇒ NotConnected (قراءة الموظفين فقط). |
| 135 | **B18: ثلاثة مسارات كتابة بلا دالة** | اعتراض/سحب/`updateStatus` للمالك | Open | **لم تُضعف المنح لأجلها** ⇒ دالة بقرار المالك أو AD25. |
| 136 | **B22: إبطال جلسات Auth** | غير منفَّذ | Open | واجهة Admin غير متحققة · الأدوار/الموافقات تُبطَل في القاعدة. |
| 137 | **عدّاد المشاهدات** | `recordView` NotConnected · `getViews` لا يُصفّر غير المقروء | Open | يحتاج RPC خادمي بمهاجرة جديدة. |
| 138 | **`volunteers.delete` · `volunteerTasks.create`** | Forbidden | Open | لا `deleted_at`/DELETE للأول · لا INSERT للثاني. |
| 139 | **`soukChat`/`weddingChat.reportMessage`** | NotConnected | Open | **منح UPDATE موجود وسياسة UPDATE ناقصة** ⇒ صفر صفوف. |
| 140 | **انسداد تمهيد عضوية العرس** | `addMember` الأولى Forbidden | Open | `wedding_can_edit` يقرأ صف منظّم غير موجود ⇒ يحتاج RPC خادمي. |
| 141 | **`weddingBudgets.updateServiceRequest` · `weddingChat.purgeOlderThan`** | Forbidden | Open | `status` إلزامي وغير ممنوح · لا DELETE للدردشة. |
| 142 | **SearchProvider خلفي FTS** | غير منفَّذ | Open | مُهايئ البحث يقرأ المناظير ثم يفوّض؛ مع المزوّد الحالي ⇒ NotConnected. |
| 143 | **البثّ الحيّ غير مُختبَر** | مسبار توصيل بلا مقبس | Open | لا WebSocket في Jest ⇒ P20/P21. |
| 144 | **🔴 `0050`: إخفاء المؤرشف خرج من RLS** | تضييق قراءة في المُهايئ لا ضابط أمان | **Accepted (معلن)** | RLS بقي مالكاً؛ **صف مؤرشف مقروء لمالكه عبر API مباشر** (ADR-0133). |
| 145 | **`0050` بلا اختبار pgTAP جديد** | — | **Closed (P19.1)** | `supabase/tests/0041_archival_semantics_0050.sql` (7 توكيدات) يوثّق نصفَي الدلالة: الأرشفة تعمل، والإخفاء ليس ضابط أمان. |
| 146 | **تجاوز سقف الأجزاء مرة واحدة** | P18b.3 (أ/ب) | **Accepted (بموافقة المالك)** | انحراف مساري مسجّل (ADR-0134) · **لا يُصبح سابقة**. |
| 147 | **`#7` يحجب الاحتفاظ** | لا مدد ولا محو مجدول | **`RISK_ACCEPTED` (الخيار ب · 2026-12-17)** | **الحاجز باقٍ** · **P19 لا تُغلق كاملاً** · `DATA_RETENTION.md` هيكل فقط. |
| 148 | **#36 (الإثبات المنطقي)** | الفتحة اصطناعية لا keychain | **موحّدة في #36** | انظر صف #36 الموحّد · جهازياً مفتوح. |
| 149 | **«جلسة قديمة تُرفض»** | غير قابل للإثبات | Open | يحتاج انتظار نافذة الحداثة. |
| 150 | **`mode:'post'` غير مربوط بالتطبيق** | الحاضنة استدعته فقط | Open | `features/**` محظورة في P19. |
| 151 | **تنظيف الخروج بمسار backend فقط** | مسار demo غير مربوط | Open | `features/**` محظورة. |
| 152 | **سماح gitleaks يُنقص التغطية على ملفَّين** | `contracts-vendor/manifest.json` · `mocks/seed/offers.ts` | **Accepted + ضابط تعويضي** | الأول بحارس checksum · الثاني بـ`'mocks'` في `SCAN_ROOTS` (**منفَّذ ومُختبَر**). |
| 153 | **نافذة JWT ساعة بعد الإبطال** | توكن صادر يبقى صالحاً | **Accepted (معلن)** | `jwt_expiry=3600`. |
| 154 | **B22: إبطال الجلسات** | `admin.signOut` موجود نصّاً · غير منفَّذ | Open | **وهل `updateUser({password})` يُبطل غيرها؟ غير متحقق**. |
| 155 | **قفل الحساب** | حد المعدل **لكل IP لا لكل حساب** | **Accepted (ق-2)** | ضابط تعويضي بـADR. |
| 156 | **`db-contracts` 11/98** | — | **Closed (P19.3)** | الأعداد من ملخّص Jest الفعلي (`11 total` / `98 total`)، وكلها ناجحة بعد إصلاح اسم الكائن. |
| 157 | **ربط معرّفات MASVS** | معلّق | Open | حتى تُرسل قائمة رسمية — **لا معرّفات مخترعة**. |
| 158 | **توقيع الإصدار** | release موقّع بمفتاح debug | **حاجز إطلاق (P23/AD26)** | صالح للتحقق الجهاز فقط لا للنشر · مفتاح إصدار حقيقي مطلوب. |
| 159 | **تقسيم ABI** | 81% مكتبات مكرّرة على 4 معماريات | **مؤجّل بأرقامه** | `buildArchs` يُقيّد لا يُقسّم · تقييد arm64 قرار مالك يكسر غير-arm64 · غير منفَّذ. |
| 160 | **أربعة بنود HRD-4 مؤجّلة** | Query Persistence/Offline Queue/expo-image/FlashList | **مؤجّلة مع #132** | تُجدول للطور الذي يرفع بوابة demo (P24 أو ما يسبقه) · لا تُبنى ولا تُحذف صامتة. |
| 161 | **#100 ويب + سجل البحث** | AsyncStorage غير مشفّر | **RISK_ACCEPTED** | سلوكي لا مالي · سجل ≤10 يُمسح بالخروج · قرار مالك. |

---

## 9) الخطوة التالية

**بوابات G1–G8 مغلقة/موضوعة:** \`ci.yml\` **353/2045** · \`db-contracts.yml\` **11/98** · lint 0/0 · Doctor 20/20 · web:export ناجح · حارس الانحراف أخضر · **ADR-0143…0150 مسجّلة**. backend على **\`gate-G7a3\`** (**51 مهاجرة** · pgTAP **44/219** · **58 جدولاً**). **\`gate-G8\` موضوعة (P19 جزئية).**

**الصف التالي من جدول التشابك: P21 (Testing).** يحمل: Playwright + pgTAP + فحص هشاشة التوقيت (#106) + البنود الجهازية المفتوحة (#36/#28/#110/#143/cleartext) + فجوات القياس الثلاث.
**\`gate-G8\` موضوعة (جزئية).** **بوابة P20 المقترحة \`gate-G9\`** — إغلاق مع انحراف نطاق معلن وفجوات قياس معلَنة. **المطلوب لبدء P21:** دمج وثائق P20 + وسم \`gate-G9\` + إشارة المالك.

### المطلوب لبدء P21: **دمج وثائق P20 + وسم \`gate-G9\` على \`azib-mobile\` + إشارة البدء من المالك.** لا بوابة أخرى.

**🔴 في P17.0 تُطلب كل الملفات التي ستُمسّ فعلاً** (لا ملفات الجزء الأول فقط): العلم · مجموعة `(staff)` · `StaffLayoutGate` واختباره · `StaffShortcutSection` · `routing-auth.test` · `deep-links` · شاشات القرار/الاعتراض/الصرف · `AuditSink` — **وعلى المراجع مطابقة قائمة المطلوب بقائمة «ملفات معدلة» المعلَنة قبل الاعتماد**.

### خيارات لا بوابات (لا تحجب AD09، ويُنفَّذ أي منها بقرار منفصل)

| الخيار | النطاق |
|--------|--------|
| **#107/#108** | توحيد إشعارات الأعراس على الناقل + إيجاد مسار لتغيير الموعد |
| **#109/#110** | ضبط `setNotificationHandler` وتحقق الإشعار على جهاز |
| **#111** | وسم قيم P16 التشغيلية أو نقلها إلى `system_settings` |
| **#37 / #24** | إعلان `zod` · ضم الفاحص لـ`lint` — **التزام صيانة منفصل** |
| **#102/#103/#104/#106** | نظافة الاختبارات والحدود وتقرير البذر |
| **حزم الرقع** | #65/#66/#67/#71/#87/#88 · #33/#34/#35 · #97/#98/#99 · #80 · #48/#58 |
| **AZIB Admin (M3)** | **خيار معماري للمالك** — لا بوابة على P17 |
| **إغلاق #120 بالكامل** | نقل **9 آلات نطاق + 3 محركات + `src/schemas/**`** إلى الـvendor وإزالة ازدواجها |
| **#128 / #118** | قياس ازدواج zod في الحزمة النهائية (P20/P21) · ربط `donationDisplayKey` بمستهلك |

**نطاق P19:** **يُقرأ من صف P19 في `DEVELOPMENT_PROGRESS.md` ومن HRD الموبايل** — **لا يُخترع هنا**. المؤكد الآن: **لا مشروع سحابي بعد**، و**#36/#100/B22/#7 بنود مفتوحة** تنتظر مرحلة أو قراراً بشرياً.

**ما أُنجز في P18b:** نواة العميل + جسر SecureStore + 3 مزوّدين + **34/34 مهايئاً** + أنواع ملتزَمة وحارس انحراف + **حاضنة 6/77 على stack حقيقي** · **صفر مساس بالشاشات والعقود الخمسة** · **صفر تضعيف منح**.

**ما أُنجز في M2b:** الـvendor مثبّت بوسم `v0.1.0` (460 ملفاً) · حارس checksum بـ`lint` · 17 ملفاً أُعيد توجيهها · 5 shims حُذفت و2 صارت حدّاً دائماً · theme من الـvendor · **345/1980** · Doctor 20/20.

**ما أُنجز في P17 Lite:** علم `FEATURE_STAFF_CONSOLE` (افتراضي false · مفروض في الإنتاج · لا يمنح صلاحية) · صفحة `(staff)` صادقة خلف العلم · `AuditSink` إلحاق فقط · اشتقاق محور الصرف من كل الصفوف · `toApplicantView` في الشارات · `canTransition`/`canOpenAppeal` مصدر واحد (**#119 مُغلق**).

**🔴 درس مُلزِم لـP17.0:** **تُطلب كل الملفات التي ستُمسّ فعلاً** (لا ملفات الجزء الأول فقط)، **وعلى المراجع مطابقة قائمة المطلوب مع قائمة «ملفات معدلة» المعلَنة** قبل الاعتماد. أي نقص **يُعلن بنداً مفتوحاً في نفس الرد** لا جزءاً جديداً.
