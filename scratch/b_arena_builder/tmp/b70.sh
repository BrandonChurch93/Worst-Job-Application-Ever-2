cd /home/user/workspace/wjae
: > /tmp/b70.log
for F in 8758 8762 8766; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b70.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s70-$F.png
done
for F in 8786 8822; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b70.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s70-$F.png
done
echo ALLDONE >> /tmp/b70.log
