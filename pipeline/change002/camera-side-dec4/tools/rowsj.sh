#!/bin/bash
# rowsj.sh NAME KITREF S8REF|file|-
cd /tmp/k1/join5
git checkout -q -- src/scenes/fight || exit 9
[ "$2" != "-" ] && git -C /tmp/k1/fs show $2:src/scenes/fight/kit/lens.ts > src/scenes/fight/kit/lens.ts
if [ "$3" != "-" ]; then if [ -f "$3" ]; then cp "$3" src/scenes/fight/s8-bars-046-055/lens.ts; else git -C /tmp/k1/fs show $3:src/scenes/fight/s8-bars-046-055/lens.ts > src/scenes/fight/s8-bars-046-055/lens.ts; fi; fi
cp /tmp/k1/lens-rows.keep.ts tests/zz-lens-rows.test.ts
npx vitest run tests/zz-lens-rows.test.ts > /tmp/k1/zz-lens-rows-$1.log 2>&1; rc=$?; echo "ROWS $1 EXIT $rc"
rm -f tests/zz-lens-rows.test.ts
cp /tmp/k1/zz-lens-rows.txt /tmp/k1/rows-$1.txt
git status --short | head -5
