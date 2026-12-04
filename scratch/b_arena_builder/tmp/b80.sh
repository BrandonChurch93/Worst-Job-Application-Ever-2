cd /home/user/workspace/wjae
: > /tmp/b80.log
for F in 9130 9200; do
npm run -s seq -- --first $F --last $F --tier draft --format hd --force >> /tmp/b80.log 2>&1
mv out/work/seq/frame-0*${F}-hd-draft.png /tmp/s80-$F.png
done
echo ALLDONE >> /tmp/b80.log
