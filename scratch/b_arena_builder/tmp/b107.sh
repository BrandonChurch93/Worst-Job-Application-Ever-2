cd /tmp/c8s-ring
: > /tmp/b107.log
for F in 8850 8868; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b107.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s107-$F-before.png
done
git merge -q --no-edit -m "scratch join for a measure only, never pushed

Co-authored-by: Perplexity <noreply@perplexity.ai>" origin/agent/c8s-camera-arrowat >> /tmp/b107.log 2>&1
git log --oneline -1 >> /tmp/b107.log
for F in 8850 8868; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b107.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s107-$F-after.png
done
echo ALLDONE >> /tmp/b107.log
