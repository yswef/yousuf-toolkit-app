# جرد المجموعة 4: طبقات الجهاز والأمان والبيانات — `core/device` / Blocker-Firewall-Cleaner / عقد `Api.kt` / `core/security` / مخطط `Store.kt` / اختبارات Kotlin

> منهجية الجرد: قراءة مباشرة للنص الكامل (وليس مجرد `grep` سطحي) لكل ملفات Kotlin المذكورة أدناه، مع تثبيت مواقع الأسطر عبر `grep -n` ومقارنتها بمواضع القراءة. كل إشارة `file:line` قابلة للتحقق. أي جزء لم يُقرأ بوضوح 100٪ وُسم صراحةً بـ«غير مؤكَّد».

## جدول ملخّص

| الوحدة | الملفات (الأسطر) | أهم ما وُجد | نهج فلاتر المقترح |
|---|---|---|---|
| `core/device/*` | 16 ملفاً (2006) | طبقات مساعدة للجهاز: صلاحيات، منبهات، استهلاك تطبيقات/شبكة، ملقط إشعارات، حجب عبر Accessibility، مشاركة لان، محوّل SMS↔محفظة | تُعاد كـ Domain/Data نقي بلا أي اعتماد على Android APIs في `lib/domain`؛ الأجزاء التي تتطلب Android APIs تبقى غير منقولة (وظائف `core/device` أصلاً Android-only) |
| Blocker / Firewall / Cleaner | 4 ملفات (740) + حاوية `feature/device` (1504) | حجب التطبيقات/الميزات/النطاقات بنوافذ زمنية، مسح وحذف الملفات المؤقتة بحماية المجلدات المحمية | منطق القواعد (`shouldBlockPackage`/`shouldBlockDomain`/نافذة الوقت) يُنقل إلى `lib/domain`؛ مسح الملفات Android-only يبقى خارج Flutter |
| `core/net/Api.kt` + `ApiError.kt` | 2 ملف (613) | عقد مزدوج الوضع (بوابة اللوحة الأم `/api/v1` مقابل خادم التطبيق المستقل `/api/*.php`) + تطبيع العنوان + تصنيف الأخطاء | **مطابقة جزئية** في `lib/core/network/api_client.dart` + `lib/data/remote/auth_api.dart`؛ انظر القسم 3.4 للفجوات الفعلية. لوحة التحكم تخدم عقد `auth.php` و`courses.php` و`app_settings.php` الحالي، ولا يعني ذلك نقل كل endpoints الأصلية |
| `core/security/*` | 5 ملفات (344) | تشفير النسخ الاحتياطي `.ydbackup`، مولّد/مقوّي كلمات المرور، CSV استيراد/تصدير، TOTP، تشفير الخزنة بـ AndroidKeyStore، بيومترية | تُعاد أغلبها كـ pure Dart في `lib/domain` أو `lib/data` (`BackupCrypto`/`PasswordTools`/`Totp` قابلة للنقل كاملاً لأنها لا تستخدم Android APIs)؛ `VaultCrypto` (AndroidKeyStore) و`BiometricAuth` تُستبدل بـ `flutter_secure_storage`/`local_auth` |
| `data/local/Store.kt` | 1 ملف (3538) | 154 حقل حالة (151 عاماً + 3 خاصاً) + 283 دالة: مخطط التطبيق الكامل بما فيه بوابة التوجيه الرباعية | المخطط المرجعي لطبقة Data في Flutter؛ حقول البوابة (`rightsAccepted` L318، `authToken` L206، `onboarded` L76، `licenseCode` L270) تُبنى Domain-only |
| اختبارات Kotlin | 18 ملفاً (unit 1164 + androidTest 704) | 70 اختبار unit + 21 اختبار جهاز: أبرزها `StoreRegressionTest` (عزل الحسابات) و`WalletTxParserTest` (10 اختبارات) | تُعاد كمصادر المتطلبات لاختبارات `test/domain/` في Flutter: نفس السلوكيات بقيم فعلية مقارَنة |

---

## 1) `core/device/*` — 16 ملفاً، 2006 سطر

### جدول الملفات

| الملف | الأسطر | الدور | أهم المواضع |
|---|---|---|---|
| `Access.kt` | 46 | فحص صلاحيات الوصول | `notificationListener` L8، `accessibility` L18، `shortsAccessibility` L28، `installedApps` L37 |
| `Alarms.kt` | 49 | جدولة منبهات دقيقة | `schedule` L12 (يتطلب `canScheduleExactAlarms` على Android 12+، وإلا يفتح إعدادات النظام ويرجع `false`)، `cancel` L38، يستخدم `setAlarmClock` |
| `AppUsage.kt` | 112 | قراءة استهلاك التطبيقات | نماذج L12-27، `hasAccess` L30 (AppOps `GET_USAGE_STATS`)، `day` L42 (يجمع `queryUsageStats` + عدّ الإطلاقات من `queryEvents` مع تجاهل الفواصل < ثانية)، `detail` L92 (7 أيام)، `label` L109 |
| `BlockedFeatureActivity.kt` | 51 | شاشة الحظر المعروضة فوق التطبيق المحجوب | L21-43، مفاتيح `EXTRA_TITLE/MESSAGE/PACKAGE` L47-49، زر «رجوع» يستدعي `suppressReopenBriefly` |
| `BlockingAccessibilityService.kt` | 89 | خدمة الحجب الفعلية | `onAccessibilityEvent` L23: يفحص `blockedApps` + `usageLimits` + عبارات `blockedInternalFeatures` بصيغة `pkg|phrase` + استخراج النطاقات من نص النوافذ بـ regex (L51-54)، تكرار الحظر نفس المفتاح خلال 2500ms فقط، فتح `BlockedFeatureActivity` |
| `DailyNetworkUsage.kt` | 48 | نماذج استهلاك الشبكة اليومي | `NetworkTransport` L7، `NetworkBytes` L10 (جمع آمن ضد طفح `Long`)، `DailyNetworkUsage` L24 — **الغياب ≠ الصفر: `total` يرجع `null` لو ناقص ناقل واحد**، `collectDailyNetworkUsage` L34 (النافذة من منتصف الليل المحلي) |
| `LanShareManager.kt` | 385 | مشاركة ملفات عبر الشبكة المحلية | اكتشاف UDP على منفذ 43818 (`DISCOVERY_PORT` L380)، رمز جلسة 12 رقماً (L71)، تشفير الملف أولاً بـ AES-GCM بمفتاح مشتق من الرمز (PBKDF2 180 ألف، L331-335)، إثبات HMAC-SHA256 على الرأس (L201-209)، تحقق SHA-256 بعد الاستلام (L316)، حد 2GB (`MAX_FILE_BYTES` L383)، موافقة المستخدم خلال 60 ثانية (L288)، تنظيف أسماء الملفات من مسارات الاختراق (`safeFileName` L365) |
| `MorningSummary.kt` | 158 | إشعار صباحي + تذكير ماء | ثوابت L25-31 (صباح 8:00، ماء 9:00→23:00 كل 3 ساعات)، `scheduleWater` L51 (يجدول الخطوة التالية داخل النافذة)، `MorningSummaryReceiver` L124 (مهام متبقية + ماء + أعلى أولوية)، `WaterGapReceiver` L139 (يقارن بالتوقع `goal*(hour-8)/15`) |
| `NetworkUsageReader.kt` | 77 | قراءة استهلاك الشبكة | المسار الأساسي `detailsWalk` L41 (يتجاهل صفوف `UID_ALL/UID_REMOVED/UID_TETHERING` لمنع الازدواج)، احتياطي `summaryBucket` L70، تعليق: حركة VPN لا تُجمع عمداً |
| `NotificationCollectorService.kt` | 168 | ملقط الإشعارات (NotificationListener) | `onNotificationPosted` L49: التقاط محدَّد الحزم، تنظيف تلقائي (`notificationCleanup*`)، قواعد `notificationRules` (keep/discard/learn/favorite)، **تسجيل حركات المحفظة تلقائياً من أي إشعار لمصدر محفظة معروف** عبر `WalletTxParser` (L74)، إشعار «تم تسجيل عملية»، استعادة ملخص الاستخدام عند حذفه L162-165 |
| `PrayerNotifier.kt` | 137 | جدولة الأذان + فحص الفوات | قواعد 59400/59500 (L22-23)، `scheduleAll` L29 (اليوم + الغد من `prayerWindowStart/End` في Store)، `PrayerMissedReceiver` L91 (إشعار صامت صامت-الأهمية يفتح `faith_late` إن انتهت النافذة دون تسجيل) |
| `ReminderReceiver.kt` | 59 | استقبال المنبه وإظهاره | L16: نوع الصوت حسب `kind` (adhan/alarm/ring) من `notifTone*` في Store عبر `ToneResolver`، **يحذف القناة ويعيد إنشاءها كل مرة** لختم صوت القناة (L32-40)، تصنيف `CATEGORY_ALARM` |
| `SmsReader.kt` | 45 | قراءة رسائل SMS للمحفظة | `hasPermission` L12 (READ_SMS)، `read` L16 (حد 300 رسالة، `Telephony.Sms.Inbox` مرتب تنازلياً) → `WalletTxParser.parseAll` |
| `ToneResolver.kt` | 42 | تحويل قيمة النغمة إلى Uri | `resolve` L16: `raw:*` من `res/raw`، فارغ/`app`/`device` → نغمة الجهاز الافتراضية، وإلا `content://`، `label` L33 |
| `UsageStatusNotifier.kt` | 268 | إشعار حالة الاستخدام المستمر | `enable/ensure/disable` L47-71، جدولة `JobScheduler` دورية 15 دقيقة + منبّة منتصف الليل L74-90، `update` L99 (استهلاك + شبكة + بطارية + حارس تغيّر اليوم/المنطقة الزمنية L120-121 + تسلسل `AtomicLong` لمنع النشر القديم L126)، `buildNotification` L131، `formatSize` L190 (وحدات عربية: ب/ك.ب/م.ب/غ.ب)، المستقبلات الأربعة L224-268 |
| `WalletTxParser.kt` | 272 | تحليل إشعارات المحفظة إلى قيود مالية | `WalletRules` L10 (كلمات عربية افتراضية: جيب/جب، أضيف/خصم، رصيد…) مع تحميل تعديلات من `content/wallet_notifications.json` L23، `parseAll` L78، حدود مطابقة المصادر القصيرة بحدود كلمات (`matchesWalletSource` L119)، كشف «تحويل بين حساباتي» بعملتين (L130)، تطبيع الأرقام العربية/الفارسية (`normalizeDigits`)، مفتاح تكرار `wallet:…` للدمج بين SMS والإشعارات |

**ملاحظات مشتركة:** لا يحتوي `core/device` على أي منطق تجاري للميزات (المهام/المال/…) — كلها في `Store.kt`. كل ملف هنا خاص بمنصّة Android (AlarmManager، UsageStats، Accessibility، NotificationListener، Socket)، لذا **لا يُنقل أي منها كاملاً إلى Flutter**؛ ما يُنقل فقط هو ما نظّفه إلى Domain نقي (مثلاً: نماذج `DailyNetworkUsage` ومعادلة توزيع الساعات في `FirewallScreen`).

---

## 2) الحجب والجدار والتنظيف — Blocker / Firewall / Cleaner (4 ملفات، 740 سطر)

| الملف | الأسطر | الدور | أهم المواضع |
|---|---|---|---|
| `feature/blocker/BlockerScreen.kt` | 11 | غلاف رقيق فقط | L9: يعيد `DeviceScreen(initialTab=1, showTabs=false)` — كل منطق الحجب الفعلي داخل `feature/device/DeviceScreen.kt` |
| `feature/firewall/FirewallScreen.kt` | 191 | شاشة «جدار الحماية» | تبويبان L50-64: (0) عرض الاستخدام اليومي — بوابة إذن `ACTION_USAGE_ACCESS_SETTINGS` L68، إجمالي دقائق + **توزيع دقائق على 24 ساعة وإسناد ساعة الذروة** L77-92، بطاقة تطبيق بنقر تفاصيل 7 أيام L111 (حوار التفاصيل L172)؛ (1) الحجب — مفتاح `blockerOn` L131، ملاحظة نافذة الحظر `blockStart/blockEnd` L134، قائمة `blockedApps` L135-143، إضافة `blockedDomains` L156-157 وحذفها L165 |
| `feature/cleaner/CleanerScan.kt` | 167 | محرك المسح والحذف | فئات `CleanCat` الست L15-22 (cache/temp/empty/apk/dupes/large، افتراضياً الأولى 4 مفعّلة)، `PROTECTED_TOP` L31 (**13 مجلداً قياسياً تُحمى دائماً وبما فيها `Android` لا يُمس أبداً**)، `scanJunk` L53 (مراحل: كاش → ملفات → فارغة → مكرر؛ سقف 600 ألف ملف، سقف تجزئة 8GB، تجزئة SHA-256 للمكررات مع إبقاء الأقدم)، `deleteJunk` L152 (**رفض أي مسار خارج الجذور المسموحة عبر `canonicalPath`** — حماية path traversal) |
| `feature/cleaner/CleanerScreen.kt` | 371 | واجهة المنظّف | `CleanerScreen` L77: قراءة التخزين `StatFs` L71-73، طلب All-Files Access (الإطلاق L169)، مراحل المسح L97، مربعات ثلاثية الحالة لكل فئة L300، حوار تأكيد الحذف L273-281، عدّاد المساحة المحرَّرة `CountUpText` L201 |

الحاوية الفعلية لواجهة الحجب هي `feature/device/` (4 ملفات، 1504 سطر): `DeviceScreen.kt` (971) — التوقيع L92 و`BlockerTab` L121 (قراءة جزئية موثّقة)، `UsageInsights.kt` (313)، `UsageLimitDialogs.kt` (173)، `DeviceFeatureScreens.kt` (47) — **تفصيل بقية المحتوى: غير مؤكَّد (لم يُقرأ بالكامل؛ خارج قائمة الخطوة 0)**.

---

## 3) عقد الشبكة — `core/net/Api.kt` (585 سطر) + `ApiError.kt` (28 سطر)

### 3.1 البنية العامة

- ثوابت التصنيف L43-46: `SERVER_HTML`، `NETWORK_ERROR`، `BAD_JSON`، `INVALID_BASE`.
- `validBase` L48: يقبل `https://` دائماً، و`http://` **فقط** في `BuildConfig.DEBUG`؛ `isInsecureBase` L58 لتحذير الواجهة دون منع الإدخال.
- حالة مشتركة: `appToken` L64 و`deviceUid` L67 (`@Volatile`)؛ `gateway = appToken.isNotBlank()` L69 — **وجود مفتاح الربط يقرّر الوضع كلياً**.
- `normalizeBase` L75: يكرّر إزالة `/api` أو `/api/v1` من النهاية حتى يستقر العنوان (يمنع `/api/api/...`).
- معرّفات البيانات L15-40: `RemoteUser`، `AuthResult`، `BoardThread/Post`، `ShopItem/BuyResult`، `RewardTask/Rank/Board/Claim`، `RaidInfo`، `CheckinResult`، `DeviceInfo`، `ContentFile/Manifest`، `SiblingApp`، `DeveloperStatus`، `LearningPlanSummary`.

### 3.2 العقد المزدوج لكل نقطة نهاية

| الوظيفة | سطر | وضع البوابة (`appToken` ممتلئ) | وضع الخادم المستقل (فارغ) |
|---|---|---|---|
| `register` | L84 | `POST /api/v1/auth/register` + جسم `gatewayAuthBody` (device_uid/platform/device_name) + `display_name` → يقرأ `session_token` و`user.display_name` (`gatewayAuthResult` L165) | `POST /api/auth.php?action=register` + `name/email/password/device_*` → يقرأ `token` و`user.name` |
| `login` | L106 | `POST /api/v1/auth/login` بنفس الجسم | `POST /api/auth.php?action=login` |
| `forgot` | L128 | (مستقل فقط) `POST /api/auth.php?action=forgot` | نفسه |
| `logout` | L134 | `POST /api/v1/auth/logout` بجسم فارغ | `POST /api/auth.php?action=logout` |
| `sync` | L141 | `POST /api/v1/sync` بغلاف `{action:push, sync_data, force:true, device_uid, platform}` | `POST /api/sync.php` بالحمولة الخام |
| المنتدى `threads/posts/newThread/newPost` | L175/188/205/214 | `/api/v1/forum/*` | `/api/forum.php?action=…` |
| المتجر `shop/buy` | L223/236 | (مستقل) `/api/shop.php?action=list|buy` | نفسه |
| المكافآت `rewardBoard/claim/send_code/verify_email` | L244/255/260/264 | (مستقل) `/api/rewards.php?action=…` | نفسه |
| الغارات `raid/raidCheckin` | L268/279 | (مستقل) `/api/raids.php?action=info|checkin` | نفسه |
| الترخيص `activateLicense` | L289 | `POST /api/v1/licenses/activate` → يقرأ `license.code` | `POST /api/license.php` → يقرأ `code` |
| الخزنة `vaultList/Upsert/Delete` | L301/305/318 | (مستقل) `/api/vault.php` (GET/POST/DELETE) | نفسه |
| الأجهزة `devices/revokeDevice` | L324/337 | `/api/v1/devices` و`/api/v1/devices/revoke` | `/api/devices.php?action=list|revoke` |
| المحتوى `contentManifest/download` | L346/359 | (مستقل) `/api/content.php?action=manifest` + تحميل مباشر بـ `HttpURLConnection` (مهلة 15s/60s) | نفسه |
| `health` | L374 | يفحص `/api/v1/status` بمفتاح التطبيق نفسه؛ نجاح = `ok`، وإلا يعيد `serverCode` (مثل `missing_app_token`/`invalid_app_token`) | يفحص `/` ثم `GET /api/auth.php?action=login`: `missing_app_token`/`legacy_endpoint` → «العنوان بوابة وتحتاج مفتاحاً»؛ رسائل بريئة (`use POST`، `unknown action`، `missing token`، `invalid json`، `invalid credentials`…) → `ok`؛ وإلا الرسالة/`SERVER_HTML`/`NETWORK_ERROR`/`BAD_JSON`/`INVALID_BASE` |
| `siblingApps` | L411 | `/api/v1/status` → `sibling_apps` | يرجع فارغاً دائماً (بوابة فقط) |
| `devmodeStatus` | L425 | `/api/v1/devmode/status` | `/api/devmode.php?action=status` |
| `diagnosticsMatch/Report` | L437/491 | (مستقل) `/api/diagnostics.php?action=match|report` | نفسه |
| التعلّم `upload/ready/learningPlan` | L447/465/479 | (مستقل) `/api/learning.php?action=upload|ready|plan&id=` | نفسه |

### 3.3 طبقة النقل `call` (L500-565)

- مهلات: اتصال 8s، قراءة 15s؛ رأس `Accept: application/json`.
- الترويسات: مع مفتاح تطبيق → `X-App-Token` + (إن وُجد توكن) `X-Session-Token`؛ بدونه → `Authorization: Bearer <token>` (L519-523).
- كشف HTML (رد نصّي يبدأ بـ `<` أو `content-type text/html`) → `SERVER_HTML` (L534).
- فشل تحليل JSON: نجاح 2xx → `BAD_JSON`؛ وإلا → `parseServerError` من `ApiError.kt:15` (regex يستخرج `code`/`message` حتى من JSON مقطوع).
- الظرف الخطأ: خادم مستقل `{"error":"…"}` مقابل بوابة `{"error":{"code","message"}}` (L543-547)، و`serverCode` يُقبل فقط لو كان ضمن `KNOWN_ERROR_CODES` (`ApiError.kt:4`: `missing_app_token`, `invalid_app_token`, `app_token_invalid`, `missing_token`, `invalid_token`, `unauthorized`, `forbidden`, `legacy_endpoint`).
- فشل I/O → `NETWORK_ERROR`، وإغلاق الاتصال في `finally`.

### 3.4 حالة التطابق مع Flutter (تدقيق فعلي 2026-12-25)

العبارة القديمة «مطابَق حرفياً» كانت غير صحيحة. الموجود فعلاً هو **نقل جزئي للعقد**، وليس كل `Api.kt`:

| العنصر | حالة Flutter الفعلية |
|---|---|
| `normalizeBase` | مطابقة وظيفية أساسية: إزالة `/api` و`/api/v1` من النهاية وتكرار الإزالة؛ لا يوجد اختلاف معروف في الحالات العادية. |
| `validBase` | **فجوة:** `api_client.dart` يقبل `http://` أيضاً في الإصدارات، بينما الأصل يقبل HTTP فقط في `BuildConfig.DEBUG`. يجب حسم ذلك قبل اعتبار الأمان مطابقاً. |
| `AuthApi` | login/register/forgot/logout موجودان بالمسارات والترويسات الأساسية. `refreshToken` موجود في Flutter، وأُضيف له endpoint حقيقي `POST /api/auth.php?action=refresh` في الخادم مع اختبار دوران التوكن. |
| `ApiClient` | ناقل عام لـ`Dio` مع `gateway` والترويسات وظروف JSON الأساسية؛ لا يحتوي كل دوال `Api.kt` عالية المستوى (`sync`, forum, shop, rewards, raids, vault, devices, content, learning, diagnostics, health). |
| أخطاء JSON | يعالج JSON سليم وظرفي `error` القديم/الكائن؛ لا يعيد `parseServerError` regex للJSON المقطوع كما في الأصل. |
| `health()` | غير موجود كدالة مكافئة في `ApiClient` الحالي. |

لذلك لا تُستخدم عبارة «مطابقة حرفية» في تقرير التسليم. المطلوب لاستكمال العقد هو إما نقل الدوال الناقصة أو توثيق أن Flutter يستخدم الخادم المستقل فقط مع subset الحالي.

---

## 4) `core/security/*` — 5 ملفات، 344 سطر

| الملف | الأسطر | الدور | التفاصيل المؤكَّدة |
|---|---|---|---|
| `BackupCrypto.kt` | 67 | نسخ احتياطية مشفّرة `.ydbackup` | صيغة الملف: `YDB1` + طول ملح 1 + ملح 16 + IV 12 + نص مشفّر (الثوابت L20-25)؛ PBKDF2WithHmacSHA256 **120 ألف تكرار** + AES-GCM 256/128 (L23-25)؛ `seal` L27، `open` L44 ترجع `null` عند تلف أو خطأ كلمة المرور؛ محمولة بين الأجهزة بالكلمة وحدها (لا مفتاح جهاز) |
| `BiometricAuth.kt` | 59 | بيومترية النظام | `MainExecutor` L13، `available` L24 (`BIOMETRIC_STRONG or BIOMETRIC_WEAK`)، `prompt` L29 (زر سلبي → `onFail`) |
| `PasswordTools.kt` | 120 | مولّد/مقوّي كلمات مرور + CSV | `generate` L21: أحجام 8-64، بلا محارف ملتبسة (`l`/`1`/`O`…)، يضمن حرف/رقم/رمز، خلط نهائي؛ `strength` L35: درجة 0-5؛ `parseCsv` L46: يفهم رؤوس Google (`login_password`/`login_uri`…) وبدون رأس؛ `csv` L69: تصدير `name,url,username,password` مع اقتباس مزدوج |
| `Totp.kt` | 48 | تطبيق مصادقة ثنائية | HMAC-SHA1 بخطوات 30 ثانية، `code` L7 (تأطير 8 بايت للعدّاد)، `secondsLeft` L23، `normalize` L26 (Base32) |
| `VaultCrypto.kt` | 50 | تشفير ملاحظات الخزنة | مفتاح AndroidKeyStore باسم `y-dimension-vault` L14، AES/GCM/NoPadding، IV مُسبَق للنص Base64 (L18-33)، إنشاء تلقائي للمفتاح L36 |

**نحو Flutter (حالة التدقيق):** `flutter_secure_storage` موجود ومستخدَم للجلسة والبيانات الحساسة. لكن `BackupCrypto` و`PasswordTools` و`Totp` و`VaultCrypto` و`BiometricAuth` **لم تُنقل بعد** كتنفيذ Dart مكافئ؛ لا توجد حزمة `local_auth` في `pubspec.yaml` حالياً. بقاء هذه الفجوات مذكوراً صراحةً في `MIGRATION-STATUS.md`.

---

## 5) مخطط `Store.kt` الكامل — 3538 سطر، 154 حقل حالة + 283 دالة

### 5.1 حقول الحالة (كلها `by mutableStateOf`، 151 عاماً بين L76-L348 + 3 خاصة)

| السطر | الحقل | القيمة الافتراضية | المجموعة |
|---|---|---|---|
| 76 | `onboarded` | `false` | **بوابة التوجيه** |
| 78-86 | `points` `xp` `energy` `energyTankBonus` `energyUpdatedAt` | 0 / 0 / `config.energyMax` / 0 / 0 | اقتصاد الطاقة والنقاط |
| 88-106 | `tasks` `ledger` `debts` `workouts` `journal` `water` `prayers` `prayerLate` `prayerCity` `prayerLat` `prayerLng` `sleep` | قوائم فارغة / «صنعاء» / 15.3694 / 44.1910 | البيانات اليومية |
| 108-113 | `sleepSenseActive` `sleepSenseStartedAt` `sleepSenseMovements` `sleepSenseInterruptions` `sleepSenseNoisePercent` `sleepBedtimeLock` | false/0… | استشعار النوم |
| 114-125 | `workoutGoal` `booksView` `toolsPinned` `workoutGender` `workoutFreeMin` `workoutReminderHour` `workoutStrainDays` `workoutRestUntil` `sleepBedtimeHour` `sleepUnlockUntil` `sleepWakePresses` `sleepSenseHistory` | «»/«medium»/[]/«male»/30/17/0/0/22/0/0/[] | إعدادات التمارين والنوم |
| 127-131 | `learn` `learningPlans` `books` | [] | التعلّم والمكتبة |
| 133-157 | `profileName`…`joinedAt` (15 حقل: الاسم/العمر/الهدف/الفريق/الجنس/تاريخ الميلاد الثلاثي/الجنسية/الطول/الوزن/صورة المسار/تاريخ الانضمام) | «»/0 | الملف الشخصي |
| 159-170 | `wallets` `notifications` `notificationCaptureEnabled` `usageStatusEnabled` `morningSummaryEnabled` `waterReminderEnabled` `waterReminderEvery` | [] / false / false(pref) / true(pref) / true(pref) / 90(pref) | المحافظ + تفضيلات الجهاز |
| 172-174 | `budgetCarry` `budgetRolloverMonth` | {} / «» | ترحيل الميزانيات |
| 176-186 | `notificationCapturePackages` `notificationCleanupEnabled` `notificationCleanupPackages` `notificationCleanupKeepPackages` `favoriteNotificationIds` `notificationRules` | مجموعات/قوائم فارغة | قواعد الإشعارات |
| 188 | `vault` | [] | الخزنة |
| 190-202 | `blockedApps` `blockedInternalFeatures` `usageLimits` `blockerOn` `blockStart` `blockEnd` `blockedDomains` | {} / {} / [] / false / 22*60 / 6*60 / [] | الحجب |
| 204-209 | `serverUrl` `authToken` `appToken` | `config.apiBase` / «» / `config.appToken` | **بوابة التوجيه (الشبكة)** |
| 211 | `deviceUid` (خاص) | «» | معرّف الجهاز للبوابة |
| 212-224 | `accountId` `accountName` `accountEmail` `localAccountName` `localAccountEmail` `localAccountHash` `localAccountSalt` | 0 / «»… | الحساب الحالي + حساب محلي (PBKDF2) |
| 227-243 | `hiddenApps` `hiddenRoutes` `routeOrder` `mainTabOrder` `privacyMode` `setupDismissed` `taskArchive` `auditLog` `mood` | فارغة / false / false / [] / [] / «all» | الإخفاء والخصوصية والتدقيق |
| 250-256 | `gitToken` `gitOwner` `gitRepo` `gitProjects` | «» / «yswef» / «yousuf-toolkit-app» / [] | Git |
| 258-262 | `savedAccounts` `activeAccountKey` `developerRole` | [] / «» / «» | **مبدّل الحسابات** |
| 264-278 | `accent` `avatar` `premium` `licenseCode` `ownedBackgrounds` `ownedStickerPacks` `ownedThemes` `coachSeen` `ownedEmojiPacks` | «violet»/0/false/**«»**/… | المظهر + **بوابة الترخيص** |
| 280-295 | `journalAskWhy`…`journalLastSync` (14 حقل إعدادات يوميات + نغمات) | mostly false/«app»/0 | إعدادات اليوميات والإشعارات |
| 297-316 | `lockEnabled` `lockType` `hidePattern` `lockSecretHash` `lockSalt` `biometricEnabled` `lockSetupPending` `lockEpoch` | false/«pin»/false/«»/«»/false/false/0 | **قفل التطبيق (PIN/نمط/بيومترية)** |
| 318 | `rightsAccepted` | `false` | **بوابة التوجيه (الحقوق)** |
| 320-330 | `campaigns` `accounts` `accountDevices` `accountRelations` `screenshots` `linkedNotes` | [] | الحملات وعلاقات الحسابات |
| 332-334 | `extras` `habits` | [] | السجلات الإضافية + العادات |
| 336-341 | `taskShowDone` `taskSort` `moneyScopeAll` `waterGoalMlOverride` `weekStart` `use24h` | true/«due»/true/0/«sat»/true | تفضيلات العرض |
| 342-348 | `shields` `frozenDay` `starterSeeded` `smsSeen` | 0/«»/false/{} | دروع اليوم + التهيئة + SMS المُعالَج |
| 350-351 | `faithDays` `sleepDays` (خاصان) | {} | أيام الإيمان/النوم المكتملة |

بوابة التوجيه الرباعية في الأصل: `rightsAccepted` (L318) → `authToken`/`onboarded` (L206/L76) → `licenseCode` (L270) → المقدمة — المطابقة لـ `NavGraph.kt:119-127`.

### 5.2 مجموعات الدوال (283 دالة — أهمها بأسطر موثّقة)

- **الحسابات/الجلسة:** `saveAccount` L872، `logout` L883، `createLocalAccount` L905، `verifyLocalAccount` L920، `attachAccount` L956، `loginOffline` L1017، `switchAccount(key, allowOffline)` L1025، `removeSavedAccount` L1059، `deleteLocalAccount` L1073.
- **الشبكة:** `saveServerUrl` L857، `saveAppToken` L866.
- **الحجب:** `setBlocker` L732، `setBlockWindow` L737، `isBlockingNow` L761، `shouldBlockPackage` L792، `shouldBlockDomain` L804، نوافذ الدقائق L830.
- **المال:** `addWallet` L533، `adjustWalletForCurrency` L545، `normalizeCurrency` L561، `deleteWallet` L573، `deposit` L579، `withdraw` L585، `addLedger` L1486، `updateLedger` L1142، `importMoneyCsv` L1283، `importSmsDetailed` L1319.
- **المهام/العادات:** `addTask` L1351، `toggleTask` L1409، `restoreTask` L1443، `postponeTask` L1449، `deleteTask` L1456، `addHabit` L1385، `checkHabit` L1391، `deleteHabit` L1404.
- **الصلاة/النوم/الماء:** `prayersToday` L433، `prayerWindowStart/End` L2027/L2015، `savePrayerLate` L2062، قسم «استشعار جودة النوم» L2115+ و`quality` L2156، `waterToday` L431 وهدف الماء L1982.
- **الاقتصاد:** `energyMax` L489، `refillEnergyTick` L492، `grantPoints` L507، `spendPoints` L511، `buyEnergyPack` L518، `buyShield` L1357.
- **النسخ الاحتياطي والترخيص:** `backupText` L1262، `restoreBackup` L1264، `devSnapshot` L927، `devRestore` L929، `saveLicense` L1255.
- **الأمان:** `hashPassword` L1203 (PBKDF2)، `logAudit` L1138، و**إزالة توكن Git القديم المخزَّن نصياً**: تعليق L1158 + `takeLegacyToken` L1165 + `clearLegacyGitToken` L1185.
- **التعلم:** `importLearningPlan` L1897.
- **الاستمرارية:** `save()` الخاص L2781 (كل تعديل يستدعيه).

---

## 6) اختبارات Kotlin — `app/src/test/kotlin` (12 ملفاً، 1164 سطر، 70 اختباراً) + `app/src/androidTest/kotlin` (6 ملفات، 704 سطر، 21 اختباراً)

### 6.1 اختبارات الوحدة (unit)

| الملف | الأسطر | الاختبارات | ما تغطيه (أسماء فعلية) |
|---|---|---|---|
| `core/device/DailyNetworkUsageTest.kt` | 62 | 4 | جمع الاتجاهين منذ منتصف الليل بتوقيت صنعاء؛ الناقص ليس صفراً؛ نافذة يومية عبر DST؛ منع طفح `Long.MAX_VALUE` |
| `core/device/WalletTxParserTest.kt` | 184 | 10 | تحويل وارد/صادر بالطرفية والرصيد؛ مشتريات؛ إشعار مجمّع بعمليتين؛ **مفتاح تكرار موحّد SMS/إشعار**؛ تحويل بين حسابين بعملتين؛ تجاهل إشعار أجنبي؛ تطبيع الأرقام العربية؛ صيغة «جب» الفعلية؛ حدود كلمات المصدر القصير |
| `core/net/ApiBaseTest.kt` | 21 | 2 | `normalizeBase` يزيل `/api` و`/api/v1` ولا يمسّ مسارات أخرى |
| `core/net/ApiErrorTest.kt` | 46 | 5 | JSON سليم عربي؛ JSON مقطوع؛ ظرف `error` القديم؛ فارغ/HTML → `HTTP <code>`؛ `code` غير معروف لا يُعتمد |
| `domain/PrayerTimesTest.kt` | 54 | 4 | ترتيب الصلوات؛ الظهر قرب الظهير؛ الفجر بين الفجر والشروق؛ خطوط العرض القصوى لا تنهار |
| `domain/model/MoneyMathTest.kt` | 45 | 3 | قبول مبالغ عربية/مرفوض «NaN/-5/1e999»؛ تحويل بوحدات العملة؛ ميزانية الفئة تشمل نفقات الشهر/العملة فقط |
| `feature/journal/MyDiaryImporterTest.kt` | 111 | 7 | 4 مدخلات بالأقدم أولاً؛ فصل العنوان؛ سطر سؤال بلا عنوان؛ مدخل بعنوان فقط؛ `at` = بداية اليوم؛ نص عادي → فارغ |
| `feature/workouts/ExerciseAnimationTest.kt` | 121 | 5 | مطابقة 11 تمريناً بمصادر الرسوم؛ التجهيز؛ 10 أنماط حركة؛ **كل 37 تمريناً مخططاً + كل 876 تمريناً في الأصل ليس له روتين عام** (873 بمصادر/3 بلا) |
| `core/git/engine/ChangePlannerTest.kt` | 112 | 10 | (4 فئات) خطة لكل ملف؛ استثناء المتعارضات؛ 4 حالات مزامنة؛ هياكل diff؛ روابط GitHub فقط |
| `core/git/engine/DiffParserTest.kt` | 101 | 6 | (فئتان) تحليل hunk/عدّ أسطر/ثنائي/إعادة تسمية؛ **رفض zip-slip** ومسارات مطلقة + حساسية `.env`/`config.php`/`.git/config` |
| `core/git/engine/GitReposTest.kt` | 103 | 6 | (فئتان) الإزالة لا تمسّ الملفات؛ دورة حفظ/لمس؛ **التوكن يذهب للتخزين الآمن فقط ولا يظهر في الكتالوج/`toString()`**؛ حذف الحساب يمحو سره؛ هجرة توكن قديم تتكرر بلا ضرر |
| `core/git/packageformat/PackageFormatTest.kt` | 204 | 8 | حزمة خفيفة بلا صور/حساس؛ صور حقيقية؛ دورة manifest+checksums؛ رفض تغيّر hash؛ عدم حذف placeholders؛ **رفض zip-slip عند الفك**؛ مجموعات المسارات؛ تعرّف الحساس |

### 6.2 اختبارات الجهاز (androidTest)

| الملف | الأسطر | الاختبارات | التغطية |
|---|---|---|---|
| `data/local/StoreRegressionTest.kt` | 241 | 9 | **أهم ملف اختبارات:** عزل بيانات الحسابات عبر التبديل/الخروج/الإعادة؛ استعادة نسخة لا تستبدل بيانات الدخول؛ عزل نفس الهوية على خادمين؛ ترحيل مفاتيح قديمة؛ ضيف/مطوّر لا يستورد توكن آخر؛ إرجاع المهام المتكررة؛ توقّف الماء عند الهدف بلا NaN؛ الدفع المتكرر مرة واحدة بعملته |
| `core/device/UsageStatusNotifierTest.kt` | 158 | 3 | الإشعار يعرض الإجمالي الكامل ووسم الناقص؛ الاستعادة بعد الحذف شرط التفعيل؛ قراءة `NetworkStats` الحقيقية عبر shell |
| `core/git/GitBookNavigationTest.kt` | 110 | 4 | توكنات مشفّرة في Preferences وليس نصاً؛ الكتالوج بلا توكن؛ مصنع افتراضي بلا محرك يبقى للقراءة فقط؛ روابط المستودعات تنجو من الإزالة |
| `core/net/ApiIsolationTest.kt` | 62 | 1 | فحوص `health` تستعمل مفتاحها الخاص دون تغيير الحساب النشط |
| `feature/learn/LearningWebViewTest.kt` | 71 | 1 | محتوى تفاعلي بتخزين مؤقت بلا شبكة/ملفات |
| `feature/learn/LearningZipImporterTest.kt` | 62 | 3 | استيراد خطة ورفض أسماء مكررة؛ رفض عدد/حجم مفرط؛ رفض المدخلات قبل التخصيص غير المحدود |

**ملاحظة للخطوة 2:** هذه الاختبارات هي مواصفات السلوك القابلة لإعادة الاستخدام في `test/domain/` بفلاتر (خاصة `WalletTxParserTest` و`StoreRegressionTest` و`MoneyMathTest` و`MyDiaryImporterTest`) — تُعاد بقيم فعلية مقارَنة لا باختبارات تمرّ دائماً.

---

## 7) `AndroidManifest.xml` (مرجع مساند — 26 صلاحية)

- صلاحيات الجهاز المستخدمة في هذه المجموعة: `PACKAGE_USAGE_STATS` (L6)، `READ_SMS` (L7)، `MANAGE_EXTERNAL_STORAGE` (L13)، `POST_NOTIFICATIONS` (L14)، `SCHEDULE_EXACT_ALARM`/`USE_EXACT_ALARM` (L17-18)، `QUERY_ALL_PACKAGES` (L19)، `RECEIVE_BOOT_COMPLETED` (L15)، `ACCESS_NOTIFICATION_POLICY` (L16)، `FOREGROUND_SERVICE`/`_HEALTH` (L28-29).
- مكوّنات `core/device` المسجّلة: `ReminderReceiver`، `MorningSummaryReceiver`، `WaterGapReceiver`، `PrayerMissedReceiver`، `BlockingAccessibilityService`، `UsageStatusDismissedReceiver`، `UsageStatusDayReceiver`، `UsageStatusSystemReceiver`، `UsageStatusJobService`، `NotificationCollectorService`، `BlockedFeatureActivity` (+ `core.sleep.SleepSenseService` و`core.shorts.ShortsAccessibilityService` خارج نطاق هذا الجرد).

---

## ملاحظات عامة على هذه المجموعة (المجموعة 4)

1. **حدود واضحة:** `core/device` و`feature/{blocker,firewall,cleaner}` Android-bound بالكامل (لا شيء منها يُنقل كملف إلى Flutter)؛ المُنقل الوحيد النقي هو منطق القواعد المجرّد (نافذة الحجب، قواعد المحفظة، نماذج الشبكة).
2. **عقد الشبكة هو العقد الوحيد الملزم للخطوة 4:** أي endpoint جديد للوحة التحكم يخدم `Api.kt`/`auth_api.dart` كما هو (وضعان: مفتاح ربط ↔ `/api/v1`، بدونه ↔ `/api/*.php`)، و`normalizeBase` يزيل `/api(/v1)?` لا غير.
3. **مخطط `Store.kt` هو مصدر الحقيقة لطبقة Data:** 154 حقل حالة (الجدول أعلاه) و283 دالة؛ بوابة التوجيه الرباعية مكوّنة من أربعة حقول موجودة فعلاً: `rightsAccepted` L318 → `authToken` L206 + `onboarded` L76 → `licenseCode` L270.
4. **أمان موثّق في الأصل:** لا كلمات مرور نصية (PBKDF2 عبر `hashPassword` L1203)؛ ترحيل توكن Git القديم من النص L1158-1185؛ تشفير `.ydbackup` وVault وLocal-share كلها AES-GCM؛ تنظيف مسارات الحذف بـ `canonicalPath` (CleanerScan L152+).
5. **ثغرات/ملاحظات محوّلة إلى الخطوة 4:** لا يظهر في هذا الجزء (Kotlin) أي مشكلة أمان جديدة؛ مشكلات SQL injection/XSS/كلمات مرور نصية إن وُجدت فهي في PHP خلف `02-application-control-panel` — تُفحص وتُوثَّق هناك.
6. **غير مؤكَّد:** تفاصيل داخل `feature/device/DeviceScreen.kt` (971 سطر) غير المقروءة كاملاً؛ عدد حقول `Store` المُسلَّمة عبر `snapshot()` غير مفحوص (يُفحص عند بناء طبقة Data)؛ توافق سلوك `Store.switchAccount` مع مبدّل الحسابات في Flutter يحتاج قراءة L1025-1058 بالكامل عند تنفيذ الخطوة 2.
