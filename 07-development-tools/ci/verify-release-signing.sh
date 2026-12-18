#!/usr/bin/env bash
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

candidate=${1:?APK path is required}
tag=${2:?release tag is required}
repo=${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required}
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

gh api --paginate --slurp "repos/$repo/releases?per_page=100" > "$work/releases.json"
python3 - "$work/releases.json" "$tag" > "$work/baseline" <<'PY'
import json, sys
pages = json.load(open(sys.argv[1], encoding="utf-8"))
releases = [release for page in pages for release in page]
releases = [r for r in releases if not r.get("draft") and r.get("tag_name") != sys.argv[2]]
for release in sorted(releases, key=lambda r: r.get("published_at") or "", reverse=True):
    assets = [a["name"] for a in release.get("assets", []) if a["name"].lower().endswith(".apk")]
    if assets:
        print(release["tag_name"])
        print(sorted(assets)[0])
        break
else:
    sys.exit("No previously published APK (stable or prerelease) is available for signature comparison")
PY
baseline=$(sed -n '1p' "$work/baseline")
asset=$(sed -n '2p' "$work/baseline")
gh release download "$baseline" --repo "$repo" --pattern "$asset" --dir "$work/old"
old="$work/old/$asset"
buildtools=$(find "$sdk/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -n 1)
signer="$buildtools/apksigner"
aapt="$buildtools/aapt"
test -x "$signer" && test -x "$aapt"

signatures() {
  local report
  report=$("$signer" verify --print-certs "$1" 2>&1)
  echo "::notice::APK certificate report for $(basename "$1"): ${report//$'\n'/ | }" >&2
  printf '%s\n' "$report" | sed -nE 's/^[[:space:]]*(V[0-9]+[[:space:]]+)?Signer( #[0-9]+)?:?[[:space:]]+certificate SHA-256 digest:[[:space:]]*([0-9a-fA-F:]+).*/\3/p' | tr -d ':' | tr '[:upper:]' '[:lower:]' | sort -u
}
previous=$(signatures "$old")
current=$(signatures "$candidate")
if [[ -z "$previous" || -z "$current" ]]; then
  echo '::error::Could not read APK signing certificates.'
  exit 1
fi
printf 'Previously published APK: %s / %s\n' "$baseline" "$asset"
printf 'Previous signer(s): %s\nCandidate signer(s): %s\n' "$previous" "$current"
if [[ "$current" != "$previous" ]]; then
  echo '::error::The APK signing certificate differs from the latest published APK; publishing would break in-place updates.'
  exit 1
fi
old_badging=$("$aapt" dump badging "$old" | sed -n '1p')
new_badging=$("$aapt" dump badging "$candidate" | sed -n '1p')
old_package=$(sed -nE "s/.*name='([^']+)'.*/\1/p" <<< "$old_badging")
new_package=$(sed -nE "s/.*name='([^']+)'.*/\1/p" <<< "$new_badging")
old_code=$(sed -nE "s/.*versionCode='([0-9]+)'.*/\1/p" <<< "$old_badging")
new_code=$(sed -nE "s/.*versionCode='([0-9]+)'.*/\1/p" <<< "$new_badging")
if [[ -z "$old_package" || "$old_package" != "$new_package" || -z "$old_code" || -z "$new_code" || "$new_code" -le "$old_code" ]]; then
  echo '::error::APK application ID or versionCode is incompatible with the previous published APK.'
  exit 1
fi
test_key=$(openssl pkcs12 -in "$SCRIPT_DIR/test-signing.p12" -passin pass:android -nokeys -clcerts 2>/dev/null | openssl x509 -noout -fingerprint -sha256 | cut -d= -f2 | tr -d ':' | tr '[:upper:]' '[:lower:]')
is_test=false
if [[ "$current" == "$test_key" ]]; then is_test=true; fi
printf 'Application ID %s: versionCode %s -> %s; bundled test key: %s\n' "$new_package" "$old_code" "$new_code" "$is_test"
echo "::notice::Update compatibility verified against $baseline; bundled test key: $is_test"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  echo "baseline=$baseline" >> "$GITHUB_OUTPUT"
  echo "test_key=$is_test" >> "$GITHUB_OUTPUT"
  echo "signer=$current" >> "$GITHUB_OUTPUT"
fi
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
