<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->

# حالة التسليم — Y- Dimensions

## الحالة الحالية للفرع النشط — تدقيق نقل هيكل المستودع
- الفرع: `arena/8cdb6309-yousuf-toolkit-app`، مبني على `ba5fe9538e740d17752bbb8b908ca7fac47e6544`. هذه دفعة مراجعة غير مُصدرة؛ لم يُنشأ tag ولم يُنشر شيء إلى استضافة حيّة.
- مصادر Android والخادم/لوحة التطبيق والموقع والوثائق والإعدادات المشتركة وأدوات التطوير أصبحت في أقسامها `01`–`07`؛ مساحة `08-upload-staging/` للمرفقات ومرايا التوزيع فقط. عُدّلت مسارات workflows والمولّدات والتوثيق، وصُحّحت رسالة `pu` وعلامات `.nomedia` الـ37 في شجرة الموقع إلى مسارات `site-root` الجديدة.
- حزمة لوحة الأم الرسمية ومرايا staging والموقع صالحة ومتطابقة؛ SHA-256 المشترك `52a2e05f5624c89cd5ae5c37b2c584dcece74520a65c14372c3ee8b5c4ad1a4a`. CI يتحقق من الترحيلات 008 و009 ضمن الحزمة.
- الفحوص الناجحة: اختبارات بيانات الخطة 8/8؛ اختبارات ترقيم الإصدار 10/10؛ فاحص خريطة اللوحة 25 مصدراً؛ اختبار صفحة الخطة 42/42؛ فحوص JavaScript/Python/Bash/YAML؛ `git diff --check` واختبار ZIP.
- تعذر تأكيد بناء/اختبارات Android واختبارات PHP لأن Java/JDK وPHP غير متاحين في البيئة؛ لا يوجد تأكيد CI لهذه الدفعة.
- إعداد Android هو `0.29.6/2906` على beta، لكن حالة النشر غير محسومة: تواريخ GitHub المعادة (2026-12-16 و2026-12-18) ووقت `HEAD` المحلي تتجاوز تاريخ المراجعة 2026-12-11. التفاصيل في `05-websites-and-documentation/docs/dev/RELEASE_VERSIONING.md`؛ لا تغيّر النسخة أو تنشئ tag قبل حسم التعارض.

## v0.30.0 — نظام ثيمات التجربة (المرحلة 1 من تجديد الواجهات) (2026-12-16)
- **حُذف**: core/design/Skin.kt (enum Accent + accentOf + gradient) + core/design/ThemeCatalog.kt (ThemeSpec/ThemeStyle catalog القديم). **ThemeStyle بقي** كأسلوب أشكال داخلي (heroCorner/groupCorner).
- **جديد**: `core/design/experience/ExperienceTheme.kt` (NavMode{BOTTOM_BAR,SIDE_RAIL,DROPDOWN,DASHBOARD} + ThemeTints + ThemeCharacter + ExperienceTheme + LocalExperience) + `ExperienceCatalog.kt` (8 ثيمات كاملة + migrateKey للترحيل).
- **Theme.kt**: lightSchemeFor/darkSchemeFor ← ThemeTints؛ AppTheme(accent=key) ← ExperienceCatalog.of(migrateKey(accent)). نقطة الاستدعاء لم تتغير (MainActivity/LauncherActivity).
- **core/shell/AppShell.kt**: ShellBottomBar (مؤشر spring + تضخّم أيقونة + label متحرك) + ShellSideRailOverlay (عمود يمين 84dp) + ShellDropdownBar + ShellDashboardOverlay (شبكة 2×2).
- **HomeScreen**: topBar (AppHeader + شريط منسدل/لوحة حسب الثيم) + bottomBar (الشريط السفلي فقط) + محتوى بحشوة end=84dp + القائمة الجانبية overlay. 4 تبويبات (today/tasks/money/tools) كما هي.
- **الاستهلاك**: SkinScreen (مُعاد بناؤه بالكامل) + ShopScreen ThemeShopSection + AccountTab (دوائر التجارب). Store: accent يُرحَّل عند التحميل.
- **المرحلة 2+**: شخصيات/مجسمات مولَّدة لكل ثيم + مطابقة الشاشات + لغة + Lottie.

## v0.29.4 — الأذان والنغمات والدخول الأوفلاين (2026-12-15)
- **res/raw/adhan_01..12.m4a** (محمد المرهبي، من assts/adhan — متجاهَل في git): +38MB للـAPK (طلب المستخدم).
- **core/device/ToneResolver.kt**: resolve(context, value) — ""/"app"/"device"=افتراضي، "raw:adhan_N"=مدمج، غيره=Uri من الجهاز. label() للعرض.
- **ReminderReceiver**: kind extra (adhan/alarm/ring/else) → notifTonePrayer/Alarm/Ring → ToneResolver → قناة "y-dimension-adhan"/"y-dimension-reminders" **تُحذف وتُعاد** قبل النشر (النظام يختم صوت القناة عند أول إنشاء). Alarms.schedule(+kind) + PrayerNotifier kind="adhan".
- **Store**: notifTone* حرة (أي قيمة) + SavedAccount(+passHash/passSalt) + attachAccount(+password) يخزّن البصمة + loginOffline(email,password) + switchAccount(+allowOffline). AuthGateScreen submit(): loginOffline أولاً لغير mode.
- **SettingsScreen**: toneRow = عنوان + الاسم الحالي (ToneResolver.label) + «تغيير» → AlertDialog (افتراضي/12 تسجيلاً للأذان/منتقي الجهاز RingtoneManager.ACTION_RINGTONE_PICKER).
- **05-websites-and-documentation/project-plan-hub/prompts.html**: 4 برومتسات (copy blocks) بنظام 20 نموذجاً مرقماً + اختيار بالأرقام + نسخة جديدة بالمختارين أولاً حتى «اكتفي» → PNG شفاف. مربوطة من index.html.
- **ملاحظة**: «الاستخدام/التبويبات» — بانتظار تحديد المستخدم للتبويبات المحددة ذات المشاكل لمطابقة معاينات الخطة.

## v0.29.3 — المتجر والإرشاد والويدجتات الحيّة (2026-12-15)
- **ShopScreen**: + ThemeShopSection (قبل فحص الدخول — يعمل أوفلاين): بطاقات ThemeCatalog.all مع spec.preview(dark)، «تطبيق» (saveSkin) للحر/المملوك، «500◆ شراء» (buyJournalAsset("theme", key, 500)) ثم تطبيق.
- **Store**: + ownedThemes/coachSeen (stringSet) + ownsTheme(key) (ملكي أو licenseCode) + markCoachSeen(key) + buyJournalAsset يدعم "theme".
- **core/design/CoachMark.kt**: CoachMarkOnce(key,title,text) = Dialog تعتيم + بطاقة + «فهمت» → markCoachSeen. مدمج في TasksScreen/MoneyScreen/WaterScreen/JournalScreen (نصوص من strings كاملة ar/en).
- **ويدجتات حيّة**: WidgetLayout.TILE_LIVE + live="phrase"|"tasks" → WidgetViews.tileLive() (عبارة dayOfYear%7 من R.array.daily_motivation؛ عدد tasks من state.json). PhraseWidget + TasksTodayWidget + Manifest (يعيدان استخدام widget_info_tile.xml).
- WidgetUpdater يجدد الحيّة + المركّب أيضاً.

## v0.29.2 — دفعة الكتب والويدجت المركّب (2026-12-15)
- **MagicBooks.kt**: MagicBookCard شفاف بالثيم (surfaceVariant + tint بشفافية) + إيموجي بدل drawBookSymbol في البطاقة.
- **ToolsTab.kt**: سحب وإفلات للكتب (detectDragGesturesAfterLongPress + moveRoute بعتبة 48dp) — الأسهم باقية كخيار.
- **ويدجت «اليوم»**: WidgetLayout.TODAY + WidgetViews.today() يقرأ state.json مباشرة (points/water[day]/extras الشهر) بأمان — «—» عند غياب أي حقل (بلا بيانات وهمية). widget_today.xml + widget_info_today.xml + preview + TodayWidget + Manifest.
- **WidgetUpdater.refreshAll(context)**: بث APPWIDGET_UPDATE لكل المزوّدين — يُستدعى بعد addLedger/addWater/toggleTask.
- **SettingsScreen**: بطاقة «حالة النظام» (versionName + حجم state.json).
- **الدرس**: write_text يُفرغ الملف حتى لو فشل الترميز — بعد أي خطأ كتابة: `git checkout --` فوراً.

## v0.29.1 — إصلاحات وتحسينات (2026-12-14)
- **MoneyStats.kt**: أُزيل `Modifier.verticalScroll` من عمود التبويب (كان داخل LazyColumn item → انهيار فوري عند فتح المال). **الدرس**: لا تمرير عمودي داخل قوائم كسولة إطلاقاً.
- **widget_info_{grid,tile}.xml**: + previewLayout (نفس التخطيط) + previewImage (@drawable/widget_preview_{grid,tile} رسوم متجهة شبكية/بطاقة).
- **WidgetCatalog.kt**: + `all: List<WidgetSpec>` (20 ويدجت) لقائمة الإعدادات.
- **SettingsScreen.kt**: قسم «الويدجت» (نقاط لونية + عنوان + وصف لكل ويدجت).
- **build_data.py/ideas_data.py** (الموقع): مراجعة ثانية (حذف Q33-Q39 + AI01/02/04/06، إضافة Q46-Q49 + AI07-AI10 + 10 أفكار = 310). test_wild_page 15/15.
- **فكرة آلية**: سكربت فحص يمنع التمرير المتداخل قبل كل PR (مضاف للبنك).

## v0.28.7 — التراخيص والحقوق (2026-12-14) — نهاية طابور الدفعات
- **feature/legal/LicensesScreen.kt** (جديد): ترخيص التطبيق + notices للمصادر المفتوحة (Kotlin/Jetpack/Material/JUnit) + حقوق المستخدم + توقيع المطوّر.
- **Routes.LICENSES** + NavGraph composable + Settings SearchEntry (بجانب rights_title).
- strings ×6 licenses_*.
- **اكتمل الطابور**: المال ✔ النوم ✔ الخزنة ✔ التمارين ✔ جدار الحماية ✔ الأدوات ✔ الإحصاءات ✔ الصحة ✔ الإعدادات ✔ التراخيص ✔ — المتبقي = backlog (widgets/rules/recipes/FCM...) ومتطلبات R01–R36 غير المغلقة.

## v0.28.6 — الصحة: الوزن والتغذية المربوطة (2026-12-14)
- **CareContent.kt**: WeightCard (kind "weight": title=كغ، detail=ملاحظة، addExtra 5-arg) + في NutritionCard قسم «خطط الوجبات والمنتجات» (kind mealplan/product من المال: planKcal من detail.substringBefore('|')، التكلفة من amount).
- **LifeScreen.kt**: `item { WeightCard() }` بعد NutritionCard.
- **MoneyTools.kt**: خطط الوجبات kind "meal"→**"mealplan"** (لتفادي التعارض مع سجل الوجبات اليومي meal amount=kcal في CareContent).
- strings ×7 care_weight_*/care_plans_*.

## v0.28.5 — الإحصاءات الشاملة (2026-12-14)
- **StatsTab.kt**: بطاقة «صورة شاملة» (sleep avg 7d, workouts week, journal total, prayers week من store.prayers + prayerLate, habits size+streak sum, tasks done/total, energy/energyMax/xp) + بطاقة «استخراج التقرير» (share ACTION_SEND + CreateDocument text/plain + application/pdf) + `statsReportLines(store)` عام (يُستخدم في التقرير).
- **SettingsScreen.kt**: فلتر `isAdmin` (accountEmail == config.developerEmail) يخفي settings_tests + settings_replay_intro عن غير المطوّر.
- strings ×14 (stats_all_*, stats_report_*, stats_sleep_avg...).

## v0.28.4 — تبويب الأدوات (2026-12-14)
- **Store.kt**: booksView (large/medium/list) + updateBooksView؛ toolsPinned List<String> + addToolPin/removeToolPin/moveToolPin (JSON مصفوفة).
- **ToolsTab.kt**: أعمدة الشبكة Fixed(2/3/1) حسب viewMode؛ شريط FilterChips (كبير/متوسط/قائمة/ترتيب)؛ أسهم ↑↓ فوق الكتب في وضع الترتيب (moveRoute)؛ «أدواتي» = availableTools (12 أداة) + toolsPinned + حوار إضافة + أسهم/حذف + ضغطة مطولة تفعّل الترتيب.
- **Books.kt**: حُذف RAIDS؛ REWARDS نُقل لقسم «المزيد».
- **حذف كامل للغارات**: feature/raids/ (RaidsScreen) + Routes.RAIDS + composable + MoodPresets×2.
- **ملاحظة**: قائمة الأمنيات (wish) أداة مالية ضمن مواصفة المال — لم تُحذف (لا يوجد مدخل wishlist في تبويب الأدوات أصلاً).

## لوحة الأم + مرجع الكتب (2026-12-14)
- **files/admin/modules/books/module.php** (جديد): وحدة مخصصة (view+actions، بلا crud_module لأن edit_extra لا يعمل عند الإنشاء) — جدول books_catalog + رفع PDF بفحص MIME حقيقي إلى assets/uploads/ (مسطح + اسم عشوائي) + حذف الملفات بعد_delete + widgets/badge. سجلت في core/team.php ($content).
- **ملفات الرفع المنظمة**: مشروع «مكتبتي» في `08-upload-staging/05-websites-and-documentation/library-system/`؛ مصدر موقع الملف الشخصي ولوحة الأم وبياناتها في `03-profile-site-mother-panel/site-root/`؛ ملفات الكتب والمراجع الواردة في `08-upload-staging/05-websites-and-documentation/books/` و`references/`. مرفقات Android/iPhone ولوحة التطبيق والحاسوب (Windows/Linux/macOS) لها أقسام منفصلة تحت `08-upload-staging/`، بينما مصادر البناء الفعلية بقيت في أقسامها بجذر المستودع.
- **سكربتات إنجليزية**: `07-development-tools/scripts/pu`, `pu.bat`, `08-upload-staging/done`, `done.bat` — كل النصوص Terminal-safe (Termux يحذف العربي).
- **files/docs/DEPLOY-UPDATE.md**: نشر آمن = استبدال الكود وحفظ config.php + data/ + uploads/.
- main أعيد بناؤه (purge التاريخ الأمني نُفِّذ) = commit واحد ad9d628 — الدمج مع origin/main يتطلب --allow-unrelated-histories من الفروع القديمة.

## v0.28.2 — جدار الحماية (2026-12-14)
- **FirewallScreen.kt** (كان 11 سطر stub → كامل): تبويب استخدام (AppUsage.today + bar + تفاصيل 7 أيام عبر AppUsage.detail) + بطاقة ساعة الذروة (توزيع minutes على الساعات بين firstUseAt..lastUseAt) + تبويب حظر (setBlocker/toggleBlockedApp/addBlockedDomain/removeBlockedDomain + نافذة blockStart..blockEnd).
- **Store.kt**: addBlockedDomain/removeBlockedDomain (normalizeDomain موجودة داخل Store).
- strings ×17 firewall_*.

## v0.28.1 — التمارين (2026-12-14)
- **WorkoutPlans.kt**: PlanMeta(goal/gender/benefits/muscles) + workoutPlanMeta×7 + planForDay(دوّر حسب dayOfYear/هدف/جنس) + workoutPlanMarkdown() + aiReviewPrompt().
- **WorkoutsScreen.kt**: تبويبان (اليوم/الخطة)؛ استبيان AlertDialog (goal 3/جنس/وقت) → saveWorkoutIntake؛ بطاقة تمرين اليوم (rest phase عند workoutRestUntil)؛ خطة 30 يوماً + تصدير MD + مراجعة عبر ACTION_SEND chooser.
- **Store.kt**: workoutGoal/Gender/FreeMin/ReminderHour/StrainDays/RestUntil + saveWorkoutIntake + markWorkoutDone (5 متتالية → راحة يومين) + JSON.
- strings ×22 workout_*.

## v0.27.7 — النوم والخزنة (2026-12-14)
- **Store.kt**: sleepBedtimeLock/sleepBedtimeHour/sleepUnlockUntil/sleepWakePresses + pressWake() (5 ضغطات → 8س، أقل → 10د) + vaultFirstDeleteWarned/vaultSyncCode + updateXxx + JSON.
- **SleepScreen.kt**: بطاقتا «وضع الهاتف» + «قفل النوم والاستيقاظ» (Switch + FilterChip ساعات + Button استيقاظ + عداد ضغطات).
- **MediaVaultScreen.kt**: بطاقة مزامنة الرموز (Switch vaultSyncCode) + زر طلب الاسترداد (mailto Intent على developerEmail) + تحذير أول حذف (AlertDialog يؤكد مرة واحدة ثم يتذكر).
- strings ×18 (confirm, sleep_placement_*, sleep_bedtime_*, sleep_wake_*, sleep_unlock_active, vault_sync_code*, vault_recovery_*, vault_delete_warn_*).

## v0.27.6 — بقايا المال (2026-12-14)
- **MoneyStats.kt**: chip "custom" + DatePickerDialog (android.app!) من/إلى + فلترة `it.at in customFrom..customTo`.
- **MoneyScreen.kt**: بطاقة رصيد المحافظ (moneyScopeAll → مجموع الكل، وإلا الافتراضية) + أزرار أدوات budget/product/meal/units.
- **MoneyTools.kt**: RecurringTool اتجاه `detail="days|in/out"`؛ AddItemDialog kinds budget/product/meal؛ أداة BudgetTool (kind "budget": detail=فئة، amount=حد، صرف الشهر من ledger)؛ ProductsTool (kind "product": amount=سعر، detail=سعرات)؛ MealsTool (kind "meal": detail="kcal|مكونات")؛ UnitsTool محلي (m/ft/km/mi، kg/lb، °C/°F).
- strings ×17 (money_period_custom, money_wallet_balance, moneypro_budget_spent/category موجودان مسبقاً، products/calories/price/meals/meal_cost/meal_items/units*/direction/dir_in/dir_out).

## v0.27.5 — الإعدادات المتبقية (إشعارات + حساب) — 2026-12-14
- **SettingsScreen.kt**: حُذف قسم الأدوات (SearchEntry×6 + render block)؛ قسم «الإشعارات والتنبيهات» (notifPersistent + toneRow×3 تطبيق/جهاز عبر V3Chip(label,...))؛ قسم «الحساب والاشتراك» (accountName/Email + premium chip + switch→Routes.AUTH + logout()→AUTH).
- **Store.kt**: notifPersistent/NotifTonePrayer/Alarm/Ring (app|device) + updateNotifXxx + JSON.
- **NavGraph.kt**: startDestination أضيف `store.licenseCode.isNotBlank() -> Routes.HOME` (تخطي المقدمة للمشترك).
- **تحذير**: عند حذف عناصر قائمة Kotlin انتبه لانتهاء العنصر الأخير بـ `}` وليس `},` — سبب خلل أقواس هذه الدفعة.
- **strings** ×15 ar/en (settings_notif_*, settings_tone_*, settings_account_*, settings_sub_*, settings_switch_account*, settings_logout*).

## النسخة الحالية في المصدر

- إعداد تطبيق Android الحالي في `01-mobile-app/Android/Y-Dimensions/build-config.json`: `0.29.6`، `versionCode 2906`، قناة `beta`. حالة النشر غير محسومة بسبب تعارض تواريخ GitHub مع تاريخ المراجعة؛ لا تستنتجها من رقم المصدر، وراجع `05-websites-and-documentation/docs/dev/RELEASE_VERSIONING.md` قبل أي إعلان أو tag.
- دفعة 2026-12-11 (انظر CHANGELOG): شاشة يوم مركّزة (تنفيذ/سحب حذف-تأجيل/بحث/ماذا اليوم)، بحث إعدادات + وضع مبتدئ/محترف + ترتيب تبويبات + خصوصية، ثيمات تغيّر أشكال الواجهات، ميزانية الشهر في رأس المال + تحرير كامل للحركات + سجل نشاط (audit)، شاشة إنجازات، AuthGate مبسّط، دمج سجل الإشعارات كتبويب وتحويل Routes.DEVICE لمدخل حقيقي، Feedback (صوت+اهتزاز) لكل حفظ، App Shortcuts، أرشفة المهام المكتملة، R8 مفعّل، خلفيات أنمي مولّدة، وتحديث موقع الخطة (94 شاشة، R30–R36، Q25–Q30، 8 اقتراحات من الإجابات).
- دفعة 2026-12-11 (ج٢) — 0.26.1: الملخص الصباحي 8ص (مهام+ماء+أولوية) وتذكير الماء كل 3 ساعات (MorningSummary.kt + مفتاحان في الإعدادات)، ميزانيات الظرف بترحيل تلقائي للرصيد شهرياً (budgetCarry/budgetRolloverMonth في Store)، بطاقة الطوارئ (EmergencyScreen من مجموعة الصحة)، شريط اكتمال الملف في الإعدادات، مشاركة الإنجازات.
- دفعة 2026-12-11 (ج٣) — 0.26.2: نسخ احتياطي مشفّر `.ydbackup` (BackupCrypto: PBKDF2+AES-GCM، محمول بين الأجهزة) مع استعادة من إدارة البيانات، تقرير شهر PDF (MonthlyReport.kt في الإحصاءات)، pu.bat/done.bat + README لتشغيل pu/done على Windows. ملاحظة: Pages غير مفعّل في إعدادات المستودع — يدوياً Settings→Pages→GitHub Actions.
- دفعة 2026-12-12 — 0.26.3: الهيدر الموحّد AppHeader (XP/مستوى، حيوية +20/نصف ساعة، نقاط ◆ + شراء، PRO/FREE، متجر) + PointsShop (باقات/دفع حقيقي/طاقة/خزان) + بطاقة المؤشرات (دوائر جوانب الحياة + كلمة يومية) + حاسبة العمر الكاملة (AgeCalculatorScreen) + التسجيل بثلاث خطوات (صورة/جنس/ميلاد/جنسية تلقائية/جسم/هدف/تفعيل) + Store (profilePhotoPath وحقول موسّعة + اقتصاد الطاقة). موقع الخطة: Q01–Q24 محذوفة، Q31–Q45 جديدة، R37–R39، ui-map 95 شاشة. المتبقي من ملاحظات الواجهات (R38): الدخول ثلاثي الأبعاد، المهام (بومودورو/ايزنهاور/تقويم/عادات)، دمج MoneyPro/TasksPro، الماء بالتر، الإعدادات، المذكرات، الصلاة (منسية/متأخرة/أذان)، التمارين، النوم، الجدار، الخزنة.
- دفعة 2026-12-13 — 0.26.5: الدخول ثلاثي الأبعاد (مربعات أيقونات دخول/جديد/تبديل + قفل رمز/بصمة للحسابات + دعم بالركن)، QuickAdd زر X، الإعدادات: حذف الألوان والحركة (كاملة دائماً) + زر اللغة بجانب الداكن. مطلوب من المستخدم: إعادة رفع أرشيف «public html» (نسخة الموقع) عبر pu — لم يصل للمستودع.
- دفعة 2026-12-14 — 0.26.6: TasksPro مدمجة ومحذوفة (قائمة ⋮: كل المهام/تقويم الشهر بنقاط/العادات المخصصة/بومودورو مرفوع الحالة/أيزنهاور/تحديد متعدد/إعدادات المهام) + فلترة تصنيف+تاريخ مخصص + Store taskShowDone/taskSort. المتبقي: MoneyPro دمج، الماء بالتر، بقية الإعدادات (إشعارات/تقارير/أسبوع)، الصلاة (منسية/متأخرة/أذان)، المذكرات (إحصاءات/إعدادات/تصدير)، التمارين، النوم، الخزنة، الجدار.
- دفعة 2026-12-14 — 0.26.7: MoneyPro مدمجة ومحذوفة (تبويبا إحصاءات/إدارة + بطاقتان دائريتان للقلب + فلترة فترات + أدوات: أمنيات/متكرر/ادخار/عملات/تحويل + إعدادات نطاق الأرصدة). ملاحظة CI: فشل jose4j = انقطاع مستودع مؤقت (أعد التشغيل)، وخطأ setXxx/Platform-clash متكرر = استخدم دائماً updateXxx.
- دفعة 2026-12-14 — 0.26.8: الماء بالتر (وحدة مل داخلياً/لتر ظاهراً) + حاويات أساسية ومخصصة + هدف تلقائي من العمر/الجنس بحد أدنى 1000 مل + تذكيرات بفترة متفاوتة 30/60/90/120. المتبقي: بقية الإعدادات (إشعارات/تقارير/أسبوع/12-24)، الصلاة (منسية/متأخرة/أذان)، المذكرات، التمارين، النوم، الخزنة، الجدار، أهداف المال/الأسعار/الوجبات.
- دفعة 2026-12-14 — 0.27.4: المذكرات (قائمة بإيموجي/تاريخ/عنوان/مقتطف + إحصاءات: عدّاد/مشاركة صورة/تنوير/قوالب/أعمدة مزاج/استقرار/أفضل يوم/نار-ثلج/إنجازات + إعدادات: سؤال لماذا/قفل/ذكريات/مزاج افتراضي/تذكير نسخ + تصدير TXT مجاني وPDF/باقة كاملة للمشتركين). المتبقي: التمارين، النوم، الخزنة، الجدار، أهداف المال/الأسعار/الوجبات، عارض الكتب، سحب/ترتيب الأدوات.
- دفعة 2026-12-14 — 0.27.3: الصلاة كاملة (نوافذ وقتية: فجر→شروق/ظهر→عصر/عصر→مغرب/مغرب→عشاء/عشاء→فجر الغد؛ فائت تلقائي؛ late-entry: متأخرة بعذر/مؤجلة/فاتت؛ PrayerTimes فلكي 18°/17° + اختبارات؛ أذان + إشعار صامت يفتح faith_late؛ مدن يدوية+إحداثيات). نسخة الموقع وصلت في `ملفات-مؤقتة-للرفع/03-profile-site-mother-panel/site-root/` (PHP «لوحة أم»+موقع yswef): حُذف config.php + data/backups من git (مستودع عام!) — المستخدم يجب أن يدوّر كلمة مرور MySQL وsecret ويطبّق done لتطهير التاريخ.
- دفعة 2026-12-14 — 0.26.9: الإعدادات: بداية الأسبوع (تقويم المهام فعلياً) + 24 ساعة (المنبهات فعلياً) + قسم التقارير والتصدير. ملاحظة: & في strings.xml يجب أن يكون &amp;.
- فرع `dev` مدموج بالكامل في `main` (كان سلفاً) — لا يُبنى عليه منفصلاً.
- حزمة اللوحة: `05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip`، وتُولّد من المصدر وتُرفق مع APK في سير الإصدار بعد التحقق.
- اللوحة التنفيذية 18 قسماً متجاوباً، مع بحث ومعاينة محلية منفصلة للقراءة فقط. فحص المتصفح المحلي يغطي العرض والتفاعل والعزل؛ الاختبارات في `.github/workflows/server-validation.yml` تغطي كذلك MySQL والحزمة بعد البناء.
- تتضمن التغييرات تحسين التراجع وتكرار المهام والمؤقت والمال متعدد العملات والماء والنوم وبحث المذكرات والكتب، وفصل الحسابات حسب هوية المستخدم والخادم. توجد اختبارات وحدات واختبارات Android مخصصة، ونتائجها هي المرجع للحكم على الالتزام المحدد.
- مواقع التعلم المنشورة تفاعلية داخل إطار معزول؛ تقدم الصفحة مؤقت ويُسجّل الإتمام داخل التطبيق. أعد نشر الخطط القديمة لتفعيل العزل. استيراد ZIP محدود الحجم والعدد؛ الروابط الخارجية في معاينة Android تُفتح عند اختيارها في المتصفح.
- ملخص الإشعارات يقرأ إحصاءات الجهاز من منتصف الليل عبر `queryDetailsForDevice` (مسح buckets — قراءة أدق تطابق GlassWire) على واي فاي والجوال، مع fallback للملخص. حركة VPN مستبعدة لمنع ازدواج العدّ. لا تُعرض ملاحظة إحصاءات Android في الإشعار؛ التوسيع أسطر مفيدة فقط. فعّله بإذني الوصول للإشعارات وبيانات الاستخدام، وأوقفه من الإعداد نفسه.
- إشعارات المحافظ (جيب/جب...) تُحلَّل تلقائياً وتُسجَّل كحركات مالية حتى خارج قائمة الالتقاط المحدَّدة؛ مطابقة الأسماء القصيرة تتم بحدود كلمات. وضع النوم (SleepSenseService) foreground بنوع health يقيس الحركة/المقاطعات/الضجيج ويمنح درجة جودة 0-100. الثيمات 15 (5 مجانية + 10 تُفعَّل بالترخيص).
- Android 14 وما بعده يسمح بسحب إشعارات مستمرة؛ يحاول التطبيق استعادة هذا الملخص عند سحبه وبعد إعادة التشغيل أو التحديث، لكنه لا يستطيع تجاوز حظر الإشعارات أو الإيقاف القسري للنظام. تأكد من السلوك على الأجهزة الفعلية.

## الخادم والنشر

- اتبع `05-websites-and-documentation/docs/mother-panel/UPLOAD_TO_MOTHER_PANEL.md`: استخرج الحزمة داخل المجلد المخصص للوحة الأم، لا في جذر موقع قائم، وأكمل `config/config.php` و`base_url` باستخدام قيم الاستضافة الحقيقية.
- قاعدة واحدة وجدول `users` موحد؛ لا تُستورد `001_init.sql` كما هي على قاعدة لوحة أم موجودة. راجع توافق الجداول ثم طبّق الترحيلات المطلوبة حتى `008_money_currencies.sql` بعد أخذ نسخة احتياطية. هذا الترحيل يحفظ عملة وملاحظة ومصدر السجل المالي.
- `YD_PANEL_PREVIEW=1` للمعاينة المحلية المعزولة فقط، وليس للإنتاج. اللوحة الفعلية تحتاج رمز مشرف قوياً وHTTPS، وتغلق عند غياب الرمز. تُحدَّث إعدادات الأمان بعد تغييرها عبر إبطال OPcache للملف؛ إذا منعت الاستضافة `opcache_invalidate` فأعد تشغيل PHP workers بعد تدوير الرموز.
- التوقيع: يجب مطابقة شهادة APK ومعرّف الحزمة ورقم البناء مع آخر APK رسمي قبل النشر. عند غياب أسرار التوقيع يستخدم Gradle مفتاح اختبار عاماً موجوداً في المستودع؛ ليس مفتاح إنتاج سرياً، ويجب التصريح بذلك إذا استُخدم.

## التحقق والقيود

- `02-application-control-panel/Y-Dimensions/tests/panel_security_test.php` واختبار Chromium `02-application-control-panel/Y-Dimensions/tests/panel_browser_test.cjs` واختبار تكامل MySQL `02-application-control-panel/Y-Dimensions/tests/panel_integration_test.py`، مع بناء الحزمة والتحقق من محتوياتها، في `.github/workflows/server-validation.yml`.
- `testDebugUnitTest` و`assembleRelease` وتجميع اختبارات Android، إلى جانب اختبارات على محاكي API 34، في سير Android. راجع نتيجة كل تشغيل؛ النجاح في التزام سابق لا يغطي التعديلات اللاحقة.
- لا يغني المحاكي عن اختبار جهاز فعلي: الإشعارات، الأذونات، البصمة، الصوت، الإصدارات المثبتة والانتقال بين الحسابات تحتاج فحصاً يدوياً. كما يلزم اختبار نشر الحزمة على الاستضافة الحقيقية وقاعدة لوحة الأم قبل اعتبارها مفعّلة هناك.
- إعدادات الإنتاج وأسرارها وبيانات مستخدمي الاستضافة ليست ضمن الحزمة أو المستودع. النسخ الاحتياطي قبل التحديث والترحيل ضروري.

<!-- توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com -->
