#!/usr/bin/env python3
"""حوّل أحداث flutter test --reporter json إلى annotations مقروءة."""
import json
import sys
from pathlib import Path


def escape(value: str) -> str:
    return value.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def main() -> None:
    path = Path(sys.argv[1])
    failures = []
    other_lines = []
    for raw in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw.strip()
        if not line:
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            other_lines.append(raw)
            continue
        if not isinstance(event, dict):
            continue
        if event.get("type") == "test.end" and event.get("result") in {"error", "failure"}:
            test = event.get("test") or {}
            name = test.get("name", "unknown test") if isinstance(test, dict) else str(test)
            message = str(event.get("message") or "")
            stack = str(event.get("stackTrace") or "")
            failures.append((name, message, stack))

    if failures:
        for name, message, stack in failures:
            detail = f"{name}\n{message}"
            if stack:
                detail += f"\n{stack[:2500]}"
            print(f"::error::{escape(detail[:12000])}")
        return

    # قد يفشل التحميل قبل بدء أي test.end؛ أظهر ذيل السجل غير JSON.
    if other_lines:
        detail = "\n".join(other_lines)[-12000:]
        print(f"::error::{escape(detail)}")
    else:
        print("::notice::No failed test events found in Flutter JSON output")


if __name__ == "__main__":
    main()
