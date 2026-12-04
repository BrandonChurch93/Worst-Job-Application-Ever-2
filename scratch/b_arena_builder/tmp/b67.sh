cd /home/user/workspace/wjae
: > /tmp/b68.log
for F in 8762; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b68.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s68-$F.png
done
echo ALLDONE >> /tmp/b68.log
