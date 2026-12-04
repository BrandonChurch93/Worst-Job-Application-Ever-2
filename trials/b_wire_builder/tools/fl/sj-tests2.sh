cd /tmp/sjt
set -o pipefail
L=/tmp/fl/sj-tests2.log
npx tsc --noEmit --incremental false > /tmp/fl/sj-tsc2.txt 2>&1; echo "EXIT tsc-sj2 $? $(date -u)" >> $L
npx vitest run $(ls tests | rg -i "pinball|c8s-boss|c8s-fight|audio-touch" | sed 's#^#tests/#') > /tmp/fl/sj-tests2.txt 2>&1; echo "EXIT sj-tests2-hits-off $? $(date -u)" >> $L
sed -i 's/^export const PINBALL_HITS = false/export const PINBALL_HITS = true/' src/config.ts
npx vitest run tests/b-pinball-tap.test.ts tests/b-pinball-hits.test.ts tests/audio-touch.test.ts > /tmp/fl/sj-tests2-on.txt 2>&1; echo "EXIT sj-tests2-hits-on $? $(date -u)" >> $L
sed -i 's/^export const PINBALL_HITS = true/export const PINBALL_HITS = false/' src/config.ts
echo "EXIT sj-tests2 0 $(date -u)" >> $L
