cd /tmp/sjt
set -o pipefail
npx tsc --noEmit --incremental false > /tmp/fl/sj-tsc.txt 2>&1; echo "EXIT tsc-sj $? $(date -u)" >> /tmp/fl/sj-tests.log
npx vitest run $(ls tests | rg -i "pinball|c8s-boss" | sed 's#^#tests/#') > /tmp/fl/sj-tests.txt 2>&1; echo "EXIT sj-tests $? $(date -u)" >> /tmp/fl/sj-tests.log
