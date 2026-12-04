#!/bin/bash
# usage: run.sh TREE-DIR NAME ; four runs of the probe, one after another
cd "$1" || exit 1
for s in base cam; do for m in le lt; do
  ZTREE=$2$4 ZSHOTS=$s ZR2=$m env $3 timeout 300 node_modules/.bin/vitest run tests/zz-r2.test.ts > /tmp/wreck-r2/run-$2$4-$s-$m.txt 2>&1; echo "EXIT $?" >> /tmp/wreck-r2/run-$2$4-$s-$m.txt
done; done
