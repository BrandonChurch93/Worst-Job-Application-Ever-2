#!/bin/bash
cd /tmp/k1/zzbis
[ -e node_modules ] || ln -s /tmp/k1/fs/node_modules node_modules
npx vitest run tests/k-fight-lens.test.ts > /tmp/k1/bis-one.log 2>&1
n=$(sed 's/\x1b\[[0-9;]*m//g' /tmp/k1/bis-one.log | grep -cE "^\s+× ")
names=$(sed 's/\x1b\[[0-9;]*m//g' /tmp/k1/bis-one.log | grep -E "^\s+× " | cut -c1-60 | tr '\n' ';')
echo "$(git rev-parse --short HEAD) red=$n $names" >> /tmp/k1/bis-all.txt
[ "$n" -ge "${WANT:-1}" ] && exit 1 || exit 0
