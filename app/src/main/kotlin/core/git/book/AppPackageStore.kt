// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.book

import java.io.File

/**
 * Stable folders of the Git book inside the app sandbox:
 *
 * ```
 * files/gitbook/
 *   repos/          cloned snapshots and imported folders
 *   snapshots/      GitHub archive snapshots
 *   packages/       generated .rmpatch files
 *   imports/        imported packages applied here (new space by default)
 *   backups/        repository backups (.ydbackup)
 * ```
 *
 * Keeping every write inside `filesDir` means no storage permission is required
 * and a removed link can never delete user files outside the app sandbox.
 */
object AppPackageStore {
    fun packagesDir(context: android.content.Context): File =
        File(context.filesDir, "gitbook/packages").apply { mkdirs() }

    fun importsDir(context: android.content.Context): File =
        File(context.filesDir, "gitbook/imports").apply { mkdirs() }

    fun backupsDir(context: android.content.Context): File =
        File(context.filesDir, "gitbook/backups").apply { mkdirs() }
}
