# MASVS_CHECKLIST — مصفوفة فئوية بأدلة

> **التاريخ:** 2026-12-17 · **النطاق:** تطبيق الهاتف + الطبقة 1 في `azib-backend`.
> **فئوي لا معرّفي:** **ربط معرّفات MASVS الرسمية معلّق حتى تُرسل قائمة رسمية** — **لا معرّفات مخترعة**.
> **الحالات المسموحة فقط:** `IMPLEMENTED` (بدليل اختبار) · `PARTIAL` · `BLOCKED_BY_7` · `RISK_ACCEPTED` (بقرار مالك مسمّى) · `NOT_APPLICABLE`.
> **قرار المالك المرجعي:** الخيار **(ب)** للقرار `#7` بتاريخ **2026-12-17** — قبول مخاطرة فجوة الاحتفاظ، **ولا يُسقط الحاجز**.

---

## 1) STORAGE

| البند | الحالة | الدليل / السبب |
|---|---|---|
| لا توكنات في AsyncStorage | `IMPLEMENTED` | `session-storage.test.ts` · قاعدة `ASYNC_TOKEN` في `pii-leak-scan` |
| `access_token` لا يُكتب على القرص | `IMPLEMENTED` | «never writes the access token to disk» |
| refresh في SecureStore عبر وحدة حدودية واحدة (فتحات مسمّاة) | \`IMPLEMENTED\` | \`token-vault\` وحده · الفتحة الافتراضية حرفية · ADR-0143/0144 |
| استعادة الجلسة بعد إعادة التشغيل | `PARTIAL` | `session-recovery.test.ts` (3) على stack حقيقي ⇒ **مُثبت منطقياً**؛ **الفتحة اصطناعية لا keychain** ⇒ جهازياً P20 (#36) |
| تنظيف عند الخروج | `PARTIAL` | `auth-provider.test.ts` يثبت مسار backend؛ **مسار demo غير مربوط** |
| `allowBackup=false` | `IMPLEMENTED` | موجود أصلاً في `app.config.ts` (تحقق المالك) — **لا اختبار آلي** |
| لا Query Persistence لبيانات الخادم | `IMPLEMENTED` | فحص مصدري: لا `persistQueryClient` ولا `createAsyncStoragePersister` |
| تشفير الخطط/القوائم على القرص (native) | `IMPLEMENTED` | **#100** SecureStore مقسّم بجيلين + ترحيل · جهاز 10/30+ بنداً ✅ · `secure-persistence.test` |
| تشفير الخطط/القوائم على الويب + سجل البحث | `RISK_ACCEPTED` | ويب AsyncStorage (لا keychain) · سجل ≤10 يُمسح بالخروج · قرار مالك |

## 2) CRYPTO

| البند | الحالة | الدليل / السبب |
|---|---|---|
| HMAC خادمي على الهوية/الهاتف/المستند | `PARTIAL` | منفَّذ في `submit-application` و`deno check` أخضر · **لم يُستدعَ HTTPياً** |
| Pepper في Secrets الخادم فقط | `PARTIAL` | الكود يفرضه · **لا مشروع سحابي** ⇒ لا ضبط فعلي |
| لا مفاتيح في المستودع ولا السجلات | `IMPLEMENTED` | **gitleaks أخضر** · حجب مخرجات `start` |
| منع Cleartext (release manifest) | \`IMPLEMENTED\` | \`usesCleartextTraffic=false\` في manifest الـrelease (دليل تهيئة) · **debug/Metro غير متحقق** |
| تشفير محلي للبيانات الحساسة (native) | \`IMPLEMENTED\` | #100 native · الويب/السجل RISK_ACCEPTED |

## 3) AUTH

| البند | الحالة | الدليل / السبب |
|---|---|---|
| سياسة كلمة المرور على الخادم (8 · letters_digits) | `IMPLEMENTED` | `password-policy.test.ts` (5) — 6 محارف مرفوضة · بلا رقم مرفوضة · ضعيفة مرفوضة عند التحديث |
| إعادة مصادقة قبل عملية حساسة | `IMPLEMENTED` | `auth-provider.test.ts` · `password-policy` |
| `secure_password_change=true` لا يكسر المسار | `IMPLEMENTED` | `password-policy` — signIn ثم updateUser ينجح |
| «جلسة قديمة تُرفض» | `PARTIAL` | **غير قابل للإثبات** بلا انتظار نافذة الحداثة ⇒ بند مفتوح |
| `signOut` يعمل بلا شبكة | `IMPLEMENTED` | `auth-provider.test.ts` — global ثم local |
| إبطال الجلسات عن بُعد | `PARTIAL` | **B22** — `admin.signOut` موجود نصّاً · غير منفَّذ · و**إبطال `updateUser({password})` لغيرها غير متحقق** |
| نافذة JWT بعد الإبطال (ساعة) | `RISK_ACCEPTED` | `jwt_expiry=3600` — قرار المالك 2026-12-17 |
| قفل الحساب بعد محاولات | `RISK_ACCEPTED` | **ق-2 · 2026-12-17** — حد المعدل ضابط تعويضي **لكل IP لا لكل حساب** |
| OTP / رابط إعادة تعيين / قائمة جلسات / جدولة حذف | `NOT_APPLICABLE` | Supabase لا يوفّرها بهذا الشكل ⇒ **8 قدرات NotConnected بصدق** لا محاكاة |
| `require_current_password` | `NOT_APPLICABLE` | معطّل عمداً — **المهايئ لا يمرّرها** ⇒ يحتاج تعديل مهايئ |

## 4) NETWORK

| البند | الحالة | الدليل / السبب |
|---|---|---|
| التحقق بالبايتات خادمياً + حذف المخالف | `IMPLEMENTED` | `upload-enforcement.test.ts` (4) — 415/413/403 **والحذف مُثبَت بالغياب** |
| حد المعدل على Edge | `IMPLEMENTED` | pgTAP `0043` (7) · `edge_rate_limits` خدمي فقط غير منشور |
| توقيع webhook + منع Replay | `IMPLEMENTED` | pgTAP `0037` · `UNIQUE(provider,event_id)` |
| webhook طرف-إلى-طرف مع مزوّد | `NOT_APPLICABLE` | **`#11` مؤجّل** — لا مزوّد ⇒ NotConnected |
| لا أسرار في العميل | `IMPLEMENTED` | `.env.example` عام · gitleaks |

## 5) PLATFORM

| البند | الحالة | الدليل / السبب |
|---|---|---|
| لا WebView لمحتوى غير موثوق | `IMPLEMENTED` | فحص مصدري: **صفر WebView** · ADR-0100 |
| قوائم سماح الروابط العميقة | `IMPLEMENTED` | اختبارات `deep-links` القائمة (P05/P12) — لم تُمسّ |
| تعقيم Markdown | `IMPLEMENTED` | عارض Text داخلي (P15) — لا HTML |
| حدود حاويات التخزين + مسار المالك | `IMPLEMENTED` | pgTAP `0040` (6) |
| إزالة EXIF على جهاز | `PARTIAL` | إعادة ترميز في الكود · **تحقق جهاز P20** (#28) |
| R8/ProGuard في Release | \`IMPLEMENTED\` | mapping.txt 515,911 سطراً + جهاز 9/9 (لا انهيار) · release موقّع debug (تحقق لا نشر) |

## 6) CODE

| البند | الحالة | الدليل / السبب |
|---|---|---|
| بوابة audit من طبقتين + سجل مسمّى | `IMPLEMENTED` | `audit-gate.test.ts` (10) · **critical=0** · كل جذر high بسبب مكتوب |
| lockfile مثبّت + `npm ci` | `IMPLEMENTED` | CI |
| Dependabot | `IMPLEMENTED` | `.github/dependabot.yml` |
| فحص أسرار آلي | `IMPLEMENTED` | gitleaks · **`[allowlist]` مفردة بمسارات فقط · لا قاعدة معطّلة** |
| لا `continue-on-error` ولا `|| true` | `IMPLEMENTED` | `ci.yml` |
| أنواع مولَّدة + حارس انحراف | `IMPLEMENTED` | `check-db-types-drift.cjs` أخضر بعد `0051` |
| ازدواج zod / الآلات / المخططات | `RISK_ACCEPTED` | **#120/#128** — قرار المالك ⇒ P20/P21 |
| `cross-spawn` critical | `IMPLEMENTED` | override `^7.1.1` + إعادة توليد الـlock |

## 7) RESILIENCE

| البند | الحالة | الدليل / السبب |
|---|---|---|
| فشل بنية حد المعدل ⇒ رفض | `IMPLEMENTED` | `rate-limit.ts` fail-closed · pgTAP `0043` |
| حارس البذر fail-closed | `IMPLEMENTED` | pgTAP `0012` + إثبات سلبي بـ`grep "seed refused"` |
| سلسلة التدقيق resist للعبث والتزامن | `IMPLEMENTED` | pgTAP `0009`/`0010`/`0011` |
| البثّ الحيّ (Realtime) | `PARTIAL` | **#143** — مسبار توصيل بنيوي **بلا مقبس** |
| تحقق الأجهزة (PDF/خط/RTL/200%/TalkBack/أهداف/طيران) | \`PARTIAL\` | P20 جهاز 9/9 · #94 مُغلق · EXIF/رفع/روابط/Confetti مفتوحة |

## 8) PRIVACY

| البند | الحالة | الدليل / السبب |
|---|---|---|
| لا PII في المناظير العامة | `IMPLEMENTED` | pgTAP `0042` (8) |
| لا PII في السجلات/التحليلات | `IMPLEMENTED` | `pii-leak-scan.test.ts` (10) · `logger` يُخفي |
| تصدير بلا طرف آخر ولا تقييم | `IMPLEMENTED` | `privacy-lifecycle.test.ts` (5) |
| حذف = أرشفة لا محو · `retentionDays: null` | `IMPLEMENTED` | `privacy-lifecycle` — الصفوف باقية ومُجهَّلة |
| IDOR / كتابة عابرة / anon | `IMPLEMENTED` | `idor-negative.test.ts` (4) · pgTAP `0038` |
| سحب الموافقة يوقف النشر | `PARTIAL` | بوابة `consent-gate` منفَّذة ومُختبَرة في **P15** · **لم يُعد اختبارها في P19** |
| **سياسة احتفاظ منفَّذة** | **`BLOCKED_BY_7`** | لا رقم ولا جدولة — `DATA_RETENTION.md` هيكل فقط |
| **محو مجدول** | **`BLOCKED_BY_7`** | `request_account_deletion` يؤرشف فقط |
| إخفاء المؤرشف كضابط أمان | `RISK_ACCEPTED` | **B28/#144** — تضييق قراءة في المُهايئ · صف مؤرشف مقروء **لمالكه** |
| مراجعة قانونية لنصوص Legal | `PARTIAL` | **#32/#9** — قوالب ⇒ **تحجب الإطلاق لا البناء** |

---

## 9) بنود معلَنة

- **ربط معرّفات MASVS الرسمية معلّق** حتى تُرسل قائمة رسمية.
- **P19 لا تُغلق كاملاً** حتى يُحسم `#7`. و«لا ثغرة عالية/حرجة مفتوحة» **لا تتحقق إلا بقبول المخاطرة الموقّع** (الخيار ب · 2026-12-17).
- **`IMPLEMENTED` بلا دليل اختبار ممنوع** — لذلك `allowBackup` مُسجَّل بدليل تهيئة لا اختبار، وHMAC/Pepper `PARTIAL` لا `IMPLEMENTED`.
