#!/usr/bin/env bash
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
ANDROID_PROJECT="$REPO_ROOT/01-mobile-app/Android/Y-Dimensions"
cd "$ANDROID_PROJECT"
status=1
for attempt in 1 2 3; do
  extra=()
  if [ "$attempt" -gt 1 ]; then extra+=(--refresh-dependencies); fi
  ./gradlew --no-daemon --stacktrace "${extra[@]}" connectedDebugAndroidTest 2>&1 | tee /tmp/android-instrumentation.log
  status=${PIPESTATUS[0]}
  if [ "$status" -eq 0 ]; then exit 0; fi
  if ! grep -Eiq 'Plugin .* was not found|Could not (find|resolve|GET|HEAD)|UnknownHostException|Connection timed out|Temporary failure in name resolution' /tmp/android-instrumentation.log; then break; fi
  if [ "$attempt" -lt 3 ]; then sleep 20; fi
done
exit "$status"
# Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
