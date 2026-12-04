#!/bin/bash
cd /tmp/k1/fs
cp /tmp/k1/lens-rows.keep.ts tests/zz-lens-rows.test.ts
npx vitest run tests/zz-lens-rows.test.ts > /tmp/k1/zz-lens-rows.log 2>&1; rc=$?; echo "ROWS EXIT $rc"
rm -f tests/zz-lens-rows.test.ts
