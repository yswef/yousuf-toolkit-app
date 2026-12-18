<?php
declare(strict_types=1);

// no composer dependency on purpose — ext-gd (required by setasign/fpdf) isn't always
// available on termux/shared hosting, and this covers the vast majority of real-world PDFs anyway.
// returns null when it genuinely can't tell (e.g. a PDF using compressed object streams).
function count_pdf_pages(string $path): ?int
{
    $raw = file_get_contents($path);
    if ($raw === false) {
        return null;
    }

    // most reliable when present: the /Pages root dict declares a total /Count directly
    if (preg_match_all('/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/s', $raw, $m) && !empty($m[1])) {
        return (int) max($m[1]);
    }
    // some generators put /Count before /Type on the same dict
    if (preg_match_all('/\/Count\s+(\d+)[^>]*?\/Type\s*\/Pages\b/s', $raw, $m) && !empty($m[1])) {
        return (int) max($m[1]);
    }

    // fallback: count individual page objects (not /Pages, the parent node)
    $count = preg_match_all('/\/Type\s*\/Page(?!s)\b/', $raw, $m);
    if ($count > 0) {
        return $count;
    }

    return null; // likely a compressed xref/object-stream pdf — flag as "unknown" upstream, don't guess
}
