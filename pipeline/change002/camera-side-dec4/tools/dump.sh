#!/bin/bash
cd /tmp/k1/join5
echo "$1" > /tmp/k1/dump-frames.txt
cp /tmp/k1/trial/dump.ts tests/zz-dump.test.ts
npx vitest run tests/zz-dump.test.ts > /tmp/k1/zz-dump.log 2>&1; rc=$?; rm -f tests/zz-dump.test.ts; echo "DUMP EXIT $rc"
cat /tmp/k1/zz-dump.txt | cut -c1-260
