#!/usr/bin/env bash
# run this first after copying the project over: bash scripts/lint.sh
# catches typos/syntax errors before you waste time clicking through pages
set -e
cd "$(dirname "$0")/.."

fail=0
while IFS= read -r -d '' f; do
    out=$(php -l "$f" 2>&1)
    if [[ $out != *"No syntax errors"* ]]; then
        echo "FAIL: $f"
        echo "$out"
        fail=1
    fi
done < <(find . -name '*.php' -not -path './vendor/*' -print0)

if [[ $fail -eq 0 ]]; then
    echo "All PHP files passed syntax check."
else
    echo "Some files failed — send me this output."
fi
exit $fail
