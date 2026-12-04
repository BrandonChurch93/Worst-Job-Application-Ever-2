#!/bin/bash
cd /tmp/k1/fs
cp /tmp/k1/lens-probe.keep5.ts tests/zz-lens-probe.test.ts
npx vitest run tests/zz-lens-probe.test.ts > /tmp/k1/zz-lens-probe.log 2>&1; rc=$?; echo "PROBE EXIT $rc"; tail -1 /tmp/k1/zz-lens-probe2.txt
rm -f tests/zz-lens-probe.test.ts
