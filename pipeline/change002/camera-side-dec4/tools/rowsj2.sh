#!/bin/bash
bash /tmp/k1/lay.sh $2 || exit 9
cd /tmp/k1/join5
cp /tmp/k1/lens-rows.keep.ts tests/zz-lens-rows.test.ts
npx vitest run tests/zz-lens-rows.test.ts > /tmp/k1/zz-lens-rows-$1.log 2>&1; rc=$?; echo "ROWS $1 EXIT $rc"
rm -f tests/zz-lens-rows.test.ts
cp /tmp/k1/zz-lens-rows.txt /tmp/k1/rows-$1.txt
