#!/usr/bin/env bash
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
# Unified Flutter validation/build and parent-panel packaging.
# Usage: bash scripts/release.sh [all|validate|panel]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FLUTTER_DIR="$ROOT/01-mobile-app/Flutter/Y-Dimensions"
PANEL_TOOLS="$ROOT/02-application-control-panel/Y-Dimensions/tools"
LOG_DIR="${RUNNER_TEMP:-/tmp}/y-dimensions-release"
mkdir -p "$LOG_DIR"
cd "$ROOT"

usage() {
    echo "Usage: bash scripts/release.sh [all|validate|panel]" >&2
    echo "  all      Flutter checks + release APK/debug AAB + panel ZIP (default)" >&2
    echo "  validate Flutter checks + release APK/debug AAB only" >&2
    echo "  panel    regenerate and verify the upload-ready panel ZIP" >&2
}

verify_translation_parity() {
    python3 - "$FLUTTER_DIR" <<'PY'
import glob
import json
import sys
from pathlib import Path

root = Path(sys.argv[1])
en = json.loads((root / "assets/l10n/en.json").read_text(encoding="utf-8"))
ok = True
for path in glob.glob(str(root / "assets/l10n/*.json")):
    table = json.loads(Path(path).read_text(encoding="utf-8"))
    missing = set(en) - set(table)
    extra = set(table) - set(en)
    if missing or extra:
        ok = False
        print(f"::error file={path}::missing={sorted(missing)} extra={sorted(extra)}")
sys.exit(0 if ok else 1)
PY
}

verify_apk_signature() {
    local apk="$1"
    local signer=""
    test -s "$apk" || { echo "::error::APK was not produced: $apk" >&2; return 1; }
    if command -v apksigner >/dev/null 2>&1; then
        signer="$(command -v apksigner)"
    else
        local sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
        if [[ -n "$sdk" && -d "$sdk/build-tools" ]]; then
            signer="$(find "$sdk/build-tools" -type f -name apksigner -print | sort -V | tail -n 1)"
        fi
    fi
    if [[ -n "$signer" ]]; then
        "$signer" verify --verbose --print-certs "$apk"
        return
    fi
    # Some Flutter Docker images do not expose apksigner. jarsigner is a
    # fallback only when it explicitly verifies a signed JAR/APK.
    if command -v jarsigner >/dev/null 2>&1; then
        local output status
        set +e
        output="$(jarsigner -verify -verbose -certs "$apk" 2>&1)"
        status=$?
        set -e
        printf '%s\n' "$output" | tail -n 30
        if [[ $status -eq 0 ]] && grep -q 'jar verified' <<<"$output"; then
            return 0
        fi
    fi
    echo "::error::Could not verify APK signature; install Android build-tools/apksigner" >&2
    return 1
}

validate_flutter() {
    echo "==> flutter pub get"
    (cd "$FLUTTER_DIR" && flutter pub get)
    echo "==> translation parity"
    verify_translation_parity
    echo "==> flutter analyze"
    local analyze_log="$LOG_DIR/flutter-analyze.log"
    set +e
    (cd "$FLUTTER_DIR" && flutter analyze --no-fatal-infos --fatal-warnings) 2>&1 | tee "$analyze_log"
    local analyze_status=${PIPESTATUS[0]}
    set -e
    printf '::notice::flutter_analyze_exit=%s\n' "$analyze_status"
    if [[ $analyze_status -ne 0 ]]; then
        while IFS= read -r line; do
            case "$line" in
                *"info •"*|*Analyzing*) ;;
                *) [[ -z "$line" ]] || printf '::error::%s\n' "$line" ;;
            esac
        done < "$analyze_log"
        return "$analyze_status"
    fi

    # Formatting is reported in this phase. STRICT_FORMAT=1 makes it fatal for
    # the final verification phase without hiding analyzer/test failures.
    echo "==> dart format check"
    set +e
    (cd "$FLUTTER_DIR" && dart format --output=none --set-exit-if-changed lib test) 2>&1 | tee "$LOG_DIR/flutter-format.log"
    local format_status=${PIPESTATUS[0]}
    set -e
    if [[ $format_status -ne 0 && "${STRICT_FORMAT:-0}" == "1" ]]; then
        return "$format_status"
    elif [[ $format_status -ne 0 ]]; then
        echo "::warning::Formatting is not yet enforced (set STRICT_FORMAT=1 for final verification)."
    fi

    echo "==> flutter test"
    local test_log="$LOG_DIR/flutter-test.log"
    set +e
    (cd "$FLUTTER_DIR" && flutter test --coverage --reporter json) 2>&1 | tee "$test_log"
    local test_status=${PIPESTATUS[0]}
    set -e
    printf '::notice::flutter_test_exit=%s\n' "$test_status"
    if [[ $test_status -ne 0 ]]; then
        if [[ -f "$ROOT/.github/scripts/flutter_test_annotations.py" ]]; then
            python3 "$ROOT/.github/scripts/flutter_test_annotations.py" "$test_log" || true
        fi
        return "$test_status"
    fi

    # Generate platform folders only after analyze/test, as in the original
    # workflow, so flutter create cannot add an unrelated default widget test.
    if [[ ! -d "$FLUTTER_DIR/android" ]]; then
        (cd "$FLUTTER_DIR" && flutter create . --platforms=android,ios --org com.yousuf --project-name yousuf_toolkit)
    fi
    # Release build: AOT-compiled and tree-shaken, so the installable APK is a
    # fraction of the debug APK (which bundles the debug engine for every ABI).
    # The Flutter template signs release with the debug keystore, so no extra
    # signing setup is needed. Fall back to debug only if release cannot build,
    # so CI never loses the artifact entirely.
    echo "==> build release APK"
    local apk="$FLUTTER_DIR/build/app/outputs/flutter-apk/app-release.apk"
    if ! (cd "$FLUTTER_DIR" && flutter build apk --release); then
        echo "::warning::release APK build failed — falling back to the larger debug APK"
        (cd "$FLUTTER_DIR" && flutter build apk --debug)
        apk="$FLUTTER_DIR/build/app/outputs/flutter-apk/app-debug.apk"
    fi
    verify_apk_signature "$apk"
    # Stable path for workflows and release assets regardless of build type.
    cp "$apk" "$FLUTTER_DIR/build/app/outputs/flutter-apk/app-preview.apk"
    echo "==> build debug App Bundle"
    (cd "$FLUTTER_DIR" && flutter build appbundle --debug)
    local aab="$FLUTTER_DIR/build/app/outputs/bundle/debug/app-debug.aab"
    test -s "$aab" || { echo "::error::App Bundle was not produced: $aab" >&2; return 1; }
    python3 - "$aab" <<'PY'
import sys
from zipfile import ZipFile
with ZipFile(sys.argv[1]) as archive:
    bad = archive.testzip()
    if bad:
        raise SystemExit(f"corrupt App Bundle member: {bad}")
PY
    printf 'Verified artifacts:\n  %s\n  %s\n' "$apk" "$aab"
}

package_panel() {
    echo "==> regenerate panel data and ZIP mirrors"
    python3 "$PANEL_TOOLS/build_panel_data.py"
    python3 "$PANEL_TOOLS/build_mother_panel_zip.py"
    python3 - "$ROOT/05-websites-and-documentation/docs/mother-panel/y-dimensions-mother-panel.zip" <<'PY'
import sys
from pathlib import Path
from zipfile import ZipFile

archive = Path(sys.argv[1])
with ZipFile(archive) as z:
    bad = z.testzip()
    if bad:
        raise SystemExit(f"corrupt panel ZIP member: {bad}")
    names = set(z.namelist())
    required = {"public/panel/index.php", "public/api/courses.php", "migrations/013_subscriptions.sql"}
    missing = required - names
    if missing:
        raise SystemExit(f"panel ZIP is missing: {sorted(missing)}")
for mirror in (
    Path("08-upload-staging/02-application-control-panel/latest/y-dimensions-mother-panel.zip"),
    Path("03-profile-site-mother-panel/site-root/data/boards/y-dimensions/panel.zip"),
):
    if mirror.read_bytes() != archive.read_bytes():
        raise SystemExit(f"panel ZIP mirror differs: {mirror}")
print(f"Verified upload-ready panel ZIP: {archive}")
PY
}

case "${1:-all}" in
    all)
        validate_flutter
        package_panel
        ;;
    validate)
        validate_flutter
        ;;
    panel)
        package_panel
        ;;
    *)
        usage
        exit 2
        ;;
esac
