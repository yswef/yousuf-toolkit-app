#!/usr/bin/env python3
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
"""Validate the child-board install map against repository-relative source files."""

import hashlib
import json
import re
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[2]
MAP_FILE = ROOT / "02-application-control-panel/Y-Dimensions/public/boards/y-dimensions/MAP.json"


def main() -> None:
    data = json.loads(MAP_FILE.read_text(encoding="utf-8"))
    source_root_value = PurePosixPath(data["source_root"])
    if source_root_value.is_absolute() or ".." in source_root_value.parts:
        raise SystemExit(f"unsafe source_root: {source_root_value}")
    source_root = (ROOT / Path(*source_root_value.parts)).resolve()
    try:
        source_root.relative_to(ROOT)
    except ValueError as error:
        raise SystemExit(f"source_root escapes repository: {source_root_value}") from error
    if not source_root.is_dir():
        raise SystemExit(f"source_root does not exist: {source_root_value}")

    order = data.get("install", {}).get("order", [])
    if not order:
        raise SystemExit("install.order is empty")
    steps = [item.get("step") for item in order]
    if steps != list(range(1, len(order) + 1)):
        raise SystemExit(f"install.order steps are not consecutive: {steps}")
    target_paths = [item.get("path") for item in order]
    if len(target_paths) != len(set(target_paths)):
        raise SystemExit("install.order contains duplicate target paths")

    for item in order:
        source_value = PurePosixPath(item["source"])
        target_value = PurePosixPath(item["path"])
        if source_value.is_absolute() or ".." in source_value.parts or "\\" in item["source"]:
            raise SystemExit(f"unsafe source path at step {item['step']}: {source_value}")
        if target_value.is_absolute() or ".." in target_value.parts or "\\" in item["path"]:
            raise SystemExit(f"unsafe target path at step {item['step']}: {target_value}")

        source = (ROOT / Path(*source_value.parts)).resolve()
        try:
            source.relative_to(source_root)
        except ValueError as error:
            raise SystemExit(f"source is outside source_root at step {item['step']}: {source_value}") from error
        if not source.is_file():
            raise SystemExit(f"missing source at step {item['step']}: {source_value}")

        payload = source.read_bytes()
        if item.get("hash_exempt"):
            if not item.get("hash_exempt_reason"):
                raise SystemExit(f"missing hash exemption reason at step {item['step']}")
            continue
        expected_hash = item.get("sha256")
        expected_bytes = item.get("bytes")
        if not isinstance(expected_hash, str) or not re.fullmatch(r"[0-9a-f]{64}", expected_hash):
            raise SystemExit(f"invalid SHA-256 at step {item['step']}")
        if not isinstance(expected_bytes, int):
            raise SystemExit(f"invalid byte count at step {item['step']}")
        actual_hash = hashlib.sha256(payload).hexdigest()
        if len(payload) != expected_bytes or actual_hash != expected_hash:
            raise SystemExit(
                f"source checksum mismatch at step {item['step']}: {source_value} "
                f"(expected {expected_bytes} bytes / {expected_hash}, "
                f"got {len(payload)} bytes / {actual_hash})"
            )

    print(f"child-board install map validated: {len(order)} sources, repository-relative paths and hashes match")


if __name__ == "__main__":
    main()
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
