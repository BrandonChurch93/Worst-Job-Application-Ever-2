cd /home/user/workspace/wjae
: > /tmp/b77.log
for F in 9130 9300 9460 9560 9640 9760 9950 10030; do
npm run -s seq -- --first $F --last $F --tier draft --format preview --force >> /tmp/b77.log 2>&1
mv out/work/seq/frame-0*${F}-preview-draft.png /tmp/s77-$F.png
done
echo ALLDONE >> /tmp/b77.log
