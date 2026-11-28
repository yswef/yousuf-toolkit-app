// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.net

import org.junit.Assert.assertEquals
import org.junit.Test

class LevelsTest {
    @Test
    fun levelFollowsXpPerLevelFromConfig() {
        assertEquals(1, syncLevel(0, 100))
        assertEquals(1, syncLevel(99, 100))
        assertEquals(2, syncLevel(100, 100))
        assertEquals(4, syncLevel(1234, 400))
    }

    @Test
    fun brokenConfigNeverProducesLevelBelowOne() {
        assertEquals(1, syncLevel(500, 0))
        assertEquals(1, syncLevel(500, -10))
    }
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
