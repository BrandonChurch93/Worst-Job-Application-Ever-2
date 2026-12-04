L=/tmp/r10/j18.log; R=/tmp/r10/p5; cd /tmp/jn || exit 1
s=$(date +%s); timeout 600 npx vitest run tests/fight-tears.test.ts tests/fight-words.test.ts tests/bosslook-states.test.ts tests/c8s-fight-hero.test.ts > $R/p5j-extra.txt 2>&1; r=$?
echo "EXIT p5j-extra(join $(git rev-parse --short=8 HEAD), the sky's two test files, the boss-look's and the fight builder's: $(sed 's/\x1b\[[0-9;]*m//g' $R/p5j-extra.txt | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ';')) $r $(date -u) took $(( $(date +%s)-s )) s" >> $L
