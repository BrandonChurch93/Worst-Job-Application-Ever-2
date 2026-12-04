#!/bin/bash
L=/tmp/r10/j18.log; cd /tmp/pbc || exit 1
s=$(date +%s); timeout 600 npx vitest run tests/k-fight-lens.test.ts > /tmp/r10/kl1.txt 2>&1; r=$?
echo "EXIT kl1-k-fight-lens(the base wip/scene-pinball at $(git rev-parse --short=8 HEAD) alone, tests/k-fight-lens.test.ts: $(grep -E '^ *(Test Files|Tests) ' /tmp/r10/kl1.txt | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
