#!/usr/bin/env python3
# توقيع المطوّر: يوسف الحمزي — Y- Dimensions — yswefalhmzy@gmail.com
"""قاعدة رفع رقم الإصدار (متفق عليها):

    الرقم الثالث يصعد 0 ← 6، وبعد 6 يرتفع الثاني ويصفّر الثالث.
    مثال: 0.25.6 ← الإصدار التالي 0.26.0

الاستعمال:
    python3 tools/version_next.py            # يطبع الرقم التالي فقط
    python3 tools/version_next.py --set      # يطبّق القاعدة على build-config.json
    python3 tools/version_next.py --rule     # يطبع القاعدة
"""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "build-config.json"
MAX_PATCH = 6
RULE = "الرقم الثالث يصعد 0..6، وبعد 6 يرتفع الثاني ويصفّر الثالث: 0.25.6 ← 0.26.0"


def next_version(name: str) -> str:
    """يطبّق القاعدة: x.y.z ← x.y.(z+1) إذا z<6 وإلا x.(y+1).0"""
    core = name.split("-")[0]
    parts = core.split(".")
    if len(parts) != 3:
        raise ValueError(f"صيغة غير مفهومة: {name}")
    major, minor, patch = (int(p) for p in parts)
    if patch >= MAX_PATCH:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


def main() -> int:
    if "--rule" in sys.argv:
        print(RULE)
        return 0
    cfg = json.loads(CONFIG.read_text(encoding="utf-8"))
    current = cfg["versionName"]
    if "--release" in sys.argv:
        # وضع الإصدار التلقائي: ارفع الرقم حتى أول تاغ غير مستخدم،
        # واجعل versionCode مشتقاً ومتزايداً دائماً (التحديث يُثبَّت فوق القديم بلا حظر).
        import subprocess
        v = current
        for _ in range(200):
            v = next_version(v)
            taken = subprocess.run(
                ["git", "rev-parse", "-q", "--verify", f"refs/tags/v{v}"],
                capture_output=True,
            ).returncode == 0
            if not taken:
                break
        major, minor, patch = (int(p) for p in v.split("."))
        derived = major * 10000 + minor * 100 + patch
        code = max(int(cfg.get("versionCode", 0)) + 1, derived)
        cfg["versionName"] = v
        cfg["versionCode"] = code
        CONFIG.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{v} {code}")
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
