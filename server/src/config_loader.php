<?php

declare(strict_types=1);
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension

/** Load security-sensitive settings freshly even when OPcache timestamp checks are disabled. */
function yd_load_config(string $path): mixed
{
    clearstatcache(true, $path);
    if (function_exists('opcache_invalidate')) {
        // A forced invalidation avoids same-second changes and revalidate_freq delays.
        // If OPcache is disabled or the file was not cached, require still reads it normally.
        @opcache_invalidate($path, true);
    }
    return require $path;
}
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
