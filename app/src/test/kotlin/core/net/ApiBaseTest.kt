// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.net

import org.junit.Assert.assertEquals
import org.junit.Test

class ApiBaseTest {
    @Test
    fun trailingApiSegmentIsRemovedSoPathsAreNotDoubled() {
        assertEquals("https://host.com", Api.normalizeBase("https://host.com/api/"))
        assertEquals("https://host.com", Api.normalizeBase("https://host.com/api"))
        assertEquals("https://host.com", Api.normalizeBase("  https://host.com/api/v1/ "))
        assertEquals("https://host.com", Api.normalizeBase("https://host.com/API"))
    }

    @Test
    fun otherPathsAreKept() {
        assertEquals("https://host.com", Api.normalizeBase("https://host.com/"))
        assertEquals("https://host.com/apps/y/public/panel", Api.normalizeBase("https://host.com/apps/y/public/panel"))
        assertEquals("https://host.com/apiary", Api.normalizeBase("https://host.com/apiary"))
    }
}
