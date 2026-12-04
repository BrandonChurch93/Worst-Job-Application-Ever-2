#!/bin/bash
L=/tmp/r10/j18.log
for t in /tmp/dr /tmp/jn; do cd $t || continue
s=$(date +%s); timeout 600 npx vitest run tests/k-fight-lens.test.ts > /tmp/r10/kl2-$(basename $t).txt 2>&1; r=$?
echo "EXIT kl2-k-fight-lens(tree $t at $(git rev-parse --short=8 HEAD), tests/k-fight-lens.test.ts: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/r10/kl2-$(basename $t).txt | grep -E '^ *(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
done
