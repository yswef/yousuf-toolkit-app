#!/usr/bin/env python3
"""حوّل أحداث Flutter/Dart test JSON إلى annotations مقروءة."""
import json
import sys
from pathlib import Path


def escape(value: str) -> str:
    return value.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def main() -> None:
    path = Path(sys.argv[1])
    tests = {}
    failed_ids = set()
    errors = {}
    legacy_failures = []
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
        kind = event.get("type")
        if kind == "testStart":
            test = event.get("test") or {}
            if isinstance(test, dict) and "id" in test:
                tests[test["id"]] = test
        elif kind == "testDone" and event.get("result") in {"error", "failure"}:
            failed_ids.add(event.get("testID"))
        elif kind == "error":
            test_id = event.get("testID")
            failed_ids.add(test_id)
            errors.setdefault(test_id, []).append(
                (str(event.get("error") or ""), str(event.get("stackTrace") or ""))
            )
        elif kind == "test.end" and event.get("result") in {"error", "failure"}:
            test = event.get("test") or {}
            name = test.get("name", "unknown test") if isinstance(test, dict) else str(test)
            legacy_failures.append(
                (name, str(event.get("message") or ""), str(event.get("stackTrace") or ""))
            )

    for test_id in sorted(failed_ids, key=lambda value: (value is None, value)):
        test = tests.get(test_id, {})
        name = test.get("name", f"test id {test_id}") if isinstance(test, dict) else str(test)
        messages = errors.get(test_id, [])
        message = "\n".join(item[0] for item in messages if item[0])
        stack = "\n".join(item[1] for item in messages if item[1])
        detail = f"{name}\n{message}" if message else name
        if stack:
            detail += f"\n{stack}"
        print(f"::error::{escape(detail[:12000])}")

    for name, message, stack in legacy_failures:
        detail = f"{name}\n{message}"
        if stack:
            detail += f"\n{stack}"
        print(f"::error::{escape(detail[:12000])}")

    if not failed_ids and not legacy_failures:
        if other_lines:
            detail = "\n".join(other_lines)[-12000:]
            print(f"::error::{escape(detail)}")
        else:
            # قد يكون الفشل خارج أحداث الاختبار (تحميل/coverage)؛ أظهر ذيل JSON.
            detail = path.read_text(encoding="utf-8", errors="replace")[-12000:]
            print(f"::error::{escape(detail)}")


if __name__ == "__main__":
    main()
