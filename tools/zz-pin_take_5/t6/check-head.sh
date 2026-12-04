#!/bin/bash
# scratch: check a pushed head of the builder on his tree as it is. usage: bash out/t6/check-head.sh <sha> <dir> <prev take.json>
sha=$1; d=$2; prev=$3
git checkout -q --detach $sha || exit 1
git log -1 --format='%H | %an <%ae> | %cn <%ce> | parents %p | %s' | cat
echo "trailer count: $(git log -1 --format=%B | grep -c 'Co-authored-by: Perplexity <noreply@perplexity.ai>') ampersand lines: $(git log -1 --format=%B | grep -c -e 'lt;' -e 'gt;' -e 'amp;')"
git diff --stat HEAD~1 HEAD | cat
md5sum pipeline/change002/pinball-take-span5.mjs src/scenes/pinball/take-plan-span5.json tests/b-pinball-span5.test.ts
bash out/t6/verify.sh $d 2>&1 | grep -v "✓"
tail -8 $d/law.log | head -6
node out/t6/names.mjs src/scenes/pinball/take.json $prev | grep -oE "[A-Za-z0-9.]+ [0-9]+ \([^)]*\)|GONE.*|^click.*|^hqStrike.*|^length.*"
node out/t5/off.mjs 3000 $d/off.png 2>&1 | tail -1
tail -3 $d/pinball-take-frames.csv
git checkout -q wip/pin_take_5; git rev-parse HEAD
