// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook

/**
 * Shared Git book state used by every screen.
 *
 * The implementation lives in `core.git.book` because it only depends on the
 * storage layer; this alias keeps screen code importing it from the feature
 * package while there is exactly one type (no duplicate state).
 */
typealias GitBookState = core.git.book.GitBookState
