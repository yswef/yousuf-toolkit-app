// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
package core.git.engine

/** Errors raised by the JGit layer before the module is bundled. */
class JgitNotBundledException :
    IllegalStateException("The JGit runtime module is not part of this build; local Git operations are disabled")
