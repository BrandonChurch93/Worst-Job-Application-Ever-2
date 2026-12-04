cd /home/user/workspace/wjae
: > /tmp/b66.log
for F in 8755 8762 8770; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b66.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s66-$F.png
done
echo ALLDONE >> /tmp/b66.log
