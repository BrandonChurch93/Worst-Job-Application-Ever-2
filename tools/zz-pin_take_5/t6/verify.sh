#!/bin/bash
# scratch: verify the take on the current tree. usage: bash out/t6/verify.sh <dir>
d=${1:-out/t6/v}
node out/t6/mk.mjs $d || exit 1
node $d/gen.mjs > $d/gen.log 2>&1; echo "gen exit $?"
echo "== sha256 scratch take vs committed"; sha256sum $d/take.json src/scenes/pinball/take.json
L=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$d/take.json','utf8')).length)")
echo "== length $L"
node $d/law.mjs $d "the take on the builder's head, whole" 0 $L > $d/law.log 2>&1; echo "law exit $?"
echo "== tsc"; npx tsc --noEmit > $d/tsc.log 2>&1; echo "tsc exit $?"; tail -5 $d/tsc.log
echo "== vitest"; npx vitest run tests/b-pinball-span5.test.ts tests/b-pinball-take.test.ts tests/b-pinball-take-law.test.ts tests/b-pinball-span3.test.ts tests/b-pinball-span4.test.ts tests/wire-scene-pinball.test.ts tests/b-pinball-tempo.test.ts > $d/vitest.log 2>&1; echo "vitest exit $?"; rg -n "✓|✗|×|FAIL|Test Files|Tests " $d/vitest.log | tail -30
