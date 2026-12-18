#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""سياسة رفع النسخ:

    الرقم الثالث يصعد 0..9؛ بعد 9 يرتفع الثاني ويصفّر الثالث.
    مثال: 0.29.9 ← الإصدار التالي 0.30.0

وضع --release يحترم النسخة غير المنشورة المحددة في build-config.json،
أو يختار النسخة التالية لأحدث tag منشور/موجود عندما تكون القيمة قديمة أو منشورة.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONFIG = ROOT / "01-mobile-app/Android/Y-Dimensions/build-config.json"
MAX_PATCH = 9
RULE = "الرقم الثالث يصعد 0..9، وبعد 9 يرتفع الثاني ويصفّر الثالث: 0.29.9 ← 0.30.0"
STABLE_TAG = re.compile(r"^v(\d+\.\d+\.\d+)$")


def version_parts(name: str) -> tuple[int, int, int]:
    """Parse the numeric core of a major.minor.patch version."""
    core = name.split("-")[0]
    parts = core.split(".")
    if len(parts) != 3:
        raise ValueError(f"صيغة غير مفهومة: {name}")
    try:
        return int(parts[0]), int(parts[1]), int(parts[2])
    except ValueError as exc:
        raise ValueError(f"صيغة غير مفهومة: {name}") from exc


def next_version(name: str) -> str:
    """يطبّق القاعدة: x.y.z ← x.y.(z+1) إذا z<9 وإلا x.(y+1).0"""
    major, minor, patch = version_parts(name)
    if patch >= MAX_PATCH:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


def select_release_version(current: str, current_code: int, tags: list[str]) -> tuple[str, int]:
    """Choose a monotonic, unused release version and its Android versionCode.

    An explicitly configured version ahead of all release tags is a prepared target
    (for example, 0.29.6 after v0.29.5), so keep it. If the config is at or behind
    the latest tag, advance from the latest tag instead of risking a downgrade.
    """
    current = current.split("-")[0]
    current_parts = version_parts(current)
    used: set[str] = set()
    tagged_versions: list[tuple[tuple[int, int, int], str]] = []
    for tag in tags:
        match = STABLE_TAG.fullmatch(tag)
        if match:
            version = match.group(1)
            used.add(version)
            tagged_versions.append((version_parts(version), version))

    latest = max(tagged_versions, default=None, key=lambda item: item[0])
    if latest and latest[0] >= current_parts:
        candidate = next_version(latest[1])
    else:
        candidate = current

    for _ in range(200):
        if candidate not in used:
            break
        candidate = next_version(candidate)
    else:
        raise RuntimeError("Could not find an unused release version after 200 attempts")

    major, minor, patch = version_parts(candidate)
    derived_code = major * 10000 + minor * 100 + patch
    if candidate == current and candidate not in used:
        code = max(int(current_code), derived_code)
    else:
        code = max(int(current_code) + 1, derived_code)
    return candidate, code


def main() -> int:
    if "--rule" in sys.argv:
        print(RULE)
        return 0

    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    current = cfg["versionName"]
    if "--release" in sys.argv:
        tags = subprocess.run(
            ["git", "tag", "--list"], check=True, capture_output=True, text=True
        ).stdout.splitlines()
        version, code = select_release_version(current, cfg.get("versionCode", 0), tags)
        cfg["versionName"] = version
        cfg["versionCode"] = code
        CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{version} {code}")
        return 0

    nxt = next_version(current)
    if "--set" in sys.argv:
        cfg["versionName"] = nxt
        cfg["versionCode"] = int(cfg.get("versionCode", 0)) + 1
        CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{current} -> {nxt} (versionCode {cfg['versionCode']})")
    else:
        print(nxt)
    return 0


if __name__ == "__main__":
    sys.exit(main())
