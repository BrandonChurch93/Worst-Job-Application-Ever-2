cd /home/user/workspace/wjae
: > /tmp/b89.log
for F in 8850 8868; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b89.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s89-$F.png
done
echo ALLDONE >> /tmp/b89.log
