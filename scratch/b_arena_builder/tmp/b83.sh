cd /home/user/workspace/wjae
: > /tmp/b83.log
for F in 8780 9130; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b83.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s83-$F.png
done
echo ALLDONE >> /tmp/b83.log
