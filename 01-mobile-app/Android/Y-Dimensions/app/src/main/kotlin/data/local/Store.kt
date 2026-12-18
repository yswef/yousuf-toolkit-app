// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package data.local

import android.content.Context
import android.util.Base64
import android.util.Log
import android.util.Patterns
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import core.config.AppConfig
import core.net.Api
import core.security.VaultCrypto
import domain.model.AccountDevice
import domain.model.AccountDraft
import domain.model.AccountItem
import domain.model.AccountRelation
import domain.model.AuditEntry
import domain.model.Book
import domain.model.Campaign
import domain.model.Debt
import domain.model.ExtraRecord
import domain.model.Habit
import domain.model.JournalEntry
import domain.model.LinkedNote
import domain.model.LearnItem
import domain.model.LearningLesson
import domain.model.LearningPlan
import domain.model.LearningPlanDraft
import domain.model.Ledger
import domain.model.NotifEntry
import domain.model.NotificationRule
import domain.model.Priority
import domain.model.ScreenshotItem
import domain.model.SleepLog
import domain.model.SleepSenseRecord
import domain.model.SmsMoney
import domain.model.Task
import domain.model.VaultNote
import domain.model.Wallet
import domain.model.Workout
import domain.model.UsageLimitRule
import domain.PrayerTimes
import domain.model.prayerKeys
import org.json.JSONArray
import org.json.JSONObject
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec
import java.io.File
import java.io.FileOutputStream
import java.security.SecureRandom
import java.nio.file.AtomicMoveNotSupportedException
import java.nio.file.Files
import java.nio.file.StandardCopyOption
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.util.concurrent.Executors

val LocalStore = staticCompositionLocalOf<Store> { error("Store is not provided") }

class Store(context: Context) {
    val config = AppConfig.load(context)

    private val file = File(context.applicationContext.filesDir, "state.json")
    private val accountsFile = File(context.applicationContext.filesDir, "accounts.json")
    // This notification describes the device, not an account. Keep its opt-in
    // independently of account switches, logout, and imported account backups.
    private val devicePreferences = context.applicationContext.getSharedPreferences("device_settings", Context.MODE_PRIVATE)
    private val io = Executors.newSingleThreadExecutor()
    private var seq = 1L
    private var energyDay = LocalDate.now().toString()

    var onboarded by mutableStateOf(false)
        private set
    var points by mutableStateOf(0)
        private set
    var xp by mutableStateOf(0)
        private set
    var energy by mutableStateOf(config.energyMax)
        private set
    var energyTankBonus by mutableStateOf(0)
        private set
    var energyUpdatedAt by mutableStateOf(0L)
        private set
    var tasks by mutableStateOf<List<Task>>(emptyList())
        private set
    var ledger by mutableStateOf<List<Ledger>>(emptyList())
        private set
    var debts by mutableStateOf<List<Debt>>(emptyList())
        private set
    var workouts by mutableStateOf<List<Workout>>(emptyList())
        private set
    var journal by mutableStateOf<List<JournalEntry>>(emptyList())
        private set
    var water by mutableStateOf<Map<String, Int>>(emptyMap())
        private set
    var prayers by mutableStateOf<Map<String, Set<String>>>(emptyMap())
    var prayerLate by mutableStateOf<Map<String, Map<String, List<String>>>>(emptyMap())
    var prayerCity by mutableStateOf("صنعاء")
    var prayerLat by mutableStateOf(15.3694)
    var prayerLng by mutableStateOf(44.1910)
        private set
    var sleep by mutableStateOf<List<SleepLog>>(emptyList())
        private set
    var sleepSenseActive by mutableStateOf(false)
    var sleepSenseStartedAt by mutableStateOf(0L)
    var sleepSenseMovements by mutableStateOf(0)
    var sleepSenseInterruptions by mutableStateOf(0)
    var sleepSenseNoisePercent by mutableStateOf(0)
    var sleepBedtimeLock by mutableStateOf(false)
    var workoutGoal by mutableStateOf("")
    var booksView by mutableStateOf("medium")
    var toolsPinned by mutableStateOf<List<String>>(emptyList())
    var workoutGender by mutableStateOf("male")
    var workoutFreeMin by mutableStateOf(30)
    var workoutReminderHour by mutableStateOf(17)
    var workoutStrainDays by mutableStateOf(0)
    var workoutRestUntil by mutableStateOf(0L)
    var sleepBedtimeHour by mutableStateOf(22)
    var sleepUnlockUntil by mutableStateOf(0L)
    var sleepWakePresses by mutableStateOf(0)
    var sleepSenseHistory by mutableStateOf<List<SleepSenseRecord>>(emptyList())
        private set
    var learn by mutableStateOf<List<LearnItem>>(emptyList())
        private set
    var learningPlans by mutableStateOf<List<LearningPlan>>(emptyList())
        private set
    var books by mutableStateOf<List<Book>>(emptyList())
        private set
    var profileName by mutableStateOf("")
        private set
    var profileAge by mutableStateOf(0)
        private set
    var profileGoal by mutableStateOf("")
        private set
    var profileTeam by mutableStateOf("")
        private set
    var profileGender by mutableStateOf("")
        private set
    var profileBirthDay by mutableStateOf(0)
        private set
    var profileBirthMonth by mutableStateOf(0)
        private set
    var profileBirthYear by mutableStateOf(0)
        private set
    var profileNationality by mutableStateOf("")
        private set
    var profileHeight by mutableStateOf(0)
        private set
    var profileWeight by mutableStateOf(0)
        private set
    var profilePhotoPath by mutableStateOf("")
        private set
    var joinedAt by mutableStateOf(0L)
        private set
    var wallets by mutableStateOf<List<Wallet>>(emptyList())
        private set
    var notifications by mutableStateOf<List<NotifEntry>>(emptyList())
        private set
    var notificationCaptureEnabled by mutableStateOf(false)
        private set
    var usageStatusEnabled by mutableStateOf(devicePreferences.getBoolean("usageStatusEnabled", false))
        private set
    var morningSummaryEnabled by mutableStateOf(devicePreferences.getBoolean("morningSummaryEnabled", true))
        private set
    var waterReminderEnabled by mutableStateOf(devicePreferences.getBoolean("waterReminderEnabled", true))
    var waterReminderEvery by mutableStateOf(devicePreferences.getInt("waterReminderEvery", 90))
        private set
    var budgetCarry by mutableStateOf<Map<String, Double>>(emptyMap())
        private set
    var budgetRolloverMonth by mutableStateOf("")
        private set
    var notificationCapturePackages by mutableStateOf<Set<String>>(emptySet())
        private set
    var notificationCleanupEnabled by mutableStateOf(false)
        private set
    var notificationCleanupPackages by mutableStateOf<Set<String>>(emptySet())
        private set
    var notificationCleanupKeepPackages by mutableStateOf<Set<String>>(emptySet())
        private set
    var favoriteNotificationIds by mutableStateOf<Set<Long>>(emptySet())
        private set
    var notificationRules by mutableStateOf<List<NotificationRule>>(emptyList())
        private set
    var vault by mutableStateOf<List<VaultNote>>(emptyList())
        private set
    var blockedApps by mutableStateOf<Set<String>>(emptySet())
        private set
    var blockedInternalFeatures by mutableStateOf<Set<String>>(emptySet())
        private set
    var usageLimits by mutableStateOf<List<UsageLimitRule>>(emptyList())
        private set
    var blockerOn by mutableStateOf(false)
        private set
    var blockStart by mutableStateOf(22 * 60)
        private set
    var blockEnd by mutableStateOf(6 * 60)
        private set
    var blockedDomains by mutableStateOf<List<String>>(emptyList())
        private set
    var serverUrl by mutableStateOf(config.apiBase)
        private set
    var authToken by mutableStateOf("")
        private set
    /** مفتاح ربط التطبيق من اللوحة الأم (X-App-Token). فارغ = خادم التطبيق المستقل. */
    var appToken by mutableStateOf(config.appToken)
        private set
    private var deviceUid by mutableStateOf("")
    var accountId by mutableStateOf(0L)
        private set
    var accountName by mutableStateOf("")
        private set
    var accountEmail by mutableStateOf("")
        private set
    var localAccountName by mutableStateOf("")
        private set
    var localAccountEmail by mutableStateOf("")
        private set
    var localAccountHash by mutableStateOf("")
        private set
    var localAccountSalt by mutableStateOf("")
        private set
    val hasLocalAccount: Boolean get() = localAccountEmail.isNotBlank()
    var hiddenApps by mutableStateOf<Set<String>>(emptySet())
        private set
    var hiddenRoutes by mutableStateOf<Set<String>>(emptySet())
        private set
    var routeOrder by mutableStateOf<List<String>>(emptyList())
        private set
    var mainTabOrder by mutableStateOf<List<String>>(emptyList())
        private set
    var privacyMode by mutableStateOf(false)
        private set
    var setupDismissed by mutableStateOf(false)
        private set
    var taskArchive by mutableStateOf<List<Task>>(emptyList())
        private set
    var auditLog by mutableStateOf<List<AuditEntry>>(emptyList())
        private set
    var mood by mutableStateOf("all")
        private set
    /**
     * Legacy GitHub token left in old snapshots. It is never read by the Git
     * book (which uses the Keystore-backed store) and is erased by
     * [clearLegacyGitToken] after migration. Kept only so old saves can be read.
     */
    var gitToken by mutableStateOf("")
        private set
    var gitOwner by mutableStateOf("yswef")
        private set
    var gitRepo by mutableStateOf("yousuf-toolkit-app")
        private set
    var gitProjects by mutableStateOf<List<String>>(emptyList())
        private set
    var savedAccounts by mutableStateOf<List<SavedAccount>>(emptyList())
        private set
    var activeAccountKey by mutableStateOf("")
        private set
    var developerRole by mutableStateOf("")
        private set
    var accent by mutableStateOf("violet")
        private set
    var avatar by mutableStateOf(0)
        private set
    var premium by mutableStateOf(false)
        private set
    var licenseCode by mutableStateOf("")
        private set
    var ownedBackgrounds by mutableStateOf(setOf("cream", "sky"))
        private set
    var ownedStickerPacks by mutableStateOf(setOf("free-1", "free-2"))
    var ownedThemes by mutableStateOf(setOf<String>())
    var coachSeen by mutableStateOf(setOf<String>())
        private set
    var ownedEmojiPacks by mutableStateOf(setOf("free-1", "free-2"))
        private set
    var journalAskWhy by mutableStateOf(false)
    var journalLock by mutableStateOf(false)
    var journalBackupEvery by mutableStateOf(0)
    var journalDefaultMood by mutableStateOf("😊")
    var journalMemories by mutableStateOf(true)
    var journalNoWatermark by mutableStateOf(false)

    var notifPersistent by mutableStateOf(false)
    var vaultFirstDeleteWarned by mutableStateOf(false)
    var vaultSyncCode by mutableStateOf(false)
    var notifTonePrayer by mutableStateOf("app")
    var notifToneAlarm by mutableStateOf("app")
    var notifToneRing by mutableStateOf("app")
    var journalAutoSync by mutableStateOf(false)
        private set
    var journalLastSync by mutableStateOf(0L)
        private set
    var lockEnabled by mutableStateOf(false)
        private set
    var lockType by mutableStateOf("pin")
        private set
    var hidePattern by mutableStateOf(false)
        private set

    fun saveHidePattern(value: Boolean) {
        hidePattern = value
        save()
    }
    var lockSecretHash by mutableStateOf("")
        private set
    var lockSalt by mutableStateOf("")
        private set
    var biometricEnabled by mutableStateOf(false)
        private set
    var lockSetupPending by mutableStateOf(false)
        private set
    var lockEpoch by mutableStateOf(0)
        private set
    var rightsAccepted by mutableStateOf(false)
        private set
    var campaigns by mutableStateOf<List<Campaign>>(emptyList())
        private set
    var accounts by mutableStateOf<List<AccountItem>>(emptyList())
        private set
    var accountDevices by mutableStateOf<List<AccountDevice>>(emptyList())
        private set
    var accountRelations by mutableStateOf<List<AccountRelation>>(emptyList())
        private set
    var screenshots by mutableStateOf<List<ScreenshotItem>>(emptyList())
        private set
    var linkedNotes by mutableStateOf<List<LinkedNote>>(emptyList())
        private set
    var extras by mutableStateOf<List<ExtraRecord>>(emptyList())
        private set
    var habits by mutableStateOf<List<Habit>>(emptyList())
        private set
    var taskShowDone by mutableStateOf(true)
    var taskSort by mutableStateOf("due")
    var moneyScopeAll by mutableStateOf(true)
    var waterGoalMlOverride by mutableStateOf(0)
    var weekStart by mutableStateOf("sat")
    var use24h by mutableStateOf(true)
    var shields by mutableStateOf(0)
        private set
    var frozenDay by mutableStateOf("")
        private set
    var starterSeeded by mutableStateOf(false)
        private set
    var smsSeen by mutableStateOf<Set<String>>(emptySet())
        private set
    private var faithDays by mutableStateOf<Set<String>>(emptySet())
    private var sleepDays by mutableStateOf<Set<String>>(emptySet())

    init {
        readAccounts()
        val active = savedAccounts.firstOrNull { it.key == activeAccountKey }
        if (active == null) {
            activeAccountKey = ""
            read()
        } else {
            val saved = runCatching { JSONObject(active.state) }.getOrNull()
            val disk = runCatching { if (file.isFile) JSONObject(file.readText()) else null }.getOrNull()
            val diskMatches = disk != null && stateMatchesAccount(disk, active)
            val savedMatches = saved != null && stateMatchesAccount(saved, active)
            val selected = when {
                diskMatches && (!savedMatches || file.lastModified() > accountsFile.lastModified()) -> disk
                savedMatches -> saved
                else -> null
            }
            if (selected == null || (!selected.has("points") && !selected.has("tasks")) || !read(selected)) {
                preserveCorrupt()
                activeAccountKey = ""
                read(blankAccountState())
                writeAccounts(savedAccounts)
            }
        }
        if (!devicePreferences.contains("usageStatusEnabled")) {
            // The first read above migrates the active account's legacy setting once.
            devicePreferences.edit().putBoolean("usageStatusEnabled", usageStatusEnabled).apply()
        }
        if (deviceUid.isBlank()) {
            deviceUid = "android-" + java.util.UUID.randomUUID().toString()
            save()
        }
        Api.appToken = appToken
        Api.deviceUid = deviceUid
        ensureDefaultWallet()
        ensureDay(false)
    }

    val today: String
        get() = LocalDate.now().toString()

    val level: Int
        get() = if (config.xpPerLevel <= 0) 1 else xp / config.xpPerLevel + 1

    val faithDaysCount: Int get() = faithDays.size

    val levelProgress: Float
        get() = if (config.xpPerLevel <= 0) 0f else (xp % config.xpPerLevel) / config.xpPerLevel.toFloat()

    val rankKey: String
        get() {
            val ranks = config.ranks.ifEmpty { listOf("novice" to 1) }
            return ranks.lastOrNull { level >= it.second }?.first ?: ranks.first().first
        }

    val nextRank: Pair<String, Int>?
        get() = config.ranks.firstOrNull { level < it.second }

    val rankProgress: Float
        get() {
            val ranks = config.ranks.ifEmpty { listOf("novice" to 1) }
            val next = ranks.firstOrNull { level < it.second } ?: return 1f
            val previous = ranks.lastOrNull { level >= it.second }?.second ?: 1
            val span = (next.second - previous).coerceAtLeast(1)
            return ((level - previous) / span.toFloat()).coerceIn(0f, 1f)
        }

    val balance: Double
        get() = ledger.filter { it.currency == "YER" }.sumOf { if (it.income) it.amount else -it.amount }

    val hasProfile: Boolean
        get() = profileName.isNotBlank()

    val openTasks: Int
        get() = tasks.count { !it.done }

    val learnedMinutes: Int
        get() = learn.sumOf { it.minutes }

    fun waterToday(): Int = water[today] ?: 0

    fun prayersToday(): Set<String> = prayers[today] ?: emptySet()

    fun faithFullDays(): Int = prayers.count { it.value.size >= prayerKeys.size }

    fun sleepToday(): Double = sleep.filter { dayOf(it.at) == today }.sumOf { it.hours }

    fun start() {
        onboarded = true
        save()
    }

    fun saveProfile(name: String, age: Int, goal: String, team: String) {
        if (name.isBlank()) return
        profileName = name.trim()
        profileAge = age
        profileGoal = goal
        profileTeam = team
        if (joinedAt == 0L) joinedAt = System.currentTimeMillis()
        onboarded = true
        save()
    }

    fun saveProfileDetails(
        gender: String, birthDay: Int, birthMonth: Int, birthYear: Int,
        nationality: String, height: Int, weight: Int
    ) {
        profileGender = gender
        profileBirthDay = birthDay
        profileBirthMonth = birthMonth
        profileBirthYear = birthYear
        profileNationality = nationality
        profileHeight = height
        profileWeight = weight
        if (birthYear > 0) {
            val birth = java.time.LocalDate.of(birthYear, birthMonth.coerceIn(1, 12), birthDay.coerceIn(1, 31))
            val today = LocalDate.now()
            var age = today.year - birth.year
            if (today.monthValue < birth.monthValue || (today.monthValue == birth.monthValue && today.dayOfMonth < birth.dayOfMonth)) age--
            if (age in 0..120) profileAge = age
        }
        if (joinedAt == 0L) joinedAt = System.currentTimeMillis()
        save()
    }

    fun saveProfilePhoto(path: String) {
        profilePhotoPath = path
        save()
    }

    fun rest() {
        ensureDay()
        energy = (energy + config.restGain).coerceAtMost(energyMax())
        save()
    }

    /** أقصى طاقة = الأساس + الترقيات المشتراة لخزان الحيوية. */
    fun energyMax(): Int = config.energyMax + energyTankBonus

    /** تعبئة تلقائية: +20 حيوية كل 30 دقيقة حتى السعة القصوى. */
    fun refillEnergyTick() {
        val now = System.currentTimeMillis()
        if (energyUpdatedAt == 0L) {
            energyUpdatedAt = now
            return
        }
        val steps = (now - energyUpdatedAt) / 1_800_000L
        if (steps > 0) {
            val before = energy
            energy = (energy + steps.toInt() * 20).coerceAtMost(energyMax())
            energyUpdatedAt += steps * 1_800_000L
            if (energy != before) save()
        }
    }

    fun grantPoints(value: Int) {
        if (value > 0) addPoints(value)
    }

    fun spendPoints(value: Int): Boolean {
        if (value <= 0 || points < value) return false
        takePoints(value)
        return true
    }

    /** تعبئة كاملة بالنقاط. */
    fun buyEnergyPack(): Boolean {
        if (!spendPoints(50)) return false
        energy = energyMax()
        save()
        return true
    }

    /** توسعة خزان الحيوية الدائمة +10 مقابل نقاط. */
    fun upgradeEnergyTank(): Boolean {
        if (!spendPoints(300)) return false
        energyTankBonus += 10
        save()
        return true
    }

    fun addWallet(name: String, initial: Double = 0.0, currency: String = "YER") {
        if (name.isBlank() || !initial.isFinite() || initial < 0.0) return
        wallets = wallets + Wallet(nextId(), name.trim(), initial, normalizeCurrency(currency))
        save()
    }

    private fun ensureDefaultWallet() {
        if (wallets.any { it.name == DEFAULT_WALLET }) return
        wallets = listOf(Wallet(nextId(), DEFAULT_WALLET, balance, "YER")) + wallets
        save()
    }

    private fun adjustWalletForCurrency(currency: String, delta: Double) {
        val code = normalizeCurrency(currency)
        var target = wallets.firstOrNull { it.currency == code }
        if (target == null && code == "YER") {
            ensureDefaultWallet()
            target = wallets.firstOrNull { it.name == DEFAULT_WALLET }
        }
        if (target == null) {
            val name = if (code == "SAR") "محفظة الريال السعودي" else "محفظة الريال اليمني"
            target = Wallet(nextId(), name, 0.0, code)
            wallets = wallets + target
        }
        val targetId = target.id
        wallets = wallets.map { if (it.id == targetId) it.copy(balance = it.balance + delta) else it }
    }

    private fun normalizeCurrency(currency: String): String = when (currency.trim().uppercase()) {
        "SAR", "ر.س", "ريال سعودي", "السعودي" -> "SAR"
        else -> "YER"
    }

    private fun currencyFromWalletName(name: String): String {
        val value = name.lowercase()
        return if (value.contains("سعود") || value.contains("saudi") || value.contains("sar") || value.contains("ر.س")) "SAR" else "YER"
    }

    fun isDefaultWallet(wallet: Wallet) = wallet.name == DEFAULT_WALLET

    fun deleteWallet(id: Long) {
        if (wallets.any { it.id == id && it.name == DEFAULT_WALLET }) return
        wallets = wallets.filterNot { it.id == id }
        save()
    }

    fun deposit(id: Long, amount: Double) {
        if (!amount.isFinite() || amount <= 0.0 || wallets.any { it.id == id && !(it.balance + amount).isFinite() }) return
        wallets = wallets.map { if (it.id == id) it.copy(balance = it.balance + amount) else it }
        save()
    }

    fun withdraw(id: Long, amount: Double): Boolean {
        if (!amount.isFinite() || amount <= 0.0) return false
        val wallet = wallets.firstOrNull { it.id == id } ?: return false
        if (wallet.balance < amount) return false
        wallets = wallets.map { if (it.id == id) it.copy(balance = it.balance - amount) else it }
        save()
        return true
    }

    fun updateNotificationCaptureEnabled(enabled: Boolean) { notificationCaptureEnabled = enabled; save() }
    fun updateUsageStatusEnabled(enabled: Boolean) {
        usageStatusEnabled = enabled
        devicePreferences.edit().putBoolean("usageStatusEnabled", enabled).apply()
        save()
    }

    fun updateMorningSummaryEnabled(enabled: Boolean) {
        morningSummaryEnabled = enabled
        devicePreferences.edit().putBoolean("morningSummaryEnabled", enabled).apply()
        save()
    }

    fun updateWaterReminderEnabled(enabled: Boolean) {
        waterReminderEnabled = enabled
        devicePreferences.edit().putBoolean("waterReminderEnabled", enabled).apply()
        save()
    }

    fun updateWaterReminderEvery(minutes: Int) {
        waterReminderEvery = minutes.coerceIn(15, 240)
        devicePreferences.edit().putInt("waterReminderEvery", waterReminderEvery).apply()
        save()
    }

    /** ترحيل أرصدة الظروف: عند أول استخدام في شهر جديد يُحتسب متبقي كل ظرف ويُضاف لرصيده. */
    fun applyBudgetRolloverIfNeeded() {
        val month = java.time.YearMonth.now().toString()
        if (budgetRolloverMonth == month) return
        val zone = java.time.ZoneId.systemDefault()
        val start = java.time.YearMonth.now().atDay(1).atStartOfDay(zone).toInstant().toEpochMilli()
        val carry = mutableMapOf<String, Double>()
        for (budget in extras.filter { it.kind == "budget" }) {
            val spent = ledger.asSequence()
                .filter { !it.income && it.category == budget.detail && it.currency == budget.currency && it.at >= start }
                .sumOf { it.amount }
            val key = budget.currency + "|" + budget.detail
            val left = budget.amount + (budgetCarry[key] ?: 0.0) - spent
            carry[key] = left.coerceAtLeast(0.0)
        }
        budgetCarry = carry
        budgetRolloverMonth = month
        save()
    }

    fun toggleNotificationCapturePackage(pkg: String) {
        notificationCapturePackages = if (pkg in notificationCapturePackages) notificationCapturePackages - pkg else notificationCapturePackages + pkg
        save()
    }

    fun updateNotificationCleanupEnabled(enabled: Boolean) { notificationCleanupEnabled = enabled; save() }

    fun toggleNotificationCleanupPackage(pkg: String) {
        notificationCleanupPackages = if (pkg in notificationCleanupPackages) notificationCleanupPackages - pkg else notificationCleanupPackages + pkg
        save()
    }

    fun toggleNotificationCleanupKeepPackage(pkg: String) {
        notificationCleanupKeepPackages = if (pkg in notificationCleanupKeepPackages) notificationCleanupKeepPackages - pkg else notificationCleanupKeepPackages + pkg
        save()
    }

    fun addNotification(pkg: String, title: String, text: String, at: Long = System.currentTimeMillis(), favorite: Boolean = false): NotifEntry? {
        if (title.isBlank() && text.isBlank()) return null
        val row = NotifEntry(nextId(), pkg, title.take(160), text.take(400), at)
        notifications = (listOf(row) + notifications).take(500)
        favoriteNotificationIds = (if (favorite) favoriteNotificationIds + row.id else favoriteNotificationIds).intersect(notifications.map { it.id }.toSet())
        save()
        return row
    }

    fun addNotificationRule(packageName: String, keyword: String, action: String, soundUri: String = "", bypassDnd: Boolean = false) {
        val safeAction = action.takeIf { it in setOf("favorite", "learn", "discard", "keep") } ?: return
        if (keyword.isBlank()) return
        val existing = notificationRules.firstOrNull { it.packageName == packageName && it.keyword.equals(keyword.trim(), true) }
        val rule = NotificationRule(existing?.id ?: nextId(), packageName, keyword.trim().take(100), safeAction, soundUri.take(500), bypassDnd)
        notificationRules = listOf(rule) + notificationRules.filterNot { it.id == rule.id }
        save()
    }

    fun deleteNotificationRule(id: Long) {
        notificationRules = notificationRules.filterNot { it.id == id }
        save()
    }

    fun matchingNotificationRule(pkg: String, title: String, text: String): NotificationRule? {
        val content = "$title $text"
        return notificationRules.firstOrNull { rule ->
            (rule.packageName.isBlank() || rule.packageName == pkg) && content.contains(rule.keyword, ignoreCase = true)
        }
    }

    fun toggleFavoriteNotification(id: Long) {
        favoriteNotificationIds = if (id in favoriteNotificationIds) favoriteNotificationIds - id else favoriteNotificationIds + id
        save()
    }

    fun deleteNotification(id: Long) {
        notifications = notifications.filterNot { it.id == id }
        favoriteNotificationIds = favoriteNotificationIds - id
        save()
    }

    fun clearOldNotifications(days: Int = 30): Int {
        val cutoff = System.currentTimeMillis() - days.coerceAtLeast(1) * 86_400_000L
        val before = notifications.size
        notifications = notifications.filter { it.at >= cutoff || it.id in favoriteNotificationIds }
        favoriteNotificationIds = favoriteNotificationIds.intersect(notifications.map { it.id }.toSet())
        save()
        return before - notifications.size
    }

    fun clearNotifications(keepFavorites: Boolean = false) {
        notifications = if (keepFavorites) notifications.filter { it.id in favoriteNotificationIds } else emptyList()
        favoriteNotificationIds = favoriteNotificationIds.intersect(notifications.map { it.id }.toSet())
        save()
    }

    fun addVault(title: String, body: String): Boolean {
        if (title.isBlank() && body.isBlank()) return false
        val plain = JSONObject().put("t", title).put("b", body).toString()
        val payload = VaultCrypto.encrypt(plain) ?: return false
        vault = listOf(VaultNote(nextId(), payload, System.currentTimeMillis())) + vault
        save()
        return true
    }

    fun deleteVault(id: Long) {
        vault = vault.filterNot { it.id == id }
        save()
    }

    fun vaultText(note: VaultNote): Pair<String, String>? {
        val plain = VaultCrypto.decrypt(note.payload) ?: return null
        val obj = runCatching { JSONObject(plain) }.getOrNull() ?: return null
        return obj.optString("t") to obj.optString("b")
    }

    fun setBlocker(on: Boolean) {
        blockerOn = on
        save()
    }

    fun setBlockWindow(startMinutes: Int, endMinutes: Int) {
        blockStart = startMinutes.coerceIn(0, 1439)
        blockEnd = endMinutes.coerceIn(0, 1439)
        save()
    }

    fun addBlockedDomain(domain: String) {
        val d = normalizeDomain(domain)
        if (d.isBlank() || d in blockedDomains) return
        blockedDomains = blockedDomains + d
        save()
    }

    fun removeBlockedDomain(domain: String) {
        blockedDomains = blockedDomains - domain
        save()
    }

    fun toggleBlockedApp(pkg: String) {
        if (pkg.isBlank()) return
        blockedApps = if (pkg in blockedApps) blockedApps - pkg else blockedApps + pkg
        save()
    }

    fun isBlockingNow(): Boolean {
        if (!blockerOn) return false
        val globalWindow = (blockedApps.isNotEmpty() || blockedDomains.isNotEmpty()) && inMinuteWindow(blockStart, blockEnd)
        val ruleWindow = usageLimits.any { rule ->
            rule.active && when (rule.mode) {
                "always" -> true
                "daily" -> false
                else -> inMinuteWindow(rule.startMinutes, rule.endMinutes)
            }
        }
        return globalWindow || ruleWindow
    }

    fun addUsageLimit(rule: UsageLimitRule) {
        val packages = rule.packages.filter { it.isNotBlank() }.toSet()
        val domains = rule.domains.map(::normalizeDomain).filter { it.isNotBlank() }.toSet()
        if (packages.isEmpty() && domains.isEmpty()) return
        usageLimits = listOf(rule.copy(id = nextId(), name = rule.name.trim().ifBlank { "حد استخدام" }, packages = packages, domains = domains)) + usageLimits
        save()
    }

    fun toggleUsageLimit(id: Long, active: Boolean) {
        usageLimits = usageLimits.map { if (it.id == id) it.copy(active = active) else it }
        save()
    }

    fun deleteUsageLimit(id: Long) {
        usageLimits = usageLimits.filterNot { it.id == id }
        save()
    }

    fun shouldBlockPackage(pkg: String, dailyMinutes: Int = 0): Boolean {
        if (!blockerOn) return false
        if (pkg in blockedApps && inMinuteWindow(blockStart, blockEnd)) return true
        return usageLimits.any { rule ->
            rule.active && pkg in rule.packages && when (rule.mode) {
                "always" -> true
                "daily" -> dailyMinutes >= rule.dailyMinutes
                else -> inMinuteWindow(rule.startMinutes, rule.endMinutes)
            }
        }
    }

    fun shouldBlockDomain(domain: String): Boolean {
        if (!blockerOn) return false
        val candidate = normalizeDomain(domain)
        if (candidate.isBlank()) return false
        if (blockedDomains.any { blocked -> normalizeDomain(blocked).let { candidate == it || candidate.endsWith(".$it") } } && inMinuteWindow(blockStart, blockEnd)) return true
        return usageLimits.any { rule ->
            rule.active && rule.domains.any { candidate == it || candidate.endsWith(".$it") } && when (rule.mode) {
                "always" -> true
                "daily" -> false
                else -> inMinuteWindow(rule.startMinutes, rule.endMinutes)
            }
        }
    }

    fun addBlockedInternalFeature(key: String) {
        if (key.isBlank() || key in blockedInternalFeatures) return
        blockedInternalFeatures = blockedInternalFeatures + key
        save()
    }

    fun removeBlockedInternalFeature(key: String) {
        if (key !in blockedInternalFeatures) return
        blockedInternalFeatures = blockedInternalFeatures - key
        save()
    }

    private fun inMinuteWindow(start: Int, end: Int): Boolean {
        val minute = LocalTime.now().let { it.hour * 60 + it.minute }
        return when {
            start == end -> true
            start < end -> minute in start until end
            else -> minute >= start || minute < end
        }
    }

    private fun normalizeDomain(value: String): String = value.trim().lowercase()
        .removePrefix("https://").removePrefix("http://").substringBefore('/').substringBefore(':').removePrefix("www.")

    fun addDomain(value: String) {
        val domain = value.trim().lowercase()
            .removePrefix("https://")
            .removePrefix("http://")
            .substringBefore('/')
        if (domain.isBlank() || domain in blockedDomains) return
        blockedDomains = blockedDomains + domain
        save()
    }

    fun deleteDomain(value: String) {
        blockedDomains = blockedDomains - value
        save()
    }

    fun saveServerUrl(value: String): Boolean {
        val normalized = Api.normalizeBase(value)
        if (!Api.validBase(normalized)) return false
        if (authToken.isNotBlank() && normalized != Api.normalizeBase(serverUrl)) return false
        serverUrl = normalized
        save()
        return true
    }

    fun saveAppToken(value: String) {
        appToken = value.trim()
        Api.appToken = appToken
        save()
    }

    fun saveAccount(token: String, id: Long, name: String, email: String): Boolean =
        attachAccount(token, id, name, email)

    private fun blankAccountState(): JSONObject = JSONObject()
        .put("points", 0)
        .put("serverUrl", serverUrl)
        .put("appToken", appToken)
        .put("deviceUid", deviceUid)
        .put("rightsAccepted", rightsAccepted)
        .put("energyDay", today)

    fun logout() {
        val now = System.currentTimeMillis()
        val state = JSONObject(snapshot()).put("authToken", "").toString()
        val legacyKey = if (accountId > 0 && accountEmail.isNotBlank()) accountKey(accountId, accountEmail) else ""
        val key = activeAccountKey.ifBlank { legacyKey }
        var list = savedAccounts.map { account ->
            if (account.key == key) account.copy(state = state, token = "", updatedAt = now)
            else account
        }
        if (key.isNotBlank() && list.none { it.key == key } && list.size < maxAccounts) {
            list = list + SavedAccount(key, accountEmail, accountName, accountId, "", state, now)
        }
        val blank = blankAccountState()
        activeAccountKey = ""
        savedAccounts = list
        read(blank)
        Api.appToken = appToken
        writeAccounts(list)
        ensureDefaultWallet()
        save()
    }

    fun createLocalAccount(name: String, email: String, password: String): Boolean {
        val cleanName = name.trim()
        val cleanEmail = email.trim().lowercase()
        if (cleanName.isBlank() || password.length < 8) return false
        if (!Patterns.EMAIL_ADDRESS.matcher(cleanEmail).matches()) return false
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        localAccountName = cleanName.take(80)
        localAccountEmail = cleanEmail
        localAccountSalt = Base64.encodeToString(salt, Base64.NO_WRAP)
        localAccountHash = hashPassword(password, salt)
        if (profileName.isBlank()) profileName = localAccountName
        save()
        return true
    }

    fun verifyLocalAccount(email: String, password: String): Boolean {
        if (!hasLocalAccount || localAccountHash.isBlank() || localAccountSalt.isBlank()) return false
        if (!localAccountEmail.equals(email.trim(), ignoreCase = true)) return false
        val salt = runCatching { Base64.decode(localAccountSalt, Base64.NO_WRAP) }.getOrNull() ?: return false
        return hashPassword(password, salt) == localAccountHash
    }

    fun devSnapshot(): String = snapshot()

    fun devRestore(json: String): Boolean {
        val incoming = runCatching { JSONObject(json) }.getOrNull() ?: return false
        if (!incoming.has("points") && !incoming.has("tasks")) return false
        val previous = JSONObject(snapshot())
        preserveAccountIdentity(incoming, previous)
        if (!read(incoming)) {
            read(previous)
            return false
        }
        Api.appToken = appToken
        ensureDefaultWallet()
        save()
        return true
    }

    fun devGrantProgress(value: Int) {
        addPoints(value)
        save()
    }

    fun setDeveloper(role: String) {
        developerRole = role
        save()
    }

    val maxAccounts: Int get() = 3

    fun attachAccount(
        token: String, id: Long, name: String, email: String,
        serverBase: String = serverUrl, applicationToken: String = appToken,
        password: String = ""
    ): Boolean {
        if (token.isBlank() || id <= 0L || email.isBlank()) return false
        val enteredServer = Api.normalizeBase(serverBase)
        if (!Api.validBase(enteredServer)) return false
        val key = accountKey(id, email, enteredServer)
        val existing = savedAccounts.firstOrNull { it.key == key }
        if (existing == null && savedAccounts.size >= maxAccounts) return false
        val previousState = snapshot()
        val previousKey = activeAccountKey
        val previousAccounts = savedAccounts
        val enteredAppToken = applicationToken.trim()
        val incoming = when {
            existing != null -> runCatching { JSONObject(existing.state) }.getOrNull() ?: return false
            previousAccounts.isEmpty() && (accountId == 0L || accountKey(accountId, accountEmail) == key) -> JSONObject(previousState)
            else -> blankAccountState()
        }
        if (!incoming.has("points") && !incoming.has("tasks")) return false
        if (existing != null && !stateMatchesAccount(incoming, existing, allowLegacySignedOut = true)) return false
        val now = System.currentTimeMillis()
        val updated = previousAccounts.map { account ->
            if (account.key == previousKey) account.copy(
                state = previousState, token = authToken, name = accountName,
                email = accountEmail, updatedAt = now
            ) else account
        }
        if (!read(incoming)) {
            read(JSONObject(previousState))
            Api.appToken = appToken
            return false
        }
        serverUrl = enteredServer
        appToken = enteredAppToken
        Api.appToken = appToken
        authToken = token
        accountId = id
        accountName = name
        accountEmail = email
        activeAccountKey = key
        // حفظ بصمة كلمة المرور للدخول الأوفلاين لاحقاً (نفس حساب محفوظ فقط)
        val (passHash, passSalt) = if (password.isNotBlank()) {
            val salt = runCatching {
                val b = ByteArray(16)
                java.security.SecureRandom().nextBytes(b)
                android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP)
            }.getOrDefault("")
            Pair(if (salt.isNotBlank()) hashPassword(password, runCatching { android.util.Base64.decode(salt, android.util.Base64.NO_WRAP) }.getOrNull() ?: ByteArray(0)) else "", salt)
        } else {
            Pair(existing?.passHash ?: "", existing?.passSalt ?: "")
        }
        val entry = SavedAccount(key, email, name, id, token, snapshot(), now, passHash, passSalt)
        savedAccounts = if (existing == null) updated + entry else updated.map { if (it.key == key) entry else it }
        ensureDefaultWallet()
        save()
        return true
    }

    /** دخول أوفلاين لحساب محفوظ: يتحقق من كلمة المرور المخزّنة (passHash) ويعيد الجلسة بلا إنترنت. */
    fun loginOffline(email: String, password: String): Boolean {
        val fresh = savedAccounts.firstOrNull { it.email.equals(email.trim(), ignoreCase = true) } ?: return false
        if (fresh.passHash.isBlank() || fresh.passSalt.isBlank()) return false
        val salt = runCatching { android.util.Base64.decode(fresh.passSalt, android.util.Base64.NO_WRAP) }.getOrNull() ?: return false
        if (hashPassword(password, salt) != fresh.passHash) return false
        return switchAccount(fresh.key, allowOffline = true)
    }

    fun switchAccount(key: String, allowOffline: Boolean = false): Boolean {
        if (key == activeAccountKey) return true
        val fresh = savedAccounts.firstOrNull { it.key == key } ?: return false
        if (fresh.token.isBlank() && !allowOffline) return false
        val incoming = runCatching { JSONObject(fresh.state) }.getOrNull() ?: return false
        if ((!incoming.has("points") && !incoming.has("tasks")) || !stateMatchesAccount(incoming, fresh)) return false
        val previousState = snapshot()
        val previousKey = activeAccountKey
        val previousAccounts = savedAccounts
        val now = System.currentTimeMillis()
        savedAccounts = previousAccounts.map { account ->
            if (account.key == previousKey) account.copy(
                state = previousState, token = authToken, name = accountName,
                email = accountEmail, updatedAt = now
            ) else account
        }
        activeAccountKey = key
        if (!read(incoming)) {
            read(JSONObject(previousState))
            activeAccountKey = previousKey
            savedAccounts = previousAccounts
            Api.appToken = appToken
            return false
        }
        authToken = fresh.token
        accountId = fresh.userId
        accountName = fresh.name
        accountEmail = fresh.email
        Api.appToken = appToken
        ensureDefaultWallet()
        save()
        return true
    }

    fun removeSavedAccount(key: String) {
        val list = savedAccounts.filterNot { it.key == key }
        if (key == activeAccountKey) {
            val blank = blankAccountState()
            activeAccountKey = ""
            read(blank)
            Api.appToken = appToken
        }
        savedAccounts = list
        writeAccounts(list)
        ensureDefaultWallet()
        save()
    }

    fun deleteLocalAccount() {
        localAccountName = ""
        localAccountEmail = ""
        localAccountHash = ""
        localAccountSalt = ""
        save()
    }

    fun toggleHiddenApp(pkg: String) {
        hiddenApps = if (pkg in hiddenApps) hiddenApps - pkg else hiddenApps + pkg
        save()
    }

    fun toggleHiddenRoute(route: String) {
        hiddenRoutes = if (route in hiddenRoutes) hiddenRoutes - route else hiddenRoutes + route
        save()
    }

    fun updateMood(value: String) {
        mood = value
        save()
    }

    fun applyRouteOrder(value: List<String>) {
        routeOrder = value.distinct()
        save()
    }

    fun moveRoute(route: String, up: Boolean) {
        val all = routeOrder.toMutableList()
        val i = all.indexOf(route)
        if (i < 0) return
        val j = i + if (up) -1 else 1
        if (j < 0 || j >= all.size) return
        java.util.Collections.swap(all, i, j)
        routeOrder = all
        save()
    }

    fun updatePrivacyMode(value: Boolean) {
        privacyMode = value
        save()
    }

    fun dismissSetup() {
        setupDismissed = true
        save()
    }

    fun applyMainTabOrder(value: List<String>) {
        val known = value.filter { it in MAIN_TAB_KEYS }.distinct()
        mainTabOrder = listOf(MAIN_TAB_KEYS.first()) + known.filterNot { it == MAIN_TAB_KEYS.first() }
        save()
    }

    fun moveMainTab(key: String, up: Boolean) {
        val all = (mainTabOrder.filter { it in MAIN_TAB_KEYS } + MAIN_TAB_KEYS.filter { it !in mainTabOrder }).toMutableList()
        val i = all.indexOf(key)
        if (i <= 0) return
        val j = i + if (up) -1 else 1
        if (j <= 0 || j >= all.size) return
        java.util.Collections.swap(all, i, j)
        applyMainTabOrder(all)
    }

    fun logAudit(kind: String, action: String, detail: String) {
        auditLog = (listOf(AuditEntry(nextId(), System.currentTimeMillis(), kind, action, detail.trim())) + auditLog).take(AUDIT_MAX)
    }

    fun updateLedger(id: Long, title: String, amount: Double, income: Boolean, category: String, note: String, currency: String): Boolean {
        if (title.isBlank() || !amount.isFinite() || amount <= 0.0) return false
        val old = ledger.firstOrNull { it.id == id } ?: return false
        val code = normalizeCurrency(currency)
        if (old.currency != code || old.amount != amount || old.income != income) {
            adjustWalletForCurrency(old.currency, if (old.income) -old.amount else old.amount)
            adjustWalletForCurrency(code, if (income) amount else -amount)
        }
        ledger = ledger.map {
            if (it.id == id) it.copy(title = title.trim(), amount = amount, income = income, category = category, note = note.trim(), currency = code) else it
        }
        logAudit("money", "edit", "${old.title}: ${old.amount} -> $amount ${code.ifBlank { old.currency }}")
        save()
        return true
    }

    /**
     * Reads and erases the legacy plaintext GitHub token once.
     *
     * Old `state.json` snapshots stored `gitToken`. The migration reads it from
     * the file, moves it to the Keystore store and immediately rewrites the file
     * without the token, so no plaintext copy remains on disk.
     */
    fun takeLegacyToken(): String {
        if (gitToken.isNotBlank()) {
            val value = gitToken
            gitToken = ""
            save()
            return value
        }
        val legacy = runCatching {
            if (file.isFile) JSONObject(file.readText()).optString("gitToken", "") else ""
        }.getOrDefault("")
        if (legacy.isBlank()) return ""
        runCatching {
            val root = JSONObject(file.readText())
            root.remove("gitToken")
            writeAtomic(file, root.toString())
        }
        return legacy
    }

    /** Removes the legacy plaintext token from the snapshot and rewrites it. */
    fun clearLegacyGitToken() {
        if (gitToken.isBlank()) return
        gitToken = ""
        save()
    }

    fun saveGit(token: String, owner: String, repo: String) {
        gitToken = token.trim()
        gitOwner = owner.trim()
        gitRepo = repo.trim()
        save()
    }

    fun saveGitProjects(value: List<String>) {
        gitProjects = value.distinct().take(50)
        save()
    }

    private fun hashPassword(password: String, salt: ByteArray): String {
        val spec = PBEKeySpec(password.toCharArray(), salt, 20000, 256)
        return try {
            Base64.encodeToString(
                SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).encoded,
                Base64.NO_WRAP
            )
        } finally {
            spec.clearPassword()
        }
    }

    fun addCampaign(title: String, target: Int): Boolean {
        if (title.isBlank() || target <= 0) return false
        campaigns = campaigns + Campaign(
            id = nextId(),
            title = title.trim().take(80),
            target = target.coerceIn(1, 365),
            checkins = 0,
            startedAt = System.currentTimeMillis(),
            lastCheckin = 0L
        )
        save()
        return true
    }

    fun checkinCampaign(id: Long): Boolean {
        val campaign = campaigns.firstOrNull { it.id == id } ?: return false
        val now = System.currentTimeMillis()
        if (campaign.lastCheckin > 0L && dayOf(campaign.lastCheckin) == dayOf(now)) return false
        campaigns = campaigns.map {
            if (it.id == id) it.copy(checkins = it.checkins + 1, lastCheckin = now) else it
        }
        save()
        return true
    }

    fun deleteCampaign(id: Long) {
        campaigns = campaigns.filterNot { it.id == id }
        save()
    }

    fun saveSkin(value: String) {
        accent = value
        save()
    }

    fun saveAvatar(index: Int) {
        avatar = index.coerceIn(0, 7)
        save()
    }

    fun saveLicense(code: String) {
        licenseCode = code.trim()
        premium = licenseCode.isNotBlank()
        if (!premium) journalAutoSync = false
        save()
    }

    fun backupText(): String = snapshot()

    fun restoreBackup(text: String): Boolean {
        val root = try {
            JSONObject(text)
        } catch (t: Throwable) {
            return false
        }
        if (!root.has("points") && !root.has("tasks")) return false
        val previous = JSONObject(snapshot())
        preserveAccountIdentity(root, previous)
        if (!read(root)) {
            read(previous)
            return false
        }
        Api.appToken = appToken
        ensureDefaultWallet()
        save()
        return true
    }

    fun importMoneyCsv(text: String): Int {
        var added = 0
        text.lineSequence().forEach { line ->
            val cols = csvCols(line)
            if (cols.size < 3) return@forEach
            val amount = cols[2].replace(",", "").toDoubleOrNull() ?: return@forEach
            if (amount <= 0.0) return@forEach
            if (cols[0].contains("type", true) || cols[1].contains("title", true)) return@forEach
            val income = cols[0].contains("دخل") || cols[0].equals("income", true)
            addLedger(cols[1], amount, income, "other")
            added++
        }
        return added
    }

    fun importTaskCsv(text: String): Int {
        var added = 0
        text.lineSequence().forEach { line ->
            val cols = csvCols(line)
            val title = cols.firstOrNull().orEmpty()
            if (title.isBlank()) return@forEach
            if (title.contains("title", true) || title.contains("اسم", false)) return@forEach
            val note = cols.getOrElse(1) { "" }
            val priority = when {
                cols.getOrElse(2) { "" }.contains("high", true) -> Priority.HIGH
                cols.getOrElse(2) { "" }.contains("low", true) -> Priority.LOW
                else -> Priority.NORMAL
            }
            addTask(title, note, priority)
            added++
        }
        return added
    }

    fun importSms(items: List<SmsMoney>): Int = importSmsDetailed(items).size

    fun importSmsDetailed(items: List<SmsMoney>): List<Ledger> {
        val imported = ArrayList<Ledger>()
        items.forEach { item ->
            if (item.key in smsSeen || item.amount <= 0.0 || !item.amount.isFinite()) return@forEach
            smsSeen = smsSeen + item.key
            val currency = normalizeCurrency(item.currency)
            val row = Ledger(
                id = nextId(),
                title = item.title.ifBlank { item.sender.ifBlank { item.body.take(60) } }.take(160),
                amount = item.amount,
                income = item.income,
                category = "uncategorized",
                at = if (item.at > 0L) item.at else System.currentTimeMillis(),
                note = item.note.ifBlank { item.body.take(200) }.take(240),
                currency = currency,
                source = if (item.transferBetweenAccounts) "${item.source}_transfer" else item.source
            )
            ledger = listOf(row) + ledger
            val receivedAmount = item.transferReceivedAmount
            val targetCurrency = item.transferTargetCurrency
            if (item.transferBetweenAccounts && receivedAmount != null && targetCurrency != null && receivedAmount > 0.0 && receivedAmount.isFinite()) {
                adjustWalletForCurrency(currency, -item.amount)
                adjustWalletForCurrency(normalizeCurrency(targetCurrency), receivedAmount)
            } else {
                adjustWalletForCurrency(currency, if (item.income) item.amount else -item.amount)
            }
            imported.add(row)
        }
        if (imported.isNotEmpty()) save()
        return imported
    }

    fun addTask(title: String, note: String, priority: Priority, dueAt: Long = 0L, repeat: String = "", list: String = "") {
        if (title.isBlank()) return
        tasks = tasks + Task(nextId(), title.trim(), note.trim(), priority, false, System.currentTimeMillis(), dueAt, repeat, list.trim())
        save()
    }

    fun buyShield(): Boolean {
        if (points < config.shieldCost) return false
        takePoints(config.shieldCost)
        shields += 1
        save()
        return true
    }

    fun freezeToday(): Boolean {
        if (frozenDay == today || points < config.freezeCost) return false
        takePoints(config.freezeCost)
        frozenDay = today
        save()
        return true
    }

    fun seedStarterTasks(titles: List<String>) {
        if (starterSeeded) return
        if (tasks.isEmpty()) {
            val now = System.currentTimeMillis()
            tasks = titles.filter { it.isNotBlank() }.mapIndexed { index, title ->
                Task(nextId(), title, "", if (index < 2) Priority.HIGH else Priority.NORMAL, false, now + index, 0L, "", "")
            }
        }
        starterSeeded = true
        save()
    }

    fun addHabit(title: String) {
        if (title.isBlank()) return
        habits = habits + Habit(nextId(), title.trim(), 0, 0, "")
        save()
    }

    fun checkHabit(id: Long) {
        ensureDay()
        val day = today
        val habit = habits.firstOrNull { it.id == id } ?: return
        if (habit.lastDay == day) return
        val streak = if (habit.lastDay == LocalDate.now().minusDays(1).toString()) habit.streak + 1 else 1
        habits = habits.map {
            if (it.id == id) it.copy(streak = streak, best = maxOf(it.best, streak), lastDay = day) else it
        }
        addPoints(config.pointsTask / 2)
        save()
    }

    fun deleteHabit(id: Long) {
        habits = habits.filterNot { it.id == id }
        save()
    }

    fun toggleTask(id: Long): Boolean {
        ensureDay()
        val task = tasks.firstOrNull { it.id == id } ?: return false
        if (!task.done) {
            if (energy < config.energyCost) return false
            energy -= config.energyCost
            addPoints(config.pointsTask)
            val completedAt = System.currentTimeMillis()
            tasks = tasks.map { if (it.id == id) it.copy(done = true, completedAt = completedAt) else it }
            if (task.repeat.isNotBlank() && tasks.none { it.repeatParentId == id }) {
                val today = LocalDate.now()
                val scheduled = if (task.dueAt > 0L) Instant.ofEpochMilli(task.dueAt).atZone(ZoneId.systemDefault()).toLocalDate() else today
                val base = if (scheduled.isAfter(today)) scheduled else today
                val next = when (task.repeat) {
                    "daily" -> base.plusDays(1)
                    "weekly" -> base.plusWeeks(1)
                    "monthly" -> base.plusMonths(1)
                    else -> null
                }
                if (next != null) {
                    val due = next.atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
                    tasks = tasks + Task(nextId(), task.title, task.note, task.priority, false, completedAt, due, task.repeat, task.list, repeatParentId = id)
                }
            }
        } else {
            energy = (energy + config.energyCost).coerceAtMost(energyMax())
            takePoints(config.pointsTask)
            tasks = tasks.map { if (it.id == id) it.copy(done = false, completedAt = 0L) else it }
            tasks = tasks.filterNot { it.repeatParentId == id && !it.done }
        }
        save()
        return true
    }

    fun restoreTask(task: Task) {
        if (tasks.any { it.id == task.id }) return
        tasks = tasks + task
        save()
    }

    fun postponeTask(id: Long) {
        val task = tasks.firstOrNull { it.id == id } ?: return
        val next = LocalDate.now().plusDays(1).atTime(9, 0).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        tasks = tasks.map { if (it.id == id) it.copy(dueAt = next) else it }
        save()
    }

    fun deleteTask(id: Long) {
        tasks = tasks.filterNot { it.id == id }
        save()
    }

    fun deleteTasks(ids: Set<Long>) {
        tasks = tasks.filterNot { it.id in ids }
        save()
    }

    fun clearDoneTasks() {
        tasks = tasks.filterNot { it.done }
        save()
    }

    fun updateTaskShowDone(v: Boolean) {
        taskShowDone = v
        save()
    }

    fun updateTaskSort(v: String) {
        taskSort = v
        save()
    }

    fun updateMoneyScopeAll(v: Boolean) {
        moneyScopeAll = v
        save()
    }

    fun addLedger(title: String, amount: Double, income: Boolean, category: String, at: Long = System.currentTimeMillis(), note: String = "", currency: String = "YER") {
        if (title.isBlank() || !amount.isFinite() || amount <= 0.0) return
        val code = normalizeCurrency(currency)
        ledger = ledger + Ledger(nextId(), title.trim(), amount, income, category, at, note.trim(), code)
        adjustWalletForCurrency(code, if (income) amount else -amount)
        logAudit("money", "add", "${title.trim()}: $amount ${code}")
        save()
    }

    fun updateLedgerCategory(id: Long, category: String) {
        if (category !in domain.model.categoryKeys) return
        ledger = ledger.map { if (it.id == id) it.copy(category = category) else it }
        logAudit("money", "edit", "category -> $category")
        save()
    }

    fun addDebt(person: String, amount: Double, owedByMe: Boolean, note: String) {
        if (person.isBlank() || !amount.isFinite() || amount <= 0.0) return
        debts = debts + Debt(nextId(), person.trim(), amount, owedByMe, note.trim(), false, System.currentTimeMillis())
        save()
    }

    fun setDebtSettled(id: Long, settled: Boolean) {
        debts = debts.map { if (it.id == id) it.copy(settled = settled) else it }
        save()
    }

    fun payDebt(id: Long, amount: Double): Boolean {
        if (!amount.isFinite() || amount <= 0.0) return false
        val debt = debts.firstOrNull { it.id == id } ?: return false
        val paid = amount.coerceAtMost(debt.amount)
        val left = debt.amount - paid
        debts = debts.map { if (it.id == id) it.copy(amount = left, settled = left <= 0.0001) else it }
        addLedger(debt.person, paid, !debt.owedByMe, "other")
        save()
        return true
    }

    fun deleteDebt(id: Long) {
        debts = debts.filterNot { it.id == id }
        save()
    }

    fun missionClaimed(key: String): Boolean = extras.any { it.kind == "mission" && it.title == key }

    fun claimMission(key: String, reward: Int): Boolean {
        if (missionClaimed(key)) return false
        extras = listOf(ExtraRecord(nextId(), "mission", key, "", reward.toDouble(), "done", 0L, System.currentTimeMillis())) + extras
        addPoints(reward)
        save()
        return true
    }

    fun applyRewardTask(taskId: String, earnedXp: Int, earnedCoins: Int, totalXp: Int, balance: Int) {
        if (extras.any { it.kind == "reward_task" && it.title == taskId }) return
        extras = listOf(ExtraRecord(nextId(), "reward_task", taskId, earnedCoins.toString(), earnedXp.toDouble(), "done", 0L, System.currentTimeMillis())) + extras
        xp = totalXp.coerceAtLeast(0)
        points = balance.coerceAtLeast(0)
        save()
    }

    fun lessonDone(key: String): Boolean = extras.any { it.kind == "lesson" && it.title == key }

    fun toggleLesson(key: String): Boolean {
        val existing = extras.firstOrNull { it.kind == "lesson" && it.title == key }
        if (existing != null) {
            extras = extras.filterNot { it.id == existing.id }
            takePoints(LESSON_POINTS)
            save()
            return false
        }
        extras = listOf(ExtraRecord(nextId(), "lesson", key, "", 0.0, "done", 0L, System.currentTimeMillis())) + extras
        addPoints(LESSON_POINTS)
        save()
        return true
    }

    fun restoreLedger(item: Ledger) {
        if (ledger.any { it.id == item.id }) return
        ledger = ledger + item
        adjustWalletForCurrency(item.currency, if (item.income) item.amount else -item.amount)
        save()
    }

    fun restoreWorkout(item: Workout) {
        if (workouts.any { it.id == item.id }) return
        workouts = workouts + item
        addPoints(config.pointsWorkout)
        save()
    }

    fun restoreEntry(item: JournalEntry) {
        if (journal.any { it.id == item.id }) return
        journal = journal + item
        save()
    }

    fun restoreSleep(item: SleepLog) {
        if (sleep.any { it.id == item.id }) return
        sleep = sleep + item
        save()
    }

    fun restoreLearn(item: LearnItem) {
        if (learn.any { it.id == item.id }) return
        learn = learn + item
        save()
    }

    fun restoreBook(item: Book) {
        if (books.any { it.id == item.id }) return
        books = books + item
        save()
    }

    fun deleteLedger(id: Long) {
        ledger.firstOrNull { it.id == id }?.let { entry ->
            adjustWalletForCurrency(entry.currency, if (entry.income) -entry.amount else entry.amount)
            logAudit("money", "delete", "${entry.title}: ${entry.amount} ${entry.currency}")
        }
        ledger = ledger.filterNot { it.id == id }
        save()
    }

    fun addWorkout(kind: String, minutes: Int) {
        if (minutes <= 0) return
        workouts = workouts + Workout(nextId(), kind, minutes, System.currentTimeMillis())
        addPoints(config.pointsWorkout)
        save()
    }

    fun deleteWorkout(id: Long) {
        val found = workouts.any { it.id == id }
        workouts = workouts.filterNot { it.id == id }
        if (found) takePoints(config.pointsWorkout)
        save()
    }

    fun addEntry(title: String, body: String) {
        if (title.isBlank() && body.isBlank()) return
        journal = journal + JournalEntry(nextId(), title.trim(), body.trim(), System.currentTimeMillis())
        logAudit("journal", "add", title.trim())
        save()
    }

    fun addRichEntry(entry: JournalEntry): JournalEntry {
        val item = entry.copy(id = nextId(), syncedAt = 0L)
        journal = journal + item
        logAudit("journal", "add", item.title)
        save()
        return item
    }

    fun updateJournalEntry(entry: JournalEntry) {
        journal = journal.map { if (it.id == entry.id) entry else it }
        logAudit("journal", "edit", entry.title)
        save()
    }

    fun acceptRights() {
        rightsAccepted = true
        save()
    }

    fun setAppLock(type: String, secret: String): Boolean {
        if (type !in listOf("pattern", "pin", "password")) return false
        val min = if (type == "password") 6 else 4
        if (secret.length < min) return false
        val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
        lockSalt = Base64.encodeToString(salt, Base64.NO_WRAP)
        lockSecretHash = hashPassword(secret, salt)
        lockType = type
        lockEnabled = true
        biometricEnabled = false
        lockSetupPending = true
        lockEpoch += 1
        save()
        return true
    }

    fun verifyAppLock(secret: String): Boolean {
        if (!lockEnabled || lockSecretHash.isBlank() || lockSalt.isBlank()) return false
        val salt = runCatching { Base64.decode(lockSalt, Base64.NO_WRAP) }.getOrNull() ?: return false
        return hashPassword(secret, salt) == lockSecretHash
    }

    fun disableAppLock() {
        lockEnabled = false
        lockSecretHash = ""
        lockSalt = ""
        biometricEnabled = false
        lockSetupPending = false
        lockEpoch += 1
        save()
    }

    fun enableBiometric() {
        biometricEnabled = true
        lockSetupPending = false
        save()
    }

    fun skipBiometric() {
        lockSetupPending = false
        save()
    }

    fun updateJournalAskWhy(v: Boolean) {
        journalAskWhy = v
        save()
    }

    fun updateJournalLock(v: Boolean) {
        journalLock = v
        save()
    }

    fun updateJournalBackupEvery(days: Int) {
        journalBackupEvery = days.coerceIn(0, 7)
        save()
    }

    fun updateJournalDefaultMood(emoji: String) {
        journalDefaultMood = emoji
        save()
    }

    fun updateJournalMemories(v: Boolean) {
        journalMemories = v
        save()
    }

    fun updateJournalNoWatermark(v: Boolean) {
        journalNoWatermark = v
        save()
    }

    /** موعد التذكير القادم للنسخ الاحتياطي (0 = معطّل). */
    fun nextJournalBackupAt(): Long {
        if (journalBackupEvery <= 0) return 0L
        val base = java.time.LocalDate.now().plusDays(journalBackupEvery.toLong()).atTime(9, 0)
            .atZone(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli()
        return base
    }

    fun updateBooksView(v: String) {
        booksView = if (v in setOf("large", "medium", "list")) v else "medium"
        save()
    }

    fun addToolPin(route: String) {
        if (route.isBlank() || route in toolsPinned) return
        toolsPinned = toolsPinned + route
        save()
    }

    fun removeToolPin(route: String) {
        toolsPinned = toolsPinned - route
        save()
    }

    fun moveToolPin(route: String, up: Boolean) {
        val list = toolsPinned.toMutableList()
        val i = list.indexOf(route)
        if (i < 0) return
        val j = if (up) i - 1 else i + 1
        if (j < 0 || j >= list.size) return
        list[i] = list[j]; list[j] = route
        toolsPinned = list
        save()
    }

    fun saveWorkoutIntake(goal: String, gender: String, freeMin: Int, reminderHour: Int) {
        workoutGoal = goal
        workoutGender = if (gender == "female") "female" else "male"
        workoutFreeMin = freeMin.coerceIn(5, 180)
        workoutReminderHour = reminderHour.coerceIn(0, 23)
        save()
    }

    /** تسجيل جلسة: يزيد أيام الجهد المتتالية، و5 أيام متتالية → مرحلة راحة يومين. */
    fun markWorkoutDone() {
        workoutStrainDays += 1
        if (workoutStrainDays >= 5) {
            workoutStrainDays = 0
            workoutRestUntil = System.currentTimeMillis() + 2 * 86_400_000L
        }
        save()
    }

    fun updateWorkoutReminderHour(v: Int) {
        workoutReminderHour = v.coerceIn(0, 23)
        save()
    }

    fun updateSleepBedtimeLock(v: Boolean) {
        sleepBedtimeLock = v
        save()
    }

    fun updateSleepBedtimeHour(v: Int) {
        sleepBedtimeHour = v.coerceIn(0, 23)
        save()
    }

    /** ضغطة استيقاظ: 5 ضغطات = فتح طوارئ فوري، وإلا فتح مؤقت 10 دقائق. */
    fun pressWake() {
        sleepWakePresses += 1
        if (sleepWakePresses >= 5) {
            sleepWakePresses = 0
            sleepUnlockUntil = System.currentTimeMillis() + 8 * 3600_000L
        } else {
            sleepUnlockUntil = System.currentTimeMillis() + 10 * 60_000L
        }
        save()
    }

    fun resetWakePresses() {
        sleepWakePresses = 0
        save()
    }

    fun updateVaultFirstDeleteWarned(v: Boolean) {
        vaultFirstDeleteWarned = v
        save()
    }

    fun updateVaultSyncCode(v: Boolean) {
        vaultSyncCode = v
        save()
    }

    fun updateNotifPersistent(v: Boolean) {
        notifPersistent = v
        save()
    }

    fun updateNotifTonePrayer(v: String) {
        notifTonePrayer = v
        save()
    }

    fun updateNotifToneAlarm(v: String) {
        notifToneAlarm = v
        save()
    }

    fun updateNotifToneRing(v: String) {
        notifToneRing = v
        save()
    }

    fun setJournalAutoSyncEnabled(enabled: Boolean) {
        journalAutoSync = enabled && premium
        save()
    }

    fun journalSyncPayload(): JSONObject {
        val entries = JSONArray().apply { journal.forEach { put(it.toJournalJson()) } }
        return JSONObject()
            .put("points", points)
            .put("xp", xp)
            .put("level", (xp / 1000 + 1).coerceAtLeast(1))
            .put("profile", JSONObject()
                .put("name", profileName)
                .put("age", profileAge)
                .put("goal", profileGoal)
                .put("team", profileTeam))
            .put("journal", entries)
            .put("ledger", JSONArray())
            .put("books", JSONArray())
            .put("wallets", JSONArray())
    }

    fun markJournalSynced() {
        val now = System.currentTimeMillis()
        journal = journal.map { it.copy(syncedAt = now) }
        journalLastSync = now
        save()
    }

    fun buyJournalAsset(kind: String, id: String, cost: Int): Boolean {
        if (cost > 0 && points < cost) return false
        if (cost > 0) takePoints(cost)
        when (kind) {
            "background" -> ownedBackgrounds = ownedBackgrounds + id
            "sticker" -> ownedStickerPacks = ownedStickerPacks + id
            "emoji" -> ownedEmojiPacks = ownedEmojiPacks + id
            "theme" -> ownedThemes = ownedThemes + id
            else -> return false
        }
        save()
        return true
    }

    /** امتلاك ثيم مميز: شراء بالنقاط أو تفعيل بالترخيص. */
    fun ownsTheme(key: String): Boolean = key in ownedThemes || licenseCode.isNotBlank()

    /** تسجيل رؤية إشارة إرشادية (مرة واحدة لكل مفتاح). */
    fun markCoachSeen(key: String) {
        if (key in coachSeen) return
        coachSeen = coachSeen + key
        save()
    }

    fun deleteEntry(id: Long) {
        journal.firstOrNull { it.id == id }?.let { logAudit("journal", "delete", it.title) }
        journal = journal.filterNot { it.id == id }
        save()
    }

    fun importLearningPlan(draft: LearningPlanDraft): LearningPlan {
        val now = System.currentTimeMillis()
        val lessons = draft.lessons.map {
            LearningLesson(nextId(), it.title.trim(), it.minutes.coerceAtLeast(1), it.test, it.motivation)
        }
        val plan = LearningPlan(
            id = nextId(),
            title = draft.title.trim(),
            subject = draft.subject.trim(),
            category = draft.category.trim(),
            level = draft.level.trim(),
            goals = draft.goals.map { it.trim() }.filter { it.isNotBlank() },
            mode = draft.mode,
            minutes = draft.minutes.coerceAtLeast(1),
            lessons = lessons,
            motivations = draft.motivations,
            tasks = draft.tasks,
            habits = draft.habits,
            tests = draft.tests,
            courseMd = draft.courseMd,
            roadmapXml = draft.roadmapXml,
            siteHtml = draft.siteHtml,
            planJson = draft.planJson,
            status = "local",
            serverId = 0L,
            siteUrl = "",
            createdAt = now
        )
        val due = if (draft.mode == "time") {
            now + draft.minutes.coerceAtLeast(1) * 60_000L
        } else {
            LocalDate.now().plusDays(1).atTime(20, 0).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        }
        learningPlans = listOf(plan) + learningPlans
        lessons.forEach { learn = learn + LearnItem(nextId(), it.title, 0, it.minutes, false) }
        draft.tasks.forEach {
            tasks = tasks + Task(nextId(), it.trim(), plan.motivations.firstOrNull().orEmpty(), Priority.NORMAL, false, now, due, "daily", "learning")
        }
        draft.habits.forEach { habits = habits + Habit(nextId(), it.trim(), 0, 0, "") }
        save()
        return plan
    }

    fun toggleLearningLesson(planId: Long, lessonId: Long) {
        learningPlans = learningPlans.map { plan ->
            if (plan.id != planId) plan
            else plan.copy(lessons = plan.lessons.map { lesson ->
                if (lesson.id == lessonId) lesson.copy(done = !lesson.done) else lesson
            })
        }
        save()
    }

    fun markLearningPlanUploaded(id: Long, serverId: Long) {
        learningPlans = learningPlans.map { if (it.id == id) it.copy(status = "pending", serverId = serverId) else it }
        save()
    }

    fun upsertReadyPlan(plan: LearningPlan) {
        val index = learningPlans.indexOfFirst { it.serverId > 0L && it.serverId == plan.serverId }
        if (index >= 0) {
            val next = learningPlans.toMutableList()
            next[index] = plan.copy(id = next[index].id, status = "ready")
            learningPlans = next
        } else {
            learningPlans = listOf(plan.copy(id = nextId(), status = "ready")) + learningPlans
        }
        save()
    }

    fun addWater(delta: Int) {
        ensureDay()
        if (delta == 0) return
        val day = today
        val current = water[day] ?: 0
        val next = (current.toLong() + delta.toLong()).coerceIn(0L, 10_000L).toInt()
        if (next == current) return
        water = water + (day to next)
        val rewardCap = waterGoalMl()
        val rewardedChange = next.coerceAtMost(rewardCap) - current.coerceAtMost(rewardCap)
        if (rewardedChange > 0) addPoints(config.pointsWater * ((rewardedChange + 249) / 250))
        if (rewardedChange < 0) takePoints(config.pointsWater * ((-rewardedChange) / 250).coerceAtLeast(1))
        save()
    }

    /** هدف الماء اليومي بالملّيلتر: يدوي إن وُجد، وإلا من العمر/الجنس، وإلا 2000. */
    fun waterGoalMl(): Int {
        if (waterGoalMlOverride >= 500) return waterGoalMlOverride
        val age = profileAge
        val child = age in 1..17
        val elderly = age >= 65
        return when {
            child -> 1600
            elderly -> 2000
            profileGender.equals("female", true) -> 2000
            profileGender.isNotBlank() -> 2500
            else -> 2000
        }
    }

    fun updateWaterGoalMl(v: Int) {
        waterGoalMlOverride = v.coerceIn(0, 6000)
        save()
    }

    fun updateWeekStart(v: String) {
        weekStart = if (v in listOf("sat", "sun", "mon")) v else "sat"
        save()
    }

    fun updateUse24h(v: Boolean) {
        use24h = v
        save()
    }

    /** نمط ساعة 12/24 حسب إعداد المستخدم. */
    fun clockPattern(): String = if (use24h) "HH:mm" else "h:mm a"

    /** نهاية نافذة الصلاة (الوقت المتاح للتسجيل): الفجر→الشروق، والعشاء→فجر الغد. */
    fun prayerWindowEnd(key: String, date: LocalDate = LocalDate.now()): Long {
        val t = PrayerTimes.compute(date, prayerLat, prayerLng)
        return when (key) {
            "fajr" -> t.sunrise
            "dhuhr" -> t.asr
            "asr" -> t.maghrib
            "maghrib" -> t.isha
            else -> PrayerTimes.compute(date.plusDays(1), prayerLat, prayerLng).fajr
        }
    }

    /** بداية نافذة الصلاة (وقت الأذان). */
    fun prayerWindowStart(key: String, date: LocalDate = LocalDate.now()): Long {
        val t = PrayerTimes.compute(date, prayerLat, prayerLng)
        return when (key) {
            "fajr" -> t.fajr
            "dhuhr" -> t.dhuhr
            "asr" -> t.asr
            "maghrib" -> t.maghrib
            else -> t.isha
        }
    }

    fun isPrayerRecordable(key: String): Boolean {
        if (key !in prayerKeys) return false
        val now = System.currentTimeMillis()
        return now >= prayerWindowStart(key) && now < prayerWindowEnd(key) && key !in (prayers[today] ?: emptySet())
    }

    /** تسجيل صلاة في وقتها فقط (قبل الفوات). */
    fun recordPrayerInTime(key: String): Boolean {
        if (!isPrayerRecordable(key)) return false
        togglePrayer(key)
        return true
    }

    /** صلوات اليوم التي فاتت: انتهت نافذتها ولم تُسجَّل ولم يُدخل سبب فواتها. */
    fun missedPrayers(date: LocalDate = LocalDate.now()): List<String> {
        val now = System.currentTimeMillis()
        val recorded = prayers[date.toString()] ?: emptySet()
        val late = prayerLate[date.toString()] ?: emptyMap()
        return prayerKeys.filter { key ->
            key !in recorded && key !in late && now >= prayerWindowEnd(key, date)
        }
    }

    fun savePrayerLate(day: String, key: String, kind: String, note: String) {
        if (key !in prayerKeys || kind !in listOf("late", "delayed", "missed")) return
        prayerLate = prayerLate + (day to ((prayerLate[day] ?: emptyMap()) + (key to listOf(kind, note.trim()))))
        logAudit("faith", "late", "$day $key $kind")
        save()
    }

    fun prayerLateEntry(day: String, key: String): List<String>? = prayerLate[day]?.get(key)

    fun updatePrayerLocation(city: String, lat: Double, lng: Double) {
        prayerCity = city.trim().ifBlank { prayerCity }
        prayerLat = lat.coerceIn(-89.0, 89.0)
        prayerLng = lng.coerceIn(-180.0, 180.0)
        save()
    }

    fun togglePrayer(id: String) {
        if (id !in prayerKeys) return
        ensureDay()
        val day = today
        val current = prayers[day] ?: emptySet()
        val next = if (id in current) current - id else current + id
        prayers = prayers + (day to next)
        val full = next.size >= prayerKeys.size
        val rewarded = day in faithDays
        if (full && !rewarded) {
            faithDays = faithDays + day
            addPoints(config.pointsFaith)
        }
        if (!full && rewarded) {
            faithDays = faithDays - day
            takePoints(config.pointsFaith)
        }
        save()
    }

    fun addSleep(hours: Double) {
        if (!hours.isFinite() || hours <= 0.0) return
        ensureDay()
        sleep = (listOf(SleepLog(nextId(), hours.coerceAtMost(24.0), System.currentTimeMillis())) + sleep).take(400)
        val day = today
        if (day !in sleepDays) {
            sleepDays = sleepDays + day
            addPoints(config.pointsSleep)
        }
        save()
    }

    fun deleteSleep(id: Long) {
        sleep = sleep.filterNot { it.id == id }
        save()
    }

    // ===== استشعار جودة النوم (وضع النوم التلقائي) =====

    fun startSleepSense(startedAt: Long) {
        sleepSenseActive = true
        sleepSenseStartedAt = startedAt
        sleepSenseMovements = 0
        sleepSenseInterruptions = 0
        sleepSenseNoisePercent = 0
        save()
    }

    fun updateSleepSenseLive(movements: Int, interruptions: Int, noisePercent: Int) {
        sleepSenseMovements = movements
        sleepSenseInterruptions = interruptions
        sleepSenseNoisePercent = noisePercent
    }

    fun finishSleepSense(endedAt: Long, movements: Int, interruptions: Int, noisePercent: Int): SleepSenseRecord? {
        val started = sleepSenseStartedAt
        sleepSenseActive = false
        sleepSenseStartedAt = 0
        if (started <= 0L || endedAt <= started) {
            save()
            return null
        }
        val hours = (endedAt - started) / 3_600_000.0
        val record = SleepSenseRecord(
            id = nextId(),
            startedAt = started,
            endedAt = endedAt,
            score = sleepScore(hours, movements, interruptions, noisePercent),
            movements = movements,
            interruptions = interruptions,
            noisePercent = noisePercent
        )
        sleepSenseHistory = (listOf(record) + sleepSenseHistory).take(60)
        if (hours >= 0.5) addSleep(hours)
        save()
        return record
    }

    /** جودة النوم 0-100: عقوبة الحركة/ساعة + المقاطعات + نسبة الضجيج. */
    private fun sleepScore(hours: Double, movements: Int, interruptions: Int, noisePercent: Int): Int {
        val safeHours = hours.coerceAtLeast(0.5)
        val movementPenalty = ((movements / safeHours) * 1.1).toInt().coerceAtMost(35)
        val interruptionPenalty = (interruptions * 5).coerceAtMost(30)
        val noisePenalty = (noisePercent * 0.25).toInt().coerceAtMost(20)
        return (100 - movementPenalty - interruptionPenalty - noisePenalty).coerceIn(5, 100)
    }

    fun addLearn(title: String, target: Int) {
        if (title.isBlank() || target <= 0) return
        learn = learn + LearnItem(nextId(), title.trim(), 0, target, false)
        save()
    }

    fun learnMore(id: Long, minutes: Int) {
        if (minutes <= 0) return
        val item = learn.firstOrNull { it.id == id } ?: return
        val next = (item.minutes + minutes).coerceAtMost(item.target)
        val done = next >= item.target
        val rewarded = item.rewarded || (done && config.pointsLearn > 0)
        if (done && !item.rewarded) addPoints(config.pointsLearn)
        learn = learn.map { if (it.id == id) it.copy(minutes = next, rewarded = rewarded) else it }
        save()
    }

    fun deleteLearn(id: Long) {
        learn = learn.filterNot { it.id == id }
        save()
    }

    fun addBook(title: String, pages: Int) {
        if (title.isBlank() || pages <= 0) return
        books = books + Book(nextId(), title.trim(), 0, pages, false)
        save()
    }

    fun readMore(id: Long, pages: Int) {
        if (pages <= 0) return
        val book = books.firstOrNull { it.id == id } ?: return
        val next = (book.page + pages).coerceAtMost(book.pages)
        if (next == book.page) return
        val done = next >= book.pages
        val rewarded = book.rewarded || (done && config.pointsReading > 0)
        if (done && !book.rewarded) addPoints(config.pointsReading)
        books = books.map { if (it.id == id) it.copy(page = next, rewarded = rewarded) else it }
        save()
    }

    fun deleteBook(id: Long) {
        books = books.filterNot { it.id == id }
        save()
    }

    fun saveAccount(id: Long, draft: AccountDraft): Boolean {
        if (draft.title.isBlank() && draft.email.isBlank() && draft.username.isBlank()) return false
        val item = AccountItem(
            id = if (id > 0L) id else nextId(),
            title = draft.title.trim(),
            username = draft.username.trim(),
            email = draft.email.trim(),
            password = enc(draft.password),
            totp = enc(draft.totp),
            layer = draft.layer,
            category = draft.category,
            recoveryEmail = draft.recoveryEmail.trim(),
            recoveryPhone = draft.recoveryPhone.trim(),
            codes = enc(draft.codes),
            notes = enc(draft.notes),
            updatedAt = System.currentTimeMillis()
        )
        accounts = if (id > 0L) accounts.map { if (it.id == id) item else it } else listOf(item) + accounts
        save()
        return true
    }

    fun touchAccount(id: Long) {
        accounts = accounts.map { if (it.id == id) it.copy(updatedAt = System.currentTimeMillis()) else it }
        save()
    }

    fun deleteAccount(id: Long) {
        accounts = accounts.filterNot { it.id == id }
        accountRelations = accountRelations.filterNot { it.fromId == id || it.toId == id }
        save()
    }

    fun accountPassword(item: AccountItem): String = dec(item.password)
    fun accountTotp(item: AccountItem): String = dec(item.totp).replace(" ", "")
    fun accountCodes(item: AccountItem): String = dec(item.codes)
    fun accountNotes(item: AccountItem): String = dec(item.notes)

    fun addAccountDevice(name: String, platform: String) {
        if (name.isBlank()) return
        accountDevices = listOf(AccountDevice(nextId(), name.trim(), platform.ifBlank { "android" }, System.currentTimeMillis(), false)) + accountDevices
        save()
    }

    fun ensureCurrentDevice(name: String) {
        if (accountDevices.any { it.current }) return
        accountDevices = listOf(AccountDevice(nextId(), name, "android", System.currentTimeMillis(), true)) + accountDevices
        save()
    }

    fun removeAccountDevice(id: Long) {
        accountDevices = accountDevices.filterNot { it.id == id }
        save()
    }

    fun addAccountRelation(fromId: Long, toId: Long, kind: String) {
        if (fromId == toId || fromId <= 0L || toId <= 0L) return
        if (accountRelations.any { it.fromId == fromId && it.toId == toId && it.kind == kind }) return
        accountRelations = accountRelations + AccountRelation(nextId(), fromId, toId, kind)
        save()
    }

    fun deleteAccountRelation(id: Long) {
        accountRelations = accountRelations.filterNot { it.id == id }
        save()
    }

    fun addScreenshot(label: String, mime: String, bytes: ByteArray): Boolean {
        if (bytes.isEmpty()) return false
        val plain = android.util.Base64.encodeToString(bytes, android.util.Base64.NO_WRAP)
        val payload = VaultCrypto.encrypt(plain) ?: return false
        screenshots = listOf(ScreenshotItem(nextId(), label.ifBlank { "screenshot" }, mime, payload, System.currentTimeMillis())) + screenshots
        save()
        return true
    }

    fun screenshotBytes(item: ScreenshotItem): ByteArray? {
        val plain = VaultCrypto.decrypt(item.payload) ?: return null
        return runCatching { android.util.Base64.decode(plain, android.util.Base64.NO_WRAP) }.getOrNull()
    }

    fun deleteScreenshot(id: Long) {
        screenshots = screenshots.filterNot { it.id == id }
        save()
    }

    fun addLinkedNote(title: String, body: String, tags: String): Boolean {
        if (title.isBlank() && body.isBlank()) return false
        linkedNotes = listOf(LinkedNote(nextId(), title.trim(), body, tags.trim(), System.currentTimeMillis())) + linkedNotes
        save()
        return true
    }

    fun deleteLinkedNote(id: Long) {
        linkedNotes = linkedNotes.filterNot { it.id == id }
        save()
    }

    fun addExtra(kind: String, title: String, detail: String, amount: Double, dueAt: Long, currency: String = "YER"): Boolean {
        if (kind.isBlank() || title.isBlank() || !amount.isFinite()) return false
        extras = listOf(ExtraRecord(nextId(), kind, title.trim(), detail.trim(), amount, "open", dueAt, System.currentTimeMillis(), normalizeCurrency(currency))) + extras
        save()
        return true
    }

    fun addAlarm(title: String, text: String, at: Long): Long {
        val id = nextId()
        extras = listOf(ExtraRecord(id, "alarm", title.trim(), text.trim(), 0.0, "open", at, System.currentTimeMillis())) + extras
        save()
        return id
    }

    fun updateExtra(id: Long, status: String, amount: Double? = null) {
        if (amount != null && !amount.isFinite()) return
        extras = extras.map {
            if (it.id == id) it.copy(status = status, amount = amount ?: it.amount) else it
        }
        save()
    }

    fun addExtraAmount(id: Long, delta: Double) {
        if (!delta.isFinite() || extras.any { it.id == id && !(it.amount + delta).isFinite() }) return
        extras = extras.map {
            if (it.id == id) it.copy(amount = (it.amount + delta).coerceAtLeast(0.0)) else it
        }
        save()
    }

    fun recordExtraPayment(id: Long): Boolean {
        val item = extras.firstOrNull { it.id == id } ?: return false
        if (item.kind !in setOf("wish", "recurring") || item.status != "open" || !item.amount.isFinite() || item.amount <= 0.0) return false
        val status = if (item.kind == "wish") "bought" else "paid"
        val category = if (item.kind == "wish") "shopping" else "bills"
        val now = System.currentTimeMillis()
        val periodDays = item.detail.toIntOrNull()?.coerceIn(1, 3650) ?: 30
        val nextDue = if (item.kind == "recurring") now + periodDays * 86_400_000L else item.dueAt
        ledger = ledger + Ledger(nextId(), item.title, item.amount, false, category, now, currency = item.currency)
        adjustWalletForCurrency(item.currency, -item.amount)
        extras = extras.map { if (it.id == id) it.copy(status = status, dueAt = nextDue) else it }
        save()
        return true
    }

    fun deleteExtra(id: Long) {
        extras = extras.filterNot { it.id == id }
        save()
    }

    fun emergencyField(field: String): String =
        extras.firstOrNull { it.kind == "emergency" && it.title == field }?.detail.orEmpty()

    fun setEmergencyField(field: String, value: String) {
        if (field.isBlank()) return
        val existing = extras.firstOrNull { it.kind == "emergency" && it.title == field }
        extras = when {
            value.isBlank() -> extras.filterNot { it.kind == "emergency" && it.title == field }
            existing != null -> extras.map {
                if (it.id == existing.id) it.copy(detail = value.trim()) else it
            }
            else -> listOf(ExtraRecord(nextId(), "emergency", field, value.trim(), 0.0, "open", 0L, System.currentTimeMillis())) + extras
        }
        save()
    }

    fun transferBetweenWallets(fromId: Long, toId: Long, amount: Double, receivedAmount: Double = amount): Boolean {
        if (amount <= 0.0 || receivedAmount <= 0.0 || !amount.isFinite() || !receivedAmount.isFinite() || fromId == toId) return false
        val from = wallets.firstOrNull { it.id == fromId } ?: return false
        val to = wallets.firstOrNull { it.id == toId } ?: return false
        if (from.balance < amount || !(to.balance + receivedAmount).isFinite()) return false
        wallets = wallets.map {
            when (it.id) {
                fromId -> it.copy(balance = it.balance - amount)
                toId -> it.copy(balance = it.balance + receivedAmount)
                else -> it
            }
        }
        val note = "خصم ${domain.model.currencyAmount(amount, from.currency)} · إضافة ${domain.model.currencyAmount(receivedAmount, to.currency)}"
        extras = listOf(ExtraRecord(nextId(), "transfer", from.name + " > " + to.name, note, amount, "done", 0L, System.currentTimeMillis())) + extras
        save()
        return true
    }

    private fun enc(value: String): String? =
        value.takeIf { it.isNotBlank() }?.let { VaultCrypto.encrypt(it) }

    private fun dec(value: String?): String =
        value?.takeIf { it.isNotBlank() }?.let { VaultCrypto.decrypt(it) }.orEmpty()

    private fun addPoints(value: Int) {
        if (value <= 0) return
        points += value
        xp += value
    }

    private fun takePoints(value: Int) {
        if (value <= 0) return
        points = (points - value).coerceAtLeast(0)
        xp = (xp - value).coerceAtLeast(0)
    }

    private fun ensureDay(saveIfChanged: Boolean = true) {
        val day = LocalDate.now().toString()
        if (day != energyDay) {
            energyDay = day
            energy = energyMax()
            val startOfToday = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli()
            val archiveCutoff = System.currentTimeMillis() - ARCHIVE_DONE_AFTER_MS
            val (keep, closed) = tasks.partition { task ->
                !task.done || task.completedAt <= 0L ||
                    (task.completedAt >= archiveCutoff && !(task.repeat.isNotBlank() && task.completedAt < startOfToday))
            }
            if (closed.isNotEmpty()) {
                taskArchive = (closed + taskArchive).take(ARCHIVE_MAX)
                tasks = keep
            }
            if (saveIfChanged) save()
        }
    }

    @Synchronized
    private fun nextId(): Long = seq++

    private fun dayOf(at: Long): String =
        Instant.ofEpochMilli(at).atZone(ZoneId.systemDefault()).toLocalDate().toString()

    private fun snapshot(): String {
        val root = JSONObject()
        root.put("onboarded", onboarded)
        root.put("points", points)
        root.put("xp", xp)
        root.put("energy", energy)
        root.put("energyDay", energyDay)
        root.put("seq", seq)
        root.put("profileName", profileName)
        root.put("profileAge", profileAge)
        root.put("profileGender", profileGender)
        root.put("profileBirthDay", profileBirthDay)
        root.put("profileBirthMonth", profileBirthMonth)
        root.put("profileBirthYear", profileBirthYear)
        root.put("profileNationality", profileNationality)
        root.put("profileHeight", profileHeight)
        root.put("profileWeight", profileWeight)
        root.put("profilePhotoPath", profilePhotoPath)
        root.put("profileGoal", profileGoal)
        root.put("profileTeam", profileTeam)
        root.put("joinedAt", joinedAt)
        root.put("serverUrl", serverUrl)
        root.put("authToken", authToken)
        root.put("appToken", appToken)
        root.put("deviceUid", deviceUid)
        root.put("accountId", accountId)
        root.put("accountName", accountName)
        root.put("accountEmail", accountEmail)
        root.put("localAccountName", localAccountName)
        root.put("localAccountEmail", localAccountEmail)
        root.put("localAccountHash", localAccountHash)
        root.put("localAccountSalt", localAccountSalt)
        root.put("hiddenApps", JSONArray(hiddenApps))
        root.put("hiddenRoutes", JSONArray(hiddenRoutes))
        root.put("routeOrder", JSONArray(routeOrder))
        root.put("mainTabOrder", JSONArray(mainTabOrder))
        root.put("privacyMode", privacyMode)
        root.put("budgetRolloverMonth", budgetRolloverMonth)
        root.put("energyTankBonus", energyTankBonus)
        root.put("energyUpdatedAt", energyUpdatedAt)
        root.put("budgetCarry", JSONObject().apply { budgetCarry.forEach { (k, v) -> put(k, v) } })
        root.put("setupDismissed", setupDismissed)
        root.put("auditLog", JSONArray().apply {
            auditLog.forEach { a ->
                put(JSONObject().apply {
                    put("id", a.id)
                    put("at", a.at)
                    put("kind", a.kind)
                    put("action", a.action)
                    put("detail", a.detail)
                })
            }
        })
        root.put("mood", mood)
        root.put("gitOwner", gitOwner)
        root.put("gitRepo", gitRepo)
        root.put("gitProjects", JSONArray(gitProjects))
        root.put("developerRole", developerRole)
        root.put("accent", accent)
        root.put("avatar", avatar)
        root.put("premium", premium)
        root.put("licenseCode", licenseCode)
        root.put("ownedBackgrounds", JSONArray(ownedBackgrounds))
        root.put("ownedStickerPacks", JSONArray(ownedStickerPacks))
        root.put("ownedEmojiPacks", JSONArray(ownedEmojiPacks))
        root.put("ownedThemes", JSONArray(ownedThemes))
        root.put("coachSeen", JSONArray(coachSeen))
        root.put("journalAskWhy", journalAskWhy)
        root.put("journalLock", journalLock)
        root.put("journalBackupEvery", journalBackupEvery)
        root.put("journalDefaultMood", journalDefaultMood)
        root.put("journalMemories", journalMemories)
        root.put("journalNoWatermark", journalNoWatermark)
        root.put("booksView", booksView)
        root.put("toolsPinned", org.json.JSONArray(toolsPinned).toString())
        root.put("workoutGoal", workoutGoal)
        root.put("workoutGender", workoutGender)
        root.put("workoutFreeMin", workoutFreeMin)
        root.put("workoutReminderHour", workoutReminderHour)
        root.put("workoutStrainDays", workoutStrainDays)
        root.put("workoutRestUntil", workoutRestUntil)
        root.put("sleepBedtimeLock", sleepBedtimeLock)
        root.put("sleepBedtimeHour", sleepBedtimeHour)
        root.put("sleepUnlockUntil", sleepUnlockUntil)
        root.put("vaultFirstDeleteWarned", vaultFirstDeleteWarned)
        root.put("vaultSyncCode", vaultSyncCode)
        root.put("notifPersistent", notifPersistent)
        root.put("notifTonePrayer", notifTonePrayer)
        root.put("notifToneAlarm", notifToneAlarm)
        root.put("notifToneRing", notifToneRing)
        root.put("journalAutoSync", journalAutoSync)
        root.put("journalLastSync", journalLastSync)
        root.put("lockEnabled", lockEnabled)
        root.put("lockType", lockType)
        root.put("taskShowDone", taskShowDone)
        root.put("taskSort", taskSort)
        root.put("moneyScopeAll", moneyScopeAll)
        root.put("waterGoalMlOverride", waterGoalMlOverride)
        root.put("weekStart", weekStart)
        root.put("use24h", use24h)
        root.put("hidePattern", hidePattern)
        root.put("lockSecretHash", lockSecretHash)
        root.put("lockSalt", lockSalt)
        root.put("biometricEnabled", biometricEnabled)
        root.put("rightsAccepted", rightsAccepted)
        root.put("campaigns", JSONArray().apply {
            campaigns.forEach { c ->
                put(JSONObject().apply {
                    put("id", c.id)
                    put("title", c.title)
                    put("target", c.target)
                    put("checkins", c.checkins)
                    put("startedAt", c.startedAt)
                    put("lastCheckin", c.lastCheckin)
                })
            }
        })
        root.put("accounts", JSONArray().apply { accounts.forEach { put(it.toJson()) } })
        root.put("accountDevices", JSONArray().apply { accountDevices.forEach { put(it.toJson()) } })
        root.put("accountRelations", JSONArray().apply { accountRelations.forEach { put(it.toJson()) } })
        root.put("screenshots", JSONArray().apply { screenshots.forEach { put(it.toJson()) } })
        root.put("linkedNotes", JSONArray().apply { linkedNotes.forEach { put(it.toJson()) } })
        root.put("extras", JSONArray().apply { extras.forEach { put(it.toJson()) } })
        root.put("shields", shields)
        root.put("frozenDay", frozenDay)
        root.put("starterSeeded", starterSeeded)
        root.put("habits", JSONArray().apply {
            habits.forEach { h ->
                put(JSONObject().apply {
                    put("id", h.id)
                    put("title", h.title)
                    put("streak", h.streak)
                    put("best", h.best)
                    put("lastDay", h.lastDay)
                })
            }
        })
        root.put("smsSeen", JSONArray().apply { smsSeen.forEach { put(it) } })
        root.put("blockerOn", blockerOn)
        root.put("blockStart", blockStart)
        root.put("blockEnd", blockEnd)
        root.put("wallets", JSONArray().apply {
            wallets.forEach { w ->
                put(JSONObject().apply {
                    put("id", w.id)
                    put("name", w.name)
                    put("balance", w.balance)
                    put("currency", w.currency)
                })
            }
        })
        root.put("notifications", JSONArray().apply {
            notifications.forEach { n ->
                put(JSONObject().apply {
                    put("id", n.id)
                    put("pkg", n.pkg)
                    put("title", n.title)
                    put("text", n.text)
                    put("at", n.at)
                })
            }
        })
        root.put("notificationCaptureEnabled", notificationCaptureEnabled)
        root.put("usageStatusEnabled", usageStatusEnabled)
        root.put("notificationCapturePackages", JSONArray(notificationCapturePackages.toList()))
        root.put("notificationCleanupEnabled", notificationCleanupEnabled)
        root.put("notificationCleanupPackages", JSONArray(notificationCleanupPackages.toList()))
        root.put("notificationCleanupKeepPackages", JSONArray(notificationCleanupKeepPackages.toList()))
        root.put("favoriteNotificationIds", JSONArray().apply { favoriteNotificationIds.forEach { put(it) } })
        root.put("notificationRules", JSONArray().apply { notificationRules.forEach { rule -> put(JSONObject().apply {
            put("id", rule.id); put("packageName", rule.packageName); put("keyword", rule.keyword); put("action", rule.action); put("soundUri", rule.soundUri); put("bypassDnd", rule.bypassDnd)
        }) } })
        root.put("vault", JSONArray().apply {
            vault.forEach { v ->
                put(JSONObject().apply {
                    put("id", v.id)
                    put("payload", v.payload)
                    put("at", v.at)
                })
            }
        })
        root.put("blockedApps", JSONArray().apply { blockedApps.forEach { put(it) } })
        root.put("blockedDomains", JSONArray().apply { blockedDomains.forEach { put(it) } })
        root.put("blockedInternalFeatures", JSONArray().apply { blockedInternalFeatures.forEach { put(it) } })
        root.put("usageLimits", JSONArray().apply {
            usageLimits.forEach { rule ->
                put(JSONObject().apply {
                    put("id", rule.id); put("name", rule.name)
                    put("packages", JSONArray(rule.packages)); put("domains", JSONArray(rule.domains))
                    put("mode", rule.mode); put("dailyMinutes", rule.dailyMinutes)
                    put("startMinutes", rule.startMinutes); put("endMinutes", rule.endMinutes); put("active", rule.active)
                })
            }
        })

        root.put("tasks", JSONArray().apply {
            tasks.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("title", t.title)
                    put("note", t.note)
                    put("priority", t.priority.name)
                    put("done", t.done)
                    put("createdAt", t.createdAt)
                    put("dueAt", t.dueAt)
                    put("repeat", t.repeat)
                    put("list", t.list)
                    put("repeatParentId", t.repeatParentId)
                    put("completedAt", t.completedAt)
                })
            }
        })
        root.put("taskArchive", JSONArray().apply {
            taskArchive.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("title", t.title)
                    put("note", t.note)
                    put("priority", t.priority.name)
                    put("done", t.done)
                    put("createdAt", t.createdAt)
                    put("dueAt", t.dueAt)
                    put("repeat", t.repeat)
                    put("list", t.list)
                    put("repeatParentId", t.repeatParentId)
                    put("completedAt", t.completedAt)
                })
            }
        })
        root.put("debts", JSONArray().apply {
            debts.forEach { debt ->
                put(JSONObject().apply {
                    put("id", debt.id)
                    put("person", debt.person)
                    put("amount", debt.amount)
                    put("owedByMe", debt.owedByMe)
                    put("note", debt.note)
                    put("settled", debt.settled)
                    put("at", debt.at)
                })
            }
        })
        root.put("ledger", JSONArray().apply {
            ledger.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("title", t.title)
                    put("amount", t.amount)
                    put("income", t.income)
                    put("category", t.category)
                    put("at", t.at)
                    put("note", t.note)
                    put("currency", t.currency)
                    put("source", t.source)
                })
            }
        })
        root.put("workouts", JSONArray().apply {
            workouts.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("kind", t.kind)
                    put("minutes", t.minutes)
                    put("at", t.at)
                })
            }
        })
        root.put("journal", JSONArray().apply { journal.forEach { put(it.toJournalJson()) } })
        root.put("water", JSONObject().apply {
            water.forEach { (day, cups) -> put(day, cups) }
        })
        root.put("prayers", JSONObject().apply {
            prayers.forEach { (day, ids) ->
                put(day, JSONArray().apply { ids.forEach { put(it) } })
            }
        })
        root.put("sleep", JSONArray().apply {
            sleep.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("hours", t.hours)
                    put("at", t.at)
                })
            }
        })
        root.put("sleepSense", JSONObject().apply {
            put("active", sleepSenseActive)
            put("startedAt", sleepSenseStartedAt)
            put("movements", sleepSenseMovements)
            put("interruptions", sleepSenseInterruptions)
            put("noisePercent", sleepSenseNoisePercent)
        })
        root.put("sleepSenseHistory", JSONArray().apply {
            sleepSenseHistory.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("startedAt", t.startedAt)
                    put("endedAt", t.endedAt)
                    put("score", t.score)
                    put("movements", t.movements)
                    put("interruptions", t.interruptions)
                    put("noisePercent", t.noisePercent)
                })
            }
        })
        root.put("learningPlans", JSONArray().apply {
            learningPlans.forEach { put(it.toJson()) }
        })
        root.put("learn", JSONArray().apply {
            learn.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("title", t.title)
                    put("minutes", t.minutes)
                    put("target", t.target)
                    put("rewarded", t.rewarded)
                })
            }
        })
        root.put("books", JSONArray().apply {
            books.forEach { t ->
                put(JSONObject().apply {
                    put("id", t.id)
                    put("title", t.title)
                    put("page", t.page)
                    put("pages", t.pages)
                    put("rewarded", t.rewarded)
                })
            }
        })
        root.put("prayerLate", JSONObject().apply {
            prayerLate.forEach { (day, map) ->
                put(day, JSONObject().apply {
                    map.forEach { (key, v) -> put(key, JSONArray().apply { v.forEach { put(it) } }) }
                })
            }
        })
        root.put("prayerCity", prayerCity)
        root.put("prayerLat", prayerLat)
        root.put("prayerLng", prayerLng)
        root.put("faithDays", JSONArray().apply { faithDays.forEach { put(it) } })
        root.put("sleepDays", JSONArray().apply { sleepDays.forEach { put(it) } })

        return root.toString()
    }

    private fun save() {
        val text = snapshot()
        val key = activeAccountKey
        if (key.isNotBlank()) {
            val now = System.currentTimeMillis()
            savedAccounts = savedAccounts.map { account ->
                if (account.key == key) account.copy(
                    state = text, token = authToken, name = accountName,
                    email = accountEmail, updatedAt = now
                ) else account
            }
        }
        if (key.isNotBlank()) writeAccounts(savedAccounts)
        io.execute {
            runCatching { writeAtomic(file, text) }
                .onFailure { Log.e("Store", "Failed to save state", it) }
        }
    }

    private fun writeAtomic(target: File, text: String) {
        val temp = File(target.parentFile, target.name + ".tmp")
        FileOutputStream(temp).use { out ->
            out.write(text.toByteArray(Charsets.UTF_8))
            out.fd.sync()
        }
        try {
            Files.move(temp.toPath(), target.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)
        } catch (e: AtomicMoveNotSupportedException) {
            Files.move(temp.toPath(), target.toPath(), StandardCopyOption.REPLACE_EXISTING)
        }
    }

    private fun preserveCorrupt() {
        runCatching {
            file.copyTo(File(file.parentFile, "state.corrupt.json"), overwrite = true)
        }
    }

    private fun legacyAccountKey(id: Long, email: String): String = "$id:" + email.trim().lowercase()

    private fun accountKey(id: Long, email: String, base: String = serverUrl): String =
        Api.normalizeBase(base) + "|" + legacyAccountKey(id, email)

    private fun preserveAccountIdentity(target: JSONObject, current: JSONObject) {
        listOf("authToken", "accountId", "accountName", "accountEmail", "serverUrl", "appToken", "deviceUid").forEach { key ->
            if (current.has(key)) target.put(key, current.get(key))
        }
    }

    private fun stateMatchesAccount(state: JSONObject, account: SavedAccount, allowLegacySignedOut: Boolean = false): Boolean {
        val id = state.optLong("accountId", 0L)
        val email = state.optString("accountEmail", "")
        val base = state.optString("serverUrl", config.apiBase)
        return accountKey(id, email, base) == account.key ||
            (allowLegacySignedOut && account.token.isBlank() && id == 0L && email.isBlank() &&
                accountKey(account.userId, account.email, base) == account.key)
    }

    private fun readAccounts() {
        if (!accountsFile.isFile) return
        runCatching {
            val root = JSONObject(accountsFile.readText())
            activeAccountKey = root.optString("active", "")
            val arr = root.optJSONArray("accounts")
            val list = ArrayList<SavedAccount>()
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val o = arr.optJSONObject(i) ?: continue
                    list.add(
                        SavedAccount(
                            key = o.optString("key"),
                            email = o.optString("email"),
                            name = o.optString("name"),
                            userId = o.optLong("userId"),
                            token = o.optString("token"),
                            state = o.optString("state"),
                            updatedAt = o.optLong("updatedAt"),
                            passHash = o.optString("passHash"),
                            passSalt = o.optString("passSalt")
                        )
                    )
                }
            }
            val previousActive = activeAccountKey
            val migrated = list.filter { it.key.isNotBlank() }.map { account ->
                if (account.key != legacyAccountKey(account.userId, account.email)) account
                else {
                    val base = runCatching { JSONObject(account.state).optString("serverUrl", config.apiBase) }
                        .getOrDefault(config.apiBase)
                    val newKey = accountKey(account.userId, account.email, base)
                    if (account.key == previousActive) activeAccountKey = newKey
                    account.copy(key = newKey)
                }
            }
            savedAccounts = migrated
        }.onFailure { Log.e("Store", "Failed to read accounts", it) }
    }

    private fun writeAccounts(list: List<SavedAccount>) {
        val root = JSONObject()
            .put("active", activeAccountKey)
            .put("accounts", JSONArray().apply {
                list.forEach { a ->
                    put(
                        JSONObject()
                            .put("key", a.key)
                            .put("email", a.email)
                            .put("name", a.name)
                            .put("userId", a.userId)
                            .put("token", a.token)
                            .put("state", a.state)
                            .put("updatedAt", a.updatedAt)
                            .put("passHash", a.passHash)
                            .put("passSalt", a.passSalt)
                    )
                }
            })
        val text = root.toString()
        io.execute {
            runCatching { writeAtomic(accountsFile, text) }
                .onFailure { Log.e("Store", "Failed to write accounts", it) }
        }
    }

    companion object {
        @Volatile
        private var shared: Store? = null

        fun of(context: Context): Store {
            shared?.let { return it }
            return synchronized(this) {
                shared ?: Store(context.applicationContext).also { shared = it }
            }
        }
    }

    private fun read(restored: JSONObject? = null): Boolean {
        if (restored == null && !file.exists()) return true
        return try {
            val root = restored ?: JSONObject(file.readText())
            onboarded = root.optBoolean("onboarded", false)
            points = root.optInt("points", 0)
            xp = root.optInt("xp", 0)
            energy = root.optInt("energy", config.energyMax).coerceIn(0, energyMax())
            energyDay = root.optString("energyDay", energyDay)
            seq = root.optLong("seq", 1L).coerceAtLeast(1L)
            profileName = root.optString("profileName", "")
            profileAge = root.optInt("profileAge", 0)
            profileGender = root.optString("profileGender", "")
            profileBirthDay = root.optInt("profileBirthDay", 0)
            profileBirthMonth = root.optInt("profileBirthMonth", 0)
            profileBirthYear = root.optInt("profileBirthYear", 0)
            profileNationality = root.optString("profileNationality", "")
            profileHeight = root.optInt("profileHeight", 0)
            profileWeight = root.optInt("profileWeight", 0)
            profilePhotoPath = root.optString("profilePhotoPath", "")
            profileGoal = root.optString("profileGoal", "")
            profileTeam = root.optString("profileTeam", "")
            joinedAt = root.optLong("joinedAt", 0L)
            serverUrl = Api.normalizeBase(root.optString("serverUrl", config.apiBase))
            authToken = root.optString("authToken", "")
            appToken = root.optString("appToken", config.appToken)
            if (deviceUid.isBlank()) deviceUid = root.optString("deviceUid", "")
            accountId = root.optLong("accountId", 0L)
            accountName = root.optString("accountName", "")
            accountEmail = root.optString("accountEmail", "")
            localAccountName = root.optString("localAccountName", "")
            localAccountEmail = root.optString("localAccountEmail", "")
            localAccountHash = root.optString("localAccountHash", "")
            localAccountSalt = root.optString("localAccountSalt", "")
            hiddenApps = root.optJSONArray("hiddenApps").strings().toSet()
            hiddenRoutes = root.optJSONArray("hiddenRoutes").strings().toSet()
            routeOrder = root.optJSONArray("routeOrder").strings()
            mainTabOrder = root.optJSONArray("mainTabOrder").strings().filter { it in MAIN_TAB_KEYS }
            privacyMode = root.optBoolean("privacyMode", false)
            budgetRolloverMonth = root.optString("budgetRolloverMonth", "")
            energyTankBonus = root.optInt("energyTankBonus", 0)
            energyUpdatedAt = root.optLong("energyUpdatedAt", 0L)
            budgetCarry = root.optJSONObject("budgetCarry")?.let { obj ->
                val out = mutableMapOf<String, Double>()
                for (key in obj.keys()) out[key] = obj.optDouble(key, 0.0)
                out
            } ?: emptyMap()
            setupDismissed = root.optBoolean("setupDismissed", false)
            auditLog = root.optJSONArray("auditLog").mapObjects {
                AuditEntry(
                    id = it.optLong("id"),
                    at = it.optLong("at"),
                    kind = it.optString("kind"),
                    action = it.optString("action"),
                    detail = it.optString("detail")
                )
            }
            mood = root.optString("mood", "all")
            // Never restored into state: the migration reads it once from disk and
            // moves it to the Keystore store; it is not written back.
            gitToken = ""
            gitOwner = root.optString("gitOwner", "yswef")
            gitRepo = root.optString("gitRepo", "yousuf-toolkit-app")
            gitProjects = root.optJSONArray("gitProjects").strings()
            developerRole = root.optString("developerRole", "")
            accent = core.design.experience.ExperienceCatalog.migrateKey(root.optString("accent", "violet"))
            avatar = root.optInt("avatar", 0).coerceIn(0, 7)
            premium = root.optBoolean("premium", false)
            licenseCode = root.optString("licenseCode", "")
            ownedBackgrounds = root.stringSet("ownedBackgrounds").ifEmpty { setOf("cream", "sky") }
            ownedStickerPacks = root.stringSet("ownedStickerPacks").ifEmpty { setOf("free-1", "free-2") }
            ownedEmojiPacks = root.stringSet("ownedEmojiPacks").ifEmpty { setOf("free-1", "free-2") }
            ownedThemes = root.stringSet("ownedThemes")
            coachSeen = root.stringSet("coachSeen")
            journalAskWhy = root.optBoolean("journalAskWhy", false)
            journalLock = root.optBoolean("journalLock", false)
            journalBackupEvery = root.optInt("journalBackupEvery", 0)
            journalDefaultMood = root.optString("journalDefaultMood", "😊")
            journalMemories = root.optBoolean("journalMemories", true)
            journalNoWatermark = root.optBoolean("journalNoWatermark", false)
            booksView = root.optString("booksView", "medium")
            toolsPinned = org.json.JSONArray(root.optString("toolsPinned", "[]")).let { arr ->
                (0 until arr.length()).map { arr.getString(it) }
            }
            workoutGoal = root.optString("workoutGoal", "")
            workoutGender = root.optString("workoutGender", "male")
            workoutFreeMin = root.optInt("workoutFreeMin", 30)
            workoutReminderHour = root.optInt("workoutReminderHour", 17)
            workoutStrainDays = root.optInt("workoutStrainDays", 0)
            workoutRestUntil = root.optLong("workoutRestUntil", 0L)
            sleepBedtimeLock = root.optBoolean("sleepBedtimeLock", false)
            sleepBedtimeHour = root.optInt("sleepBedtimeHour", 22)
            sleepUnlockUntil = root.optLong("sleepUnlockUntil", 0L)
            vaultFirstDeleteWarned = root.optBoolean("vaultFirstDeleteWarned", false)
            vaultSyncCode = root.optBoolean("vaultSyncCode", false)
            notifPersistent = root.optBoolean("notifPersistent", false)
            notifTonePrayer = root.optString("notifTonePrayer", "app")
            notifToneAlarm = root.optString("notifToneAlarm", "app")
            notifToneRing = root.optString("notifToneRing", "app")
            journalAutoSync = root.optBoolean("journalAutoSync", false) && premium
            journalLastSync = root.optLong("journalLastSync", 0L)
            lockEnabled = root.optBoolean("lockEnabled", false)
            lockType = root.optString("lockType", "pin")
            taskShowDone = root.optBoolean("taskShowDone", true)
            taskSort = root.optString("taskSort", "due")
            moneyScopeAll = root.optBoolean("moneyScopeAll", true)
            waterGoalMlOverride = root.optInt("waterGoalMlOverride", 0)
            weekStart = root.optString("weekStart", "sat")
            use24h = root.optBoolean("use24h", true)
            hidePattern = root.optBoolean("hidePattern", false)
            lockSecretHash = root.optString("lockSecretHash", "")
            lockSalt = root.optString("lockSalt", "")
            biometricEnabled = root.optBoolean("biometricEnabled", false)
            rightsAccepted = root.optBoolean("rightsAccepted", false)
            campaigns = root.optJSONArray("campaigns").mapObjects {
                Campaign(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    target = it.optInt("target", 1),
                    checkins = it.optInt("checkins", 0),
                    startedAt = it.optLong("startedAt"),
                    lastCheckin = it.optLong("lastCheckin")
                )
            }
            smsSeen = root.stringSet("smsSeen")
            blockerOn = root.optBoolean("blockerOn", false)
            blockStart = root.optInt("blockStart", 22 * 60).coerceIn(0, 1439)
            blockEnd = root.optInt("blockEnd", 6 * 60).coerceIn(0, 1439)
            wallets = root.optJSONArray("wallets").mapObjects {
                Wallet(
                    id = it.optLong("id"),
                    name = it.optString("name"),
                    balance = it.optDouble("balance", 0.0),
                    currency = normalizeCurrency(it.optString("currency").ifBlank { currencyFromWalletName(it.optString("name")) })
                )
            }
            notifications = root.optJSONArray("notifications").mapObjects {
                NotifEntry(
                    id = it.optLong("id"),
                    pkg = it.optString("pkg"),
                    title = it.optString("title"),
                    text = it.optString("text"),
                    at = it.optLong("at")
                )
            }
            notificationCaptureEnabled = root.optBoolean("notificationCaptureEnabled", false)
            if (!devicePreferences.contains("usageStatusEnabled")) {
                usageStatusEnabled = root.optBoolean("usageStatusEnabled", false)
            }
            notificationCapturePackages = root.optJSONArray("notificationCapturePackages").strings().toSet()
            notificationCleanupEnabled = root.optBoolean("notificationCleanupEnabled", false)
            notificationCleanupPackages = root.optJSONArray("notificationCleanupPackages").strings().toSet()
            notificationCleanupKeepPackages = root.optJSONArray("notificationCleanupKeepPackages").strings().toSet()
            favoriteNotificationIds = root.optJSONArray("favoriteNotificationIds").let { array -> (0 until (array?.length() ?: 0)).map { index -> array?.optLong(index) ?: 0L }.filter { it > 0L }.toSet() }
            notificationRules = root.optJSONArray("notificationRules").mapObjects {
                NotificationRule(it.optLong("id"), it.optString("packageName"), it.optString("keyword"), it.optString("action"), it.optString("soundUri"), it.optBoolean("bypassDnd", false))
            }
            vault = root.optJSONArray("vault").mapObjects {
                VaultNote(
                    id = it.optLong("id"),
                    payload = it.optString("payload"),
                    at = it.optLong("at")
                )
            }
            blockedApps = root.stringSet("blockedApps")
            blockedDomains = root.optJSONArray("blockedDomains").strings()
            blockedInternalFeatures = root.optJSONArray("blockedInternalFeatures").strings().toSet()
            usageLimits = root.optJSONArray("usageLimits").mapObjects {
                UsageLimitRule(
                    id = it.optLong("id"), name = it.optString("name", "حد استخدام"),
                    packages = it.optJSONArray("packages").strings().toSet(), domains = it.optJSONArray("domains").strings().toSet(),
                    mode = it.optString("mode", "schedule"), dailyMinutes = it.optInt("dailyMinutes", 60).coerceAtLeast(1),
                    startMinutes = it.optInt("startMinutes", 22 * 60).coerceIn(0, 1439), endMinutes = it.optInt("endMinutes", 6 * 60).coerceIn(0, 1439),
                    active = it.optBoolean("active", true)
                )
            }

            tasks = root.optJSONArray("tasks").mapObjects {
                Task(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    note = it.optString("note"),
                    priority = priorityOf(it.optString("priority")),
                    done = it.optBoolean("done"),
                    createdAt = it.optLong("createdAt"),
                    dueAt = it.optLong("dueAt"),
                    repeat = it.optString("repeat"),
                    list = it.optString("list"),
                    repeatParentId = it.optLong("repeatParentId", 0L),
                    completedAt = it.optLong("completedAt", 0L)
                )
            }
            taskArchive = root.optJSONArray("taskArchive").mapObjects {
                Task(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    note = it.optString("note"),
                    priority = priorityOf(it.optString("priority")),
                    done = it.optBoolean("done"),
                    createdAt = it.optLong("createdAt"),
                    dueAt = it.optLong("dueAt"),
                    repeat = it.optString("repeat"),
                    list = it.optString("list"),
                    repeatParentId = it.optLong("repeatParentId", 0L),
                    completedAt = it.optLong("completedAt", 0L)
                )
            }
            debts = root.optJSONArray("debts").mapObjects {
                Debt(
                    id = it.optLong("id"),
                    person = it.optString("person"),
                    amount = it.optDouble("amount", 0.0),
                    owedByMe = it.optBoolean("owedByMe"),
                    note = it.optString("note"),
                    settled = it.optBoolean("settled"),
                    at = it.optLong("at")
                )
            }
            ledger = root.optJSONArray("ledger").mapObjects {
                Ledger(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    amount = it.optDouble("amount", 0.0),
                    income = it.optBoolean("income"),
                    category = it.optString("category", "other"),
                    at = it.optLong("at"),
                    note = it.optString("note"),
                    currency = normalizeCurrency(it.optString("currency", "YER")),
                    source = it.optString("source", "manual")
                )
            }
            workouts = root.optJSONArray("workouts").mapObjects {
                Workout(
                    id = it.optLong("id"),
                    kind = it.optString("kind", "strength"),
                    minutes = it.optInt("minutes"),
                    at = it.optLong("at")
                )
            }
            journal = root.optJSONArray("journal").mapObjects { it.toJournalEntry() }
            water = root.optJSONObject("water").toIntMap()
            prayers = root.optJSONObject("prayers").toSetMap()
            run {
                val lateObj = root.optJSONObject("prayerLate")
                val out = mutableMapOf<String, Map<String, List<String>>>()
                lateObj?.keys()?.forEach { day ->
                    val inner = lateObj.optJSONObject(day) ?: return@forEach
                    val m = mutableMapOf<String, List<String>>()
                    inner.keys()?.forEach { key ->
                        val arr = inner.optJSONArray(key) ?: return@forEach
                        m[key] = (0 until arr.length()).map { arr.optString(it) }
                    }
                    out[day] = m
                }
                prayerLate = out
            }
            prayerCity = root.optString("prayerCity", prayerCity)
            prayerLat = root.optDouble("prayerLat", prayerLat)
            prayerLng = root.optDouble("prayerLng", prayerLng)
            sleep = root.optJSONArray("sleep").mapObjects {
                SleepLog(
                    id = it.optLong("id"),
                    hours = it.optDouble("hours", 0.0),
                    at = it.optLong("at")
                )
            }
            val sense = root.optJSONObject("sleepSense")
            sleepSenseActive = sense?.optBoolean("active", false) ?: false
            sleepSenseStartedAt = sense?.optLong("startedAt", 0L) ?: 0L
            sleepSenseMovements = sense?.optInt("movements", 0) ?: 0
            sleepSenseInterruptions = sense?.optInt("interruptions", 0) ?: 0
            sleepSenseNoisePercent = sense?.optInt("noisePercent", 0) ?: 0
            sleepSenseHistory = root.optJSONArray("sleepSenseHistory").mapObjects {
                SleepSenseRecord(
                    id = it.optLong("id"),
                    startedAt = it.optLong("startedAt"),
                    endedAt = it.optLong("endedAt"),
                    score = it.optInt("score"),
                    movements = it.optInt("movements"),
                    interruptions = it.optInt("interruptions"),
                    noisePercent = it.optInt("noisePercent")
                )
            }
            learningPlans = root.optJSONArray("learningPlans").mapObjects { it.toLearningPlan() }
            learn = root.optJSONArray("learn").mapObjects {
                LearnItem(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    minutes = it.optInt("minutes"),
                    target = it.optInt("target"),
                    rewarded = it.optBoolean("rewarded")
                )
            }
            books = root.optJSONArray("books").mapObjects {
                Book(
                    id = it.optLong("id"),
                    title = it.optString("title"),
                    page = it.optInt("page"),
                    pages = it.optInt("pages"),
                    rewarded = it.optBoolean("rewarded")
                )
            }
            accounts = root.optJSONArray("accounts").mapObjects { it.toAccount() }
            accountDevices = root.optJSONArray("accountDevices").mapObjects { it.toAccountDevice() }
            accountRelations = root.optJSONArray("accountRelations").mapObjects { it.toAccountRelation() }
            screenshots = root.optJSONArray("screenshots").mapObjects { it.toScreenshot() }
            linkedNotes = root.optJSONArray("linkedNotes").mapObjects { it.toLinkedNote() }
            extras = root.optJSONArray("extras").mapObjects { it.toExtra() }
            shields = root.optInt("shields", 0)
            frozenDay = root.optString("frozenDay", "")
            starterSeeded = root.optBoolean("starterSeeded", false)
            habits = root.optJSONArray("habits").mapObjects {
                Habit(it.optLong("id"), it.optString("title"), it.optInt("streak"), it.optInt("best"), it.optString("lastDay"))
            }
            faithDays = root.stringSet("faithDays")
            sleepDays = root.stringSet("sleepDays")
            true
        } catch (t: Throwable) {
            Log.e("Store", "Failed to read state", t)
            if (restored == null) preserveCorrupt()
            false
        }
    }
}

private fun JournalEntry.toJournalJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("body", body)
    put("at", at)
    put("mood", mood)
    put("background", background)
    put("richBody", richBody)
    put("font", font)
    put("colors", colors)
    put("drawings", drawings)
    put("stickers", stickers)
    put("images", images)
    put("emojiPack", emojiPack)
    put("stickerPack", stickerPack)
    put("voicePath", voicePath)
    put("hasTime", hasTime)
    put("syncedAt", syncedAt)
}

private fun JSONObject.toJournalEntry(): JournalEntry = JournalEntry(
    id = optLong("id"),
    title = optString("title"),
    body = optString("body"),
    at = optLong("at"),
    mood = optString("mood", ""),
    background = optString("background", "cream"),
    richBody = optString("richBody", ""),
    font = optString("font", "Cairo"),
    colors = optString("colors", ""),
    drawings = optString("drawings", ""),
    stickers = optString("stickers", ""),
    images = optString("images", ""),
    emojiPack = optString("emojiPack", "free-1"),
    stickerPack = optString("stickerPack", "free-1"),
    voicePath = optString("voicePath", ""),
    hasTime = optBoolean("hasTime", false),
    syncedAt = optLong("syncedAt", 0L)
)

private fun LearningLesson.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("minutes", minutes)
    put("test", test)
    put("motivation", motivation)
    put("done", done)
}

private fun JSONObject.toLearningLesson(): LearningLesson = LearningLesson(
    id = optLong("id"),
    title = optString("title"),
    minutes = optInt("minutes", 0),
    test = optString("test", ""),
    motivation = optString("motivation", ""),
    done = optBoolean("done", false)
)

private fun LearningPlan.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("subject", subject)
    put("category", category)
    put("level", level)
    put("goals", JSONArray().apply { goals.forEach { put(it) } })
    put("mode", mode)
    put("minutes", minutes)
    put("lessons", JSONArray().apply { lessons.forEach { put(it.toJson()) } })
    put("motivations", JSONArray().apply { motivations.forEach { put(it) } })
    put("tasks", JSONArray().apply { tasks.forEach { put(it) } })
    put("habits", JSONArray().apply { habits.forEach { put(it) } })
    put("tests", JSONArray().apply { tests.forEach { put(it) } })
    put("courseMd", courseMd)
    put("roadmapXml", roadmapXml)
    put("siteHtml", siteHtml)
    put("planJson", planJson)
    put("status", status)
    put("serverId", serverId)
    put("siteUrl", siteUrl)
    put("createdAt", createdAt)
}

private fun JSONObject.toLearningPlan(): LearningPlan = LearningPlan(
    id = optLong("id"),
    title = optString("title"),
    subject = optString("subject"),
    category = optString("category"),
    level = optString("level"),
    goals = optJSONArray("goals").strings(),
    mode = optString("mode", "daily"),
    minutes = optInt("minutes", 0),
    lessons = optJSONArray("lessons").mapObjects { it.toLearningLesson() },
    motivations = optJSONArray("motivations").strings(),
    tasks = optJSONArray("tasks").strings(),
    habits = optJSONArray("habits").strings(),
    tests = optJSONArray("tests").strings(),
    courseMd = optString("courseMd", ""),
    roadmapXml = optString("roadmapXml", ""),
    siteHtml = optString("siteHtml", ""),
    planJson = optString("planJson", ""),
    status = optString("status", "local"),
    serverId = optLong("serverId", 0L),
    siteUrl = optString("siteUrl", ""),
    createdAt = optLong("createdAt", 0L)
)

private fun priorityOf(value: String): Priority =
    runCatching { Priority.valueOf(value) }.getOrDefault(Priority.NORMAL)

private inline fun <T> JSONArray?.mapObjects(block: (JSONObject) -> T): List<T> {
    if (this == null) return emptyList()
    val out = ArrayList<T>(length())
    for (i in 0 until length()) out.add(block(optJSONObject(i) ?: JSONObject()))
    return out
}

private fun JSONObject?.toIntMap(): Map<String, Int> {
    if (this == null) return emptyMap()
    val out = mutableMapOf<String, Int>()
    val keys = keys()
    while (keys.hasNext()) {
        val key = keys.next()
        out[key] = optInt(key, 0)
    }
    return out
}

private fun JSONObject?.toSetMap(): Map<String, Set<String>> {
    if (this == null) return emptyMap()
    val out = mutableMapOf<String, Set<String>>()
    val keys = keys()
    while (keys.hasNext()) {
        val key = keys.next()
        val arr = optJSONArray(key) ?: continue
        val set = mutableSetOf<String>()
        for (i in 0 until arr.length()) set.add(arr.optString(i))
        out[key] = set
    }
    return out
}

private fun JSONArray?.strings(): List<String> {
    if (this == null) return emptyList()
    val out = ArrayList<String>(length())
    for (i in 0 until length()) out.add(optString(i))
    return out
}

private fun JSONObject.stringSet(key: String): Set<String> {
    val arr = optJSONArray(key) ?: return emptySet()
    val out = mutableSetOf<String>()
    for (i in 0 until arr.length()) out.add(arr.optString(i))
    return out
}


private fun AccountItem.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("username", username)
    put("email", email)
    put("password", password ?: "")
    put("totp", totp ?: "")
    put("layer", layer)
    put("category", category)
    put("recoveryEmail", recoveryEmail)
    put("recoveryPhone", recoveryPhone)
    put("codes", codes ?: "")
    put("notes", notes ?: "")
    put("updatedAt", updatedAt)
}

private fun JSONObject.toAccount(): AccountItem = AccountItem(
    optLong("id"), optString("title"), optString("username"), optString("email"),
    optString("password").ifBlank { null }, optString("totp").ifBlank { null },
    optString("layer", "normal"), optString("category", "other"),
    optString("recoveryEmail"), optString("recoveryPhone"),
    optString("codes").ifBlank { null }, optString("notes").ifBlank { null },
    optLong("updatedAt")
)

private fun AccountDevice.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("name", name)
    put("platform", platform)
    put("lastSeen", lastSeen)
    put("current", current)
}

private fun JSONObject.toAccountDevice(): AccountDevice = AccountDevice(
    optLong("id"), optString("name"), optString("platform", "android"),
    optLong("lastSeen"), optBoolean("current")
)

private fun AccountRelation.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("fromId", fromId)
    put("toId", toId)
    put("kind", kind)
}

private fun JSONObject.toAccountRelation(): AccountRelation =
    AccountRelation(optLong("id"), optLong("fromId"), optLong("toId"), optString("kind"))

private fun ScreenshotItem.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("label", label)
    put("mime", mime)
    put("payload", payload)
    put("at", at)
}

private fun JSONObject.toScreenshot(): ScreenshotItem =
    ScreenshotItem(optLong("id"), optString("label"), optString("mime", "image/jpeg"), optString("payload"), optLong("at"))

private fun LinkedNote.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("title", title)
    put("body", body)
    put("tags", tags)
    put("at", at)
}

private fun JSONObject.toLinkedNote(): LinkedNote =
    LinkedNote(optLong("id"), optString("title"), optString("body"), optString("tags"), optLong("at"))

private fun ExtraRecord.toJson(): JSONObject = JSONObject().apply {
    put("id", id)
    put("kind", kind)
    put("title", title)
    put("detail", detail)
    put("amount", amount)
    put("status", status)
    put("dueAt", dueAt)
    put("createdAt", createdAt)
    put("currency", currency)
}

private fun JSONObject.toExtra(): ExtraRecord = ExtraRecord(
    optLong("id"), optString("kind"), optString("title"), optString("detail"),
    optDouble("amount", 0.0), optString("status", "open"), optLong("dueAt"), optLong("createdAt"),
    if (optString("currency", "YER").uppercase() == "SAR") "SAR" else "YER"
)

data class SavedAccount(
    val key: String,
    val email: String,
    val name: String,
    val userId: Long,
    val token: String,
    val state: String,
    val updatedAt: Long,
    val passHash: String = "",
    val passSalt: String = ""
) {
    val serverBase: String get() = runCatching { JSONObject(state).optString("serverUrl", "") }.getOrDefault("")
    val applicationToken: String get() = runCatching { JSONObject(state).optString("appToken", "") }.getOrDefault("")
}

const val DEFAULT_WALLET = "الحساب الافتراضي"

val MAIN_TAB_KEYS = listOf("today", "tasks", "money", "tools")

private const val LESSON_POINTS = 5

private const val ARCHIVE_DONE_AFTER_MS = 30L * 24 * 60 * 60 * 1000

private const val ARCHIVE_MAX = 300

private const val AUDIT_MAX = 500

private fun csvCols(line: String): List<String> {
    val out = ArrayList<String>()
    val cur = StringBuilder()
    var quoted = false
    var i = 0
    while (i < line.length) {
        val c = line[i]
        when {
            c == '"' && quoted && i + 1 < line.length && line[i + 1] == '"' -> {
                cur.append('"')
                i++
            }
            c == '"' -> quoted = !quoted
            c == ',' && !quoted -> {
                out.add(cur.toString().trim())
                cur.setLength(0)
            }
            else -> cur.append(c)
        }
        i++
    }
    out.add(cur.toString().trim())
    return out
}

// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
