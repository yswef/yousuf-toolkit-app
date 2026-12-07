package core.device

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import data.local.Store

class BlockingAccessibilityService : AccessibilityService() {
    private var lastBlockedAt = 0L
    private var lastBlockedKey = ""
    private var usageCacheMinute = -1L
    private val usageMinutesCache = HashMap<String, Int>()

    companion object {
        @Volatile private var suppressedPackage: String? = null
        @Volatile private var suppressionUntil: Long = 0L
        fun suppressReopenBriefly(pkg: String) {
            suppressedPackage = pkg
            suppressionUntil = System.currentTimeMillis() + 8_000L
        }
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (event.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED &&
            event.eventType != AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED) return
        val pkg = event.packageName?.toString() ?: return
        if (pkg == packageName) return
        val now = System.currentTimeMillis()
        val suppressed = suppressedPackage
        if (suppressed != null && now < suppressionUntil && pkg == suppressed) return
        if (suppressed != null && (now >= suppressionUntil || pkg != suppressed)) suppressedPackage = null
        val store = Store.of(this)
        val relevantPackage = pkg in store.blockedApps || store.usageLimits.any { it.active && pkg in it.packages }
        val minuteBucket = System.currentTimeMillis() / 60_000L
        if (usageCacheMinute != minuteBucket) { usageCacheMinute = minuteBucket; usageMinutesCache.clear() }
        val usedMinutes = if (relevantPackage) usageMinutesCache.getOrPut(pkg) { AppUsage.packageMinutes(this, pkg) } else 0
        val isAppBlocked = relevantPackage && store.shouldBlockPackage(pkg, usedMinutes)
        val phrases = (if (store.blockerOn) store.blockedInternalFeatures else emptySet()).mapNotNull { key ->
            val split = key.indexOf('|')
            if (split <= 0 || key.substring(0, split) != pkg) null else key.substring(split + 1).trim().takeIf(String::isNotBlank)
        }
        val eventPieces = mutableListOf<String>().apply {
            event.text?.forEach { add(it.toString()) }
            event.contentDescription?.toString()?.let(::add)
        }
        if (store.blockerOn && (store.blockedDomains.isNotEmpty() || store.usageLimits.any { it.active && it.domains.isNotEmpty() })) {
            windowText(rootInActiveWindow, eventPieces, 0)
        }
        val eventText = eventPieces.joinToString(" ").lowercase()
        val matchedFeature = phrases.firstOrNull { it.lowercase() in eventText }
        val matchedDomain = Regex("(?:https?://)?(?:www\\.)?([a-z0-9][a-z0-9.-]*\\.[a-z]{2,})(?:/[^\\s]*)?", RegexOption.IGNORE_CASE)
            .findAll(eventText)
            .map { it.groupValues[1] }
            .firstOrNull(store::shouldBlockDomain)
        if (!isAppBlocked && matchedFeature == null && matchedDomain == null) return
        val blockKey = when {
            isAppBlocked -> pkg
            matchedFeature != null -> "$pkg|$matchedFeature"
            else -> "$pkg|$matchedDomain"
        }
        if (blockKey == lastBlockedKey && now - lastBlockedAt < 2_500L) return
        lastBlockedAt = now
        lastBlockedKey = blockKey
        val appName = AppUsage.label(packageManager, pkg)
        startActivity(Intent(this, BlockedFeatureActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
            putExtra(BlockedFeatureActivity.EXTRA_PACKAGE, pkg)
            putExtra(BlockedFeatureActivity.EXTRA_TITLE, when {
                isAppBlocked -> "تم حظر $appName"
                matchedFeature != null -> "تم حظر هذه الميزة"
                else -> "تم حظر هذا الموقع"
            })
            putExtra(BlockedFeatureActivity.EXTRA_MESSAGE, when {
                isAppBlocked -> "حد الاستخدام لهذا التطبيق نشط الآن."
                matchedFeature != null -> "تم حظر «$matchedFeature» في $appName وفق الإعداد الذي اخترته."
                else -> "الموقع $matchedDomain غير متاح وفق إعدادات الحجب لديك."
            })
        })
    }

    private fun windowText(node: android.view.accessibility.AccessibilityNodeInfo?, output: MutableList<String>, depth: Int) {
        if (node == null || depth > 20 || output.size > 200) return
        node.text?.toString()?.let(output::add)
        node.contentDescription?.toString()?.let(output::add)
        for (index in 0 until node.childCount) windowText(node.getChild(index), output, depth + 1)
    }

    override fun onInterrupt() = Unit
}
