// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * The error kind decides whether the user is told "sign in again", "wait for the
 * quota" or "check your network", so the classification must come from the HTTP
 * status rather than from a substring of the message.
 */
class GitHubErrorTest {

    @Test
    fun quotaExhausted403IsRateLimitedNotForbidden() {
        val error = GitHubException("HTTP 403 API rate limit exceeded", 403, rateLimited = true)
        assertTrue(error.rateLimited)
        assertFalse(error.unauthorized)
        assertEquals(403, error.status)
    }

    @Test
    fun expiredToken401IsUnauthorized() {
        val error = GitHubException("HTTP 401 Bad credentials", 401, unauthorized = true)
        assertTrue(error.unauthorized)
        assertFalse(error.rateLimited)
    }

    @Test
    fun networkFailureKeepsStatusZeroAndFlagsClear() {
        val error = GitHubException("Unable to resolve host github.com", 0)
        assertEquals(0, error.status)
        assertFalse(error.rateLimited)
        assertFalse(error.unauthorized)
    }

    @Test
    fun defaultFlagsAreConservative() {
        // A plain message must never be reported as a quota or an auth problem.
        val error = GitHubException("HTTP 422 Validation failed", 422)
        assertFalse(error.rateLimited)
        assertFalse(error.unauthorized)
    }
}
