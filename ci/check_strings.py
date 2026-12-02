#!/usr/bin/env python3
"""Static checks for Android string resources.

Fails when:
  1. the same key is defined twice in one resource file (breaks aapt2);
  2. a `git*/gitbook_*` key used by code has no English translation;
  3. a `git*/gitbook_*` key is defined but never referenced (dead leftover from
     a deleted screen).

The Git book is the area that regressed before, so it gets the strict rules;
other keys only get the duplicate check because the app is still Arabic-first.
"""
import collections
import glob
import os
import re
import sys
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "app", "src", "main", "res")
CODE = os.path.join(ROOT, "app", "src", "main", "kotlin")
STRICT_PREFIXES = ("git_", "gitbook_")


def keys_in(path):
    return re.findall(r'<string name="([^"]+)"', open(path, encoding="utf-8").read())


def main() -> int:
    problems = []
    ar_files = sorted(glob.glob(os.path.join(RES, "values", "strings*.xml")))
    en_files = sorted(glob.glob(os.path.join(RES, "values-en", "strings*.xml")))

    for path in ar_files + en_files:
        if not path.endswith(".xml"):
            continue
        try:
            ET.parse(path)
        except ET.ParseError as error:
            problems.append("%s: malformed XML (%s)" % (os.path.relpath(path, ROOT), error))
            continue
        counts = collections.Counter(keys_in(path))
        for key, count in counts.items():
            if count > 1:
                problems.append("%s: duplicate string %r (%d)" % (os.path.relpath(path, ROOT), key, count))

    ar = set()
    for path in ar_files:
        ar |= set(keys_in(path))
    en = set()
    for path in en_files:
        en |= set(keys_in(path))

    used = set()
    for path in glob.glob(os.path.join(CODE, "**", "*.kt"), recursive=True):
        used |= set(re.findall(r"R\.string\.([A-Za-z0-9_]+)", open(path, encoding="utf-8").read()))

    strict = {k for k in ar if k.startswith(STRICT_PREFIXES)}
    for key in sorted(strict - en):
        problems.append("values-en: missing translation for %r" % key)
    for key in sorted(k for k in strict if k not in used):
        problems.append("dead Git string %r (nothing references it)" % key)

    if problems:
        for line in problems:
            print(line)
        print("::error::%d string resource problem(s)" % len(problems))
        return 1
    print("strings ok: %d base keys, %d strict Git keys" % (len(ar), len(strict)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
