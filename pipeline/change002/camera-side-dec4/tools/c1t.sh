cd /home/user/workspace/wja
rm -f /tmp/k1/t30.log /tmp/k1/tsc30.log /tmp/k1/af.out
echo "START $(date -u +%H:%M:%SZ) $(git rev-parse --short=8 HEAD)"
EXTRA="tests/k-fissures.test.ts tests/k-fight-shots.test.ts tests/k-film-cues.test.ts tests/c8s-roomlight.test.ts tests/c8s-sky.test.ts tests/k-film-path.test.ts tests/k-beam.test.ts tests/k-bar.test.ts tests/k-accumulator.test.ts tests/k-darts.test.ts" bash /tmp/k1/t16.sh > /tmp/k1/t30.log 2>&1
npx tsc --noEmit -p . > /tmp/k1/tsc30.log 2>&1; echo "TSC EXIT $?" >> /tmp/k1/tsc30.log

echo "END $(date -u +%H:%M:%SZ)"
echo CHAIN DONE
