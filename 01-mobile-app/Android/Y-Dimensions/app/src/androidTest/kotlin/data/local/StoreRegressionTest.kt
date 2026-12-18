// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package data.local

import android.content.Context
import android.content.ContextWrapper
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import domain.model.Priority
import java.io.File
import java.util.UUID
import java.util.concurrent.ExecutorService
import java.util.concurrent.TimeUnit
import org.json.JSONObject
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class StoreRegressionTest {
    private lateinit var directory: File
    private lateinit var context: Context
    private val stores = mutableListOf<Store>()

    @Before
    fun setUp() {
        val target = InstrumentationRegistry.getInstrumentation().targetContext
        directory = File(target.cacheDir, "store-regression-${UUID.randomUUID()}").apply { mkdirs() }
        context = object : ContextWrapper(target) {
            override fun getApplicationContext(): Context = this
            override fun getFilesDir(): File = directory
            override fun getSharedPreferences(name: String, mode: Int): android.content.SharedPreferences =
                target.getSharedPreferences("${directory.name}-$name", mode)
        }
    }

    private fun newStore(): Store = Store(context).also { stores.add(it) }

    private fun executor(store: Store): ExecutorService =
        Store::class.java.getDeclaredField("io").apply { isAccessible = true }.get(store) as ExecutorService

    private fun flush(store: Store) {
        executor(store).submit {}.get(15, TimeUnit.SECONDS)
    }

    @After
    fun tearDown() {
        stores.forEach {
            flush(it)
            executor(it).shutdown()
        }
        InstrumentationRegistry.getInstrumentation().targetContext.deleteSharedPreferences("${directory.name}-device_settings")
        directory.deleteRecursively()
    }

    @Test
    fun deviceUsageOptInMigratesAndSurvivesAccountSwitchLogoutAndRestore() {
        File(directory, "state.json").writeText("""{"points":0,"usageStatusEnabled":true}""")
        val store = newStore()
        assertTrue(store.usageStatusEnabled)
        assertTrue(store.attachAccount("token-a", 1, "A", "a@example.test"))
        val backup = store.backupText()
        assertTrue(store.attachAccount("token-b", 2, "B", "b@example.test"))
        assertTrue(store.usageStatusEnabled)
        store.logout()
        assertTrue(store.usageStatusEnabled)
        store.updateUsageStatusEnabled(false)
        assertTrue(store.restoreBackup(backup))
        assertFalse(store.usageStatusEnabled)
        flush(store)
        assertFalse(newStore().usageStatusEnabled)
    }

    @Test
    fun accountsKeepSeparateDataAcrossSwitchLogoutAndRestart() {
        val store = newStore()
        assertTrue(store.attachAccount("token-a", 1, "A", "a@example.test"))
        val a = store.activeAccountKey
        store.addTask("Only A", "", Priority.NORMAL)
        val stateA = store.backupText()
        assertTrue(store.attachAccount("token-b", 2, "B", "b@example.test"))
        val b = store.activeAccountKey
        assertTrue(store.tasks.isEmpty())
        store.addTask("Only B", "", Priority.NORMAL)
        assertTrue(store.switchAccount(a))
        assertEquals(listOf("Only A"), store.tasks.map { it.title })
        assertTrue(store.switchAccount(b))
        assertEquals(listOf("Only B"), store.tasks.map { it.title })
        flush(store)

        File(directory, "state.json").writeText(stateA)
        val restarted = newStore()
        assertEquals(b, restarted.activeAccountKey)
        assertEquals(listOf("Only B"), restarted.tasks.map { it.title })
        restarted.logout()
        assertTrue(restarted.tasks.isEmpty())
        assertFalse(restarted.switchAccount(b))
        assertTrue(restarted.attachAccount("new-b-token", 2, "B", "b@example.test"))
        assertEquals(listOf("Only B"), restarted.tasks.map { it.title })
        assertTrue(restarted.switchAccount(a))
        assertEquals(listOf("Only A"), restarted.tasks.map { it.title })
        flush(restarted)
        val reopened = newStore()
        assertEquals(a, reopened.activeAccountKey)
        assertEquals(listOf("Only A"), reopened.tasks.map { it.title })
    }

    @Test
    fun restoringBackupDoesNotReplaceActiveAccountCredentials() {
        val store = newStore()
        assertTrue(store.attachAccount("token-a", 1, "A", "a@example.test"))
        store.addTask("Backup A", "", Priority.NORMAL)
        val a = store.backupText()
        assertTrue(store.attachAccount("token-b", 2, "B", "b@example.test"))
        val keyB = store.activeAccountKey
        assertFalse(store.restoreBackup("not json"))
        assertTrue(store.restoreBackup(a))
        assertEquals(keyB, store.activeAccountKey)
        assertEquals("token-b", store.authToken)
        assertEquals(2L, store.accountId)
        assertEquals(listOf("Backup A"), store.tasks.map { it.title })
        flush(store)
        val reopened = newStore()
        assertEquals(keyB, reopened.activeAccountKey)
        assertEquals("token-b", reopened.authToken)
    }

    @Test
    fun sameIdentityOnDifferentServersStaysIsolated() {
        val store = newStore()
        val firstServer = "https://first.example.test"
        val secondServer = "https://second.example.test"
        assertTrue(store.attachAccount("first-token", 7, "A", "a@example.test", firstServer))
        val first = store.activeAccountKey
        store.addTask("First server only", "", Priority.NORMAL)
        assertFalse(store.saveServerUrl(secondServer))
        assertEquals(firstServer, store.serverUrl)
        assertTrue(store.attachAccount("second-token", 7, "A", "a@example.test", secondServer))
        val second = store.activeAccountKey
        assertTrue(first != second)
        assertTrue(store.tasks.isEmpty())
        store.addTask("Second server only", "", Priority.NORMAL)
        assertTrue(store.switchAccount(first))
        assertEquals(firstServer, store.serverUrl)
        assertEquals(listOf("First server only"), store.tasks.map { it.title })
        assertTrue(store.switchAccount(second))
        assertEquals(secondServer, store.serverUrl)
        assertEquals(listOf("Second server only"), store.tasks.map { it.title })
        flush(store)
        val restarted = newStore()
        assertEquals(second, restarted.activeAccountKey)
        assertEquals(secondServer, restarted.serverUrl)
        assertEquals(listOf("Second server only"), restarted.tasks.map { it.title })
    }

    @Test
    fun legacyAccountKeysAreMigratedWithoutLosingState() {
        val store = newStore()
        assertTrue(store.attachAccount("token-a", 7, "A", "a@example.test", "https://first.example.test"))
        store.addTask("Legacy task", "", Priority.NORMAL)
        flush(store)
        val accounts = File(directory, "accounts.json")
        val root = JSONObject(accounts.readText())
        root.put("active", "7:a@example.test")
        root.getJSONArray("accounts").getJSONObject(0).put("key", "7:a@example.test")
        accounts.writeText(root.toString())
        val migrated = newStore()
        assertEquals("https://first.example.test|7:a@example.test", migrated.activeAccountKey)
        assertEquals(listOf("Legacy task"), migrated.tasks.map { it.title })
        assertEquals("token-a", migrated.authToken)
    }

    @Test
    fun guestOrDeveloperRestoreCannotImportAnotherAccountToken() {
        val store = newStore()
        assertTrue(store.attachAccount("token-a", 1, "A", "a@example.test"))
        store.addTask("Saved content", "", Priority.NORMAL)
        val backup = store.backupText()
        store.logout()
        assertTrue(store.restoreBackup(backup))
        assertEquals("", store.authToken)
        assertEquals(0L, store.accountId)
        assertEquals(listOf("Saved content"), store.tasks.map { it.title })
        assertTrue(store.devRestore(backup))
        assertEquals("", store.authToken)
        assertEquals(0L, store.accountId)
    }

    @Test
    fun recurringTasksUndoOnlyTheirOwnUnfinishedChild() {
        val store = newStore()
        store.addTask("Repeat", "", Priority.NORMAL, repeat = "daily")
        store.addTask("Repeat", "", Priority.NORMAL, repeat = "daily")
        val parent = store.tasks.first()
        assertTrue(store.toggleTask(parent.id))
        val child = store.tasks.single { it.repeatParentId == parent.id }
        assertTrue(store.tasks.single { it.id == parent.id }.completedAt > 0L)
        assertTrue(store.toggleTask(parent.id))
        assertFalse(store.tasks.any { it.id == child.id })
        assertEquals(2, store.tasks.size)
        assertTrue(store.toggleTask(parent.id))
        assertEquals(1, store.tasks.count { it.repeatParentId == parent.id })
    }

    @Test
    fun waterRewardsStopAtGoalAndAmountsStayFinite() {
        val store = newStore()
        val goal = store.waterGoalMl().coerceIn(500, 9800)
        val points = store.points
        val perCup = store.config.pointsWater
        store.addWater(goal + 500)
        assertEquals(goal + 500, store.waterToday())
        assertEquals(points + ((goal + 249) / 250) * perCup, store.points)
        store.addWater(-250)
        assertEquals(points + ((goal + 249) / 250) * perCup, store.points)
        store.addWater(-500)
        assertEquals(goal - 250, store.waterToday())
        assertEquals(points + ((goal + 249) / 250) * perCup - perCup, store.points)
        store.addSleep(Double.NaN)
        assertTrue(store.sleep.isEmpty())
        store.addLedger("invalid", Double.POSITIVE_INFINITY, false, "food")
        assertTrue(store.ledger.isEmpty())
    }

    @Test
    fun recurringPaymentRecordsOnceInItsOwnCurrency() {
        val store = newStore()
        store.addExtra("recurring", "Bill", "30", 12.0, 0L, "SAR")
        val id = store.extras.single().id
        assertTrue(store.recordExtraPayment(id))
        assertFalse(store.recordExtraPayment(id))
        assertEquals(1, store.ledger.size)
        assertEquals("SAR", store.ledger.single().currency)
        assertEquals(-12.0, store.wallets.single { it.currency == "SAR" }.balance, 0.0)
        assertTrue(store.extras.single { it.id == id }.dueAt > System.currentTimeMillis())
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
