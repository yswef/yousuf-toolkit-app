// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package feature.gitbook

import core.navigation.Routes

/** Pages of the independent Git book. The book root replaces the old single Git screen. */
object GitBookRoutes {
    const val OVERVIEW = Routes.GIT
    const val LOCAL = "gitbook_local"
    const val GITHUB = "gitbook_github"
    const val CHANGES = "gitbook_changes"
    const val COMMITS = "gitbook_commits"
    const val BRANCHES = "gitbook_branches"
    const val HISTORY = "gitbook_history"
    const val SYNC = "gitbook_sync"
    const val BACKUPS = "gitbook_backups"
    const val MIGRATION = "gitbook_migration"
    const val QUALITY = "gitbook_quality"
    const val TAGS = "gitbook_tags"
    const val SETTINGS = "gitbook_settings"
    const val DETAIL = "gitbook_detail"

    /** Route pattern with the pane argument, registered in the NavGraph. */
    const val DETAIL_PATTERN = "gitbook_detail/{pane}"

    fun detail(pane: String) = "$DETAIL/$pane"

    val all = listOf(
        OVERVIEW, LOCAL, GITHUB, CHANGES, COMMITS, BRANCHES, HISTORY,
        SYNC, BACKUPS, MIGRATION, QUALITY, TAGS, SETTINGS
    )
}

/** Detail panes are addressed as `gitbook_detail/<pane>` with a stable id per page. */
object GitPanes {
    const val REPO = "repo"
    const val DIFF = "diff"
    const val COMMIT = "commit"
    const val BRANCH_COMPARE = "branch_compare"
    const val PACKAGE = "package"
    const val GH_REPO = "gh_repo"
    const val GH_PR = "gh_pr"
    const val RELEASE = "release"
}
