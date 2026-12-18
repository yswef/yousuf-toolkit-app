#!/usr/bin/env python3
"""Turn JUnit XML results into GitHub annotations.

The Android validation job only publishes ~10 annotations from the log tail, so
failing unit tests used to be invisible. This prints one ::error:: line per
failed test with the assertion message.
"""
import glob
import os
import sys
import xml.etree.ElementTree as ET


def main() -> int:
    root_dir = sys.argv[1] if len(sys.argv) > 1 else "01-mobile-app/Android/Y-Dimensions/app/build/test-results/testDebugUnitTest"
    failures = 0
    for path in sorted(glob.glob(os.path.join(root_dir, "*.xml"))):
        try:
            tree = ET.parse(path).getroot()
        except ET.ParseError:
            continue
        for case in tree.iter("testcase"):
            for bad in list(case.findall("failure")) + list(case.findall("error")):
                text = (bad.get("message") or bad.text or "failed").strip()
                first = (text.splitlines() or ["failed"])[0]
                name = "%s.%s" % (case.get("classname", ""), case.get("name", ""))
                print("::error::%s %s" % (name, first[:400]))
                failures += 1
    print("annotated %d failing tests" % failures)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
